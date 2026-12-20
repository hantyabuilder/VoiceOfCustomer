import { useState } from 'react';
import type { Agent2Result, IssueDomain, UrgencyLevel } from '../types/analysis';

interface Agent2ReportProps {
  data: Agent2Result;
}

export function Agent2Report({ data }: Agent2ReportProps) {
  const [domainFilter, setDomainFilter] = useState<'Semua' | IssueDomain>('Semua');

  const totalTyped = Math.max(1, data.coreProductDefectCount + data.operationalIssueCount);
  const productPct = (data.coreProductDefectCount / totalTyped) * 100;
  const opsPct = (data.operationalIssueCount / totalTyped) * 100;

  const filteredIssues =
    domainFilter === 'Semua'
      ? data.topPainPoints
      : data.topPainPoints.filter((item) => item.domain === domainFilter);

  const urgencyColor = (urgency: UrgencyLevel) => {
    if (urgency === 'Kritis') return 'text-red-700 font-semibold';
    if (urgency === 'Tinggi') return 'text-red-600 font-medium';
    if (urgency === 'Sedang') return 'text-amber-700 font-medium';
    return 'text-slate-600 font-medium';
  };

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500">
            Agen 02 · Pain-Point & Bug Miner
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Peringkat 5 Keluhan Kritis Utama
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
          {data.coreProductDefectCount} produk · {data.operationalIssueCount} operasional
        </span>
      </header>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-slate-900 leading-relaxed max-w-[75ch]">
          {data.headlineFinding}
        </p>
        <p className="text-sm text-slate-600 leading-relaxed max-w-[75ch]">
          {data.operationalVsProductSummary}
        </p>
      </div>

      {/* Product Defect vs Operational Split Bar */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-lg p-4 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-800">
            Pemisahan Cacat Inti Produk vs. Keluhan Operasional
          </span>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className="text-red-700">
              Cacat Produk: {data.coreProductDefectCount} ({productPct.toFixed(0)}%)
            </span>
            <span className="text-slate-700">
              Operasional: {data.operationalIssueCount} ({opsPct.toFixed(0)}%)
            </span>
          </div>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200">
          <div
            className="bg-red-600 h-full transition-all duration-300"
            style={{ width: `${productPct}%` }}
          />
          <div
            className="bg-slate-600 h-full transition-all duration-300"
            style={{ width: `${opsPct}%` }}
          />
        </div>
      </div>

      {/* Interactive Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-slate-900">
          Daftar Prioritas Masalah
        </h4>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['Semua', 'Cacat Inti Produk', 'Keluhan Operasional'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDomainFilter(tab)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                domainFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredIssues.length > 0 ? (
        <div className="divide-y divide-slate-200/80">
          {filteredIssues.map((issue) => (
            <div key={issue.rank} className="py-5 first:pt-1 last:pb-0 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <h5 className="text-base font-semibold text-slate-900 leading-snug">
                    {issue.rank}. {issue.title}
                  </h5>
                  <p className="text-xs text-slate-500">
                    <span className={urgencyColor(issue.urgency)}>
                      Urgensi {issue.urgency}
                    </span>
                    {' · '}
                    <span
                      className={
                        issue.domain === 'Cacat Inti Produk'
                          ? 'text-red-700'
                          : 'text-slate-700'
                      }
                    >
                      {issue.domain}
                    </span>
                    {' · '}
                    <span>{issue.affectedCategory}</span>
                  </p>
                </div>
                <div className="text-left sm:text-right font-mono tabular-nums shrink-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {issue.frequencyCount} ulasan
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {issue.frequencyPct.toFixed(1)}% dari total
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-slate-500">Hipotesis Akar Masalah</span>
                  <p className="text-slate-700">{issue.rootCauseHypothesis}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-slate-500">Dampak Bisnis</span>
                  <p className="text-slate-700">{issue.businessImpact}</p>
                </div>
              </div>

              {issue.sampleQuotes.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  {issue.sampleQuotes.map((quote, idx) => (
                    <p
                      key={idx}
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
      ) : (
        <p className="text-sm text-slate-500 py-6 text-center">
          Tidak ada masalah dalam kategori filter “{domainFilter}”.
        </p>
      )}
    </article>
  );
}
