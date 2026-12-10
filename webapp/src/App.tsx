import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProposalAction, State } from "../../shared/types";
import { api, ApiError, guest } from "./api";
import { accessToken, authEnabled, signInWithGoogle, signOut } from "./auth";
import type { Busy, ChatMessage } from "./components/AgentChat";
import type { AgentStatus } from "./components/AgentHeader";
import type { TimelineMessage } from "./components/AgentTimeline";
import type { ProposedSlot } from "./components/CalendarView";
import { Dashboard } from "./components/Dashboard";
import { reducedMotion } from "./components/DayList";
import { Landing } from "./components/Landing";
import { loadProfile } from "./dashboardData";
import { rankPeers } from "./peers";

const NOTHING_MOVED: ReadonlySet<string> = new Set();

const pause = (ms: number): Promise<void> => {
  const reduced =
    typeof window !== "undefined" && typeof window.matchMedia === "function" ? reducedMotion() : false;
  return reduced || ms <= 0 ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));
};

let nextMessageId = 1;
const msgId = (prefix: string): string => `${prefix}-${nextMessageId++}`;

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong. Try again.";

const isGone = (error: unknown): boolean => error instanceof ApiError && (error.status === 401 || error.status === 404);

function titlesById(state: State): Record<string, string> {
  const map: Record<string, string> = {};
  for (const event of state.events) {
    map[event.id] = event.title;
  }
  return map;
}

function initialMessages(state: State): ChatMessage[] {
  const list: ChatMessage[] = [];
  if (state.proposal) {
    list.push({
      id: msgId("proposal"),
      kind: "proposal",
      proposal: state.proposal,
      status: "pending",
      oldTitles: titlesById(state),
    });
  }
  return list;
}

export function App() {
  const [state, setState] = useState<State | null>(null);
  // authEnabled: wait for the stored or just-redirected session before choosing a screen.
  const [loading, setLoading] = useState(() => authEnabled || guest.get() !== null);
  const [signedIn, setSignedIn] = useState(false);
  const [home, setHome] = useState(false);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [movedIds, setMovedIds] = useState(NOTHING_MOVED);
  const [capped, setCapped] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionKey, setSessionKey] = useState(0);
  const [agentDone, setAgentDone] = useState(false);
  const checkInRunRef = useRef(0);

  const fail = useCallback((cause: unknown) => {
    if (isGone(cause)) {
      guest.clear();
      void signOut();
      setSignedIn(false);
      setState(null);
      setMessages([]);
      setError("Your demo session ended. Tap Try it to start a new one.");
    } else {
      setError(messageOf(cause));
    }
  }, []);

  // Previous chat is a nice-to-have: failures are ignored.
  const loadHistory = useCallback(() => {
    const guestId = guest.get();
    api
      .getChat()
      .then(({ messages: past }) => {
        if (guest.get() !== guestId) return;
        const restored = past.map((m, i): ChatMessage => ({
          id: `history-${i}`,
          kind: m.role,
          text: m.role === "user" && m.text === "Check in on my week." ? "Agent check-in" : m.text,
        }));
        setMessages((prev) => [...restored, ...prev.filter((m) => !m.id.startsWith("history-"))]);
      })
      .catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    accessToken()
      .then((token) => {
        setSignedIn(token !== null);
        if (token) {
          guest.clear();
          return api.me();
        }
        return guest.get() ? api.getState() : null;
      })
      .then((loaded) => {
        if (!loaded) return;
        setState(loaded);
        setMessages(initialMessages(loaded));
        loadHistory();
      })
      .catch(fail)
      .finally(() => setLoading(false));
  }, [fail, loadHistory]);

  useEffect(() => {
    if (authEnabled || guest.get()) load();
  }, [load]);

  async function leave() {
    checkInRunRef.current += 1;
    await signOut();
    setSignedIn(false);
    setState(null);
    setMessages([]);
    setError(null);
  }

  const googleSignIn = () => {
    setError(null);
    signInWithGoogle().catch((cause: unknown) => setError(messageOf(cause)));
  };

  async function run(kind: Exclude<Busy, null>, action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch (cause) {
      fail(cause);
      // A chat cap is separate from the check-in cap.
      if (cause instanceof ApiError && cause.status === 429 && kind !== "chat") setCapped(true);
      if (!isGone(cause) && (kind === "decide" || kind === "chat")) {
        setMessages((prev) => [
          ...prev.map((m): ChatMessage => (m.kind === "agent" && m.thinking ? { ...m, thinking: false } : m)),
          { id: msgId("error"), kind: "error", text: messageOf(cause) },
        ]);
      }
      // 409: the proposal changed under us, so show what the server has now.
      if (cause instanceof ApiError && cause.status === 409) {
        await api
          .getState()
          .then((fresh) => {
            setState(fresh);
            setMessages((prev) =>
              prev.map((m): ChatMessage => {
                if (m.kind === "proposal" && m.status === "pending" && m.proposal.id !== fresh.proposal?.id) {
                  return { ...m, status: "superseded" };
                }
                if (m.kind === "timeline" && m.decision === "pending" && m.proposal?.id !== fresh.proposal?.id) {
                  return { ...m, decision: "superseded", step: 4 };
                }
                return m;
              }),
            );
          })
          .catch(fail);
      }
    } finally {
      setBusy(null);
    }
  }

  async function tryIt() {
    setStarting(true);
    setError(null);
    setHome(false);
    checkInRunRef.current += 1;
    try {
      if (signedIn) {
        await signOut();
        setSignedIn(false);
      }
      const { guestId, ...next } = await api.tryIt();
      guest.set(guestId);
      setMovedIds(NOTHING_MOVED);
      setCapped(false);
      setAgentDone(false);
      setState(next);
      setMessages(initialMessages(next));
      setSessionKey((k) => k + 1);
      loadHistory();
      window.scrollTo(0, 0);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setStarting(false);
    }
  }

  const toggle = (id: string) =>
    run("toggle", async () => {
      setAgentDone(false);
      setState(await api.toggle(id));
    });

  const checkIn = () =>
    run("checkin", async () => {
      if (!state) return;
      const runId = ++checkInRunRef.current;
      const timelineId = msgId("timeline");
      setAgentDone(false);
      setMovedIds(NOTHING_MOVED);

      const doneCount = state.events.filter((e) => e.status === "done").length;
      const missedCount = state.events.filter((e) => e.status === "missed").length;
      const progressText = `${doneCount} done, ${missedCount} missed`;

      const profile = loadProfile();
      const peerNames = rankPeers(profile.interests, [state.goal.title], 3).map((r) => r.peer.name);

      const updateTimeline = (patch: Partial<TimelineMessage>) => {
        setMessages((prev) =>
          prev.map((m): ChatMessage => (m.id === timelineId && m.kind === "timeline" ? { ...m, ...patch } : m)),
        );
      };

      setMessages((prev) => [
        ...prev.map((m): ChatMessage => {
          if (m.kind === "proposal" && m.status === "pending") return { ...m, status: "superseded" };
          if (m.kind === "timeline" && m.decision === "pending") {
            return { ...m, decision: "superseded", step: 4 };
          }
          return m;
        }),
        {
          id: timelineId,
          kind: "timeline",
          progressText,
          peerNames,
          step: 0,
          visibleChanges: 0,
          proposal: null,
          oldTitles: titlesById(state),
          replyText: null,
          errorText: null,
          decision: "pending",
        },
      ]);

      const settledPromise = api.checkIn().then(
        (value) => ({ ok: true as const, value }),
        (cause: unknown) => ({ ok: false as const, cause }),
      );

      await pause(800);
      if (checkInRunRef.current !== runId) return;
      updateTimeline({ step: 1 });

      await pause(800);
      if (checkInRunRef.current !== runId) return;
      updateTimeline({ step: 2 });

      const settled = await settledPromise;
      if (checkInRunRef.current !== runId) return;
      if (!settled.ok) {
        updateTimeline({
          errorText: messageOf(settled.cause),
          decision: "none",
          step: 4,
        });
        throw settled.cause;
      }

      const { message: reply, ...next } = settled.value;
      setState(next);

      if (!next.proposal || next.proposal.changes.length === 0) {
        await pause(350);
        if (checkInRunRef.current !== runId) return;
        updateTimeline({
          proposal: null,
          replyText: reply,
          decision: "none",
          step: 4,
        });
        setAgentDone(true);
        return;
      }

      updateTimeline({
        proposal: next.proposal,
        oldTitles: titlesById(next),
        replyText: reply,
        visibleChanges: 0,
      });

      for (let i = 1; i <= next.proposal.changes.length; i += 1) {
        await pause(420);
        if (checkInRunRef.current !== runId) return;
        updateTimeline({ visibleChanges: i });
      }

      await pause(350);
      if (checkInRunRef.current !== runId) return;
      updateTimeline({ step: 3 });
    });

  const decide = (action: ProposalAction["action"]) =>
    run("decide", async () => {
      const proposal = state?.proposal;
      if (!proposal) return;
      const next = await api.decide(proposal.id, action);
      if (action === "reject") {
        setState(next);
        setAgentDone(true);
        setMessages((prev) => [
          ...prev.map((m): ChatMessage => {
            if (m.kind === "proposal" && m.proposal.id === proposal.id) return { ...m, status: "rejected" };
            if (m.kind === "timeline" && m.proposal?.id === proposal.id) {
              return { ...m, decision: "rejected", step: 4 };
            }
            return m;
          }),
          { id: msgId("agent"), kind: "agent", text: "Okay, your week stays as it is." },
        ]);
        return;
      }

      const first = proposal.changes[0]?.event_id;
      if (first) {
        document
          .querySelector(`[data-id="${CSS.escape(first)}"]`)
          ?.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
        if (!reducedMotion()) {
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
      }
      setMovedIds(new Set(proposal.changes.map((c) => c.event_id)));
      setState(next);
      setAgentDone(true);
      setMessages((prev) => [
        ...prev.map((m): ChatMessage => {
          if (m.kind === "proposal" && m.proposal.id === proposal.id) return { ...m, status: "approved" };
          if (m.kind === "timeline" && m.proposal?.id === proposal.id) {
            return { ...m, decision: "approved", step: 4 };
          }
          return m;
        }),
        { id: msgId("agent"), kind: "agent", text: "Done. Your week is rebuilt." },
      ]);
    });

  const sendMessage = (text: string) => {
    if (busy !== null || !state) return;
    const runId = checkInRunRef.current;
    const pendingId = state.proposal?.id;
    setMessages((prev) => [...prev, { id: msgId("user"), kind: "user", text }]);
    void run("chat", async () => {
      const { message: reply, ...next } = await api.chat(text);
      if (checkInRunRef.current !== runId) return;
      setState(next);
      setAgentDone(false);
      const proposal = next.proposal;
      const isNew = proposal !== null && proposal.id !== pendingId;
      if (proposal?.id !== pendingId) setMovedIds(NOTHING_MOVED);
      setMessages((prev) => {
        const list = prev.map((m): ChatMessage => {
          if (m.kind === "proposal" && m.status === "pending" && m.proposal.id !== proposal?.id) {
            return { ...m, status: "superseded" };
          }
          if (m.kind === "timeline" && m.decision === "pending" && m.proposal?.id !== proposal?.id) {
            return { ...m, decision: "superseded", step: 4 };
          }
          return m;
        });
        list.push({ id: msgId("agent"), kind: "agent", text: reply });
        if (proposal && isNew) {
          list.push({
            id: msgId("proposal"),
            kind: "proposal",
            proposal,
            status: "pending",
            oldTitles: titlesById(next),
          });
        }
        return list;
      });
    });
  };

  const proposedSlots = useMemo<ProposedSlot[]>(() => {
    if (!state?.proposal) return [];
    const proposalId = state.proposal.id;
    const liveTimeline = [...messages]
      .reverse()
      .find(
        (m): m is TimelineMessage =>
          m.kind === "timeline" && m.proposal?.id === proposalId && m.decision === "pending",
      );
    const changes =
      liveTimeline && liveTimeline.step < 3
        ? state.proposal.changes.slice(0, liveTimeline.visibleChanges)
        : state.proposal.changes;
    return changes.map((c) => ({
      eventId: c.event_id,
      title: c.title,
      from: c.from,
      to: c.to,
    }));
  }, [state?.proposal, messages]);

  const agentStatus: AgentStatus =
    busy === "checkin" || busy === "decide" || busy === "chat"
      ? "thinking"
      : state?.proposal
        ? "waiting"
        : agentDone
          ? "done"
          : "watching";

  if (loading) {
    return (
      <p role="status" className="flex min-h-dvh items-center justify-center text-stone-600">
        Loading your week...
      </p>
    );
  }

  if (!state) {
    // A saved guest whose state failed to load for a passing reason can retry.
    if ((guest.get() || signedIn) && error && !starting) {
      return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
          <p role="alert" className="font-medium text-missed">
            {error}
          </p>
          <button type="button" onClick={load} className="w-full rounded-2xl bg-primary py-4 font-semibold text-white">
            Try again
          </button>
          <button type="button" onClick={tryIt} className="py-2 font-semibold text-primary">
            Start over
          </button>
        </main>
      );
    }
    return <Landing busy={starting} error={error} onTry={tryIt} onSignIn={authEnabled ? googleSignIn : undefined} />;
  }

  // The saved week stays; "Try it" on the home page just returns to it.
  if (home) {
    return <Landing busy={false} error={null} onTry={() => setHome(false)} />;
  }

  return (
    <>
      {signedIn && (
        <div className="flex justify-end bg-night px-4 py-1">
          <button type="button" onClick={leave} className="text-sm font-semibold text-mint hover:underline">
            Sign out
          </button>
        </div>
      )}
    <Dashboard
      key={sessionKey}
      state={state}
      agentStatus={agentStatus}
      proposedSlots={proposedSlots}
      busy={busy}
      error={error}
      movedIds={movedIds}
      capped={capped}
      starting={starting}
      messages={messages}
      onRestart={tryIt}
      onHome={() => setHome(true)}
      onToggle={toggle}
      onCheckIn={checkIn}
      onDecide={decide}
      onSendMessage={sendMessage}
    />
    </>
  );
}
