import { useState } from 'react';
import type {
  Agent4Result,
  RoadmapInitiative,
  RoadmapQuadrant,
  TeamOwner,
} from '../types/analysis';

interface Agent4ReportProps {
  data: Agent4Result;
}

const OWNER_COLORS: Record<TeamOwner, string> = {
  Produk: '#1d4ed8', // blue-700
  Operasional: '#047857', // emerald-700
  Pemasaran: '#b45309', // amber-700
};

const QUADRANT_OPTIONS: Array<'Semua' | RoadmapQuadrant> = [
  'Semua',
  'Quick Wins',
  'Long-Term Projects',
  'Taktis/Fill-Ins',
  'Pantau/Prioritas Rendah',
];

export function Agent4Report({ data }: Agent4ReportProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    data.initiatives[0]?.id ?? null
  );
  const [quadrantFilter, setQuadrantFilter] = useState<'Semua' | RoadmapQuadrant>('Semua');
  const [ownerFilter, setOwnerFilter] = useState<'Semua' | TeamOwner>('Semua');

  const filteredInitiatives = data.initiatives.filter((item) => {
    const matchQ = quadrantFilter === 'Semua' || item.quadrant === quadrantFilter;
    const matchO = ownerFilter === 'Semua' || item.owner === ownerFilter;
    return matchQ && matchO;
  });

  const activeInitiative: RoadmapInitiative | undefined =
    data.initiatives.find((i) => i.id === selectedId) ?? filteredInitiatives[0];

  // SVG Matrix dimensions
  const width = 620;
  const height = 360;
  const padLeft = 56;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (ease: number) => padLeft + ((Math.min(10, Math.max(1, ease)) - 1) / 9) * plotW;
  const toY = (impact: number) =>
    padTop + plotH - ((Math.min(10, Math.max(1, impact)) - 1) / 9) * plotH;

  const midX = toX(5.5);
  const midY = toY(5.5);

  const quadrantTextClass = (quadrant: RoadmapQuadrant) => {
    if (quadrant === 'Quick Wins') return 'text-emerald-700 font-semibold';
    if (quadrant === 'Long-Term Projects') return 'text-blue-700 font-semibold';
    if (quadrant === 'Taktis/Fill-Ins') return 'text-amber-700 font-medium';
    return 'text-slate-600 font-medium';
  };

  return (
    <article
      id="peta-jalan"
      className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 flex flex-col gap-6"
    >
      <header className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-mono text-slate-500">
            Agen 04 · Product Roadmap & Action Strategist
          </p>
          <h3 className="text-lg font-semibold text-slate-900 mt-1">
            Peta Jalan Produk & Strategi Pesan Pemasaran
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
          {data.initiatives.length} inisiatif lintas tim
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <p className="lg:col-span-3 text-sm text-slate-700 leading-relaxed">
          {data.strategicSummary}
        </p>
        <div className="lg:col-span-2 bg-slate-50 border border-slate-200/80 rounded-lg p-4 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-slate-900">
            Prioritas 30 Hari Pertama
          </span>
          <p className="text-xs text-slate-600 leading-relaxed">
            {data.thirtyDayPriorityBrief}
          </p>
        </div>
      </div>

      {/* Interactive 2x2 Impact vs Ease Matrix */}
      <div className="flex flex-col gap-3 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Matriks Dampak vs. Kemudahan Eksekusi
            </h4>
            <p className="text-xs text-slate-500">
              Pilih titik inisiatif pada grafik untuk melihat detail langkah eksekusi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            {(['Produk', 'Operasional', 'Pemasaran'] as TeamOwner[]).map((team) => (
              <span key={team} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: OWNER_COLORS[team] }}
                  aria-hidden="true"
                />
                {team}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-8 bg-slate-50/60 border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto min-w-[460px] select-none"
              role="img"
              aria-label="Matriks 2x2 Dampak terhadap Kemudahan Eksekusi"
            >
              {/* Quadrant backgrounds */}
              <rect
                x={midX}
                y={padTop}
                width={padLeft + plotW - midX}
                height={midY - padTop}
                fill="#ecfdf5"
                opacity="0.7"
              />
              <rect
                x={padLeft}
                y={padTop}
                width={midX - padLeft}
                height={midY - padTop}
                fill="#eff6ff"
                opacity="0.7"
              />
              <rect
                x={midX}
                y={midY}
                width={padLeft + plotW - midX}
                height={padTop + plotH - midY}
                fill="#fffbeb"
                opacity="0.55"
              />
              <rect
                x={padLeft}
                y={midY}
                width={midX - padLeft}
                height={padTop + plotH - midY}
                fill="#f8fafc"
              />

              {/* Outer border & crosshairs */}
              <rect
                x={padLeft}
                y={padTop}
                width={plotW}
                height={plotH}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              <line
                x1={midX}
                y1={padTop}
                x2={midX}
                y2={padTop + plotH}
                stroke="#94a3b8"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <line
                x1={padLeft}
                y1={midY}
                x2={padLeft + plotW}
                y2={midY}
                stroke="#94a3b8"
                strokeDasharray="4 4"
                strokeWidth="1"
              />

              {/* Quadrant labels */}
              <text
                x={padLeft + 10}
                y={padTop + 18}
                fontSize="11"
                fontWeight="600"
                fill="#1e40af"
              >
                Long-Term Projects
              </text>
              <text
                x={padLeft + plotW - 10}
                y={padTop + 18}
                fontSize="11"
                fontWeight="600"
                fill="#047857"
                textAnchor="end"
              >
                Quick Wins
              </text>
              <text
                x={padLeft + 10}
                y={padTop + plotH - 10}
                fontSize="11"
                fontWeight="500"
                fill="#64748b"
              >
                Pantau / Rendah
              </text>
              <text
                x={padLeft + plotW - 10}
                y={padTop + plotH - 10}
                fontSize="11"
                fontWeight="500"
                fill="#b45309"
                textAnchor="end"
              >
                Taktis / Fill-Ins
              </text>

              {/* Axis titles */}
              <text
                x={padLeft + plotW / 2}
                y={height - 12}
                fontSize="11"
                fontWeight="600"
                fill="#475569"
                textAnchor="middle"
              >
                Kemudahan Eksekusi (1–10) →
              </text>
              <text
                x={18}
                y={padTop + plotH / 2}
                fontSize="11"
                fontWeight="600"
                fill="#475569"
                textAnchor="middle"
                transform={`rotate(-90 18 ${padTop + plotH / 2})`}
              >
                Dampak Pelanggan (1–10) →
              </text>

              {/* Axis ticks */}
              {[2, 4, 6, 8, 10].map((val) => (
                <g key={val}>
                  <text
                    x={toX(val)}
                    y={padTop + plotH + 15}
                    fontSize="10"
                    fill="#64748b"
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {val}
                  </text>
                  <text
                    x={padLeft - 10}
                    y={toY(val) + 3}
                    fontSize="10"
                    fill="#64748b"
                    textAnchor="end"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {val}
                  </text>
                </g>
              ))}

              {/* Initiative nodes */}
              {data.initiatives.map((init) => {
                const cx = toX(init.easeScore);
                const cy = toY(init.impactScore);
                const isSelected = activeInitiative?.id === init.id;
                const matchesFilter =
                  (quadrantFilter === 'Semua' || init.quadrant === quadrantFilter) &&
                  (ownerFilter === 'Semua' || init.owner === ownerFilter);
                const color = OWNER_COLORS[init.owner] || '#1d4ed8';

                return (
                  <g
                    key={init.id}
                    onClick={() => setSelectedId(init.id)}
                    className="cursor-pointer"
                    opacity={matchesFilter ? 1 : 0.22}
                  >
                    <title>{`${init.id}: ${init.title} (Dampak ${init.impactScore}, Kemudahan ${init.easeScore})`}</title>
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={15}
                        fill={color}
                        opacity="0.16"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 10 : 8}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y={cy - 13}
                      fontSize="9.5"
                      fontWeight={isSelected ? '700' : '500'}
                      fill="#0f172a"
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {init.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Initiative Inspector */}
          <div className="xl:col-span-4 border border-slate-200 rounded-lg p-4 bg-white flex flex-col justify-between gap-4">
            {activeInitiative ? (
              <>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {activeInitiative.id} · Tim {activeInitiative.owner}
                    </span>
                    <span className={`text-xs ${quadrantTextClass(activeInitiative.quadrant)}`}>
                      {activeInitiative.quadrant}
                    </span>
                  </div>
                  <h5 className="text-sm font-semibold text-slate-900 leading-snug">
                    {activeInitiative.title}
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeInitiative.rationale}
                  </p>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Langkah Eksekusi
                    </span>
                    <ul className="flex flex-col gap-1 text-xs text-slate-700 leading-relaxed">
                      {activeInitiative.actionSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-slate-400 tabular-nums">
                            {i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between font-mono tabular-nums text-slate-600">
                    <span>Dampak {activeInitiative.impactScore}/10</span>
                    <span>Kemudahan {activeInitiative.easeScore}/10</span>
                  </div>
                  <p className="text-slate-600">
                    <span className="font-medium text-slate-800">Target: </span>
                    {activeInitiative.timeframe} · {activeInitiative.successMetric}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Pilih salah satu titik inisiatif pada matriks.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Filterable Action Roadmap List */}
      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Rincian Rekomendasi Tindakan
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter kuadran peta jalan"
              value={quadrantFilter}
              onChange={(e) => setQuadrantFilter(e.target.value as 'Semua' | RoadmapQuadrant)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
            >
              {QUADRANT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'Semua' ? 'Semua Kuadran' : opt}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Semua', 'Produk', 'Operasional', 'Pemasaran'] as const).map((team) => (
                <button
                  key={team}
                  type="button"
                  onClick={() => setOwnerFilter(team)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    ownerFilter === team
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {team}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-3 font-medium">ID</th>
                <th className="py-2.5 pr-4 font-medium">Inisiatif</th>
                <th className="py-2.5 px-3 font-medium">Kuadran</th>
                <th className="py-2.5 px-3 font-medium">Tim</th>
                <th className="py-2.5 px-3 font-medium text-right tabular-nums">Skor</th>
                <th className="py-2.5 pl-3 font-medium text-right">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredInitiatives.map((init) => {
                const isSelected = activeInitiative?.id === init.id;
                return (
                  <tr
                    key={init.id}
                    onClick={() => setSelectedId(init.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pr-3 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                      {init.id}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">{init.title}</p>
                      <p className="text-slate-500 mt-0.5 line-clamp-1">{init.successMetric}</p>
                    </td>
                    <td className={`py-3 px-3 whitespace-nowrap ${quadrantTextClass(init.quadrant)}`}>
                      {init.quadrant}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-700 font-medium">
                      {init.owner}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      D:{init.impactScore} / K:{init.easeScore}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      {init.timeframe}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredInitiatives.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">
              Tidak ada inisiatif yang cocok dengan kombinasi filter saat ini.
            </p>
          )}
        </div>
      </div>

      {/* Marketing Messaging Playbook */}
      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Materi Pesan Pemasaran Baru
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Rekomendasi angle kampanye dan narasi halaman produk berbasis suara pelanggan terverifikasi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {data.marketingMessages.map((msg, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-medium text-blue-700">
                  {msg.angle}
                </span>
                <h5 className="text-sm font-semibold text-slate-900 leading-snug">
                  {msg.headline}
                </h5>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {msg.bodyCopy}
                </p>
              </div>
              <div className="border-t border-slate-200/70 pt-2.5 flex flex-col gap-1 text-[11px] text-slate-600">
                <p>
                  <span className="font-medium text-slate-800">Audiens:</span> {msg.targetAudience}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Bukti:</span> {msg.proofPoint}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Objection Handlers */}
      {data.objectionHandlers.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-5">
          <h4 className="text-sm font-semibold text-slate-900">
            Panduan Jawaban Keraguan Pelanggan (CS & FAQ)
          </h4>
          <div className="divide-y divide-slate-100">
            {data.objectionHandlers.map((item, idx) => (
              <div key={idx} className="py-3 first:pt-1 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 text-xs leading-relaxed">
                <p className="md:col-span-5 font-medium text-slate-900">
                  “{item.customerConcern}”
                </p>
                <p className="md:col-span-7 text-slate-600">
                  {item.recommendedResponse}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
