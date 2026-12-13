"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  History,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { DraftsAndJson } from "@/components/DraftsAndJson";
import { EvidencePipeline } from "@/components/EvidencePipeline";
import { QuestionSidebar } from "@/components/QuestionSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VerdictCards } from "@/components/VerdictCards";
import type {
  AnalysisResponse,
  DatasetSize,
  QuestionSummary,
} from "@/types/renewal";

const DATASETS: { size: DatasetSize; label: string; run: string; speedup: string }[] =
  [
    { size: "1000", label: "1,000 pilot", run: "0.40s", speedup: "2.6× faster" },
    { size: "10000", label: "10,000 rollout", run: "2.62s", speedup: "13.4× faster" },
  ];

export default function Home() {
  const [size, setSize] = useState<DatasetSize>("1000");
  const [questions, setQuestions] = useState<QuestionSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>("x29e267e6f08b");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only the newest request may write state; older responses are dropped.
  const requestId = useRef(0);

  const fetchAnalysis = useCallback(
    async (targetSize: DatasetSize, qId: string, replay = false) => {
      const id = ++requestId.current;
      setReplaying(replay);
      setLoadingDetail(!replay);
      setError(null);

      try {
        const res = await fetch(
          `/api/renewal?size=${targetSize}&action=analyze&question=${encodeURIComponent(
            qId
          )}${replay ? "&replay=true" : ""}`
        );
        const data = (await res.json()) as AnalysisResponse;
        if (id !== requestId.current) return;
        if (data.ok) setAnalysis(data);
        else setError("The audit service rejected this request.");
      } catch {
        if (id !== requestId.current) return;
        setError("Couldn't reach the audit service.");
      } finally {
        if (id === requestId.current) {
          setLoadingDetail(false);
          setReplaying(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    const defaultQ = size === "10000" ? "x3f117b2f2c07" : "x29e267e6f08b";
    setSelectedId(defaultQ);
    setQuestions([]);
    setLoadingList(true);

    fetch(`/api/renewal?size=${size}&action=list`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data.ok) return;
        setQuestions(data.questions ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingList(false);
      });

    fetchAnalysis(size, defaultQ);
    return () => {
      active = false;
    };
  }, [size, fetchAnalysis]);

  function handleSelectQuestion(qId: string) {
    if (qId === selectedId) return;
    setSelectedId(qId);
    fetchAnalysis(size, qId);
  }

  const ag = analysis?.result?.agreement;
  const fu = analysis?.result?.followup;
  const nx = analysis?.result?.next;
  const pr = analysis?.result?.price;
  const ap = analysis?.result?.approval;
  const activeDataset = DATASETS.find((d) => d.size === size) ?? DATASETS[0];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 lg:h-12 lg:py-0">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.ico"
              alt=""
              className="size-6 rounded-sm object-contain"
            />
            <h1 className="font-semibold tracking-tight">
              WorkElate Chief AI
              <span className="ml-2 hidden font-normal text-ink-2 sm:inline">
                Renewal Decision Auditor
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="flex items-center gap-1.5 font-mono text-xs text-ok">
              <CheckCircle2 className="size-3.5" aria-hidden />
              check.py 20.00/20 pass
            </p>

            <p className="hidden gap-3 font-mono text-xs text-ink-3 tabular-nums xl:flex">
              <span>{activeDataset.run}</span>
              <span>{activeDataset.speedup}</span>
              <span>0.41 ms/update</span>
            </p>

            <div
              role="group"
              aria-label="Dataset"
              className="flex divide-x divide-strong overflow-hidden rounded-sm border border-strong text-xs"
            >
              {DATASETS.map((d) => {
                const active = size === d.size;
                return (
                  <button
                    key={d.size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSize(d.size)}
                    className={`px-3 py-1.5 font-medium transition-colors ${
                      active
                        ? "bg-ink text-paper"
                        : "text-ink-2 hover:bg-sunk hover:text-ink"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <QuestionSidebar
          questions={questions}
          selectedId={selectedId}
          loadingList={loadingList}
          onSelect={handleSelectQuestion}
        />

        <section
          aria-busy={loadingDetail}
          className="min-w-0 px-4 py-6 sm:px-8 lg:py-8"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-8">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 border border-bad/40 bg-bad/5 p-4"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-bad" />
                <div className="flex-1">
                  <p className="font-medium text-bad">{error}</p>
                  <button
                    type="button"
                    onClick={() => fetchAnalysis(size, selectedId)}
                    className="mt-1 font-medium text-accent underline underline-offset-2"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {!analysis ? (
              !error && (
                <p className="flex items-center gap-2 text-ink-2">
                  <Loader2 className="size-4 animate-spin" />
                  Computing the audit trail…
                </p>
              )
            ) : (
              <div
                className={`flex flex-col gap-8 transition-opacity duration-200 ${
                  loadingDetail ? "opacity-50" : "opacity-100"
                }`}
              >
                <header className="border-b border-rule pb-6">
                  <dl className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div className="flex items-center gap-2">
                      <dt className="text-ink-3">Question</dt>
                      <dd>
                        <CopyButton
                          value={analysis.question.id}
                          title="Copy question ID"
                        >
                          {analysis.question.id}
                        </CopyButton>
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-ink-3">Org</dt>
                      <dd>{analysis.question.org}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-ink-3">Asked by</dt>
                      <dd className="font-medium">
                        {analysis.question.viewerName}
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-ink-3">At</dt>
                      <dd className="font-mono text-xs tabular-nums">
                        {analysis.question.at}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
                    <h2 className="max-w-3xl flex-1 basis-96 text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
                      “{analysis.question.text}”
                    </h2>
                    <button
                      type="button"
                      onClick={() => fetchAnalysis(size, selectedId, true)}
                      disabled={replaying}
                      className="inline-flex shrink-0 items-center gap-2 rounded-sm border border-strong px-3 py-1.5 font-medium transition-colors hover:bg-sunk disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`size-3.5 ${replaying ? "animate-spin" : ""}`}
                        aria-hidden
                      />
                      Replay duplicate event
                    </button>
                  </div>

                  {analysis.duplicateCheck && (
                    <p
                      className={`mt-5 flex items-start gap-2 border-l-2 pl-3 ${
                        analysis.duplicateCheck.identical
                          ? "border-ok"
                          : "border-bad"
                      }`}
                    >
                      <ShieldCheck
                        className={`mt-0.5 size-4 shrink-0 ${
                          analysis.duplicateCheck.identical
                            ? "text-ok"
                            : "text-bad"
                        }`}
                        aria-hidden
                      />
                      <span>
                        Replayed the duplicate mail, handoff, reminder and
                        document records. Output is{" "}
                        <strong className="font-semibold">
                          {analysis.duplicateCheck.identical
                            ? "identical"
                            : "changed"}
                        </strong>
                        .
                      </span>
                    </p>
                  )}

                  {analysis.taskTimeline.length > 1 && (
                    <nav
                      aria-label={`Task ${analysis.question.task} timeline`}
                      className="mt-6"
                    >
                      <p className="mb-2 flex items-center gap-1.5 font-medium">
                        <History className="size-4 text-ink-3" aria-hidden />
                        Task {analysis.question.task} timeline
                        <span className="font-normal text-ink-3">
                          {analysis.taskTimeline.length} questions
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.taskTimeline.map((t) => {
                          const active = t.id === selectedId;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              aria-current={active ? "true" : undefined}
                              onClick={() => handleSelectQuestion(t.id)}
                              className={`rounded-sm border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                                active
                                  ? "border-ink bg-ink text-paper"
                                  : "border-rule text-ink-2 hover:border-strong hover:text-ink"
                              }`}
                            >
                              {t.at.slice(11, 16)} {t.id.slice(0, 6)}
                            </button>
                          );
                        })}
                      </div>
                    </nav>
                  )}
                </header>

                {!ag || !fu || !nx || !pr || !ap ? (
                  <div
                    role="status"
                    className="flex items-start gap-3 border border-bad/40 bg-bad/5 p-5"
                  >
                    <Lock className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden />
                    <div>
                      <h3 className="font-semibold">No access to this snapshot</h3>
                      <p className="mt-1 max-w-prose text-ink-2">
                        {analysis.question.viewerName} had no active room grant
                        at{" "}
                        <span className="font-mono text-xs">
                          {analysis.question.at}
                        </span>
                        . All five output groups are{" "}
                        <code className="font-mono text-xs">null</code>, so
                        nothing was disclosed.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <VerdictCards
                      agreement={ag}
                      followup={fu}
                      price={pr}
                      approval={ap}
                      next={nx}
                    />

                    <EvidencePipeline
                      acceptedEvidence={analysis.acceptedEvidence}
                      rejectedEvidence={analysis.rejectedEvidence}
                    />

                    <DraftsAndJson
                      drafts={analysis.drafts}
                      questionId={analysis.question.id}
                      result={analysis.result}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
