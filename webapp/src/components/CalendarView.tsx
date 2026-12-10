import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { SessionEvent } from "../../../shared/types";
import { dayAndTime, time } from "../dates";

export type CalendarMode = "day" | "week" | "month";

export interface ProposedSlot {
  eventId: string;
  title: string;
  from: string;
  to: string;
}

interface Props {
  events: SessionEvent[];
  proposedSlots?: readonly ProposedSlot[];
  movedIds: ReadonlySet<string>;
  disabled: boolean;
  onToggle: (id: string) => void;
}

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const isReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

function addMonths(d: Date, months: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + months, 1);
}

function startOfMondayWeek(d: Date): Date {
  const mondayOffset = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - mondayOffset);
}

function getWeekDays(anchor: Date): Date[] {
  const start = startOfMondayWeek(anchor);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

function getMonthGridDays(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
  const totalCells = startOffset + daysInMonth <= 35 ? 35 : 42;
  const gridStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1 - startOffset);
  return Array.from({ length: totalCells }, (_, i) => addDays(gridStart, i));
}

const fmtMonthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const fmtDayFull = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
const fmtMonthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fmtWeekdayShort = new Intl.DateTimeFormat("en-US", { weekday: "short" });

function formatPeriodTitle(mode: CalendarMode, anchor: Date): string {
  if (mode === "day") return fmtDayFull.format(anchor);
  if (mode === "month") return fmtMonthYear.format(anchor);
  const days = getWeekDays(anchor);
  const first = days[0];
  const last = days[6];
  if (first.getMonth() === last.getMonth()) {
    return `${fmtMonthDay.format(first)} – ${last.getDate()}, ${last.getFullYear()}`;
  }
  return `${fmtMonthDay.format(first)} – ${fmtMonthDay.format(last)}, ${last.getFullYear()}`;
}

function eventCardTone(status: SessionEvent["status"], moved: boolean): string {
  if (status === "done") return "border-done/60 bg-emerald-50/80 text-ink";
  if (status === "missed") return "border-missed/70 bg-amber-50/90 text-ink";
  if (moved) return "border-agent bg-agent-bg text-ink";
  return "border-stone-200 bg-surface text-ink";
}

function monthDotTone(status: SessionEvent["status"], moved: boolean): string {
  if (status === "done") return "bg-done";
  if (status === "missed") return "bg-missed";
  if (moved) return "bg-agent";
  return "bg-stone-400";
}

function monthPillTone(status: SessionEvent["status"], moved: boolean): string {
  if (status === "done") return "border border-done/40 bg-emerald-50 text-done";
  if (status === "missed") return "border border-missed/40 bg-amber-50 text-missed";
  if (moved) return "border border-agent/50 bg-agent-bg text-agent font-semibold";
  return "border border-stone-200 bg-stone-50 text-stone-700";
}

export function CalendarView({ events, proposedSlots = [], movedIds, disabled, onToggle }: Props) {
  const [mode, setMode] = useState<CalendarMode>("week");
  const [anchor, setAnchor] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const itemRefs = useRef(new Map<string, HTMLElement>());
  const animatedSet = useRef(new Set<string>());

  useLayoutEffect(() => {
    if (movedIds.size === 0) {
      animatedSet.current.clear();
      return;
    }
    if (isReducedMotion()) return;
    let index = 0;
    for (const id of movedIds) {
      if (animatedSet.current.has(id)) continue;
      const el = itemRefs.current.get(id);
      if (!el) continue;
      animatedSet.current.add(id);
      el.animate(
        [
          { opacity: 0.35, transform: "translateY(-10px) scale(0.96)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        {
          duration: 550,
          delay: index++ * 100,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        },
      );
    }
  }, [movedIds, mode, anchor, events]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, SessionEvent[]>();
    for (const ev of events) {
      const key = toDateKey(new Date(ev.startsAt));
      const list = map.get(key);
      if (list) list.push(ev);
      else map.set(key, [ev]);
    }
    return map;
  }, [events]);

  const proposedByDay = useMemo(() => {
    const map = new Map<string, ProposedSlot[]>();
    for (const slot of proposedSlots) {
      const key = toDateKey(new Date(slot.to));
      const list = map.get(key);
      if (list) list.push(slot);
      else map.set(key, [slot]);
    }
    return map;
  }, [proposedSlots]);

  const todayKey = toDateKey(new Date());
  const anchorKey = toDateKey(anchor);
  const weekList = useMemo(() => getWeekDays(anchor), [anchor]);
  const monthGrid = useMemo(() => getMonthGridDays(anchor), [anchor]);

  function stepPeriod(dir: -1 | 1) {
    setAnchor((prev) => {
      if (mode === "day") return addDays(prev, dir);
      if (mode === "week") return addDays(prev, dir * 7);
      return addMonths(prev, dir);
    });
  }

  function goToday() {
    const now = new Date();
    setAnchor(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  function openDay(day: Date) {
    setAnchor(day);
    setMode("day");
  }

  const setItemRef = (id: string) => (el: HTMLElement | null) => {
    if (el) itemRefs.current.set(id, el);
    else itemRefs.current.delete(id);
  };

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-surface p-3 shadow-xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepPeriod(-1)}
            aria-label="Previous"
            className="flex size-8 items-center justify-center rounded-lg border border-stone-200 bg-bg text-sm font-bold text-ink transition hover:border-stone-300 hover:bg-stone-100"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={goToday}
            className="h-8 rounded-lg border border-stone-200 bg-bg px-2.5 text-xs font-semibold text-ink transition hover:border-stone-300 hover:bg-stone-100"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => stepPeriod(1)}
            aria-label="Next"
            className="flex size-8 items-center justify-center rounded-lg border border-stone-200 bg-bg text-sm font-bold text-ink transition hover:border-stone-300 hover:bg-stone-100"
          >
            ›
          </button>
          <span className="ml-1 text-xs font-bold text-ink sm:text-sm">{formatPeriodTitle(mode, anchor)}</span>
        </div>

        <div
          role="group"
          aria-label="Calendar range"
          className="inline-flex rounded-xl border border-stone-200 bg-bg p-0.5"
        >
          {(["day", "week", "month"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                  active ? "bg-surface text-primary shadow-xs" : "text-stone-600 hover:text-ink"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-600">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true" className="size-2 rounded-full bg-done" />
          Done
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true" className="size-2 rounded-full bg-missed" />
          Missed
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true" className="size-2 rounded-full border border-stone-400 bg-surface" />
          Planned
        </span>
        {proposedSlots.length > 0 && (
          <span className="inline-flex items-center gap-1 font-medium text-agent">
            <span aria-hidden="true" className="size-2.5 rounded-sm border border-dashed border-agent bg-agent-bg" />
            Proposed
          </span>
        )}
      </div>

      {mode === "day" && (
        <div className="space-y-2">
          {(() => {
            const dayEvents = eventsByDay.get(anchorKey) ?? [];
            const dayProposed = proposedByDay.get(anchorKey) ?? [];
            if (dayEvents.length === 0 && dayProposed.length === 0) {
              return (
                <div className="rounded-xl border border-dashed border-stone-200 bg-bg/60 p-5 text-center">
                  <p className="text-sm font-medium text-stone-700">No sessions scheduled on this day.</p>
                </div>
              );
            }
            return (
              <ol className="space-y-2">
                {dayEvents.map((ev) => {
                  const done = ev.status === "done";
                  const missed = ev.status === "missed";
                  const moved = movedIds.has(ev.id);
                  return (
                    <li
                      key={ev.id}
                      data-id={ev.id}
                      ref={setItemRef(ev.id)}
                      className={`flex items-center gap-3 rounded-xl border-2 p-3 ${eventCardTone(ev.status, moved)}`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold ${done ? "text-stone-600 line-through" : "text-ink"}`}>
                          {ev.title}
                        </p>
                        <p className="text-xs text-stone-600">
                          {time(ev.startsAt)}
                          {done && <span className="font-semibold text-done"> · Done</span>}
                          {missed && <span className="font-bold text-missed"> · Missed</span>}
                          {!done && !missed && !moved && <span> · Planned</span>}
                          {moved && !done && <span className="font-bold text-agent"> · Moved</span>}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggle(ev.id)}
                        disabled={disabled}
                        aria-pressed={done}
                        aria-label={`Done: ${ev.title}, ${fmtDayFull.format(anchor)}`}
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold transition ${
                          done
                            ? "border-done bg-done text-white"
                            : "border-stone-300 bg-surface text-transparent hover:border-done/70"
                        }`}
                      >
                        ✓
                      </button>
                    </li>
                  );
                })}

                {dayProposed.map((slot) => (
                  <li
                    key={`prop-${slot.eventId}`}
                    className="flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-agent bg-agent-bg/75 p-3 text-agent"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{slot.title}</p>
                      <p className="text-xs text-agent">
                        {time(slot.to)} · Proposed (from {dayAndTime(slot.from)})
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-agent px-2 py-0.5 text-[11px] font-semibold text-white">
                      Proposed
                    </span>
                  </li>
                ))}
              </ol>
            );
          })()}
        </div>
      )}

      {mode === "week" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-7 sm:gap-1.5">
          {weekList.map((day) => {
            const key = toDateKey(day);
            const isTodayCell = key === todayKey;
            const dayEvents = eventsByDay.get(key) ?? [];
            const dayProposed = proposedByDay.get(key) ?? [];
            const hasAnything = dayEvents.length > 0 || dayProposed.length > 0;

            return (
              <div
                key={key}
                className={`min-w-0 rounded-xl border p-2 sm:flex sm:min-h-[148px] sm:flex-col sm:p-1.5 ${
                  isTodayCell ? "border-primary/60 bg-teal-50/35" : "border-stone-200 bg-bg/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => openDay(day)}
                  className="flex w-full items-center justify-between gap-1 text-left sm:flex-col sm:items-start sm:gap-0.5 sm:border-b sm:border-stone-200/70 sm:pb-1"
                >
                  <span className="flex items-center gap-1.5 sm:w-full sm:justify-between">
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        isTodayCell ? "text-primary" : "text-stone-500"
                      }`}
                    >
                      {fmtWeekdayShort.format(day)}
                    </span>
                    <span
                      className={`inline-flex size-5 items-center justify-center rounded-full text-xs font-bold ${
                        isTodayCell ? "bg-primary text-white" : "text-ink"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </span>
                  {!hasAnything && (
                    <span className="text-[11px] text-stone-400 sm:hidden">No sessions</span>
                  )}
                </button>

                <div className="mt-1.5 space-y-1.5 sm:flex-1">
                  {dayEvents.map((ev) => {
                    const done = ev.status === "done";
                    const missed = ev.status === "missed";
                    const moved = movedIds.has(ev.id);
                    return (
                      <div
                        key={ev.id}
                        data-id={ev.id}
                        ref={setItemRef(ev.id)}
                        className={`flex items-center justify-between gap-1.5 rounded-lg border p-1.5 sm:flex-col sm:items-stretch sm:gap-1 ${eventCardTone(
                          ev.status,
                          moved,
                        )}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs leading-tight font-semibold sm:text-xs sm:line-clamp-3 ${
                              done ? "text-stone-600 line-through" : "text-ink"
                            }`}
                          >
                            {ev.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-stone-600">
                            {time(ev.startsAt)}
                            {done && <span className="font-semibold text-done"> · Done</span>}
                            {missed && <span className="font-bold text-missed"> · Missed</span>}
                            {moved && !done && <span className="font-bold text-agent"> · Moved</span>}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggle(ev.id)}
                          disabled={disabled}
                          aria-pressed={done}
                          aria-label={`Done: ${ev.title}, ${fmtWeekdayShort.format(day)} ${day.getDate()}`}
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition sm:size-5 sm:self-end ${
                            done
                              ? "border-done bg-done text-white"
                              : "border-stone-300 bg-surface text-transparent hover:border-done/70"
                          }`}
                        >
                          ✓
                        </button>
                      </div>
                    );
                  })}

                  {dayProposed.map((slot) => (
                    <div
                      key={`prop-${slot.eventId}`}
                      className="proposal-in rounded-lg border border-dashed border-agent bg-agent-bg/80 p-1.5 text-agent"
                    >
                      <p className="text-xs leading-tight font-semibold text-ink sm:text-xs sm:line-clamp-3">
                        {slot.title}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-agent">
                        Proposed · {time(slot.to)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mode === "month" && (
        <div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1 text-[10px] font-bold tracking-wide text-stone-500 uppercase">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {monthGrid.map((day) => {
              const key = toDateKey(day);
              const inMonth = day.getMonth() === anchor.getMonth();
              const isTodayCell = key === todayKey;
              const dayEvents = eventsByDay.get(key) ?? [];
              const dayProposed = proposedByDay.get(key) ?? [];
              const movedEventInDay = dayEvents.find((ev) => movedIds.has(ev.id));

              return (
                <button
                  key={key}
                  type="button"
                  data-id={movedEventInDay?.id}
                  ref={movedEventInDay ? setItemRef(movedEventInDay.id) : undefined}
                  onClick={() => openDay(day)}
                  aria-label={`${fmtDayFull.format(day)}, ${dayEvents.length} sessions${
                    dayProposed.length > 0 ? `, ${dayProposed.length} proposed` : ""
                  }`}
                  className={`flex min-h-[52px] min-w-0 flex-col items-start gap-1 rounded-xl border p-1 text-left transition hover:border-primary/60 sm:min-h-[76px] sm:p-1.5 ${
                    isTodayCell
                      ? "border-primary bg-teal-50/40"
                      : inMonth
                        ? "border-stone-200 bg-surface"
                        : "border-stone-100 bg-bg/60"
                  }`}
                >
                  <span
                    className={`inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      isTodayCell
                        ? "bg-primary text-white"
                        : inMonth
                          ? "text-ink"
                          : "text-stone-400"
                    }`}
                  >
                    {day.getDate()}
                  </span>

                  {(dayEvents.length > 0 || dayProposed.length > 0) && (
                    <>
                      <div className="flex flex-wrap gap-1 sm:hidden">
                        {dayEvents.map((ev) => (
                          <span
                            key={ev.id}
                            aria-hidden="true"
                            className={`size-2 rounded-full ${monthDotTone(ev.status, movedIds.has(ev.id))}`}
                          />
                        ))}
                        {dayProposed.map((slot) => (
                          <span
                            key={`dot-${slot.eventId}`}
                            aria-hidden="true"
                            className="size-2 rounded-full border border-dashed border-agent bg-agent-bg"
                          />
                        ))}
                      </div>

                      <div className="hidden w-full space-y-0.5 sm:block">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`truncate rounded px-1 py-0.5 text-[10px] leading-tight ${monthPillTone(
                              ev.status,
                              movedIds.has(ev.id),
                            )}`}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayProposed.slice(0, 2).map((slot) => (
                          <div
                            key={`pill-${slot.eventId}`}
                            className="truncate rounded border border-dashed border-agent bg-agent-bg px-1 py-0.5 text-[10px] leading-tight font-semibold text-agent"
                          >
                            {slot.title}
                          </div>
                        ))}
                        {dayEvents.length + dayProposed.length > 2 && (
                          <div className="text-[10px] font-medium text-stone-500">
                            +{dayEvents.length + dayProposed.length - 2} more
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
