import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type {
  AgentErrorMap,
  AgentId,
  AgentStateMap,
  AgentTimingMap,
} from '../types/analysis';
import { formatDuration } from '../utils/exportReport';

export interface PipelineStepDef {
  id: AgentId;
  index: string;
  shortTitle: string;
  roleTitle: string;
  brief: string;
}

export const PIPELINE_STEPS: PipelineStepDef[] = [
  {
    id: 'agent1',
    index: '01',
    shortTitle: 'Kategori & Sentimen',
    roleTitle: 'Review Categorizer & Sentiment Tagger',
    brief: 'Kelompokkan 5 kategori dan distribusi sentimen.',
  },
  {
    id: 'agent2',
    index: '02',
    shortTitle: 'Keluhan Kritis',
    roleTitle: 'Pain-Point & Bug Miner',
    brief: 'Peringkat 5 masalah utama: cacat produk vs operasional.',
  },
  {
    id: 'agent3',
    index: '03',
    shortTitle: 'Celah Harapan',
    roleTitle: 'Competitor & Expectation Gap Analyst',
    brief: 'Tangkap permintaan fitur & peluang diferensiasi.',
  },
  {
    id: 'agent4',
    index: '04',
    shortTitle: 'Peta Jalan Produk',
    roleTitle: 'Product Roadmap & Action Strategist',
    brief: 'Matriks Dampak vs Kemudahan & pesan pemasaran.',
  },
];

interface AgentPipelineBarProps {
  statuses: AgentStateMap;
  timings: AgentTimingMap;
  errors: AgentErrorMap;
  activeTab: 'all' | AgentId;
  onSelectTab: (tab: 'all' | AgentId) => void;
  onRetryFromAgent: (agentId: AgentId) => void;
  isRunning: boolean;
}

export function AgentPipelineBar({
  statuses,
  timings,
  errors,
  activeTab,
  onSelectTab,
  onRetryFromAgent,
  isRunning,
}: AgentPipelineBarProps) {
  const firstErrorStep = PIPELINE_STEPS.find((step) => statuses[step.id] === 'error');

  return (
    <section
      id="alur-agen"
      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Alur Kerja 4 Agen Spesialis
        </h2>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onSelectTab('all')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Tahap
          </button>
          {PIPELINE_STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              disabled={statuses[step.id] === 'idle'}
              onClick={() => onSelectTab(step.id)}
              className={`hidden sm:inline-flex px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                activeTab === step.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {step.index}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {PIPELINE_STEPS.map((step) => {
          const status = statuses[step.id];
          const elapsed = timings[step.id];
          const isSelected = activeTab === step.id;

          const containerStyle =
            status === 'error'
              ? 'border-red-200 bg-red-50/50'
              : status === 'running'
                ? 'border-blue-300 bg-blue-50/50'
                : status === 'completed'
                  ? isSelected
                    ? 'border-blue-600 bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                  : 'border-slate-200 bg-slate-50/60';

          const statusText =
            status === 'completed'
              ? 'Selesai'
              : status === 'running'
                ? 'Memproses'
                : status === 'error'
                  ? 'Gagal'
                  : 'Menunggu';

          const statusColor =
            status === 'completed'
              ? 'text-emerald-700'
              : status === 'running'
                ? 'text-blue-700'
                : status === 'error'
                  ? 'text-red-700'
                  : 'text-slate-500';

          return (
            <button
              key={step.id}
              type="button"
              disabled={status === 'idle' && activeTab !== step.id}
              onClick={() => onSelectTab(isSelected ? 'all' : step.id)}
              className={`text-left rounded-lg border p-3.5 transition-colors flex flex-col justify-between gap-3 cursor-pointer disabled:cursor-default ${containerStyle}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {step.index}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${statusColor}`}
                >
                  {status === 'completed' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  {status === 'running' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {status === 'error' && (
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {status === 'idle' && <Clock className="w-3.5 h-3.5" aria-hidden="true" />}
                  {statusText}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  {step.shortTitle}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {step.brief}
                </p>
              </div>

              <div className="text-[11px] text-slate-500 font-mono tabular-nums min-h-[16px]">
                {elapsed ? `Waktu: ${formatDuration(elapsed)}` : status === 'running' ? 'Menyusun analisis...' : 'Siap dijalankan'}
              </div>
            </button>
          );
        })}
      </div>

      {firstErrorStep && errors[firstErrorStep.id] && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-red-900">
            <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Agen {firstErrorStep.index} ({firstErrorStep.shortTitle}) gagal dijalankan
              </p>
              <p className="text-xs text-red-800 mt-0.5">
                {errors[firstErrorStep.id]}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => onRetryFromAgent(firstErrorStep.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-100/60 text-red-900 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Ulangi dari Agen {firstErrorStep.index}
          </button>
        </div>
      )}
    </section>
  );
}
