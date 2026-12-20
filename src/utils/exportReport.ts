import type {
  Agent1Result,
  Agent2Result,
  Agent3Result,
  Agent4Result,
} from '../types/analysis';

export function estimateReviewCount(rawText: string): number {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 6);

  if (lines.length === 0) return 0;

  // Detect probable CSV header line
  const firstLine = lines[0];
  const looksLikeCsvHeader =
    /(,|;|\t)/.test(firstLine) &&
    /^(id|no|tanggal|date|rating|skor|score|review|ulasan|komentar|comment|nama|name|user|produk)/i.test(
      firstLine.replace(/^["']/, '')
    );

  return Math.max(1, looksLikeCsvHeader ? lines.length - 1 : lines.length);
}

export function formatDuration(ms?: number): string {
  if (!ms || ms <= 0) return '';
  if (ms < 1000) return `${Math.round(ms)} md`;
  return `${(ms / 1000).toFixed(1)} dtk`;
}

export interface ExportPayload {
  productContext: string;
  generatedAt: string;
  agent1: Agent1Result | null;
  agent2: Agent2Result | null;
  agent3: Agent3Result | null;
  agent4: Agent4Result | null;
}

export function buildMarkdownReport(data: ExportPayload): string {
  const lines: string[] = [];
  const dateLabel = new Date(data.generatedAt).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  lines.push('# Laporan VoiceOfCustomer Multi-Agent Product Intelligence');
  lines.push('');
  lines.push(`- **Tanggal Analisis:** ${dateLabel}`);
  lines.push(
    `- **Konteks Produk:** ${data.productContext.trim() || 'Tidak ditentukan (disimpulkan dari ulasan)'}`
  );
  if (data.agent1) {
    lines.push(`- **Total Ulasan Diproses:** ${data.agent1.totalReviewsProcessed} ulasan`);
    lines.push(
      `- **Distribusi Sentimen:** Positif ${data.agent1.overallSentiment.positivePct.toFixed(1)}% · Netral ${data.agent1.overallSentiment.neutralPct.toFixed(1)}% · Negatif ${data.agent1.overallSentiment.negativePct.toFixed(1)}%`
    );
  }
  lines.push('');

  if (data.agent1) {
    lines.push('---');
    lines.push('');
    lines.push('## 1. Agen 1: Kategorisasi & Sentimen');
    lines.push('');
    lines.push(data.agent1.executiveSummary);
    lines.push('');
    lines.push('| Kategori | Total Mention | Positif | Netral | Negatif |');
    lines.push('| :--- | ---: | ---: | ---: | ---: |');
    for (const cat of data.agent1.categories) {
      lines.push(
        `| ${cat.category} | ${cat.totalMentions} | ${cat.positive} | ${cat.neutral} | ${cat.negative} |`
      );
    }
    lines.push('');
    for (const cat of data.agent1.categories) {
      lines.push(`### ${cat.category}`);
      lines.push(cat.summary);
      for (const quote of cat.quotes) {
        lines.push(`- **[${quote.sentiment}]** "${quote.text}"`);
      }
      lines.push('');
    }
    if (data.agent1.dataNotes) {
      lines.push(`> **Catatan Data:** ${data.agent1.dataNotes}`);
      lines.push('');
    }
  }

  if (data.agent2) {
    lines.push('---');
    lines.push('');
    lines.push('## 2. Agen 2: Penambang Keluhan Kritis (Top 5 Masalah)');
    lines.push('');
    lines.push(`**Temuan Utama:** ${data.agent2.headlineFinding}`);
    lines.push('');
    lines.push(data.agent2.operationalVsProductSummary);
    lines.push('');
    for (const item of data.agent2.topPainPoints) {
      lines.push(`### ${item.rank}. ${item.title}`);
      lines.push(
        `- **Jenis:** ${item.domain} | **Urgensi:** ${item.urgency} | **Frekuensi:** ${item.frequencyCount} ulasan (${item.frequencyPct.toFixed(1)}%) | **Kategori:** ${item.affectedCategory}`
      );
      lines.push(`- **Hipotesis Akar Masalah:** ${item.rootCauseHypothesis}`);
      lines.push(`- **Dampak Bisnis:** ${item.businessImpact}`);
      for (const q of item.sampleQuotes) {
        lines.push(`  - "${q}"`);
      }
      lines.push('');
    }
  }

  if (data.agent3) {
    lines.push('---');
    lines.push('');
    lines.push('## 3. Agen 3: Analis Celah Harapan & Diferensiasi');
    lines.push('');
    lines.push(data.agent3.marketPositionSummary);
    lines.push('');
    if (data.agent3.perceivedStrengths.length > 0) {
      lines.push('### Kekuatan yang Diapresiasi Pelanggan');
      for (const strength of data.agent3.perceivedStrengths) {
        lines.push(`- ${strength}`);
      }
      lines.push('');
    }
    lines.push('### Daftar Peluang Inovasi & Ekspektasi yang Belum Terpenuhi');
    lines.push('');
    for (const gap of data.agent3.gaps) {
      lines.push(`#### ${gap.title} (Dampak: ${gap.potentialImpact} · ~${gap.estimatedMentions} ulasan)`);
      lines.push(`- **Pola Permintaan:** ${gap.wishPattern}`);
      lines.push(`- **Kebutuhan Pelanggan:** ${gap.customerDemand}`);
      lines.push(`- **Peluang Diferensiasi:** ${gap.differentiationOpportunity}`);
      lines.push(`- **Pembanding Kompetitor:** ${gap.competitorBenchmarkNote}`);
      lines.push(`- **Segmen Sasaran:** ${gap.targetSegment}`);
      for (const q of gap.sampleQuotes) {
        lines.push(`  - "${q}"`);
      }
      lines.push('');
    }
  }

  if (data.agent4) {
    lines.push('---');
    lines.push('');
    lines.push('## 4. Agen 4: Peta Jalan Produk & Strategi Aksi');
    lines.push('');
    lines.push(data.agent4.strategicSummary);
    lines.push('');
    lines.push(`> **Prioritas 30 Hari Pertama:** ${data.agent4.thirtyDayPriorityBrief}`);
    lines.push('');
    lines.push('### Matriks Inisiatif (Dampak vs. Kemudahan Eksekusi)');
    lines.push('');
    lines.push('| ID | Inisiatif | Kuadran | Tim | Dampak | Kemudahan | Target Waktu |');
    lines.push('| :--- | :--- | :--- | :--- | ---: | ---: | :--- |');
    for (const init of data.agent4.initiatives) {
      lines.push(
        `| ${init.id} | ${init.title} | ${init.quadrant} | ${init.owner} | ${init.impactScore}/10 | ${init.easeScore}/10 | ${init.timeframe} |`
      );
    }
    lines.push('');
    for (const init of data.agent4.initiatives) {
      lines.push(`#### ${init.id} — ${init.title}`);
      lines.push(`- **Kuadran:** ${init.quadrant} | **Penanggung Jawab:** ${init.owner} | **Estimasi:** ${init.timeframe}`);
      lines.push(`- **Alasan Strategis:** ${init.rationale}`);
      lines.push(`- **Langkah Eksekusi:**`);
      for (const step of init.actionSteps) {
        lines.push(`  - ${step}`);
      }
      lines.push(`- **Indikator Keberhasilan:** ${init.successMetric}`);
      lines.push('');
    }

    lines.push('### Materi Pesan Pemasaran Baru');
    lines.push('');
    for (const msg of data.agent4.marketingMessages) {
      lines.push(`#### ${msg.angle}`);
      lines.push(`- **Headline:** ${msg.headline}`);
      lines.push(`- **Salinan Pesan:** ${msg.bodyCopy}`);
      lines.push(`- **Audiens:** ${msg.targetAudience}`);
      lines.push(`- **Bukti Pendukung:** ${msg.proofPoint}`);
      lines.push('');
    }

    if (data.agent4.objectionHandlers.length > 0) {
      lines.push('### Panduan Menjawab Keraguan Pelanggan');
      lines.push('');
      for (const obj of data.agent4.objectionHandlers) {
        lines.push(`- **Keraguan:** ${obj.customerConcern}`);
        lines.push(`  - **Jawaban Disarankan:** ${obj.recommendedResponse}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim() + '\n';
}

export function buildPlainTextReport(data: ExportPayload): string {
  return buildMarkdownReport(data)
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/^>\s*/gm, '')
    .replace(/\| :--- \|.*?$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
