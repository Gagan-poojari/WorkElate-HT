"use client";

import {
  CheckCircle2,
  Compass,
  IndianRupee,
  ShieldCheck,
  ShieldEllipsis,
  XCircle,
} from "lucide-react";
import { ACTION_STYLES } from "@/types/renewal";

interface VerdictCardsProps {
  agreement: {
    cutoff: string;
    lot: string;
    desk: string;
  };
  followup: {
    receipt: string | null;
    state: string;
    owner: string;
  };
  price: {
    increase: number;
    bps: number;
    year_one: number;
  };
  approval: {
    cleared: boolean;
    paused: boolean;
    over_limit: boolean;
  };
  next: {
    action: string;
    reminder: string;
    ring: string | null;
  };
}

export function VerdictCards({
  agreement,
  followup,
  price,
  approval,
  next,
}: VerdictCardsProps) {
  const actionStyle = ACTION_STYLES[next.action];

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {/* Buses Secured */}
      <div className="glass-panel group rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            Buses Secured
          </span>
          <span
            className={`neo-pill flex h-8 w-8 items-center justify-center rounded-xl ${
              followup.receipt
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {followup.receipt ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {followup.receipt ? "YES" : "NO"}
          </span>
          <span className="rounded-lg bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-white/8 dark:text-zinc-300">
            {followup.state}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          <span>Cut-off {agreement.cutoff.slice(11, 16)} IST</span>
          <span className="truncate font-mono text-[11px]">{agreement.lot}</span>
        </div>
      </div>

      {/* Price Delta */}
      <div className="glass-panel group rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            Price Delta
          </span>
          <span className="neo-pill flex h-8 w-8 items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-400">
            <IndianRupee className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight text-zinc-900 tabular-nums dark:text-white">
            +₹{price.increase.toLocaleString("en-IN")}
          </span>
          <span className="rounded-lg bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 tabular-nums dark:text-indigo-300">
            {price.bps} bps
          </span>
        </div>
        <div className="mt-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          Year-1 Total: ₹{price.year_one.toLocaleString("en-IN")}
        </div>
      </div>

      {/* Approvals */}
      <div className="glass-panel group rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            Approvals
          </span>
          <span
            className={`neo-pill flex h-8 w-8 items-center justify-center rounded-xl ${
              approval.cleared
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            }`}
          >
            {approval.cleared ? (
              <ShieldCheck className="h-4 w-4" />
            ) : (
              <ShieldEllipsis className="h-4 w-4" />
            )}
          </span>
        </div>
        <div className="mt-2.5 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          {approval.cleared
            ? "Cleared"
            : approval.paused
              ? "Paused by VP"
              : "Pending Sign-off"}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              approval.over_limit ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />
          <span>Over limit: {approval.over_limit ? "Yes" : "No"}</span>
        </div>
      </div>

      {/* Recommended Action */}
      <div className="glass-panel group rounded-3xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            Recommended Action
          </span>
          <span className="neo-pill flex h-8 w-8 items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-400">
            <Compass className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-mono text-sm font-bold ${
              actionStyle?.badge ||
              "border-zinc-300 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                actionStyle?.dot || "bg-zinc-400"
              }`}
            />
            {next.action}
          </span>
        </div>
        <div className="mt-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          Reminder: {next.reminder}{" "}
          {next.ring ? `(${next.ring.slice(11, 16)})` : ""}
        </div>
      </div>
    </div>
  );
}
