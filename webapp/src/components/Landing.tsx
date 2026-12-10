interface Props {
  busy: boolean;
  error: string | null;
  onTry: () => void;
  onSignIn?: () => void;
}

const STEPS = [
  {
    number: "01",
    title: "Notice",
    tone: "bg-amber-50 text-missed border-amber-200",
    description:
      "See what is done, what is upcoming, and how many sessions slipped — without manually rebuilding your calendar.",
  },
  {
    number: "02",
    title: "Propose",
    tone: "bg-agent-bg text-agent border-indigo-200",
    description:
      "Run an agent check-in to get a realistic catch-up plan that moves missed sessions to open days, shown side by side.",
  },
  {
    number: "03",
    title: "Approve",
    tone: "bg-emerald-50 text-done border-emerald-200",
    description:
      "Nothing changes until you approve. Accept the rebuilt week in one tap, or reject it and keep your schedule as it is.",
  },
] as const;

export function Landing({ busy, error, onTry, onSignIn }: Props) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-bg/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <a href="#top" className="flex items-center rounded-lg">
            <img src="/logo.svg" alt="ReBound" className="h-8 w-auto" />
          </a>

          <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
            <a
              href="#how-it-works"
              className="hidden rounded-lg px-2 py-1 text-sm font-medium text-stone-600 transition hover:text-ink sm:inline-block"
            >
              How it works
            </a>
            <button
              type="button"
              onClick={onTry}
              disabled={busy}
              className="rounded-lg bg-primary px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? "Setting up..." : "Try it"}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-8 lg:pt-24 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
            <div className="flex flex-col items-start gap-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-medium text-stone-700 shadow-xs">
                <span aria-hidden="true" className="size-2 rounded-full bg-agent" />
                Approval-first weekly recovery
              </p>

              <div className="space-y-4">
                <h1 className="text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-6xl lg:text-[4rem]">
                  Fell behind? <span className="block text-primary">Rebound.</span>
                </h1>
                <p className="max-w-md text-lg leading-[1.55] text-stone-600 text-pretty">
                  This agent rebuilds your week. You just tap approve, and you&apos;re bound to finish.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  onClick={onTry}
                  disabled={busy}
                  className="w-full rounded-xl bg-primary px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-teal-900/20 transition duration-150 hover:-translate-y-px hover:bg-teal-800 active:translate-y-0 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
                >
                  {busy ? (
                    "Setting up your week..."
                  ) : (
                    <>
                      Try it <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
                <div className="text-center text-sm text-stone-600 sm:text-left">
                  <p className="font-medium text-ink">No sign-up needed</p>
                  <p>Nothing changes until you approve.</p>
                </div>
              </div>

              {onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={busy}
                  className="w-full rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-stone-50 disabled:opacity-60 sm:w-auto"
                >
                  Sign in with Google
                </button>
              )}

              {error && (
                <p
                  role="alert"
                  className="w-full max-w-md rounded-2xl border border-missed bg-amber-50 px-4 py-3 text-sm font-medium text-missed"
                >
                  {error}
                </p>
              )}
            </div>

            <div
              aria-label="Preview of a weekly schedule where a missed session moves to an open day"
              className="relative isolate min-w-0"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(67_56_202/0.12),transparent)] blur-2xl"
              />
              <div className="rounded-2xl border border-stone-900/8 bg-white p-4 shadow-float sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">This week</p>
                    <p className="truncate text-base font-bold text-ink">Run 10k in 6 weeks</p>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-missed">
                    1 session behind
                  </span>
                </div>

                <ol className="mt-4 space-y-2.5">
                  <li className="flex items-center gap-3 rounded-lg border border-stone-200 bg-bg/60 p-3">
                    <div className="w-10 shrink-0 text-center">
                      <div className="text-[11px] font-semibold text-stone-500 uppercase">Mon</div>
                      <div className="text-base leading-tight font-bold text-ink">12</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-stone-500 line-through">Easy run, 4 km</div>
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

                  <li className="relative flex items-center gap-3 rounded-lg border border-dashed border-missed/60 bg-amber-50/70 p-3">
                    <div className="w-10 shrink-0 text-center">
                      <div className="text-[11px] font-semibold text-missed uppercase">Wed</div>
                      <div className="text-base leading-tight font-bold text-ink">14</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-stone-600 line-through">Tempo run, 4 km</div>
                      <div className="text-xs text-missed">
                        7:00 AM · <span className="font-semibold">Missed · Moving to Fri</span>
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="shrink-0 rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-missed"
                    >
                      ↓ Fri
                    </span>
                  </li>

                  <li className="preview-moved flex items-center gap-3 rounded-lg border border-agent bg-agent-bg p-3 shadow-sm">
                    <div className="w-10 shrink-0 text-center">
                      <div className="text-[11px] font-semibold text-agent uppercase">Fri</div>
                      <div className="text-base leading-tight font-bold text-ink">16</div>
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

                  <li className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-3">
                    <div className="w-10 shrink-0 text-center">
                      <div className="text-[11px] font-semibold text-stone-500 uppercase">Sun</div>
                      <div className="text-base leading-tight font-bold text-ink">18</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink">Long run, 6 km</div>
                      <div className="text-xs text-stone-600">7:00 AM · Upcoming</div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="size-8 shrink-0 rounded-full border-2 border-stone-300 bg-white"
                    />
                  </li>
                </ol>

                <div className="mt-4 rounded-xl border border-indigo-200/80 bg-agent-bg p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-agent uppercase">Agent proposal</span>
                    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs">
                      <s className="rounded bg-white/80 px-1.5 py-0.5 text-stone-600">Wed 7:00 AM</s>
                      <span aria-hidden="true" className="text-agent">
                        →
                      </span>
                      <strong className="rounded bg-agent px-1.5 py-0.5 text-white">Fri 7:00 AM</strong>
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-stone-600">Nothing changes until you approve.</span>
                    <div aria-hidden="true" className="flex items-center gap-2 text-xs font-semibold">
                      <span className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-stone-700">
                        Reject
                      </span>
                      <span className="rounded-lg bg-primary px-3 py-1 text-white">Approve</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-stone-200/80 bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-primary uppercase">How it works</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
                Notice. Propose. Approve.
              </h2>
            </div>

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.number} className="flex flex-col gap-3 border-t border-stone-200 pt-5">
                  <span
                    className={`inline-flex w-fit items-center rounded-lg border px-2.5 py-1 text-xs font-bold tracking-wider ${step.tone}`}
                  >
                    {step.number}
                  </span>
                  <h3 className="text-base font-semibold text-ink">{step.title}</h3>
                  <p className="text-[15px] leading-relaxed text-stone-600">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-center sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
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
      </footer>
    </div>
  );
}
