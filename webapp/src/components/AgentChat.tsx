import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Proposal, ProposalAction } from "../../../shared/types";
import { dayAndTime } from "../dates";
import { AgentHeader, type AgentStatus } from "./AgentHeader";
import { AgentTimeline, type TimelineMessage } from "./AgentTimeline";
import { reducedMotion } from "./DayList";

export type Busy = "toggle" | "checkin" | "decide" | "chat" | null;

export type ChatMessage =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "agent"; text: string; thinking?: boolean }
  | { id: string; kind: "error"; text: string }
  | TimelineMessage
  | {
      id: string;
      kind: "proposal";
      proposal: Proposal;
      status: "pending" | "approved" | "rejected" | "superseded";
      oldTitles: Record<string, string>;
    };

const SUGGESTED_PROMPTS = [
  "How's my week looking?",
  "Who else recovered like me?",
  "What would you move?",
] as const;

interface Props {
  selectedGoalTitle: string;
  activeProposalId: string | null;
  agentStatus: AgentStatus;
  busy: Busy;
  capped: boolean;
  starting: boolean;
  messages: ChatMessage[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCheckIn: () => void;
  onRestart: () => void;
  onDecide: (action: ProposalAction["action"]) => void;
  onSendMessage: (text: string) => void;
}

export function AgentChat({
  selectedGoalTitle,
  activeProposalId,
  agentStatus,
  busy,
  capped,
  starting,
  messages,
  mobileOpen,
  onCloseMobile,
  onCheckIn,
  onRestart,
  onDecide,
  onSendMessage,
}: Props) {
  const [draft, setDraft] = useState("");
  const chatLogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatLogRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [messages, mobileOpen, busy]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy !== null) return;
    onSendMessage(text);
    setDraft("");
  }

  const restartNeeded = capped && !activeProposalId;
  const isWorking = busy === "checkin" || busy === "decide" || busy === "chat";

  return (
    <aside
      aria-label="Agent chat"
      className={`${
        mobileOpen ? "fixed inset-0 z-40 flex h-dvh flex-col bg-surface" : "hidden"
      } lg:static lg:z-auto lg:flex lg:h-auto lg:min-h-0 lg:w-[370px] lg:shrink-0 lg:flex-col lg:border-l lg:border-stone-200 lg:bg-surface xl:w-[400px]`}
    >
      <AgentHeader status={agentStatus} onCloseMobile={onCloseMobile} />

      <div
        ref={chatLogRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-bg/55 px-3.5 py-3.5 sm:px-4"
      >
        <div className="msg-in flex justify-start">
          <p className="inline-flex max-w-[92%] items-center gap-2 rounded-2xl rounded-bl-sm border border-stone-200 bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-xs">
            <span>
              I&apos;m watching &ldquo;{selectedGoalTitle}&rdquo;. Run an agent check-in anytime — nothing changes until
              you approve.
            </span>
          </p>
        </div>

        {messages.map((m) => {
          if (m.kind === "user") {
            return (
              <div key={m.id} className="msg-in flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-3.5 py-2.5 text-sm leading-relaxed text-white">
                  {m.text}
                </p>
              </div>
            );
          }

          if (m.kind === "error") {
            return (
              <p
                key={m.id}
                role="alert"
                className="msg-in rounded-xl border border-missed bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-missed"
              >
                {m.text}
              </p>
            );
          }

          if (m.kind === "timeline") {
            return (
              <AgentTimeline
                key={m.id}
                item={m}
                activeProposalId={activeProposalId}
                busy={busy}
                onDecide={onDecide}
              />
            );
          }

          if (m.kind === "agent") {
            return (
              <div key={m.id} className="msg-in flex justify-start">
                <p
                  className={`inline-flex max-w-[90%] items-center gap-2 rounded-2xl rounded-bl-sm border border-stone-200 bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-xs ${
                    m.thinking ? "font-medium" : ""
                  }`}
                >
                  {m.thinking && (
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full bg-agent motion-safe:animate-pulse"
                    />
                  )}
                  <span>{m.text}</span>
                </p>
              </div>
            );
          }

          const isLivePending = m.status === "pending" && activeProposalId === m.proposal.id;

          return (
            <article
              key={m.id}
              aria-label="Schedule rebuild proposal"
              className="msg-in rounded-xl border-2 border-agent/30 bg-surface p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wider text-agent uppercase">Proposed rebuild</h3>
                {m.status === "approved" && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-done">
                    Approved
                  </span>
                )}
                {m.status === "rejected" && (
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                    Rejected
                  </span>
                )}
                {m.status === "superseded" && (
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-500">
                    Replaced
                  </span>
                )}
              </div>

              <p className="mt-2 rounded-xl bg-agent-bg p-3 text-sm leading-snug font-medium text-agent">
                {m.proposal.summary}
              </p>

              <ul className="mt-3 divide-y divide-stone-100">
                {m.proposal.changes.map((c) => {
                  const oldTitle = m.oldTitles[c.event_id];
                  return (
                    <li key={c.event_id} className="py-2.5 first:pt-1 last:pb-1">
                      <div className="text-sm font-semibold text-ink">
                        {c.title}
                        {oldTitle && oldTitle !== c.title && (
                          <span className="text-xs font-normal text-stone-600"> (was {oldTitle})</span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="sr-only">From </span>
                        <s className="rounded-md bg-stone-100 px-2 py-0.5 text-stone-600">{dayAndTime(c.from)}</s>
                        <span aria-hidden="true" className="text-stone-500">
                          →
                        </span>
                        <span className="sr-only"> to </span>
                        <strong className="rounded-md bg-agent px-2 py-0.5 text-white">{dayAndTime(c.to)}</strong>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {isLivePending && (
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <p className="mb-2.5 text-center text-xs text-stone-600">Nothing changes until you approve.</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onDecide("reject")}
                      disabled={busy !== null}
                      className="flex-1 rounded-lg border-2 border-stone-300 bg-surface py-2.5 text-sm font-semibold text-ink transition hover:bg-stone-50 disabled:opacity-60"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecide("approve")}
                      disabled={busy !== null}
                      aria-label={busy === "decide" ? "Approve new week (saving)" : "Approve new week"}
                      className="flex-[1.5] rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                    >
                      {busy === "decide" ? "Approve new week..." : "Approve new week"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {isWorking && (
          <div className="msg-in flex justify-start">
            <div
              role="status"
              aria-label="ReBound Agent is typing"
              className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-stone-200 bg-surface px-3.5 py-2.5 text-ink shadow-xs"
            >
              <span className="sr-only">ReBound Agent is working...</span>
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-agent motion-safe:animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-agent motion-safe:animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-agent motion-safe:animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-stone-200 bg-surface p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div aria-label="Suggested prompts" className="mb-2.5 flex flex-wrap gap-1.5">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSendMessage(prompt)}
              disabled={busy !== null || starting}
              className="disabled:opacity-60 rounded-full border border-stone-200 bg-surface px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {!activeProposalId && (
          <button
            type="button"
            onClick={restartNeeded ? onRestart : onCheckIn}
            disabled={busy !== null || starting}
            className={`w-full rounded-lg py-2.5 text-sm font-semibold text-white shadow-xs transition disabled:opacity-65 ${
              busy === "checkin" ? "bg-agent motion-safe:animate-pulse" : "bg-primary hover:bg-teal-800"
            }`}
          >
            {busy === "checkin"
              ? "Thinking..."
              : starting
                ? "Setting up your week..."
                : restartNeeded
                  ? "Start a fresh demo"
                  : "Agent check-in"}
          </button>
        )}

        <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-2">
          <label htmlFor="agent-chat-input" className="sr-only">
            Message the agent
          </label>
          <input
            id="agent-chat-input"
            type="text"
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about your week..."
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-500"
          />
          <button
            type="submit"
            disabled={!draft.trim() || busy !== null}
            className="shrink-0 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </aside>
  );
}
