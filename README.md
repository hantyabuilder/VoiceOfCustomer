# VoiceOfCustomer Multi-Agent Product Intelligence

Aplikasi web interaktif (*single-page app*) untuk mengubah kumpulan ulasan pelanggan mentah—dari marketplace, survei, maupun media sosial—menjadi laporan intelijen produk dan peta jalan strategis menggunakan **4 agen AI spesialis berurutan** yang ditenagai oleh **Gemini API** (`@google/genai`).

---

## Ringkasan Fitur Utama

- **Orkestrasi 4 Agen AI Berurutan (Server-Side)**: Setiap agen bekerja secara sekuensial dan meneruskan hasil analisisnya ke agen berikutnya sehingga rekomendasi akhir benar-benar berakar pada bukti suara pelanggan.
- **Panel Input Fleksibel**:
  - Mendukung tempel (*paste*) daftar ulasan teks bebas maupun format CSV.
  - Impor file lokal berformat `.txt` atau `.csv` langsung dari browser.
  - Estimasi jumlah ulasan dan jumlah karakter secara langsung (*real-time*).
  - Kolom opsional **Nama Produk & Konteks Bisnis** untuk mempertajam hasil analisis.
  - Tombol **Muat 30 Contoh Ulasan Mentah** (*KopiLokal BrewPro S2*) untuk langsung mencoba seluruh alur dalam satu klik.
- **Visualisasi Interaktif**:
  - Bar progres 4 tahap agen dengan status nyata (*Menunggu*, *Memproses*, *Selesai*, *Gagal*), waktu eksekusi per tahap, navigasi fokus per agen, serta tombol **Ulangi dari Agen terkait** jika terjadi kegagalan tanpa menghapus hasil tahap sebelumnya.
  - Kartu Ringkasan Wawasan (KPI utama + sorotan *Top Pain Points* & *Quick Wins*).
  - Grafik batang bertumpuk horizontal untuk distribusi sentimen per kategori.
  - Grafik perbandingan **Cacat Inti Produk** vs. **Keluhan Operasional** beserta filter interaktif.
  - **Matriks 2×2 Dampak vs. Kemudahan Eksekusi (SVG interaktif)** untuk mengeksplorasi inisiatif lintas tim dengan inspektor detail.
- **Riwayat Lokal & Ekspor Laporan**:
  - Menyimpan hingga 8 riwayat analisis terakhir secara otomatis di `localStorage` browser.
  - Ekspor laporan lengkap ke **Markdown (`.md`)**, **Teks Biasa (`.txt`)**, atau **Salin Markdown** ke *clipboard*.

---

## Arsitektur 4 Agen AI Spesialis

Seluruh panggilan ke Gemini API dijalankan di sisi server (`server.ts`) menggunakan **Interactions API** (`ai.interactions.create`) dengan model **`gemini-helium`**, *structured JSON output* (`response_format`), dan `store: false` agar input pengguna tidak disimpan di sisi server.

| Tahap | Agen | Endpoint | Level Reasoning | Tugas & Output |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Review Categorizer & Sentiment Tagger** | `POST /api/analyze/agent-1` | `low` | Menghitung ulasan unik, mengelompokkan mention ke 5 kategori (*Kualitas Produk*, *Fitur/Fungsi*, *Harga*, *Pengiriman/Kemasan*, *Layanan CS*), menghitung distribusi sentimen (*Positif*, *Netral*, *Negatif*), serta mengekstrak kutipan perwakilan asli dan catatan kualitas data. |
| **02** | **Pain-Point & Bug Miner** | `POST /api/analyze/agent-2` | `low` | Mengolah ulasan mentah + output Agen 1 untuk memeringkat **5 masalah utama** berdasarkan frekuensi dan urgensi (*Kritis*, *Tinggi*, *Sedang*, *Rendah*), memisahkan **Cacat Inti Produk** vs. **Keluhan Operasional**, serta merumuskan hipotesis akar masalah dan dampak bisnis. |
| **03** | **Competitor & Expectation Gap Analyst** | `POST /api/analyze/agent-3` | `low` | Mengolah ulasan mentah + output Agen 1 & 2 untuk merangkum posisi pasar, kekuatan utama produk, dan **4–6 celah harapan pelanggan** (pola permintaan *"seandainya ada..."*, *"kurangnya cuma..."*), lengkap dengan peluang diferensiasi, catatan kompetitor, dan segmen sasaran. |
| **04** | **Product Roadmap & Action Strategist** | `POST /api/analyze/agent-4` | `medium` | Menyintesis temuan Agen 1–3 menjadi **8–10 inisiatif konkret** lintas tim (*Produk*, *Operasional*, *Pemasaran*) pada matriks 2×2 (*Quick Wins*, *Long-Term Projects*, *Taktis/Fill-Ins*, *Pantau/Prioritas Rendah*), prioritas 30 hari pertama, **3 materi pesan pemasaran baru**, serta **3 panduan menjawab keraguan pelanggan** (*objection handlers*). |

Tersedia pula endpoint pemeriksaan layanan:
- `GET /api/health` — mengembalikan `{ ok: true, model: "gemini-helium" }`.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend**: Node.js (v22+), Express 4, `dotenv`, `tsx`
- **AI SDK**: `@google/genai` (Interactions API dengan `gemini-helium` & JSON Schema validation)
- **Tipografi**: *Plus Jakarta Sans* (display/heading), *DM Sans* (isi/UI), *IBM Plex Mono* (angka tabular & ID)
- **Penyimpanan Lokal**: Browser `localStorage` (kunci `voc_multi_agent_runs_v1`)

---

## Struktur Direktori

```text
├── .env.example                 # Template variabel lingkungan
├── index.html                   # Entry point HTML, metadata, & Google Fonts
├── metadata.json                # Metadata & kapabilitas aplikasi
├── package.json                 # Skrip npm dan daftar dependensi
├── server.ts                    # Server Express + Vite middleware + 4 endpoint Agen Gemini
├── tsconfig.json                # Konfigurasi TypeScript
├── vite.config.ts               # Konfigurasi Vite & Tailwind CSS v4
└── src/
    ├── main.tsx                 # Mount React root
    ├── index.css                # Import Tailwind v4, token font, & utilitas global
    ├── App.tsx                  # Orkestrator pipeline 4 agen, state, & layout utama
    ├── types/
    │   └── analysis.ts          # Definisi tipe TypeScript untuk hasil agen & riwayat
    ├── data/
    │   └── sampleReviews.ts     # 30 contoh ulasan pelanggan Bahasa Indonesia & konteks sampel
    ├── utils/
    │   └── exportReport.ts      # Estimator baris ulasan, formatter durasi, & eksportir MD/TXT
    └── components/
        ├── InputPanel.tsx           # Form input ulasan, impor CSV/TXT, sampel, & riwayat lokal
        ├── AgentPipelineBar.tsx     # Visualisasi 4 tahap agen, tab filter, & tombol retry
        ├── InsightSummaryCards.tsx  # Strip KPI & kartu sorotan Top Pain Points / Quick Wins
        ├── Agent1Report.tsx         # Laporan & tabel grafik sentimen bertumpuk + filter kutipan
        ├── Agent2Report.tsx         # Laporan Top 5 keluhan kritis & filter Produk vs Operasional
        ├── Agent3Report.tsx         # Laporan posisi pasar, kekuatan, & celah harapan pelanggan
        ├── Agent4Report.tsx         # Matriks 2×2 SVG interaktif, tabel roadmap, & materi pemasaran
        └── ExportBar.tsx            # Aksi Salin Markdown, Unduh TXT, & Unduh Markdown
```

---

## Variabel Lingkungan

Salin `.env.example` menjadi `.env` dan isi nilai yang diperlukan:

| Variabel | Wajib | Keterangan |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Ya | Kunci Gemini API yang diakses secara eksklusif di sisi server (`server.ts`). Jangan pernah mengekspos kunci ini ke browser. |
| `PORT` | Tidak | Port server HTTP (bawaan: `3000`). |
| `NODE_ENV` | Tidak | Atur ke `production` untuk menyajikan hasil build statis dari folder `dist/`. |
| `APP_URL` | Tidak | URL publik tempat aplikasi di-host. |

---

## Cara Menjalankan secara Lokal

1. **Instal dependensi**
   ```bash
   npm install
   ```

2. **Siapkan variabel lingkungan**
   ```bash
   cp .env.example .env
   ```
   Lalu masukkan `GEMINI_API_KEY` Anda ke dalam file `.env`.

3. **Jalankan mode pengembangan**
   ```bash
   npm run dev
   ```
   Server Express + Vite berjalan di `http://localhost:3000`.

4. **Build dan jalankan mode produksi**
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

5. **Pemeriksaan tipe TypeScript**
   ```bash
   npm run lint
   ```

---

## Alur Penggunaan

1. Isi kolom **Nama Produk & Konteks Bisnis** (opsional) agar analisis agen lebih kontekstual.
2. Tempelkan ulasan pelanggan ke area teks, impor file `.csv`/`.txt`, atau klik **Muat 30 Contoh Ulasan Mentah**.
3. Klik **Jalankan 4 Agen Analisis**. Hasil dari Agen 01 hingga Agen 04 akan muncul secara bertahap begitu setiap agen selesai memproses.
4. Gunakan tab **Semua Tahap** atau nomor tahap (`01`–`04`) untuk memfokuskan tampilan. Manfaatkan filter sentimen (Agen 01), filter *Cacat Inti Produk* vs. *Keluhan Operasional* (Agen 02), serta titik interaktif pada matriks 2×2 dan filter tim/kuadran (Agen 04).
5. Ekspor hasil lengkap melalui panel bawah (**Salin Markdown**, **Unduh TXT**, **Unduh Markdown**) atau tombol **Ekspor Laporan** di bilah navigasi atas.

---

## Validasi & Penanganan Error

- **Batas Input**: Minimal 15 karakter dan maksimal 180.000 karakter per analisis.
- **Retry Otomatis di Server**: Panggilan ke Gemini API mencoba ulang (*exponential backoff*) untuk gangguan sementara seperti HTTP `429`, `500`, `502`, `503`, dan `504`.
- **Pesan Error Informatif**: Kegagalan konfigurasi kunci API (`400`/`403`), batas kuota (`429`), atau model tidak ditemukan (`404`) dikembalikan dalam pesan Bahasa Indonesia yang jelas tanpa mengganti output dengan data tiruan.
- **Pemulihan Tahap di UI**: Jika salah satu agen gagal (misalnya Agen 03), hasil Agen 01 & 02 tetap tersimpan dan pengguna dapat menekan tombol **Ulangi dari Agen 03**.
- **Privasi Data Lokal**: Riwayat analisis hanya disimpan di `localStorage` browser pengguna dan dapat dihapus per item maupun dibersihkan seluruhnya lewat tombol **Bersihkan Form & Hasil**.

---

## Catatan Desain & Aksesibilitas

- Seluruh angka statistik menggunakan `tabular-nums` (*IBM Plex Mono*) agar sejajar rapi secara vertikal.
- Indikator status semantik (sentimen, urgensi, kuadran, dan tahap agen) selalu dipadukan dengan label teks eksplisit—tidak hanya mengandalkan warna.
- Mendukung navigasi keyboard dengan *focus ring* yang jelas serta menghormati preferensi sistem `prefers-reduced-motion`.
