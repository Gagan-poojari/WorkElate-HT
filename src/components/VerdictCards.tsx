import type { ReactNode } from "react";
import {
  CheckCircle2,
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

const TONE_DOT = {
  ok: "bg-ok",
  warn: "bg-warn",
  bad: "bg-bad",
} as const;

function Flag({
  tone,
  children,
}: {
  tone: keyof typeof TONE_DOT;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-2 rounded-full ${TONE_DOT[tone]}`} />
      {children}
    </span>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-rule py-1.5 first:border-t-0">
      <dt className="shrink-0 text-ink-3">{label}</dt>
      <dd className="min-w-0 text-right tabular-nums [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-sheet p-5">
      <h4 className="text-ink-3">{label}</h4>
      {children}
    </div>
  );
}

export function VerdictCards({
  agreement,
  followup,
  price,
  approval,
  next,
}: VerdictCardsProps) {
  const style = ACTION_STYLES[next.action];
  const secured = Boolean(followup.receipt);
  const sign = price.increase < 0 ? "−" : "+";

  return (
    <section aria-label="Decision" className="border border-rule bg-sheet">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 p-5 sm:p-6">
        <div className="min-w-0">
          <h3 className="text-ink-3">Recommended action</h3>
          <p className="mt-1 flex items-center gap-3 font-mono text-2xl font-semibold leading-tight sm:text-3xl">
            <span
              className={`size-3 shrink-0 rounded-full ${style?.dot ?? "bg-ink-3"}`}
            />
            <span className="break-words">{next.action}</span>
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <dt className="text-ink-3">Reminder</dt>
            <dd className="mt-0.5">{next.reminder}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Rings at</dt>
            <dd className="mt-0.5 tabular-nums">
              {next.ring ? `${next.ring.slice(11, 16)} IST` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-3">Owner</dt>
            <dd className="mt-0.5">{followup.owner}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-px border-t border-rule bg-rule sm:grid-cols-3">
        <Cell label="Buses secured">
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">
            {secured ? (
              <CheckCircle2 className="size-5 text-ok" aria-hidden />
            ) : (
              <XCircle className="size-5 text-bad" aria-hidden />
            )}
            {secured ? "Yes" : "No"}
          </p>
          <dl className="mt-3">
            <Fact label="State">{followup.state}</Fact>
            <Fact label="Cut-off">{agreement.cutoff.slice(11, 16)} IST</Fact>
            <Fact label="Lot">
              <span className="font-mono text-xs">{agreement.lot}</span>
            </Fact>
            <Fact label="Desk">{agreement.desk}</Fact>
            {followup.receipt && (
              <Fact label="Receipt">
                <span className="font-mono text-xs">{followup.receipt}</span>
              </Fact>
            )}
          </dl>
        </Cell>

        <Cell label="Price change">
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
            {sign}₹{Math.abs(price.increase).toLocaleString("en-IN")}
          </p>
          <dl className="mt-3">
            <Fact label="Change">{price.bps} bps</Fact>
            <Fact label="Year-one total">
              ₹{price.year_one.toLocaleString("en-IN")}
            </Fact>
          </dl>
        </Cell>

        <Cell label="Approval">
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">
            {approval.cleared ? (
              <ShieldCheck className="size-5 text-ok" aria-hidden />
            ) : (
              <ShieldEllipsis className="size-5 text-warn" aria-hidden />
            )}
            {approval.cleared
              ? "Cleared"
              : approval.paused
                ? "Paused by VP"
                : "Pending sign-off"}
          </p>
          <dl className="mt-3">
            <Fact label="Over limit">
              <Flag tone={approval.over_limit ? "warn" : "ok"}>
                {approval.over_limit ? "Yes" : "No"}
              </Flag>
            </Fact>
            <Fact label="Paused by VP">{approval.paused ? "Yes" : "No"}</Fact>
          </dl>
        </Cell>
      </div>
    </section>
  );
}
