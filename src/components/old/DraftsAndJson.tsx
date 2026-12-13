"use client";

import { useState } from "react";
import {
  BellRing,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Lock,
  ShieldCheck,
} from "lucide-react";
import type { AnalysisResponse } from "@/types/renewal";

interface DraftsAndJsonProps {
  drafts: AnalysisResponse["drafts"];
  questionId: string;
  result: AnalysisResponse["result"];
}

export function DraftsAndJson({
  drafts,
  questionId,
  result,
}: DraftsAndJsonProps) {
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function copyText(key: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1500);
  }

  const rawJsonString = JSON.stringify({ q: questionId, ...result }, null, 2);

  return (
    <div className="grid grid-cols-1 gap-5">
      {(drafts.internalReminder || drafts.supplierDraft) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {drafts.internalReminder && (
            <div className="glass-panel flex flex-col justify-between rounded-3xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    <span className="neo-pill flex h-7 w-7 items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-400">
                      <BellRing className="h-3.5 w-3.5" />
                    </span>
                    Internal Reminder ({drafts.internalReminder.mode})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      copyText("reminder", drafts.internalReminder!.message)
                    }
                    className="neo-pill inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                  >
                    {copiedKey === "reminder" ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <span className="rounded-lg bg-zinc-200/70 px-2 py-0.5 font-medium dark:bg-white/8">
                    To: {drafts.internalReminder.recipient}
                  </span>
                  <span className="rounded-lg bg-zinc-200/70 px-2 py-0.5 font-mono text-[11px] tabular-nums dark:bg-white/8">
                    Ring: {drafts.internalReminder.ring}
                  </span>
                </div>

                <div className="neo-inset mt-3 rounded-2xl p-3.5 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {drafts.internalReminder.message}
                </div>
              </div>
            </div>
          )}

          {drafts.supplierDraft && (
            <div className="glass-panel flex flex-col justify-between rounded-3xl border-emerald-500/20 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <span className="neo-pill flex h-7 w-7 items-center justify-center rounded-xl text-emerald-600 dark:text-emerald-400">
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                    Supplier Draft (Privacy-Filtered)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      copyText("supplier", drafts.supplierDraft!.body)
                    }
                    className="neo-pill inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                  >
                    {copiedKey === "supplier" ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <span className="rounded-lg bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
                    To: {drafts.supplierDraft.to}
                  </span>
                  <span className="rounded-lg bg-zinc-200/70 px-2 py-0.5 dark:bg-white/8">
                    Subject: {drafts.supplierDraft.subject}
                  </span>
                </div>

                <pre className="neo-inset mt-3 overflow-x-auto whitespace-pre-wrap rounded-2xl p-3.5 font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {drafts.supplierDraft.body}
                </pre>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Redacted:</span>
                {drafts.supplierDraft.redacted.map((field) => (
                  <span
                    key={field}
                    className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Raw JSONL Output Toggle */}
      <div className="glass-panel rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowRawJson((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 transition hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
          >
            <span className="neo-pill flex h-7 w-7 items-center justify-center rounded-xl text-zinc-600 dark:text-zinc-300">
              <Code2 className="h-3.5 w-3.5" />
            </span>
            <span>
              {showRawJson ? "Hide" : "Inspect"} Exact Checker JSONL Row
            </span>
            {showRawJson ? (
              <ChevronUp className="h-3.5 w-3.5 text-zinc-400" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
            )}
          </button>

          {showRawJson && (
            <button
              type="button"
              onClick={() => copyText("jsonl", rawJsonString)}
              className="neo-pill inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              {copiedKey === "jsonl" ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  Copied JSON
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy JSON
                </>
              )}
            </button>
          )}
        </div>

        {showRawJson && (
          <pre className="neo-inset custom-scrollbar mt-3 max-h-96 overflow-auto rounded-2xl p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
            {rawJsonString}
          </pre>
        )}
      </div>
    </div>
  );
}
