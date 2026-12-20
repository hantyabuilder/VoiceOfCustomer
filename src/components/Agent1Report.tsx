import { useState } from 'react';
import type { Agent1Result, SentimentLabel } from '../types/analysis';

interface Agent1ReportProps {
  data: Agent1Result;
}

export function Agent1Report({ data }: Agent1ReportProps) {
  const [sentimentFilter, setSentimentFilter] = useState<'Semua' | SentimentLabel>('Semua');

  const maxTotal = Math.max(
    1,
    ...data.categories.map((c) => Math.max(c.totalMentions, c.positive + c.neutral + c.negative))
  );

  const sentimentTextClass = (s: SentimentLabel) =>
    s === 'Positif'
      ? 'text-emerald-700'
      : s === 'Negatif'
        ? 'text-red-700'
        : 'text-amber-700';

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500 tabular-nums">
            Agen 01 · Review Categorizer & Sentiment Tagger
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Kategorisasi & Distribusi Sentimen
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
          {data.totalReviewsProcessed} ulasan unik
        </span>
      </header>

      <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
        {data.executiveSummary}
      </p>

      {/* Overall Sentiment Distribution Bar */}
      <div className="flex flex-col gap-2.5 bg-slate-50/80 border border-slate-200/80 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-800">Distribusi Sentimen Keseluruhan</span>
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
            <span className="text-emerald-700">
              Positif {data.overallSentiment.positiveCount} ({data.overallSentiment.positivePct.toFixed(1)}%)
            </span>
            <span className="text-amber-700">
              Netral {data.overallSentiment.neutralCount} ({data.overallSentiment.neutralPct.toFixed(1)}%)
            </span>
            <span className="text-red-700">
              Negatif {data.overallSentiment.negativeCount} ({data.overallSentiment.negativePct.toFixed(1)}%)
            </span>
          </div>
        </div>
        <div
          className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200"
          role="img"
          aria-label={`Sentimen positif ${data.overallSentiment.positivePct.toFixed(1)}%, netral ${data.overallSentiment.neutralPct.toFixed(1)}%, negatif ${data.overallSentiment.negativePct.toFixed(1)}%`}
        >
          <div
            className="bg-emerald-600 h-full transition-all duration-300"
            style={{ width: `${Math.max(0, data.overallSentiment.positivePct)}%` }}
          />
          <div
            className="bg-amber-500 h-full transition-all duration-300"
            style={{ width: `${Math.max(0, data.overallSentiment.neutralPct)}%` }}
          />
          <div
            className="bg-red-600 h-full transition-all duration-300"
            style={{ width: `${Math.max(0, data.overallSentiment.negativePct)}%` }}
          />
        </div>
      </div>

      {/* Category Breakdown Chart & Table */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900">
            Volume Mention & Sentimen per Kategori
          </h4>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span>Hijau: Positif</span>
            <span aria-hidden="true">·</span>
            <span>Kuning: Netral</span>
            <span aria-hidden="true">·</span>
            <span>Merah: Negatif</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Kategori</th>
                <th className="py-2.5 px-3 font-medium w-[42%] min-w-[180px]">Sebaran Sentimen</th>
                <th className="py-2.5 px-2 font-medium text-right tabular-nums">Pos</th>
                <th className="py-2.5 px-2 font-medium text-right tabular-nums">Net</th>
                <th className="py-2.5 px-2 font-medium text-right tabular-nums">Neg</th>
                <th className="py-2.5 pl-3 font-medium text-right tabular-nums">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.categories.map((cat) => {
                const sum = Math.max(1, cat.positive + cat.neutral + cat.negative);
                const widthScale = (Math.max(cat.totalMentions, sum) / maxTotal) * 100;
                const posW = (cat.positive / sum) * 100;
                const neuW = (cat.neutral / sum) * 100;
                const negW = (cat.negative / sum) * 100;

                return (
                  <tr key={cat.category} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {cat.category}
                    </td>
                    <td className="py-3 px-3">
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full flex rounded-full overflow-hidden"
                          style={{ width: `${Math.min(100, widthScale)}%` }}
                        >
                          <div className="bg-emerald-600 h-full" style={{ width: `${posW}%` }} />
                          <div className="bg-amber-500 h-full" style={{ width: `${neuW}%` }} />
                          <div className="bg-red-600 h-full" style={{ width: `${negW}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-xs text-emerald-700 tabular-nums">
                      {cat.positive}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-xs text-amber-700 tabular-nums">
                      {cat.neutral}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-xs text-red-700 tabular-nums">
                      {cat.negative}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {cat.totalMentions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Insights & Verbatim Quotes */}
      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Ringkasan & Kutipan Perwakilan per Kategori
          </h4>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['Semua', 'Positif', 'Netral', 'Negatif'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setSentimentFilter(filter)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sentimentFilter === filter
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {data.categories.map((cat) => {
            const visibleQuotes =
              sentimentFilter === 'Semua'
                ? cat.quotes
                : cat.quotes.filter((q) => q.sentiment === sentimentFilter);

            return (
              <div key={cat.category} className="py-4 first:pt-1 last:pb-0 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h5 className="text-sm font-semibold text-slate-900">
                    {cat.category}
                  </h5>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {cat.totalMentions} mention · +{cat.positive} / ~{cat.neutral} / −{cat.negative}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed max-w-[75ch]">
                  {cat.summary}
                </p>
                {visibleQuotes.length > 0 ? (
                  <ul className="flex flex-col gap-2 mt-1">
                    {visibleQuotes.map((quote, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 bg-slate-50/80 border border-slate-200/70 rounded-lg px-3.5 py-2.5 leading-relaxed"
                      >
                        <span className={`font-semibold mr-2 ${sentimentTextClass(quote.sentiment)}`}>
                          {quote.sentiment}
                        </span>
                        <span className="text-slate-700">“{quote.text}”</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    Tidak ada kutipan perwakilan dengan sentimen {sentimentFilter.toLowerCase()} pada kategori ini.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {data.dataNotes && (
        <p className="text-xs text-slate-500 border-t border-slate-100 pt-4 leading-relaxed">
          Catatan kualitas data: {data.dataNotes}
        </p>
      )}
    </article>
  );
}
