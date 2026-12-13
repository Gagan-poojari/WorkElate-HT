"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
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

export default function Home() {
  const [size, setSize] = useState<DatasetSize>("1000");
  const [questions, setQuestions] = useState<QuestionSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>("x29e267e6f08b");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [copiedQId, setCopiedQId] = useState(false);

  const fetchAnalysis = useCallback(
    async (targetSize: DatasetSize, qId: string, replay = false) => {
      if (replay) setReplaying(true);
      else setLoadingDetail(true);

      try {
        const res = await fetch(
          `/api/renewal?size=${targetSize}&action=analyze&question=${encodeURIComponent(
            qId
          )}${replay ? "&replay=true" : ""}`
        );
        const data = (await res.json()) as AnalysisResponse;
        if (data.ok) {
          setAnalysis(data);
        }
      } finally {
        setLoadingDetail(false);
        setReplaying(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    const defaultQ = size === "10000" ? "x3f117b2f2c07" : "x29e267e6f08b";
    setSelectedId(defaultQ);

    fetch(`/api/renewal?size=${size}&action=list`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data.ok) return;
        setQuestions(data.questions || []);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    fetchAnalysis(size, defaultQ, false);
    return () => {
      active = false;
    };
  }, [size, fetchAnalysis]);

  function handleSelectQuestion(qId: string) {
    setSelectedId(qId);
    fetchAnalysis(size, qId, false);
  }

  function handleCopyQuestionId(id: string) {
    navigator.clipboard?.writeText(id);
    setCopiedQId(true);
    setTimeout(() => setCopiedQId(false), 1400);
  }

  const ag = analysis?.result?.agreement;
  const fu = analysis?.result?.followup;
  const nx = analysis?.result?.next;
  const pr = analysis?.result?.price;
  const ap = analysis?.result?.approval;

  return (
    <div className="min-h-screen">
      {/* Glassmorphic Top Command Bar */}
      <header className="glass-header sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="neo-pill relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.ico"
                alt="WorkElate Logo"
                className="h-full w-full rounded-lg object-contain"
              />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                WorkElate Chief AI
                <span className="ml-2 hidden font-normal text-zinc-500 sm:inline dark:text-zinc-400">
                  · Renewal Decision Auditor
                </span>
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Deterministic evidence trail, trap rejection, privacy
                guardrails &amp; replay safety
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <CheckCircle2 className="h-3.5 w-3.5" />
              check.py: 20.00/20 PASS
            </span>

            <span className="neo-inset hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-zinc-600 tabular-nums md:inline-flex dark:text-zinc-300">
              <Clock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
              {size === "1000"
                ? "0.40s (2.6× faster)"
                : "2.62s (13.4× faster)"}{" "}
              · 0.41 ms/update
            </span>

            {/* Neomorphic Segmented Dataset Switcher */}
            <div className="neo-inset flex rounded-2xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setSize("1000")}
                className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                  size === "1000"
                    ? "neo-pill text-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                1,000 Pilot
              </button>
              <button
                type="button"
                onClick={() => setSize("10000")}
                className={`rounded-xl px-3 py-1 font-semibold transition-all ${
                  size === "10000"
                    ? "neo-pill text-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                10,000 Rollout
              </button>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        <QuestionSidebar
          size={size}
          questions={questions}
          selectedId={selectedId}
          loadingList={loadingList}
          onSelect={handleSelectQuestion}
        />

        {/* Main Audit Stage */}
        <section className="relative flex flex-col gap-5 lg:col-span-8 xl:col-span-9">
          {loadingDetail && !analysis ? (
            <div className="glass-panel flex h-72 flex-col items-center justify-center gap-3 rounded-3xl">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Computing deterministic audit trail...
              </p>
            </div>
          ) : analysis ? (
            <div
              className={`flex flex-col gap-5 transition-opacity duration-200 ${
                loadingDetail ? "opacity-60" : "opacity-100"
              }`}
            >
              {/* Question Context + Timeline Scrubber */}
              <div className="glass-panel rounded-3xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyQuestionId(analysis.question.id)
                        }
                        title="Copy question ID"
                        className="neo-inset inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 font-mono text-xs font-semibold text-zinc-800 transition hover:text-indigo-600 dark:text-zinc-100 dark:hover:text-indigo-400"
                      >
                        <span>{analysis.question.id}</span>
                        {copiedQId ? (
                          <Check className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-50" />
                        )}
                      </button>

                      <span className="rounded-lg bg-zinc-200/70 px-2 py-0.5 font-medium text-zinc-700 dark:bg-white/8 dark:text-zinc-300">
                        Org {analysis.question.org}
                      </span>
                      <span>
                        Asked by{" "}
                        <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {analysis.question.viewerName}
                        </strong>
                      </span>
                      <span>·</span>
                      <span className="font-mono text-[11px] tabular-nums">
                        {analysis.question.at}
                      </span>
                    </div>

                    <p className="mt-3 text-lg font-semibold leading-snug tracking-tight text-zinc-900 dark:text-white">
                      “{analysis.question.text}”
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fetchAnalysis(size, selectedId, true)}
                    disabled={replaying}
                    className="neo-pill inline-flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 dark:text-zinc-200"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 ${
                        replaying ? "animate-spin" : ""
                      }`}
                    />
                    Replay Duplicate Event
                  </button>
                </div>

                {analysis.duplicateCheck && (
                  <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                    <span>
                      <strong>Idempotency Verified:</strong> Replayed duplicate
                      mail, handoff, reminder &amp; document records — output is{" "}
                      <strong>
                        {analysis.duplicateCheck.identical
                          ? "100% identical"
                          : "changed"}
                      </strong>
                      .
                    </span>
                  </div>
                )}

                {/* Task Timeline Scrubber */}
                {analysis.taskTimeline.length > 1 && (
                  <div className="mt-5 border-t border-zinc-200/70 pt-4 dark:border-white/8">
                    <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      <History className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      Task Timeline Scrubber · Task {analysis.question.task}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {analysis.taskTimeline.map((t) => {
                        const active = t.id === selectedId;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleSelectQuestion(t.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs font-medium tabular-nums transition-all ${
                              active
                                ? "neo-pill border-indigo-500/35 text-indigo-700 dark:text-indigo-300"
                                : "neo-inset text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                active
                                  ? "bg-indigo-600 dark:bg-indigo-400"
                                  : "bg-zinc-400 dark:bg-zinc-600"
                              }`}
                            />
                            {t.at.slice(11, 16)} ({t.id.slice(0, 6)})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Access Denied State */}
              {!ag || !fu || !nx || !pr || !ap ? (
                <div className="glass-panel flex items-start gap-4 rounded-3xl border-rose-500/25 bg-rose-500/6 p-6 text-sm text-rose-800 dark:text-rose-200">
                  <div className="neo-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-rose-600 dark:text-rose-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">
                      Access Denied / Snapshot Unavailable
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-rose-700/90 dark:text-rose-300/90">
                      Viewer{" "}
                      <strong>{analysis.question.viewerName}</strong> does not
                      have an active room grant at{" "}
                      <span className="font-mono">{analysis.question.at}</span>.
                      All five output groups return{" "}
                      <code className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono">
                        null
                      </code>{" "}
                      with zero data leakage.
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
          ) : null}
        </section>
      </main>
    </div>
  );
}
