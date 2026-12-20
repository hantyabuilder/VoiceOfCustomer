import { useEffect, useState } from 'react';
import { Download, Loader2, Play } from 'lucide-react';
import { AgentPipelineBar, PIPELINE_STEPS } from './components/AgentPipelineBar';
import { Agent1Report } from './components/Agent1Report';
import { Agent2Report } from './components/Agent2Report';
import { Agent3Report } from './components/Agent3Report';
import { Agent4Report } from './components/Agent4Report';
import { ExportBar } from './components/ExportBar';
import { InputPanel } from './components/InputPanel';
import { InsightSummaryCards } from './components/InsightSummaryCards';
import {
  SAMPLE_PRODUCT_CONTEXT,
  formatSampleReviewsText,
} from './data/sampleReviews';
import type {
  Agent1Result,
  Agent2Result,
  Agent3Result,
  Agent4Result,
  AgentErrorMap,
  AgentId,
  AgentStateMap,
  AgentTimingMap,
  AnalysisRunRecord,
} from './types/analysis';
import {
  buildMarkdownReport,
  estimateReviewCount,
  triggerFileDownload,
} from './utils/exportReport';

const STORAGE_KEY = 'voc_multi_agent_runs_v1';
const AGENT_ORDER: AgentId[] = ['agent1', 'agent2', 'agent3', 'agent4'];

const INITIAL_STATUSES: AgentStateMap = {
  agent1: 'idle',
  agent2: 'idle',
  agent3: 'idle',
  agent4: 'idle',
};

function loadSavedRuns(): AnalysisRunRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRuns(runs: AnalysisRunRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(runs.slice(0, 8)));
  } catch {
    // Ignore storage quota issues
  }
}

async function postAgent<T>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let json: { result?: T; error?: string } = {};
  try {
    json = await response.json();
  } catch {
    throw new Error(`Server mengembalikan respons yang tidak valid (${response.status}).`);
  }

  if (!response.ok || !json.result) {
    throw new Error(
      json.error || `Gagal memproses permintaan pada server (status ${response.status}).`
    );
  }

  return json.result;
}

function AgentLoadingSkeleton({ stepIndex, title }: { stepIndex: string; title: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <Loader2 className="w-4 h-4 text-blue-700 animate-spin" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-900">
            Agen {stepIndex}: {title} sedang bekerja...
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500">Memproses</span>
      </div>
      <div className="flex flex-col gap-2.5 animate-pulse">
        <div className="h-3.5 bg-slate-100 rounded w-3/4" />
        <div className="h-3.5 bg-slate-100 rounded w-5/6" />
        <div className="h-24 bg-slate-100/80 rounded-lg w-full mt-2" />
      </div>
    </div>
  );
}

export default function App() {
  const [productContext, setProductContext] = useState('');
  const [rawReviews, setRawReviews] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | AgentId>('all');

  const [statuses, setStatuses] = useState<AgentStateMap>(INITIAL_STATUSES);
  const [timings, setTimings] = useState<AgentTimingMap>({});
  const [errors, setErrors] = useState<AgentErrorMap>({});
  const [isRunning, setIsRunning] = useState(false);

  const [agent1, setAgent1] = useState<Agent1Result | null>(null);
  const [agent2, setAgent2] = useState<Agent2Result | null>(null);
  const [agent3, setAgent3] = useState<Agent3Result | null>(null);
  const [agent4, setAgent4] = useState<Agent4Result | null>(null);

  const [generatedAt, setGeneratedAt] = useState<string>(new Date().toISOString());
  const [savedRuns, setSavedRuns] = useState<AnalysisRunRecord[]>(() => loadSavedRuns());
  const [activeRunId, setActiveRunId] = useState<string | null>(null);

  useEffect(() => {
    saveRuns(savedRuns);
  }, [savedRuns]);

  const hasAnyResult = Boolean(agent1 || agent2 || agent3 || agent4);

  const persistRun = (record: AnalysisRunRecord) => {
    setSavedRuns((prev) => {
      const filtered = prev.filter((item) => item.id !== record.id);
      return [record, ...filtered].slice(0, 8);
    });
  };

  const runPipeline = async (
    startFrom: AgentId = 'agent1',
    overrideInput?: { reviews: string; context: string }
  ) => {
    const reviewsToAnalyze = (overrideInput?.reviews ?? rawReviews).trim();
    const contextToAnalyze = (overrideInput?.context ?? productContext).trim();

    if (reviewsToAnalyze.length < 15) return;

    setIsRunning(true);
    setActiveTab('all');

    const startIndex = AGENT_ORDER.indexOf(startFrom);
    const runId = startFrom === 'agent1' || !activeRunId ? `run-${Date.now()}` : activeRunId;
    const runCreatedAt = new Date().toISOString();
    setActiveRunId(runId);
    setGeneratedAt(runCreatedAt);

    let currentA1 = startIndex <= 0 ? null : agent1;
    let currentA2 = startIndex <= 1 ? null : agent2;
    let currentA3 = startIndex <= 2 ? null : agent3;
    let currentA4 = startIndex <= 3 ? null : agent4;

    const nextTimings: AgentTimingMap = startIndex === 0 ? {} : { ...timings };
    const nextStatuses: AgentStateMap = { ...statuses };
    const nextErrors: AgentErrorMap = { ...errors };

    for (let i = startIndex; i < AGENT_ORDER.length; i++) {
      const id = AGENT_ORDER[i];
      nextStatuses[id] = 'idle';
      delete nextErrors[id];
      delete nextTimings[id];
    }

    if (startIndex <= 0) setAgent1(null);
    if (startIndex <= 1) setAgent2(null);
    if (startIndex <= 2) setAgent3(null);
    if (startIndex <= 3) setAgent4(null);

    setStatuses({ ...nextStatuses });
    setErrors({ ...nextErrors });
    setTimings({ ...nextTimings });

    const executeStep = async <T,>(
      id: AgentId,
      fn: () => Promise<T>,
      onDone: (value: T) => void
    ): Promise<boolean> => {
      nextStatuses[id] = 'running';
      setStatuses({ ...nextStatuses });
      const t0 = performance.now();
      try {
        const result = await fn();
        const elapsed = performance.now() - t0;
        nextTimings[id] = elapsed;
        nextStatuses[id] = 'completed';
        onDone(result);
        setTimings({ ...nextTimings });
        setStatuses({ ...nextStatuses });
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat menghubungi layanan Gemini API.';
        nextStatuses[id] = 'error';
        nextErrors[id] = message;
        setStatuses({ ...nextStatuses });
        setErrors({ ...nextErrors });
        return false;
      }
    };

    try {
      if (startIndex <= 0) {
        const ok = await executeStep(
          'agent1',
          () =>
            postAgent<Agent1Result>('/api/analyze/agent-1', {
              rawReviews: reviewsToAnalyze,
              productContext: contextToAnalyze,
            }),
          (res) => {
            currentA1 = res;
            setAgent1(res);
          }
        );
        if (!ok) return;
      }

      if (startIndex <= 1 && currentA1) {
        const ok = await executeStep(
          'agent2',
          () =>
            postAgent<Agent2Result>('/api/analyze/agent-2', {
              rawReviews: reviewsToAnalyze,
              productContext: contextToAnalyze,
              agent1Result: currentA1,
            }),
          (res) => {
            currentA2 = res;
            setAgent2(res);
          }
        );
        if (!ok) return;
      }

      if (startIndex <= 2 && currentA1 && currentA2) {
        const ok = await executeStep(
          'agent3',
          () =>
            postAgent<Agent3Result>('/api/analyze/agent-3', {
              rawReviews: reviewsToAnalyze,
              productContext: contextToAnalyze,
              agent1Result: currentA1,
              agent2Result: currentA2,
            }),
          (res) => {
            currentA3 = res;
            setAgent3(res);
          }
        );
        if (!ok) return;
      }

      if (startIndex <= 3 && currentA1 && currentA2 && currentA3) {
        const ok = await executeStep(
          'agent4',
          () =>
            postAgent<Agent4Result>('/api/analyze/agent-4', {
              productContext: contextToAnalyze,
              agent1Result: currentA1,
              agent2Result: currentA2,
              agent3Result: currentA3,
            }),
          (res) => {
            currentA4 = res;
            setAgent4(res);
          }
        );
        if (!ok) return;
      }

      persistRun({
        id: runId,
        createdAt: runCreatedAt,
        productContext: contextToAnalyze,
        rawReviews: reviewsToAnalyze,
        reviewCountEstimate: estimateReviewCount(reviewsToAnalyze),
        agent1: currentA1,
        agent2: currentA2,
        agent3: currentA3,
        agent4: currentA4,
        timings: { ...nextTimings },
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleLoadSample = () => {
    setProductContext(SAMPLE_PRODUCT_CONTEXT);
    setRawReviews(formatSampleReviewsText());
  };

  const handleLoadAndRunSample = () => {
    const sampleText = formatSampleReviewsText();
    setProductContext(SAMPLE_PRODUCT_CONTEXT);
    setRawReviews(sampleText);
    void runPipeline('agent1', {
      reviews: sampleText,
      context: SAMPLE_PRODUCT_CONTEXT,
    });
  };

  const handleReset = () => {
    setProductContext('');
    setRawReviews('');
    setAgent1(null);
    setAgent2(null);
    setAgent3(null);
    setAgent4(null);
    setStatuses(INITIAL_STATUSES);
    setTimings({});
    setErrors({});
    setActiveRunId(null);
    setActiveTab('all');
  };

  const handleSelectSavedRun = (run: AnalysisRunRecord) => {
    setActiveRunId(run.id);
    setProductContext(run.productContext);
    setRawReviews(run.rawReviews);
    setGeneratedAt(run.createdAt);
    setAgent1(run.agent1);
    setAgent2(run.agent2);
    setAgent3(run.agent3);
    setAgent4(run.agent4);
    setTimings(run.timings || {});
    setErrors({});
    setStatuses({
      agent1: run.agent1 ? 'completed' : 'idle',
      agent2: run.agent2 ? 'completed' : 'idle',
      agent3: run.agent3 ? 'completed' : 'idle',
      agent4: run.agent4 ? 'completed' : 'idle',
    });
    setActiveTab('all');
  };

  const handleDeleteSavedRun = (id: string) => {
    setSavedRuns((prev) => prev.filter((item) => item.id !== id));
    if (activeRunId === id) {
      setActiveRunId(null);
    }
  };

  const handleHeaderAction = () => {
    if (hasAnyResult) {
      const md = buildMarkdownReport({
        productContext,
        generatedAt,
        agent1,
        agent2,
        agent3,
        agent4,
      });
      const dateStamp = new Date(generatedAt).toISOString().slice(0, 10);
      triggerFileDownload(
        md,
        `laporan-voiceofcustomer-${dateStamp}.md`,
        'text/markdown;charset=utf-8'
      );
    } else {
      document.getElementById('raw-reviews')?.focus();
    }
  };

  const showStep = (id: AgentId) => activeTab === 'all' || activeTab === id;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones — Wordmark | 4 Nav Links | 1 Primary Action */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            VoiceOfCustomer
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#input-data"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Input Data
            </a>
            <a
              href="#alur-agen"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Alur Agen
            </a>
            <a
              href="#ringkasan"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ringkasan
            </a>
            <a
              href="#peta-jalan"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Peta Jalan
            </a>
          </nav>

          <button
            type="button"
            onClick={handleHeaderAction}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasAnyResult ? (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Ekspor Laporan
              </>
            ) : (
              <>Mulai Analisis</>
            )}
          </button>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-8 py-8 lg:py-10 flex flex-col gap-8"
      >
        {/* Page Masthead */}
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance max-w-3xl">
            VoiceOfCustomer Multi-Agent Product Intelligence
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[70ch]">
            Ubah kumpulan ulasan pelanggan mentah menjadi analisis kategori sentimen, peta keluhan kritis, celah ekspektasi pasar, dan peta jalan pengembangan produk dalam empat tahap berurutan.
          </p>
        </div>

        {/* Workspace 12-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Input Panel */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <InputPanel
              productContext={productContext}
              rawReviews={rawReviews}
              isRunning={isRunning}
              hasAnyResult={hasAnyResult}
              savedRuns={savedRuns}
              activeRunId={activeRunId}
              onChangeProductContext={setProductContext}
              onChangeRawReviews={setRawReviews}
              onLoadSample={handleLoadSample}
              onRunAnalysis={() => void runPipeline('agent1')}
              onReset={handleReset}
              onSelectSavedRun={handleSelectSavedRun}
              onDeleteSavedRun={handleDeleteSavedRun}
            />
          </div>

          {/* Right Column: Pipeline & Multi-Agent Outputs */}
          <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
            <AgentPipelineBar
              statuses={statuses}
              timings={timings}
              errors={errors}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              onRetryFromAgent={(agentId) => void runPipeline(agentId)}
              isRunning={isRunning}
            />

            {/* Empty State */}
            {!hasAnyResult && !isRunning && Object.keys(errors).length === 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col gap-6">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Siap membedah suara pelanggan Anda
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Tempelkan ulasan pelanggan dari marketplace, survei, atau media sosial di panel kiri, atau gunakan 30 contoh ulasan siap pakai untuk mencoba seluruh alur empat agen.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-slate-100 pt-5">
                  {PIPELINE_STEPS.map((step) => (
                    <div key={step.id} className="flex flex-col gap-1">
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        {step.index} · {step.roleTitle}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {step.shortTitle}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {step.brief}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleLoadAndRunSample}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Muat 30 Contoh & Jalankan Analisis
                  </button>
                </div>
              </section>
            )}

            {/* Executive Summary KPI & Highlights */}
            {activeTab === 'all' && (
              <InsightSummaryCards
                agent1={agent1}
                agent2={agent2}
                agent4={agent4}
                onJumpToAgent={(id) => setActiveTab(id)}
              />
            )}

            {/* Sequential Agent Reports & Loading Skeletons */}
            {showStep('agent1') &&
              (agent1 ? (
                <Agent1Report data={agent1} />
              ) : statuses.agent1 === 'running' ? (
                <AgentLoadingSkeleton stepIndex="01" title="Kategorisasi & Sentimen" />
              ) : null)}

            {showStep('agent2') &&
              (agent2 ? (
                <Agent2Report data={agent2} />
              ) : statuses.agent2 === 'running' ? (
                <AgentLoadingSkeleton stepIndex="02" title="Penambang Keluhan Kritis" />
              ) : null)}

            {showStep('agent3') &&
              (agent3 ? (
                <Agent3Report data={agent3} />
              ) : statuses.agent3 === 'running' ? (
                <AgentLoadingSkeleton stepIndex="03" title="Analis Celah Harapan" />
              ) : null)}

            {showStep('agent4') &&
              (agent4 ? (
                <Agent4Report data={agent4} />
              ) : statuses.agent4 === 'running' ? (
                <AgentLoadingSkeleton stepIndex="04" title="Perancang Peta Jalan Produk" />
              ) : null)}

            {/* Export Action Bar */}
            {hasAnyResult && (
              <ExportBar
                productContext={productContext}
                generatedAt={generatedAt}
                agent1={agent1}
                agent2={agent2}
                agent3={agent3}
                agent4={agent4}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>VoiceOfCustomer Multi-Agent Product Intelligence</p>
          <p>Riwayat analisis disimpan secara lokal di browser Anda.</p>
        </div>
      </footer>
    </div>
  );
}
