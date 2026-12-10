import type { Proposal, ProposalAction } from "../../../shared/types";
import { dayAndTime } from "../dates";
import type { Busy } from "./AgentChat";

export interface TimelineMessage {
  id: string;
  kind: "timeline";
  progressText: string;
  peerNames: string[];
  step: 0 | 1 | 2 | 3 | 4;
  visibleChanges: number;
  proposal: Proposal | null;
  oldTitles: Record<string, string>;
  replyText: string | null;
  errorText: string | null;
  decision: "pending" | "approved" | "rejected" | "superseded" | "none";
}

interface Props {
  item: TimelineMessage;
  activeProposalId: string | null;
  busy: Busy;
  onDecide: (action: ProposalAction["action"]) => void;
}

type StepVisual = "pending" | "active" | "done" | "error" | "muted";

function StepBadge({ visual }: { visual: StepVisual }) {
  if (visual === "active") {
    return (
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-agent/30 border-t-agent motion-safe:animate-spin"
      />
    );
  }
  if (visual === "done") {
    return (
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-done text-[11px] font-bold text-white"
      >
        ✓
      </span>
    );
  }
  if (visual === "error") {
    return (
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-missed text-[11px] font-bold text-white"
      >
        !
      </span>
    );
  }
  if (visual === "muted") {
    return (
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-stone-200 text-[10px] font-bold text-stone-500"
      >
        –
      </span>
    );
  }
  return <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-stone-200 bg-white" />;
}

export function AgentTimeline({ item, activeProposalId, busy, onDecide }: Props) {
  const { step, progressText, peerNames, visibleChanges, proposal, oldTitles, replyText, errorText, decision } = item;

  const hasChanges = Boolean(proposal && proposal.changes.length > 0);
  const shownChanges = proposal ? proposal.changes.slice(0, step >= 3 ? proposal.changes.length : visibleChanges) : [];
  const isLivePending = Boolean(
    proposal && decision === "pending" && activeProposalId === proposal.id && step === 3,
  );

  const step1Visual: StepVisual = step === 0 ? "active" : "done";
  const step2Visual: StepVisual = step < 1 ? "pending" : step === 1 ? "active" : "done";
  const step3Visual: StepVisual =
    errorText && step >= 2
      ? "error"
      : step < 2
        ? "pending"
        : step === 2
          ? "active"
          : "done";
  const step4Visual: StepVisual =
    errorText || (step === 4 && decision === "none") || decision === "superseded"
      ? "muted"
      : step < 3
        ? "pending"
        : step === 3
          ? "active"
          : "done";

  return (
    <article
      aria-label="Agent check-in timeline"
      className="rounded-2xl border border-indigo-200/80 bg-white p-3.5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2">
        <span className="text-[11px] font-bold tracking-wider text-agent uppercase">Agent check-in</span>
        {decision === "approved" && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-done">Approved</span>
        )}
        {decision === "rejected" && (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
            Rejected
          </span>
        )}
        {decision === "superseded" && (
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-500">
            Replaced
          </span>
        )}
      </div>

      <ol className="mt-3 space-y-3">
        <li className="flex items-start gap-2.5">
          <StepBadge visual={step1Visual} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-ink">Reading your progress</p>
            {step >= 1 ? (
              <p className="mt-0.5 text-xs font-medium text-stone-700">{progressText}</p>
            ) : (
              <p className="mt-0.5 text-xs text-stone-500">Checking done and missed sessions...</p>
            )}
          </div>
        </li>

        <li className="flex items-start gap-2.5">
          <StepBadge visual={step2Visual} />
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold ${step < 1 ? "text-stone-400" : "text-ink"}`}>Finding people like you</p>
            {step >= 2 ? (
              <p className="mt-0.5 text-xs font-medium text-stone-700">
                {peerNames.length > 0 ? `${peerNames.join(", ")} (seeded examples)` : "Seeded recovery examples"}
              </p>
            ) : step === 1 ? (
              <p className="mt-0.5 text-xs text-stone-500">Matching recovery stories...</p>
            ) : null}
          </div>
        </li>

        <li className="flex items-start gap-2.5">
          <StepBadge visual={step3Visual} />
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold ${step < 2 ? "text-stone-400" : "text-ink"}`}>Rebuilding your week</p>

            {errorText ? (
              <p role="alert" className="mt-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs font-medium text-missed">
                {errorText}
              </p>
            ) : step === 2 && shownChanges.length === 0 ? (
              <p className="mt-0.5 text-xs text-stone-500">Finding open slots for missed sessions...</p>
            ) : null}

            {!errorText && step >= 3 && !hasChanges && (
              <p className="mt-0.5 text-xs font-medium text-done">
                {replyText ?? "You're on track. Nothing to move this week."}
              </p>
            )}

            {shownChanges.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {shownChanges.map((c) => {
                  const oldTitle = oldTitles[c.event_id];
                  return (
                    <li
                      key={c.event_id}
                      className="rounded-xl border border-dashed border-agent/50 bg-agent-bg/60 px-2.5 py-2"
                    >
                      <div className="text-xs font-semibold text-ink">
                        {c.title}
                        {oldTitle && oldTitle !== c.title && (
                          <span className="font-normal text-stone-600"> (was {oldTitle})</span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px]">
                        <span className="sr-only">From </span>
                        <s className="rounded bg-white/80 px-1.5 py-0.5 text-stone-600">{dayAndTime(c.from)}</s>
                        <span aria-hidden="true" className="text-stone-500">
                          →
                        </span>
                        <span className="sr-only">to </span>
                        <strong className="rounded bg-agent px-1.5 py-0.5 text-white">{dayAndTime(c.to)}</strong>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </li>

        <li className="flex items-start gap-2.5">
          <StepBadge visual={step4Visual} />
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold ${step < 3 ? "text-stone-400" : "text-ink"}`}>Waiting for your sign-off</p>

            {errorText ? (
              <p className="mt-0.5 text-xs text-stone-500">Stopped before changes.</p>
            ) : step === 4 && decision === "none" ? (
              <p className="mt-0.5 text-xs text-stone-600">No changes needed.</p>
            ) : decision === "approved" ? (
              <p className="mt-0.5 text-xs font-semibold text-done">Approved — your week is rebuilt.</p>
            ) : decision === "rejected" ? (
              <p className="mt-0.5 text-xs text-stone-600">Rejected — kept your current week.</p>
            ) : decision === "superseded" ? (
              <p className="mt-0.5 text-xs text-stone-500">Replaced by a newer check-in.</p>
            ) : null}

            {isLivePending && proposal && (
              <div className="mt-2 rounded-xl border-2 border-agent/40 bg-agent-bg/65 p-3">
                <p className="text-xs leading-relaxed font-medium text-agent">{proposal.summary}</p>
                <p className="mt-2 text-[11px] font-medium text-stone-600">Nothing changes until you approve.</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onDecide("reject")}
                    disabled={busy !== null}
                    className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-stone-50 disabled:opacity-60"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => onDecide("approve")}
                    disabled={busy !== null}
                    aria-label={busy === "decide" ? "Approve new week (saving)" : "Approve new week"}
                    className="flex-[1.6] rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    {busy === "decide" ? "Approve new week..." : "Approve new week"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </li>
      </ol>
    </article>
  );
}
