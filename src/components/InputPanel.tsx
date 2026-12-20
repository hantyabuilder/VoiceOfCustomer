import { useRef } from 'react';
import {
  FileText,
  History,
  Play,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AnalysisRunRecord } from '../types/analysis';
import { estimateReviewCount } from '../utils/exportReport';

interface InputPanelProps {
  productContext: string;
  rawReviews: string;
  isRunning: boolean;
  hasAnyResult: boolean;
  savedRuns: AnalysisRunRecord[];
  activeRunId: string | null;
  onChangeProductContext: (value: string) => void;
  onChangeRawReviews: (value: string) => void;
  onLoadSample: () => void;
  onRunAnalysis: () => void;
  onReset: () => void;
  onSelectSavedRun: (run: AnalysisRunRecord) => void;
  onDeleteSavedRun: (id: string) => void;
}

export function InputPanel({
  productContext,
  rawReviews,
  isRunning,
  hasAnyResult,
  savedRuns,
  activeRunId,
  onChangeProductContext,
  onChangeRawReviews,
  onLoadSample,
  onRunAnalysis,
  onReset,
  onSelectSavedRun,
  onDeleteSavedRun,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const estimatedCount = estimateReviewCount(rawReviews);
  const charCount = rawReviews.length;
  const canSubmit = rawReviews.trim().length >= 15 && !isRunning;

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content) {
        onChangeRawReviews(content.slice(0, 180_000));
      }
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  };

  return (
    <section
      id="input-data"
      className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Panel Input Ulasan
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Tempelkan daftar ulasan teks bebas atau data CSV dari marketplace, survei, atau media sosial.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="product-context"
          className="text-xs font-medium text-slate-700"
        >
          Nama Produk & Konteks Bisnis (Opsional)
        </label>
        <input
          id="product-context"
          type="text"
          value={productContext}
          disabled={isRunning}
          onChange={(e) => onChangeProductContext(e.target.value)}
          placeholder="Contoh: KopiLokal BrewPro S2 — mesin espresso rumahan Rp 2,49 jt"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:border-blue-600 disabled:opacity-60"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="raw-reviews"
            className="text-xs font-medium text-slate-700"
          >
            Kumpulan Ulasan Pelanggan Mentah
          </label>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              ~{estimatedCount} ulasan
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {charCount.toLocaleString('id-ID')} kar.
            </span>
          </div>
        </div>

        <textarea
          id="raw-reviews"
          rows={11}
          value={rawReviews}
          disabled={isRunning}
          onChange={(e) => onChangeRawReviews(e.target.value)}
          placeholder={
            'Tempelkan ulasan baris demi baris atau format CSV di sini.\n\nContoh:\n1. Pengiriman cepat dan crema kopi tebal sekali.\n2. Setelah 2 minggu suara pompa mulai kasar dan bergetar.'
          }
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed resize-y min-h-[220px] transition-colors focus:bg-white focus:border-blue-600 disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={isRunning}
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Muat 30 Contoh Ulasan Mentah
          </button>

          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              disabled={isRunning}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Impor CSV/TXT
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={onRunAnalysis}
          disabled={!canSubmit}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-500 text-white px-4 py-3 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          {isRunning
            ? 'Menjalankan 4 Agen Berurutan...'
            : 'Jalankan 4 Agen Analisis'}
        </button>

        {(rawReviews.trim().length > 0 || hasAnyResult) && !isRunning && (
          <button
            type="button"
            onClick={onReset}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Bersihkan Form & Hasil
          </button>
        )}
      </div>

      {savedRuns.length > 0 && (
        <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <History className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            Riwayat Analisis Lokal
          </div>
          <div className="flex flex-col divide-y divide-slate-100">
            {savedRuns.slice(0, 4).map((run) => {
              const isSelected = run.id === activeRunId;
              const label =
                run.productContext.trim().slice(0, 42) || 'Analisis Ulasan Tanpa Judul';
              const dateText = new Date(run.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
              });
              return (
                <div
                  key={run.id}
                  className={`flex items-center justify-between gap-2 py-2.5 px-2 -mx-2 rounded-md transition-colors ${
                    isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => onSelectSavedRun(run)}
                    className="flex-1 text-left min-w-0 cursor-pointer disabled:opacity-60"
                  >
                    <p
                      className={`text-xs font-medium truncate ${
                        isSelected ? 'text-blue-800' : 'text-slate-800'
                      }`}
                    >
                      {label}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {dateText} · {run.agent1?.totalReviewsProcessed ?? run.reviewCountEstimate} ulasan
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={isRunning}
                    aria-label={`Hapus riwayat ${label}`}
                    onClick={() => onDeleteSavedRun(run.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
