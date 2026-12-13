"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  FileCheck2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

interface EvidencePipelineProps {
  acceptedEvidence: { step: string; recordId: string; detail: string }[];
  rejectedEvidence: {
    type: string;
    id: string;
    at: string;
    reason: string;
  }[];
}

export function EvidencePipeline({
  acceptedEvidence,
  rejectedEvidence,
}: EvidencePipelineProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function copyRecordId(id: string) {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1400);
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* 5-Step Reasoning Pipeline */}
      <div className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
            <span className="neo-pill flex h-7 w-7 items-center justify-center rounded-xl text-emerald-600 dark:text-emerald-400">
              <FileCheck2 className="h-4 w-4" />
            </span>
            5-Step Deterministic Evidence Trail
          </h2>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            {acceptedEvidence.length} verified steps
          </span>
        </div>

        <div className="relative space-y-3 pl-4 before:absolute before:top-3 before:bottom-3 before:left-[15px] before:w-px before:bg-gradient-to-b before:from-emerald-500/45 before:via-indigo-500/35 before:to-zinc-400/20">
          {acceptedEvidence.map((item, idx) => (
            <div
              key={item.step}
              className="relative flex flex-col justify-between gap-2 rounded-2xl border border-black/5 bg-white/55 p-3.5 pl-5 transition hover:bg-white/80 sm:flex-row sm:items-center dark:border-white/7 dark:bg-white/[0.03] dark:hover:bg-white/[0.055]"
            >
              {/* Timeline Node */}
              <span className="neo-pill absolute top-4 -left-4 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-zinc-800 dark:text-zinc-100">
                {idx + 1}
              </span>

              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.step}
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {item.detail}
                </div>
              </div>

              <button
                type="button"
                onClick={() => copyRecordId(item.recordId)}
                title="Copy record ID"
                className="neo-inset inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 transition hover:text-zinc-950 sm:self-center dark:text-zinc-300 dark:hover:text-white"
              >
                <span>{item.recordId}</span>
                {copiedId === item.recordId ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3 opacity-50" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Traps & Rejected Evidence */}
      <div className="glass-panel rounded-3xl p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
            <span className="neo-pill flex h-7 w-7 items-center justify-center rounded-xl text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4" />
            </span>
            Traps &amp; Rejected Evidence
          </h2>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              rejectedEvidence.length > 0
                ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-transparent bg-zinc-200/70 text-zinc-600 dark:bg-white/8 dark:text-zinc-400"
            }`}
          >
            {rejectedEvidence.length} filtered
          </span>
        </div>

        {rejectedEvidence.length === 0 ? (
          <div className="neo-inset flex items-center gap-2.5 rounded-2xl p-4 text-xs text-zinc-600 dark:text-zinc-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              No rejected handoffs, bounced/draft mails, or superseded quotes
              before this timestamp.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {rejectedEvidence.map((rej) => (
              <div
                key={`${rej.type}-${rej.id}`}
                className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5 backdrop-blur-sm"
              >
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                    <span>{rej.type}</span>
                    <span className="rounded-md bg-amber-500/12 px-1.5 py-0.5 font-mono text-[11px] text-amber-800 dark:text-amber-200">
                      {rej.id}
                    </span>
                  </div>
                  <div className="mt-1 leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {rej.reason}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
