"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, ShieldOff, X } from "lucide-react";
import {
  ACTION_STYLES,
  type DatasetSize,
  type QuestionSummary,
} from "@/types/renewal";

interface QuestionSidebarProps {
  size: DatasetSize;
  questions: QuestionSummary[];
  selectedId: string;
  loadingList: boolean;
  onSelect: (id: string) => void;
}

type FilterMode = "all" | "granted" | "denied";

export function QuestionSidebar({
  size,
  questions,
  selectedId,
  loadingList,
  onSelect,
}: QuestionSidebarProps) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [actionFilter, setActionFilter] = useState<string>("all");

  const availableActions = useMemo(() => {
    const set = new Set<string>();
    for (const q of questions) {
      if (q.granted && q.action) set.add(q.action);
    }
    return Array.from(set).sort();
  }, [questions]);

  const counts = useMemo(() => {
    let granted = 0;
    let denied = 0;
    for (const q of questions) {
      if (q.granted) granted++;
      else denied++;
    }
    return { total: questions.length, granted, denied };
  }, [questions]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (filterMode === "granted" && !item.granted) return false;
      if (filterMode === "denied" && item.granted) return false;
      if (actionFilter !== "all") {
        if (!item.granted || item.action !== actionFilter) return false;
      }
      if (!qLower) return true;
      return (
        item.id.toLowerCase().includes(qLower) ||
        item.viewerName.toLowerCase().includes(qLower) ||
        (item.lot && item.lot.toLowerCase().includes(qLower)) ||
        (item.action && item.action.toLowerCase().includes(qLower)) ||
        item.text.toLowerCase().includes(qLower)
      );
    });
  }, [questions, query, filterMode, actionFilter]);

  return (
    <aside className="lg:col-span-4 xl:col-span-3">
      <div className="glass-panel sticky top-20 flex flex-col rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Audit Queue
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
              {filtered.length} of {size === "1000" ? "121" : "1,201"} questions
            </p>
          </div>
          {loadingList && (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
          )}
        </div>

        {/* Neomorphic Recessed Search */}
        <div className="neo-inset relative mb-3 flex items-center rounded-2xl px-3 py-2">
          <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter ID, viewer, lot, action..."
            className="w-full bg-transparent text-xs text-zinc-900 placeholder-zinc-400 outline-none dark:text-zinc-100 dark:placeholder-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="ml-1 rounded-full p-0.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "all", label: `All (${counts.total})` },
              { key: "granted", label: `Granted (${counts.granted})` },
              { key: "denied", label: `Denied (${counts.denied})` },
            ] as const
          ).map((tab) => {
            const active = filterMode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setFilterMode(tab.key);
                  if (tab.key === "denied") setActionFilter("all");
                }}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-medium transition-all ${
                  active
                    ? "neo-pill text-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:bg-black/5 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Action Filter */}
        {availableActions.length > 0 && filterMode !== "denied" && (
          <div className="mb-3 flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setActionFilter("all")}
              className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition ${
                actionFilter === "all"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-200/60 text-zinc-600 hover:bg-zinc-200 dark:bg-white/6 dark:text-zinc-400 dark:hover:bg-white/12"
              }`}
            >
              any action
            </button>
            {availableActions.map((act) => {
              const active = actionFilter === act;
              const style = ACTION_STYLES[act];
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => setActionFilter(active ? "all" : act)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium transition ${
                    active
                      ? style?.badge ||
                        "border-zinc-400 bg-zinc-900 text-white"
                      : "border-transparent bg-zinc-200/50 text-zinc-600 hover:bg-zinc-200/90 dark:bg-white/6 dark:text-zinc-400 dark:hover:bg-white/12"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      style?.dot || "bg-zinc-400"
                    }`}
                  />
                  {act}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable List */}
        <div className="custom-scrollbar flex max-h-[60vh] flex-col gap-1.5 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="neo-inset flex flex-col items-center justify-center rounded-2xl py-10 text-center">
              <ShieldOff className="mb-2 h-5 w-5 text-zinc-400" />
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                No matching questions
              </p>
            </div>
          ) : (
            filtered.map((q) => {
              const isSelected = q.id === selectedId;
              const style = q.action ? ACTION_STYLES[q.action] : undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelect(q.id)}
                  className={`group relative flex flex-col gap-1 rounded-2xl border p-3 text-left transition-all duration-150 ${
                    isSelected
                      ? "neo-pill border-indigo-500/35 dark:border-indigo-400/35"
                      : "border-transparent hover:border-black/5 hover:bg-white/50 dark:hover:border-white/8 dark:hover:bg-white/5"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-indigo-600 dark:bg-indigo-400" />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {q.id}
                    </span>
                    {q.granted && q.action ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          style?.badge || "border-zinc-300 text-zinc-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            style?.dot || "bg-zinc-400"
                          }`}
                        />
                        {q.action}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                        denied
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {q.viewerName}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                    <span className="truncate">{q.lot || "No room access"}</span>
                    <span>{q.at.slice(11, 16)} IST</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
