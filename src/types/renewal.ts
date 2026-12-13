export type DatasetSize = "1000" | "10000";

export interface QuestionSummary {
  id: string;
  org: string;
  task: string;
  at: string;
  viewerName: string;
  text: string;
  lot: string | null;
  state: string | null;
  action: string | null;
  granted: boolean;
}

export interface AnalysisResponse {
  ok: boolean;
  error?: string;
  question: {
    id: string;
    org: string;
    task: string;
    room: string;
    at: string;
    viewerName: string;
    text: string;
  };
  result: {
    agreement: {
      source: string;
      riders: string[];
      lot: string;
      desk: string;
      cutoff: string;
      original: number;
      current: number;
    } | null;
    price: {
      quote: string;
      letter: string;
      annual: number;
      increase: number;
      bps: number;
      year_one: number;
    } | null;
    approval: {
      instruction: string | null;
      paused: boolean;
      policy: string;
      vp: string | null;
      finance: string | null;
      over_limit: boolean;
      cleared: boolean;
    } | null;
    followup: {
      owner: string;
      handoff: string | null;
      due: string;
      state: string;
      receipt: string | null;
    } | null;
    next: {
      action: string;
      reminder: string;
      ring: string | null;
      ledger: string | null;
    } | null;
  };
  acceptedEvidence: { step: string; recordId: string; detail: string }[];
  rejectedEvidence: { type: string; id: string; at: string; reason: string }[];
  drafts: {
    internalReminder: {
      recipient: string;
      mode: string;
      ring: string;
      message: string;
    } | null;
    supplierDraft: {
      to: string;
      subject: string;
      body: string;
      redacted: string[];
    } | null;
  };
  taskTimeline: { id: string; at: string; text: string }[];
  duplicateCheck: { replayed: boolean; identical: boolean } | null;
}

export const ACTION_STYLES: Record<
  string,
  { badge: string; dot: string; label: string }
> = {
  closed: {
    badge:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    dot: "bg-emerald-500",
    label: "closed",
  },
  escalate: {
    badge:
      "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
    dot: "bg-rose-500",
    label: "escalate",
  },
  pause_contact: {
    badge:
      "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
    dot: "bg-amber-500",
    label: "pause_contact",
  },
  review_price: {
    badge:
      "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
    dot: "bg-indigo-500",
    label: "review_price",
  },
  request_hold: {
    badge:
      "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
    dot: "bg-violet-500",
    label: "request_hold",
  },
};
