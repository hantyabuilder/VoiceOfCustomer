import { useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import type {
  Agent1Result,
  Agent2Result,
  Agent3Result,
  Agent4Result,
} from '../types/analysis';
import {
  buildMarkdownReport,
  buildPlainTextReport,
  triggerFileDownload,
} from '../utils/exportReport';

interface ExportBarProps {
  productContext: string;
  generatedAt: string;
  agent1: Agent1Result | null;
  agent2: Agent2Result | null;
  agent3: Agent3Result | null;
  agent4: Agent4Result | null;
}

export function ExportBar({
  productContext,
  generatedAt,
  agent1,
  agent2,
  agent3,
  agent4,
}: ExportBarProps) {
  const [copied, setCopied] = useState(false);

  if (!agent1 && !agent2 && !agent3 && !agent4) return null;

  const slugBase =
    productContext
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 36) || 'laporan-voiceofcustomer';

  const dateStamp = new Date(generatedAt).toISOString().slice(0, 10);
  const payload = { productContext, generatedAt, agent1, agent2, agent3, agent4 };

  const handleDownloadMd = () => {
    const md = buildMarkdownReport(payload);
    triggerFileDownload(md, `${slugBase}-${dateStamp}.md`, 'text/markdown;charset=utf-8');
  };

  const handleDownloadTxt = () => {
    const txt = buildPlainTextReport(payload);
    triggerFileDownload(txt, `${slugBase}-${dateStamp}.txt`, 'text/plain;charset=utf-8');
  };

  const handleCopyMd = async () => {
    const md = buildMarkdownReport(payload);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = md;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="ekspor-laporan"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-slate-900">
          Ekspor Laporan Strategis
        </h3>
        <p className="text-xs text-slate-600">
          Simpan seluruh hasil analisis agen, kutipan bukti, matriks prioritas, dan salinan pesan pemasaran.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCopyMd}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              Disalin
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Salin Markdown
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadTxt}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          Unduh TXT
        </button>

        <button
          type="button"
          onClick={handleDownloadMd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Unduh Markdown
        </button>
      </div>
    </section>
  );
}
