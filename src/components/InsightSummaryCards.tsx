import { ArrowRight } from 'lucide-react';
import type {
  Agent1Result,
  Agent2Result,
  Agent4Result,
  AgentId,
} from '../types/analysis';

interface InsightSummaryCardsProps {
  agent1: Agent1Result | null;
  agent2: Agent2Result | null;
  agent4: Agent4Result | null;
  onJumpToAgent: (agentId: AgentId) => void;
}

export function InsightSummaryCards({
  agent1,
  agent2,
  agent4,
  onJumpToAgent,
}: InsightSummaryCardsProps) {
  if (!agent1 && !agent2 && !agent4) return null;

  const topPains = agent2?.topPainPoints.slice(0, 3) ?? [];
  const quickWins =
    agent4?.initiatives.filter((item) => item.quadrant === 'Quick Wins').slice(0, 3) ?? [];

  const totalQuickWins =
    agent4?.initiatives.filter((item) => item.quadrant === 'Quick Wins').length ?? 0;

  return (
    <section
      id="ringkasan"
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        <div className="p-4 lg:p-5 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Ulasan Diproses</span>
          <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {agent1 ? agent1.totalReviewsProcessed : '—'}
          </span>
          <span className="text-[11px] text-slate-500 truncate">
            {agent1 ? `Dominan: ${agent1.dominantCategory}` : 'Menunggu Agen 01'}
          </span>
        </div>

        <div className="p-4 lg:p-5 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Sentimen Positif</span>
          <span className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {agent1 ? `${agent1.overallSentiment.positivePct.toFixed(0)}%` : '—'}
          </span>
          <span className="text-[11px] text-slate-500 font-mono tabular-nums">
            {agent1
              ? `${agent1.overallSentiment.negativePct.toFixed(0)}% negatif · ${agent1.overallSentiment.neutralPct.toFixed(0)}% netral`
              : 'Menunggu Agen 01'}
          </span>
        </div>

        <div className="p-4 lg:p-5 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Keluhan Kritis</span>
          <span className="font-mono text-2xl font-semibold text-red-700 tabular-nums">
            {agent2
              ? agent2.topPainPoints.filter(
                  (p) => p.urgency === 'Kritis' || p.urgency === 'Tinggi'
                ).length
              : '—'}
          </span>
          <span className="text-[11px] text-slate-500 font-mono tabular-nums">
            {agent2
              ? `${agent2.coreProductDefectCount} produk · ${agent2.operationalIssueCount} operasional`
              : 'Menunggu Agen 02'}
          </span>
        </div>

        <div className="p-4 lg:p-5 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Quick Wins</span>
          <span className="font-mono text-2xl font-semibold text-blue-700 tabular-nums">
            {agent4 ? totalQuickWins : '—'}
          </span>
          <span className="text-[11px] text-slate-500 font-mono tabular-nums">
            {agent4 ? `dari ${agent4.initiatives.length} inisiatif` : 'Menunggu Agen 04'}
          </span>
        </div>
      </div>

      {(topPains.length > 0 || quickWins.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Top Pain Points
                </h3>
                {agent2 && (
                  <button
                    type="button"
                    onClick={() => onJumpToAgent('agent2')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Detail
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {topPains.length > 0 ? (
                <ul className="flex flex-col divide-y divide-slate-100">
                  {topPains.map((item) => (
                    <li key={item.rank} className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 leading-snug">
                          {item.rank}. {item.title}
                        </p>
                        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                          {item.frequencyCount}x
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        <span
                          className={
                            item.urgency === 'Kritis' || item.urgency === 'Tinggi'
                              ? 'text-red-700 font-medium'
                              : 'text-amber-700 font-medium'
                          }
                        >
                          {item.urgency}
                        </span>
                        {' · '}
                        {item.domain}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 py-4">
                  Menunggu Agen 02 menyelesaikan analisis keluhan kritis.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Quick Wins Prioritas
                </h3>
                {agent4 && (
                  <button
                    type="button"
                    onClick={() => onJumpToAgent('agent4')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Peta Jalan
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {quickWins.length > 0 ? (
                <ul className="flex flex-col divide-y divide-slate-100">
                  {quickWins.map((init) => (
                    <li key={init.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 leading-snug">
                          {init.title}
                        </p>
                        <span className="font-mono text-xs text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                          {init.timeframe}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        <span className="text-slate-700 font-medium">Tim {init.owner}</span>
                        {' · '}
                        Dampak {init.impactScore}/10
                        {' · '}
                        Kemudahan {init.easeScore}/10
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 py-4">
                  Menunggu Agen 04 menyusun inisiatif Quick Wins.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
