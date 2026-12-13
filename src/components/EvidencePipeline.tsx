import { CopyButton } from "@/components/CopyButton";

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
  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Evidence trail">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h3 className="text-base font-semibold">Evidence trail</h3>
          <p className="text-ink-3">
            {acceptedEvidence.length} steps verified
          </p>
        </div>

        <ol className="border-t border-strong">
          {acceptedEvidence.map((item, idx) => (
            <li
              key={item.step}
              className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b border-rule py-3.5 sm:grid-cols-[2rem_minmax(0,1fr)_auto]"
            >
              <span className="pt-px font-mono text-ink-3 tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{item.step}</p>
                <p className="mt-0.5 max-w-prose text-ink-2">{item.detail}</p>
              </div>
              <div className="col-start-2 sm:col-start-auto">
                <CopyButton value={item.recordId} title="Copy record ID">
                  {item.recordId}
                </CopyButton>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Rejected evidence">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h3 className="text-base font-semibold">Rejected evidence</h3>
          <p
            className={
              rejectedEvidence.length > 0 ? "font-medium text-warn" : "text-ink-3"
            }
          >
            {rejectedEvidence.length} filtered
          </p>
        </div>

        {rejectedEvidence.length === 0 ? (
          <p className="border-t border-strong pt-3 text-ink-2">
            Nothing was rejected before this timestamp: no rejected handoffs,
            bounced or draft mails, or superseded quotes.
          </p>
        ) : (
          <ul className="border-t border-strong">
            {rejectedEvidence.map((rej) => (
              <li
                key={`${rej.type}-${rej.id}`}
                className="grid gap-x-6 gap-y-1 border-b border-rule border-l-2 border-l-warn py-3 pl-4 sm:grid-cols-[12rem_minmax(0,1fr)]"
              >
                <div className="min-w-0">
                  <p className="font-medium">{rej.type}</p>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 font-mono text-xs text-ink-3">
                    <span>{rej.id}</span>
                    <span className="tabular-nums">{rej.at.slice(11, 16)}</span>
                  </p>
                </div>
                <p className="max-w-prose text-ink-2">{rej.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
