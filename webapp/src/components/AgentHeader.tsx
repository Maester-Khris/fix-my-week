export type AgentStatus = "watching" | "thinking" | "waiting" | "done";

interface Props {
  status: AgentStatus;
  onCloseMobile: () => void;
}

const STATUS_META: Record<AgentStatus, { label: string; dot: string; text: string; ring: string }> = {
  watching: {
    label: "Watching your week",
    dot: "bg-primary motion-safe:animate-pulse",
    text: "text-primary",
    ring: "from-teal-500 via-indigo-500 to-agent",
  },
  thinking: {
    label: "Thinking",
    dot: "bg-agent motion-safe:animate-ping",
    text: "text-agent",
    ring: "from-agent via-violet-500 to-teal-400 motion-safe:animate-spin",
  },
  waiting: {
    label: "Waiting for your sign-off",
    dot: "bg-missed motion-safe:animate-pulse",
    text: "text-missed",
    ring: "from-amber-500 via-agent to-indigo-600",
  },
  done: {
    label: "Done",
    dot: "bg-done",
    text: "text-done",
    ring: "from-done via-teal-500 to-emerald-400",
  },
};

const CAPABILITIES = [
  "Reads progress",
  "Finds people like you",
  "Proposes a new week",
  "Never edits without approval",
] as const;

export function AgentHeader({ status, onCloseMobile }: Props) {
  const meta = STATUS_META[status];

  return (
    <header className="shrink-0 border-b border-stone-200 bg-agent-bg/70 px-3.5 py-3 sm:px-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div aria-hidden="true" className="relative flex size-10 shrink-0 items-center justify-center">
            <span
              className={`absolute inset-0 rounded-full bg-gradient-to-tr opacity-85 ${meta.ring}`}
            />
            <span className="relative flex size-8 items-center justify-center rounded-full bg-white shadow-xs">
              <span
                className={`size-4 rounded-full bg-gradient-to-br from-agent to-primary ${
                  status === "thinking" ? "motion-safe:animate-pulse" : ""
                }`}
              />
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-ink">ReBound Agent</h2>
            <p role="status" className={`flex items-center gap-1.5 truncate text-xs font-semibold ${meta.text}`}>
              <span className="relative flex size-2 shrink-0 items-center justify-center">
                <span aria-hidden="true" className={`size-2 rounded-full ${meta.dot}`} />
              </span>
              <span className="truncate">{meta.label}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="shrink-0 rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink lg:hidden"
        >
          Back to week
        </button>
      </div>

      <ul aria-label="Agent capabilities" className="mt-2.5 flex flex-wrap gap-1.5">
        {CAPABILITIES.map((chip) => (
          <li
            key={chip}
            className="rounded-full border border-indigo-200/80 bg-white/90 px-2 py-0.5 text-[11px] font-medium text-stone-700"
          >
            {chip}
          </li>
        ))}
      </ul>
    </header>
  );
}
