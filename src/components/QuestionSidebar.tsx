"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Loader2, Search, X } from "lucide-react";
import { ACTION_STYLES, type QuestionSummary } from "@/types/renewal";

interface QuestionSidebarProps {
  questions: QuestionSummary[];
  selectedId: string;
  loadingList: boolean;
  onSelect: (id: string) => void;
}

type FilterMode = "all" | "granted" | "denied";

export function QuestionSidebar({
  questions,
  selectedId,
  loadingList,
  onSelect,
}: QuestionSidebarProps) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const listRef = useRef<HTMLDivElement>(null);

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

  function clearFilters() {
    setQuery("");
    setFilterMode("all");
    setActionFilter("all");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = filtered.findIndex((q) => q.id === selectedId);
    const step = e.key === "ArrowDown" ? 1 : -1;
    const next = filtered[Math.min(filtered.length - 1, Math.max(0, i + step))];
    if (!next) return;
    onSelect(next.id);
    listRef.current
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(next.id)}"]`)
      ?.focus();
  }

  const tabs = [
    { key: "all", label: "All", n: counts.total },
    { key: "granted", label: "Granted", n: counts.granted },
    { key: "denied", label: "Denied", n: counts.denied },
  ] as const;

  return (
    <aside
      aria-label="Audit queue"
      className="flex flex-col border-b border-rule lg:sticky lg:top-12 lg:h-[calc(100dvh-3rem)] lg:border-b-0 lg:border-r"
    >
      <div className="flex flex-col gap-3 px-4 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold">Audit queue</h2>
          <p className="flex items-center gap-2 text-ink-3 tabular-nums">
            {loadingList && <Loader2 className="size-3.5 animate-spin" />}
            {filtered.length} of {counts.total}
          </p>
        </div>

        <label className="relative block">
          <span className="sr-only">Search questions</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-3"
            aria-hidden
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, viewer, lot, action"
            className="w-full rounded-sm border border-strong bg-paper py-1.5 pr-8 pl-8 text-ink placeholder:text-ink-3"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-sm p-1 text-ink-3 hover:bg-sunk hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>

        {availableActions.length > 0 && filterMode !== "denied" && (
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            aria-label="Filter by action"
            className="w-full rounded-sm border border-strong bg-paper px-2 py-1.5 text-ink"
          >
            <option value="all">Any action</option>
            {availableActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        )}

        <div
          role="group"
          aria-label="Access filter"
          className="-mb-px flex gap-5 border-b border-rule"
        >
          {tabs.map((tab) => {
            const active = filterMode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilterMode(tab.key);
                  if (tab.key === "denied") setActionFilter("all");
                }}
                className={`-mb-px border-b-2 pb-2 transition-colors ${
                  active
                    ? "border-ink font-medium text-ink"
                    : "border-transparent text-ink-3 hover:text-ink"
                }`}
              >
                {tab.label}{" "}
                <span className="tabular-nums text-ink-3">{tab.n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={listRef}
        onKeyDown={handleKeyDown}
        className="custom-scrollbar max-h-80 min-h-0 flex-1 overflow-y-auto lg:max-h-none"
      >
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-ink-2">
            {loadingList ? (
              <p>Loading questions…</p>
            ) : (
              <>
                <p>No questions match these filters.</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-2 font-medium text-accent underline underline-offset-2"
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        ) : (
          filtered.map((q) => {
            const isSelected = q.id === selectedId;
            const style = q.action ? ACTION_STYLES[q.action] : undefined;
            return (
              <button
                key={q.id}
                type="button"
                data-id={q.id}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(q.id)}
                className={`block w-full border-b border-rule px-4 py-2.5 text-left transition-colors ${
                  isSelected
                    ? "bg-sunk shadow-[inset_3px_0_0_var(--accent)]"
                    : "hover:bg-sunk/60"
                }`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-mono font-medium">{q.id}</span>
                  <span className="font-mono text-xs text-ink-3 tabular-nums">
                    {q.at.slice(11, 16)}
                  </span>
                </span>
                <span className="mt-0.5 block truncate">{q.viewerName}</span>
                <span className="mt-0.5 flex items-center justify-between gap-3 text-xs text-ink-3">
                  <span className="truncate">{q.lot || "No room access"}</span>
                  {q.granted && q.action ? (
                    <span className="flex max-w-[55%] items-center gap-1.5 font-mono text-ink-2">
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${
                          style?.dot ?? "bg-ink-3"
                        }`}
                      />
                      <span className="truncate">{q.action}</span>
                    </span>
                  ) : (
                    <span className="shrink-0 font-medium text-bad">Denied</span>
                  )}
                </span>
              </button>
            );
          })
        )}
      </div>

      <p className="hidden border-t border-rule px-4 py-2 text-xs text-ink-3 lg:block">
        Arrow keys step through the queue.
      </p>
    </aside>
  );
}
