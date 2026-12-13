import type { ReactNode } from "react";
import { BellRing, ChevronDown, Code2, Lock } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import type { AnalysisResponse } from "@/types/renewal";

interface DraftsAndJsonProps {
  drafts: AnalysisResponse["drafts"];
  questionId: string;
  result: AnalysisResponse["result"];
}

function Panel({
  title,
  icon,
  copyValue,
  children,
}: {
  title: string;
  icon: ReactNode;
  copyValue: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col border border-rule bg-sheet">
      <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-3">
        <h4 className="flex items-center gap-2 font-semibold">
          {icon}
          {title}
        </h4>
        <CopyButton value={copyValue} variant="button" />
      </div>
      {children}
    </section>
  );
}

export function DraftsAndJson({
  drafts,
  questionId,
  result,
}: DraftsAndJsonProps) {
  const row = { q: questionId, ...result };
  const pretty = JSON.stringify(row, null, 2);
  const jsonl = JSON.stringify(row);
  const { internalReminder, supplierDraft } = drafts;

  return (
    <div className="flex flex-col gap-8">
      {(internalReminder || supplierDraft) && (
        <section aria-label="Drafts">
          <h3 className="mb-3 text-base font-semibold">Drafts</h3>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {internalReminder && (
              <Panel
                title="Internal reminder"
                icon={<BellRing className="size-4 text-ink-3" aria-hidden />}
                copyValue={internalReminder.message}
              >
                <dl className="flex flex-wrap gap-x-6 gap-y-2 px-4 pt-4">
                  <div>
                    <dt className="text-ink-3">To</dt>
                    <dd className="mt-0.5">{internalReminder.recipient}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-3">Mode</dt>
                    <dd className="mt-0.5">{internalReminder.mode}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-3">Rings</dt>
                    <dd className="mt-0.5 font-mono text-xs tabular-nums">
                      {internalReminder.ring}
                    </dd>
                  </div>
                </dl>
                <p className="whitespace-pre-wrap p-4 leading-relaxed">
                  {internalReminder.message}
                </p>
              </Panel>
            )}

            {supplierDraft && (
              <Panel
                title="Supplier draft"
                icon={<Lock className="size-4 text-ok" aria-hidden />}
                copyValue={supplierDraft.body}
              >
                <dl className="space-y-2 px-4 pt-4">
                  <div className="flex gap-3">
                    <dt className="w-14 shrink-0 text-ink-3">To</dt>
                    <dd className="min-w-0 [overflow-wrap:anywhere]">
                      {supplierDraft.to}
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-14 shrink-0 text-ink-3">Subject</dt>
                    <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">
                      {supplierDraft.subject}
                    </dd>
                  </div>
                </dl>
                <pre className="custom-scrollbar m-4 overflow-x-auto whitespace-pre-wrap bg-sunk p-3 font-mono text-xs leading-relaxed">
                  {supplierDraft.body}
                </pre>
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-rule px-4 py-3">
                  <span className="text-ink-3">Redacted before sending</span>
                  {supplierDraft.redacted.length === 0 ? (
                    <span className="text-ink-2">nothing</span>
                  ) : (
                    supplierDraft.redacted.map((field) => (
                      <span
                        key={field}
                        className="border border-rule px-1.5 py-0.5 font-mono text-xs text-ink-2"
                      >
                        {field}
                      </span>
                    ))
                  )}
                </div>
              </Panel>
            )}
          </div>
        </section>
      )}

      <details className="group border border-rule bg-sheet">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
          <Code2 className="size-4 text-ink-3" aria-hidden />
          Checker JSONL row
          <ChevronDown
            className="ml-auto size-4 text-ink-3 transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="border-t border-rule">
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <p className="text-ink-3">Copy gives the single-line form.</p>
            <CopyButton value={jsonl} label="Copy JSONL" variant="button" />
          </div>
          <pre className="custom-scrollbar max-h-96 overflow-auto bg-sunk px-4 py-3 font-mono text-xs leading-relaxed">
            {pretty}
          </pre>
        </div>
      </details>
    </div>
  );
}
