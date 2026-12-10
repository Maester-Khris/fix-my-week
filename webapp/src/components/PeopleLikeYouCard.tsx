import type { RankedPeer } from "../peers";

interface Props {
  peers: RankedPeer[];
  compact?: boolean;
  label?: string;
  onOpenProfile?: () => void;
  onRefresh?: () => void;
}

export function PeopleLikeYouCard({ peers, compact = false, label = "Example people (seeded for the demo)", onOpenProfile, onRefresh }: Props) {
  return (
    <section
      aria-labelledby={compact ? "people-dashboard-heading" : "people-profile-heading"}
      className="space-y-2.5 rounded-xl border border-stone-200 bg-surface p-3.5 shadow-xs sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id={compact ? "people-dashboard-heading" : "people-profile-heading"}
            className="text-[13px] font-semibold text-ink"
          >
            People like you
          </h2>
          <p className="text-[11px] text-stone-500">{label}</p>
        </div>
        {(onRefresh || onOpenProfile) && (
          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="rounded-lg border border-stone-200 bg-bg px-2.5 py-1 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:text-ink"
              >
                Refresh
              </button>
            )}
            {onOpenProfile && (
              <button
                type="button"
                onClick={onOpenProfile}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Edit interests →
              </button>
            )}
          </div>
        )}
      </div>

      <ul className={compact ? "space-y-2" : "grid gap-3 md:grid-cols-3"}>
        {peers.map(({ peer, sharedInterests, matchedWords }) => (
          <li
            key={peer.name}
            className="flex flex-col gap-1.5 rounded-xl border border-stone-200 bg-bg/60 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-sm font-bold text-ink">{peer.name}</span>
              {peer.goal && <span className="text-[11px] font-medium text-stone-500">{peer.goal}</span>}
            </div>

            {!compact && <p className="text-xs text-stone-600">{peer.bio}</p>}

            <div className="flex flex-wrap gap-1">
              {sharedInterests.length > 0 ? (
                sharedInterests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-primary"
                  >
                    Shared: {interest}
                  </span>
                ))
              ) : matchedWords.length > 0 ? (
                <span className="rounded-full bg-agent-bg px-2 py-0.5 text-[10px] font-semibold text-agent">
                  Goal match: {matchedWords.slice(0, 2).join(", ")}
                </span>
              ) : (
                peer.interests.slice(0, 2).map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600"
                  >
                    {interest}
                  </span>
                ))
              )}
            </div>

            <p className={`text-xs leading-relaxed text-stone-700 ${compact ? "line-clamp-3" : ""}`}>
              {peer.recoveryStory}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
