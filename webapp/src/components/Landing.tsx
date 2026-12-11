interface Props {
  busy: boolean;
  error: string | null;
  onTry: () => void;
  onSignIn?: () => void;
}

interface Step {
  number: string;
  title: string;
  badgeTone: string;
  accentBar: string;
  summary: string;
  description: string;
}

interface Feature {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  previewLabel: string;
  previewDetail: string;
  tone: string;
}

const STEPS: readonly Step[] = [
  {
    number: "01",
    title: "Notice",
    badgeTone: "bg-amber-50 text-missed border-amber-200",
    accentBar: "bg-missed",
    summary: "Spots slipped sessions automatically",
    description:
      "See what is done, what is upcoming, and exactly how many sessions slipped — without manually rebuilding your calendar.",
  },
  {
    number: "02",
    title: "Propose",
    badgeTone: "bg-agent-bg text-agent border-indigo-200",
    accentBar: "bg-agent",
    summary: "Grounded in pgvector goal matching",
    description:
      "The agent borrows recovery patterns that worked for people with similar goals and drafts a realistic catch-up week on open days.",
  },
  {
    number: "03",
    title: "Approve",
    badgeTone: "bg-emerald-50 text-done border-emerald-200",
    accentBar: "bg-done",
    summary: "You stay in control of every edit",
    description:
      "Review the before-and-after schedule side by side. Tap approve to apply the rebuilt week, or reject and keep everything as it is.",
  },
];

const FEATURES: readonly Feature[] = [
  {
    id: "chat",
    eyebrow: "Agent chat",
    title: "Re-plan in plain language",
    description:
      "Tell the agent what threw off your week — a late meeting, travel, or low energy — and get an updated recovery proposal in seconds.",
    previewLabel: "Check-in",
    previewDetail: "“Missed Wednesday’s tempo run — keep Sunday light.”",
    tone: "bg-agent-bg text-agent border-indigo-200",
  },
  {
    id: "pgvector",
    eyebrow: "People like you",
    title: "Matched with similar goals",
    description:
      "Uses pgvector similarity matching to borrow pacing adjustments that helped others with the same goal finish after falling behind.",
    previewLabel: "pgvector match",
    previewDetail: "Spacing mid-week volume to open Friday slots",
    tone: "bg-emerald-50 text-done border-emerald-200",
  },
  {
    id: "calendar",
    eyebrow: "Day / week / month",
    title: "Every horizon in one calendar",
    description:
      "Zoom into today’s session, scan the full week’s recovery shifts, or step back to the month view without losing momentum.",
    previewLabel: "Views",
    previewDetail: "Day · Week · Month synchronized",
    tone: "bg-stone-100 text-ink border-stone-200",
  },
  {
    id: "approval",
    eyebrow: "Approval gate",
    title: "Nothing changes without you",
    description:
      "Every reschedule is staged as a transparent diff first. One tap approves the new week; rejecting leaves your calendar untouched.",
    previewLabel: "Diff required",
    previewDetail: "Wed 7:00 AM → Fri 7:00 AM · Pending your tap",
    tone: "bg-amber-50 text-missed border-amber-200",
  },
];

function FeatureIcon({ id }: { id: string }) {
  switch (id) {
    case "chat":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
          />
        </svg>
      );
    case "pgvector":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z"
          />
        </svg>
      );
    case "calendar":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
          />
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
          />
        </svg>
      );
  }
}

export function Landing({ busy, error, onTry, onSignIn }: Props) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-bg text-ink">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-night/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <a
            href="#top"
            className="inline-flex shrink-0 items-center rounded-xl bg-surface px-2.5 py-1 shadow-xs ring-1 ring-white/15 transition hover:bg-white"
          >
            <img src="/logo.svg" alt="ReBound" className="h-7 w-auto" />
          </a>

          <nav aria-label="Primary" className="flex items-center gap-3 sm:gap-6">
            <a
              href="#how-it-works"
              className="hidden rounded-lg px-2 py-1 text-sm font-medium text-stone-200 transition hover:text-white sm:inline-block"
            >
              How it works
            </a>
            <a
              href="#features"
              className="hidden rounded-lg px-2 py-1 text-sm font-medium text-stone-200 transition hover:text-white sm:inline-block"
            >
              Features
            </a>
            <button
              type="button"
              onClick={onTry}
              disabled={busy}
              className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-night shadow-xs transition hover:bg-emerald-300 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? "Setting up..." : "Try it"}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Dark Hero */}
        <section className="relative isolate overflow-hidden bg-night pt-12 pb-18 text-white sm:pt-16 sm:pb-24 lg:pt-24 lg:pb-28">
          {/* Ambient mint & indigo glows */}
          <div
            aria-hidden="true"
            className="hero-glow-mint pointer-events-none absolute -top-32 -left-24 -z-10 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgb(52_211_153/0.22),transparent)] blur-3xl sm:size-[36rem]"
          />
          <div
            aria-hidden="true"
            className="hero-glow-indigo pointer-events-none absolute top-12 -right-28 -z-10 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(99_102_241/0.26),transparent)] blur-3xl sm:size-[40rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-black/20 to-transparent"
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
              {/* Left Copy */}
              <div className="flex min-w-0 flex-col items-start gap-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-stone-100 backdrop-blur-xs">
                  <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
                  Approval-first weekly recovery · pgvector goal matching
                </p>

                <div className="space-y-5">
                  <h1 className="text-[2.75rem] leading-[0.98] font-bold tracking-[-0.04em] text-balance text-white sm:text-6xl lg:text-[4.5rem]">
                    Fell behind?{" "}
                    <span className="block bg-gradient-to-r from-mint via-emerald-200 to-indigo-300 bg-clip-text text-transparent">
                      Rebound.
                    </span>
                  </h1>
                  <p className="max-w-lg text-lg leading-[1.55] text-stone-200 text-pretty sm:text-xl">
                    This agent rebuilds your week. You just tap approve, and you&apos;re bound to finish.
                  </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-5">
                  <button
                    type="button"
                    onClick={onTry}
                    disabled={busy}
                    className="w-full rounded-xl bg-mint px-8 py-4 text-base font-bold text-night shadow-lg shadow-emerald-950/40 transition duration-150 hover:-translate-y-px hover:bg-emerald-300 active:translate-y-0 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
                  >
                    {busy ? (
                      "Setting up your week..."
                    ) : (
                      <>
                        Try it <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>
                  <div className="text-center text-sm text-stone-300 sm:text-left">
                    <p className="font-semibold text-white">No sign-up needed</p>
                    <p>Nothing changes until you approve.</p>
                  </div>
                </div>

                {onSignIn && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={busy}
                    className="w-full rounded-xl border border-white/20 bg-white/8 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-60 sm:w-auto"
                  >
                    Sign in with Google
                  </button>
                )}

                {error && (
                  <p
                    role="alert"
                    className="w-full max-w-md rounded-2xl border border-amber-300/60 bg-amber-950/70 px-4 py-3 text-sm font-medium text-amber-100"
                  >
                    {error}
                  </p>
                )}

                <ul className="grid w-full max-w-lg grid-cols-1 gap-2.5 border-t border-white/12 pt-5 text-xs text-stone-200 sm:grid-cols-3">
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-mint">
                      ✓
                    </span>
                    Notices missed days
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-mint">
                      ✓
                    </span>
                    Borrows proven recoveries
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-mint">
                      ✓
                    </span>
                    One-tap approve or reject
                  </li>
                </ul>
              </div>

              {/* Right Animated Product Mockup */}
              <div
                aria-label="Preview of a weekly schedule where a missed session moves to an open day"
                className="relative isolate min-w-0"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-3xl bg-gradient-to-tr from-mint/20 via-indigo-400/15 to-transparent blur-2xl"
                />
                <div className="rounded-2xl border border-white/15 bg-surface p-4 text-ink shadow-float ring-1 ring-black/10 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">This week</p>
                      <p className="truncate text-base font-bold text-ink">Run 10k in 6 weeks</p>
                    </div>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-missed">
                      1 session behind
                    </span>
                  </div>

                  <ol className="mt-4 space-y-2.5">
                    <li className="flex items-center gap-3 rounded-xl border border-stone-200 bg-bg/60 p-3">
                      <div className="w-10 shrink-0 text-center">
                        <div className="text-[11px] font-semibold text-stone-500 uppercase">Mon</div>
                        <div className="tabular text-base leading-tight font-bold text-ink">12</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-stone-500 line-through">
                          Easy run, 4 km
                        </div>
                        <div className="text-xs text-stone-500">
                          7:00 AM <span className="font-semibold text-done">· Done</span>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-done text-sm font-bold text-white"
                      >
                        ✓
                      </span>
                    </li>

                    <li className="mockup-missed-card relative flex items-center gap-3 rounded-xl border border-dashed border-missed/65 bg-amber-50/80 p-3">
                      <div className="w-10 shrink-0 text-center">
                        <div className="text-[11px] font-semibold text-missed uppercase">Wed</div>
                        <div className="tabular text-base leading-tight font-bold text-ink">14</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-stone-600 line-through">
                          Tempo run, 4 km
                        </div>
                        <div className="text-xs text-missed">
                          7:00 AM · <span className="font-semibold">Missed · Shifting to Fri</span>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="mockup-arrow-bounce shrink-0 rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-missed"
                      >
                        ↓ Fri
                      </span>
                    </li>

                    <li className="mockup-moved-card flex items-center gap-3 rounded-xl border border-agent bg-agent-bg p-3">
                      <div className="w-10 shrink-0 text-center">
                        <div className="text-[11px] font-semibold text-agent uppercase">Fri</div>
                        <div className="tabular text-base leading-tight font-bold text-ink">16</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-ink">Tempo run, 4 km</div>
                        <div className="text-xs text-agent">
                          7:00 AM · <span className="font-bold">Moved from Wed</span>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 rounded-full bg-agent px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        New day
                      </span>
                    </li>

                    <li className="flex items-center gap-3 rounded-xl border border-stone-200 bg-surface p-3">
                      <div className="w-10 shrink-0 text-center">
                        <div className="text-[11px] font-semibold text-stone-500 uppercase">Sun</div>
                        <div className="tabular text-base leading-tight font-bold text-ink">18</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-ink">Long run, 6 km</div>
                        <div className="text-xs text-stone-600">7:00 AM · Upcoming</div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="size-8 shrink-0 rounded-full border-2 border-stone-300 bg-surface"
                      />
                    </li>
                  </ol>

                  <div className="mt-4 rounded-xl border border-indigo-200 bg-agent-bg p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-agent uppercase">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-agent" />
                        Agent proposal
                      </span>
                      <span className="inline-flex flex-wrap items-center gap-1.5 text-xs">
                        <s className="rounded bg-surface/90 px-1.5 py-0.5 text-stone-600">Wed 7:00 AM</s>
                        <span aria-hidden="true" className="text-agent">
                          →
                        </span>
                        <strong className="rounded bg-agent px-1.5 py-0.5 text-white">Fri 7:00 AM</strong>
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-stone-600">Nothing changes until you approve.</span>
                      <div aria-hidden="true" className="flex items-center gap-2 text-xs font-semibold">
                        <span className="rounded-lg border border-stone-300 bg-surface px-2.5 py-1 text-stone-700">
                          Reject
                        </span>
                        <span className="mockup-approve-pill rounded-lg bg-primary px-3 py-1 text-white">
                          Approve
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works: Notice, Propose, Approve */}
        <section id="how-it-works" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-primary uppercase">How it works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                Notice. Propose. Approve.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-stone-600 sm:text-lg">
                A calm three-step loop built for weeks that do not go according to plan.
              </p>
            </div>

            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((step) => (
                <li
                  key={step.number}
                  className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-surface p-6 shadow-card transition duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className={`mb-5 h-1 w-12 rounded-full ${step.accentBar}`} aria-hidden="true" />
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold tracking-wider ${step.badgeTone}`}
                      >
                        {step.number}
                      </span>
                      <span className="text-xs font-medium text-stone-500">{step.summary}</span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-ink">{step.title}</h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-stone-600">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="border-t border-stone-200/80 bg-stone-50/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold tracking-widest text-agent uppercase">Built for recovery</p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                  Every tool you need to rebound fast
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-stone-600">
                Smart recovery suggestions paired with strict user control before a single slot moves.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <article
                  key={feature.id}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-surface p-6 shadow-card sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex size-10 items-center justify-center rounded-xl border ${feature.tone}`}
                      >
                        <FeatureIcon id={feature.id} />
                      </span>
                      <span className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                        {feature.eyebrow}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-ink">{feature.title}</h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-stone-600">{feature.description}</p>
                  </div>

                  <div className="mt-6 rounded-xl border border-stone-200/90 bg-bg/60 px-3.5 py-2.5">
                    <span className="block text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                      {feature.previewLabel}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-ink">{feature.previewDetail}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA Band */}
        <section className="relative isolate overflow-hidden bg-night py-20 text-white sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-[32rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(52_211_153/0.20),transparent)] blur-3xl"
          />
          <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-medium text-mint">
              No sign-up needed
            </p>
            <h2 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-balance text-white sm:text-5xl">
              Your week slipped. Your goal doesn&apos;t have to.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-200 sm:text-lg">
              Launch an interactive week right now, inspect the agent&apos;s proposed catch-up plan, and tap approve
              only when it fits.
            </p>
            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={onTry}
                disabled={busy}
                className="w-full rounded-xl bg-mint px-8 py-4 text-base font-bold text-night shadow-lg shadow-emerald-950/40 transition duration-150 hover:-translate-y-px hover:bg-emerald-300 active:translate-y-0 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
              >
                {busy ? (
                  "Setting up your week..."
                ) : (
                  <>
                    Try it <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
              {onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={busy}
                  className="w-full rounded-xl border border-white/20 bg-white/8 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-60 sm:w-auto"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-bg">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <img src="/logo.svg" alt="ReBound" className="h-6 w-auto" />
            <span className="font-bold text-ink">ReBound</span>
            <span>Nothing changes without your approval. No sign-up required.</span>
          </div>
          <button
            type="button"
            onClick={onTry}
            disabled={busy}
            className="rounded-lg font-semibold text-primary hover:underline disabled:opacity-60"
          >
            {busy ? "Setting up your week..." : "Try it now →"}
          </button>
        </div>
      </footer>
    </div>
  );
}
