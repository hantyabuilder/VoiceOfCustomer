import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';
const MAX_REVIEW_CHARS = 180_000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function extractJsonObject<T>(rawText: string | undefined): T {
  if (!rawText || !rawText.trim()) {
    throw new Error('Model mengembalikan respons kosong.');
  }
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate) as T;
}

function getFriendlyError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; statusCode?: number; message?: string };
  const rawMessage = errObj?.message || String(error || 'Terjadi kesalahan pada server AI.');
  const status = errObj?.status || errObj?.statusCode || 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message:
        'Kunci Gemini API belum dikonfigurasi pada server. Periksa pengaturan di panel Settings > Secrets.',
    };
  }

  if (status === 400 && /API_KEY_INVALID|API key/i.test(rawMessage)) {
    return {
      status: 400,
      message:
        'Kunci Gemini API tidak valid. Periksa kembali kunci Anda pada panel Settings > Secrets.',
    };
  }

  if (status === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message:
        'Akses ke Gemini API ditolak (403). Pastikan kunci API aktif pada panel Settings > Secrets.',
    };
  }

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        'Batas kuota Gemini API sementara tercapai (429). Tunggu beberapa saat lalu coba ulangi tahap ini.',
    };
  }

  if (status === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 404,
      message: `Model AI (${MODEL_NAME}) tidak ditemukan atau belum tersedia.`,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage.slice(0, 320),
  };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiJson<T>(params: {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  thinkingLevel: 'low' | 'medium';
}): Promise<T> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum tersedia di lingkungan server.');
  }

  let lastError: unknown;
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: params.input,
        system_instruction: params.systemInstruction,
        generation_config: {
          thinking_level: params.thinkingLevel,
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
        store: false,
      });

      return extractJsonObject<T>(interaction.output_text);
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number; message?: string };
      const isTransient =
        errObj?.status === 429 ||
        errObj?.status === 500 ||
        errObj?.status === 502 ||
        errObj?.status === 503 ||
        errObj?.status === 504 ||
        /temporarily|timeout|overloaded|fetch failed/i.test(errObj?.message || '');

      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await sleep(1200 * attempt);
    }
  }

  throw lastError;
}

function validateReviewsInput(body: unknown): {
  rawReviews: string;
  productContext: string;
} {
  const payload = body as { rawReviews?: unknown; productContext?: unknown };
  const rawReviews = typeof payload?.rawReviews === 'string' ? payload.rawReviews.trim() : '';
  const productContext =
    typeof payload?.productContext === 'string' ? payload.productContext.trim().slice(0, 1500) : '';

  if (!rawReviews || rawReviews.length < 15) {
    throw new Error('Mohon tempelkan kumpulan ulasan pelanggan yang valid (minimal beberapa kalimat).');
  }
  if (rawReviews.length > MAX_REVIEW_CHARS) {
    throw new Error('Teks ulasan melebihi batas maksimum 180.000 karakter. Kurangi jumlah baris lalu coba lagi.');
  }

  return { rawReviews, productContext };
}

const agent1Schema = {
  type: 'object',
  properties: {
    totalReviewsProcessed: { type: 'integer' },
    executiveSummary: { type: 'string' },
    overallSentiment: {
      type: 'object',
      properties: {
        positiveCount: { type: 'integer' },
        neutralCount: { type: 'integer' },
        negativeCount: { type: 'integer' },
        positivePct: { type: 'number' },
        neutralPct: { type: 'number' },
        negativePct: { type: 'number' },
      },
      required: [
        'positiveCount',
        'neutralCount',
        'negativeCount',
        'positivePct',
        'neutralPct',
        'negativePct',
      ],
    },
    dominantCategory: { type: 'string' },
    categories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: [
              'Kualitas Produk',
              'Fitur/Fungsi',
              'Harga',
              'Pengiriman/Kemasan',
              'Layanan CS',
            ],
          },
          totalMentions: { type: 'integer' },
          positive: { type: 'integer' },
          neutral: { type: 'integer' },
          negative: { type: 'integer' },
          summary: { type: 'string' },
          quotes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string' },
                sentiment: { type: 'string', enum: ['Positif', 'Netral', 'Negatif'] },
                sourceHint: { type: 'string' },
              },
              required: ['text', 'sentiment'],
            },
          },
        },
        required: ['category', 'totalMentions', 'positive', 'neutral', 'negative', 'summary', 'quotes'],
      },
    },
    dataNotes: { type: 'string' },
  },
  required: [
    'totalReviewsProcessed',
    'executiveSummary',
    'overallSentiment',
    'dominantCategory',
    'categories',
    'dataNotes',
  ],
};

const agent2Schema = {
  type: 'object',
  properties: {
    headlineFinding: { type: 'string' },
    coreProductDefectCount: { type: 'integer' },
    operationalIssueCount: { type: 'integer' },
    operationalVsProductSummary: { type: 'string' },
    topPainPoints: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          rank: { type: 'integer' },
          title: { type: 'string' },
          domain: { type: 'string', enum: ['Cacat Inti Produk', 'Keluhan Operasional'] },
          frequencyCount: { type: 'integer' },
          frequencyPct: { type: 'number' },
          urgency: { type: 'string', enum: ['Kritis', 'Tinggi', 'Sedang', 'Rendah'] },
          rootCauseHypothesis: { type: 'string' },
          businessImpact: { type: 'string' },
          affectedCategory: { type: 'string' },
          sampleQuotes: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: [
          'rank',
          'title',
          'domain',
          'frequencyCount',
          'frequencyPct',
          'urgency',
          'rootCauseHypothesis',
          'businessImpact',
          'affectedCategory',
          'sampleQuotes',
        ],
      },
    },
  },
  required: [
    'headlineFinding',
    'coreProductDefectCount',
    'operationalIssueCount',
    'topPainPoints',
    'operationalVsProductSummary',
  ],
};

const agent3Schema = {
  type: 'object',
  properties: {
    marketPositionSummary: { type: 'string' },
    perceivedStrengths: {
      type: 'array',
      items: { type: 'string' },
    },
    gaps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          wishPattern: { type: 'string' },
          customerDemand: { type: 'string' },
          differentiationOpportunity: { type: 'string' },
          competitorBenchmarkNote: { type: 'string' },
          potentialImpact: { type: 'string', enum: ['Tinggi', 'Sedang', 'Rendah'] },
          estimatedMentions: { type: 'integer' },
          targetSegment: { type: 'string' },
          sampleQuotes: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: [
          'title',
          'wishPattern',
          'customerDemand',
          'differentiationOpportunity',
          'competitorBenchmarkNote',
          'potentialImpact',
          'estimatedMentions',
          'targetSegment',
          'sampleQuotes',
        ],
      },
    },
  },
  required: ['marketPositionSummary', 'perceivedStrengths', 'gaps'],
};

const agent4Schema = {
  type: 'object',
  properties: {
    strategicSummary: { type: 'string' },
    thirtyDayPriorityBrief: { type: 'string' },
    initiatives: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          quadrant: {
            type: 'string',
            enum: [
              'Quick Wins',
              'Long-Term Projects',
              'Taktis/Fill-Ins',
              'Pantau/Prioritas Rendah',
            ],
          },
          owner: { type: 'string', enum: ['Produk', 'Operasional', 'Pemasaran'] },
          impactScore: { type: 'number' },
          easeScore: { type: 'number' },
          timeframe: { type: 'string' },
          rationale: { type: 'string' },
          actionSteps: {
            type: 'array',
            items: { type: 'string' },
          },
          successMetric: { type: 'string' },
        },
        required: [
          'id',
          'title',
          'quadrant',
          'owner',
          'impactScore',
          'easeScore',
          'timeframe',
          'rationale',
          'actionSteps',
          'successMetric',
        ],
      },
    },
    marketingMessages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          angle: { type: 'string' },
          headline: { type: 'string' },
          bodyCopy: { type: 'string' },
          targetAudience: { type: 'string' },
          proofPoint: { type: 'string' },
        },
        required: ['angle', 'headline', 'bodyCopy', 'targetAudience', 'proofPoint'],
      },
    },
    objectionHandlers: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          customerConcern: { type: 'string' },
          recommendedResponse: { type: 'string' },
        },
        required: ['customerConcern', 'recommendedResponse'],
      },
    },
  },
  required: [
    'strategicSummary',
    'initiatives',
    'marketingMessages',
    'objectionHandlers',
    'thirtyDayPriorityBrief',
  ],
};

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/analyze/agent-1', async (req: Request, res: Response) => {
  try {
    const { rawReviews, productContext } = validateReviewsInput(req.body);
    const contextBlock = productContext
      ? `Konteks Produk & Bisnis:\n${productContext}\n\n`
      : 'Konteks Produk & Bisnis: Tidak disertakan (inferensikan secara hati-hati dari isi ulasan).\n\n';

    const result = await callGeminiJson({
      thinkingLevel: 'low',
      schema: agent1Schema,
      systemInstruction:
        'Anda adalah Agen 1: Review Categorizer & Sentiment Tagger dalam tim VoiceOfCustomer Multi-Agent Product Intelligence. ' +
        'Selalu jawab dalam Bahasa Indonesia profesional, tajam, berbasis bukti langsung dari teks ulasan yang diberikan. ' +
        'Jangan mengarang kutipan yang tidak ada dalam ulasan mentah. Pastikan setiap angka hitungan konsisten dan realistis terhadap jumlah ulasan yang dibaca.',
      input:
        `${contextBlock}Tugas Anda:\n` +
        '1. Hitung jumlah baris/ulasan unik yang terdapat pada data mentah berikut (mendukung format daftar teks bebas atau CSV).\n' +
        '2. Kelompokkan setiap ulasan ke dalam TEPAT 5 kategori: "Kualitas Produk", "Fitur/Fungsi", "Harga", "Pengiriman/Kemasan", dan "Layanan CS". Satu ulasan boleh menyebut lebih dari satu aspek (mention), tetapi sebutkan total ulasan unik secara akurat pada totalReviewsProcessed dan overallSentiment (positiveCount + neutralCount + negativeCount = totalReviewsProcessed; persentase berjumlah ~100).\n' +
        '3. Untuk setiap kategori, berikan ringkasan singkat (1-2 kalimat) serta 2 sampai 3 kutipan perwakilan asli dari ulasan (singkat dan akurat, boleh dipangkas tipis tanpa mengubah makna) beserta label sentimennya ("Positif", "Netral", atau "Negatif").\n' +
        '4. Berikan ringkasan eksekutif 2-3 kalimat dan catatan singkat kualitas data (misal ada ulasan duplikat, campuran CSV, atau topik tersirat).\n\n' +
        `Data Ulasan Mentah:\n${rawReviews}`,
    });

    res.json({ result });
  } catch (error) {
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/analyze/agent-2', async (req: Request, res: Response) => {
  try {
    const { rawReviews, productContext } = validateReviewsInput(req.body);
    const agent1Result = (req.body as { agent1Result?: unknown })?.agent1Result ?? null;
    const contextBlock = productContext ? `Konteks Produk & Bisnis:\n${productContext}\n\n` : '';

    const result = await callGeminiJson({
      thinkingLevel: 'low',
      schema: agent2Schema,
      systemInstruction:
        'Anda adalah Agen 2: Pain-Point & Bug Miner dalam tim VoiceOfCustomer Multi-Agent Product Intelligence. ' +
        'Tugas Anda membedah keluhan paling kritis dan memisahkan secara tegas antara "Cacat Inti Produk" (kualitas hardware/software/material/fungsi/desain inti) ' +
        'dan "Keluhan Operasional" (kurir, pengiriman, pengemasan, buku panduan, ketersediaan suku cadang, ongkir, CS). ' +
        'Jawab dalam Bahasa Indonesia yang presisi, berbasis bukti kutipan nyata dari ulasan.',
      input:
        `${contextBlock}Ringkasan dari Agen 1 (Kategorisasi & Sentimen):\n${JSON.stringify(agent1Result)}\n\n` +
        'Tugas Anda:\n' +
        '1. Identifikasi dan urutkan TEPAT 5 masalah utama (rank 1 sampai 5) berdasarkan kombinasi frekuensi kemunculan dan tingkat urgensi/dampak fatal terhadap kepuasan serta retur pelanggan.\n' +
        '2. Klasifikasikan setiap masalah sebagai "Cacat Inti Produk" atau "Keluhan Operasional".\n' +
        '3. Hitung frequencyCount (jumlah ulasan nyata yang relevan) dan frequencyPct (persentase terhadap totalReviewsProcessed pada Agen 1).\n' +
        '4. Tentukan urgensi ("Kritis", "Tinggi", "Sedang", atau "Rendah"), hipotesis akar masalah (rootCauseHypothesis), dampak bisnis (businessImpact), kategori terdampak, serta 1-2 kutipan asli ulasan pelanggan sebagai bukti.\n' +
        '5. Sertakan headlineFinding (1 kalimat padat) dan operationalVsProductSummary (2-3 kalimat perbandingan bobot cacat inti produk vs operasional).\n\n' +
        `Data Ulasan Mentah:\n${rawReviews}`,
    });

    res.json({ result });
  } catch (error) {
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/analyze/agent-3', async (req: Request, res: Response) => {
  try {
    const { rawReviews, productContext } = validateReviewsInput(req.body);
    const bodyObj = req.body as { agent1Result?: unknown; agent2Result?: unknown };
    const contextBlock = productContext ? `Konteks Produk & Bisnis:\n${productContext}\n\n` : '';

    const result = await callGeminiJson({
      thinkingLevel: 'low',
      schema: agent3Schema,
      systemInstruction:
        'Anda adalah Agen 3: Competitor & Expectation Gap Analyst dalam tim VoiceOfCustomer Multi-Agent Product Intelligence. ' +
        'Fokus Anda menangkap harapan tersirat, permintaan fitur ("seandainya ada...", "kurangnya cuma...", "kalau bisa...", saran peningkatan), ' +
        'dan peluang diferensiasi dibanding kompetitor berdasarkan suara pelanggan. Jawab dalam Bahasa Indonesia yang strategis dan tajam.',
      input:
        `${contextBlock}Output Agen 1:\n${JSON.stringify(bodyObj?.agent1Result ?? null)}\n\n` +
        `Output Agen 2:\n${JSON.stringify(bodyObj?.agent2Result ?? null)}\n\n` +
        'Tugas Anda:\n' +
        '1. Ringkas posisi pasar saat ini berdasarkan kekuatan yang dirasakan pelanggan (marketPositionSummary) dan daftar 3-4 kekuatan utama produk (perceivedStrengths).\n' +
        '2. Temukan 4 sampai 6 celah harapan pelanggan (expectation gaps) yang nyata dari ulasan (misal permintaan fitur baru, aksesoris, kapasitas, ekosistem, purnajual, opsi layanan).\n' +
        '3. Untuk setiap item, isi:\n' +
        '   - title (judul peluang ringkas)\n' +
        '   - wishPattern (pola kalimat/harapan pelanggan yang tertangkap)\n' +
        '   - customerDemand (deskripsi kebutuhan sebenarnya)\n' +
        '   - differentiationOpportunity (bagaimana fitur/peningkatan ini membedakan produk dari kompetitor)\n' +
        '   - competitorBenchmarkNote (catatan ekspektasi pasar/kompetitor berdasarkan konteks atau ulasan)\n' +
        '   - potentialImpact ("Tinggi", "Sedang", atau "Rendah")\n' +
        '   - estimatedMentions (jumlah ulasan terkait)\n' +
        '   - targetSegment (segmen pengguna yang paling merasakan manfaat)\n' +
        '   - sampleQuotes (1-2 kutipan asli ulasan pelanggan).\n\n' +
        `Data Ulasan Mentah:\n${rawReviews}`,
    });

    res.json({ result });
  } catch (error) {
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/analyze/agent-4', async (req: Request, res: Response) => {
  try {
    const bodyObj = req.body as {
      productContext?: unknown;
      agent1Result?: unknown;
      agent2Result?: unknown;
      agent3Result?: unknown;
    };
    const productContext =
      typeof bodyObj?.productContext === 'string' ? bodyObj.productContext.trim().slice(0, 1500) : '';
    const contextBlock = productContext ? `Konteks Produk & Bisnis:\n${productContext}\n\n` : '';

    if (!bodyObj?.agent1Result || !bodyObj?.agent2Result || !bodyObj?.agent3Result) {
      res.status(400).json({
        error: 'Data output dari Agen 1, Agen 2, dan Agen 3 diperlukan untuk menyusun peta jalan.',
      });
      return;
    }

    const result = await callGeminiJson({
      thinkingLevel: 'medium',
      schema: agent4Schema,
      systemInstruction:
        'Anda adalah Agen 4: Product Roadmap & Action Strategist dalam tim VoiceOfCustomer Multi-Agent Product Intelligence. ' +
        'Anda bertindak sebagai Chief Product Officer sekaligus Growth Strategist yang mengubah temuan Agen 1–3 menjadi peta jalan eksekusi nyata ' +
        'untuk tim Produk, Operasional, dan Pemasaran. Gunakan Bahasa Indonesia bisnis yang lugas, konkret, dan siap dipresentasikan ke pimpinan.',
      input:
        `${contextBlock}Temuan Agen 1 (Kategori & Sentimen):\n${JSON.stringify(bodyObj.agent1Result)}\n\n` +
        `Temuan Agen 2 (5 Keluhan Kritis):\n${JSON.stringify(bodyObj.agent2Result)}\n\n` +
        `Temuan Agen 3 (Celah Harapan & Inovasi):\n${JSON.stringify(bodyObj.agent3Result)}\n\n` +
        'Tugas Anda:\n' +
        '1. Tulis strategicSummary (ringkasan arah strategi 2-3 kalimat) dan thirtyDayPriorityBrief (arahan eksekusi prioritas 30 hari pertama, 2-3 kalimat).\n' +
        '2. Susun 8 sampai 10 inisiatif konkret lintas tim ("Produk", "Operasional", "Pemasaran") yang tersebar realistis di matriks Dampak vs. Kemudahan Eksekusi:\n' +
        '   - "Quick Wins" (impactScore >= 6, easeScore >= 6)\n' +
        '   - "Long-Term Projects" (impactScore >= 6, easeScore < 6)\n' +
        '   - "Taktis/Fill-Ins" (impactScore < 6, easeScore >= 6)\n' +
        '   - "Pantau/Prioritas Rendah" (impactScore < 6, easeScore < 6)\n' +
        '   Pastikan nilai impactScore dan easeScore berada dalam rentang 1 sampai 10 (gunakan variasi angka desimal atau bulat agar titik pada grafik matriks tidak bertumpuk persis). Berikan id singkat seperti "INT-01", timeframe realistis (mis. "Minggu 1–2", "Kuartal 2"), rationale, 2-3 actionSteps spesifik, dan successMetric terukur.\n' +
        '3. Susun 3 materi pesan pemasaran baru (marketingMessages) yang memanfaatkan kekuatan nyata yang disukai pelanggan dan meredam keraguan pasar.\n' +
        '4. Susun 3 panduan jawaban keraguan/keberatan pelanggan (objectionHandlers) untuk tim CS dan halaman produk.',
    });

    res.json({ result });
  } catch (error) {
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, model: MODEL_NAME });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build belum tersedia. Jalankan npm run build terlebih dahulu.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VoiceOfCustomer server berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
