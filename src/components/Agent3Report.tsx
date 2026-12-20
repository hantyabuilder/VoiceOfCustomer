import type { Agent3Result, ImpactLevel } from '../types/analysis';

interface Agent3ReportProps {
  data: Agent3Result;
}

export function Agent3Report({ data }: Agent3ReportProps) {
  const impactTextClass = (impact: ImpactLevel) => {
    if (impact === 'Tinggi') return 'text-blue-700 font-semibold';
    if (impact === 'Sedang') return 'text-amber-700 font-medium';
    return 'text-slate-600 font-medium';
  };

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500">
            Agen 03 · Competitor & Expectation Gap Analyst
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Celah Harapan & Peluang Diferensiasi
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
          {data.gaps.length} peluang teridentifikasi
        </span>
      </header>

      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
          {data.marketPositionSummary}
        </p>

        {data.perceivedStrengths.length > 0 && (
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-lg p-4 flex flex-col gap-2">
            <h4 className="text-xs font-semibold text-slate-800">
              Kekuatan Utama yang Sudah Diakui Pelanggan
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-700 leading-relaxed">
              {data.perceivedStrengths.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-slate-400 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-col divide-y divide-slate-200/80">
        {data.gaps.map((gap, idx) => (
          <div key={idx} className="py-5 first:pt-2 last:pb-0 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="flex flex-col gap-1">
                <h4 className="text-base font-semibold text-slate-900 leading-snug">
                  {gap.title}
                </h4>
                <p className="text-xs text-slate-500">
                  <span className={impactTextClass(gap.potentialImpact)}>
                    Dampak {gap.potentialImpact}
                  </span>
                  {' · '}
                  <span>Segmen: {gap.targetSegment}</span>
                  {' · '}
                  <span className="font-mono tabular-nums">
                    ~{gap.estimatedMentions} ulasan
                  </span>
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              <span className="font-medium text-slate-800">Pola harapan pelanggan: </span>
              {gap.wishPattern}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-500">Kebutuhan Sebenarnya</span>
                <p className="text-slate-700">{gap.customerDemand}</p>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-500">Peluang Diferensiasi</span>
                <p className="text-slate-700">{gap.differentiationOpportunity}</p>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-500">Catatan Kompetitor</span>
                <p className="text-slate-700">{gap.competitorBenchmarkNote}</p>
              </div>
            </div>

            {gap.sampleQuotes.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {gap.sampleQuotes.map((quote, qIdx) => (
                  <p
                    key={qIdx}
                    className="text-xs text-slate-600 bg-slate-50/80 border border-slate-200/70 rounded-lg px-3.5 py-2 leading-relaxed"
                  >
                    “{quote}”
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </article>
  );
}
