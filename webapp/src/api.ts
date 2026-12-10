import type { MessageResponse, ProposalAction, State, TryResponse } from "../../shared/types";
import { accessToken } from "./auth";
import { createMockApi } from "./mock";

export type ChatResponse = State & { message: string };

export interface ChatHistory {
  messages: { role: "user" | "agent"; text: string }[];
}

export interface PeersResponse {
  peers: { name: string; bio: string; interests: string[]; recoveryStory: string }[];
}

export interface Api {
  chat(text: string): Promise<ChatResponse>;
  getChat(): Promise<ChatHistory>;
  getPeers(): Promise<PeersResponse>;
  tryIt(): Promise<TryResponse>;
  me(): Promise<State>;
  getState(): Promise<State>;
  toggle(eventId: string): Promise<State>;
  checkIn(): Promise<MessageResponse>;
  decide(proposalId: string, action: ProposalAction["action"]): Promise<State>;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const GUEST_KEY = "guestId";

export const guest = {
  get: (): string | null => localStorage.getItem(GUEST_KEY),
  set: (id: string): void => localStorage.setItem(GUEST_KEY, id),
  clear: (): void => localStorage.removeItem(GUEST_KEY),
};

function createHttpApi(baseUrl: string): Api {
  async function request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    const token = await accessToken();
    const guestId = guest.get();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    else if (guestId) headers["X-Guest-Id"] = guestId;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let response: Response;
    try {
      response = await fetch(baseUrl + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(90_000),
      });
    } catch {
      throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
    }

    if (!response.ok) {
      const error = (await response.json().catch(() => null)) as { detail?: unknown } | null;
      const detail = typeof error?.detail === "string" ? error.detail : null;
      const fallback =
        response.status === 429
          ? "You've used all your agent check-ins for now."
          : `Something went wrong (${response.status}). Try again.`;
      throw new ApiError(response.status, detail ?? fallback);
    }
    return (await response.json()) as T;
  }

  return {
    chat: (text) => request<ChatResponse>("POST", "/api/chat", { text }),
    getChat: () => request<ChatHistory>("GET", "/api/chat"),
    getPeers: () => request<PeersResponse>("GET", "/api/peers"),
    tryIt: () => request<TryResponse>("POST", "/api/try"),
    me: () => request<State>("POST", "/api/me"),
    getState: () => request<State>("GET", "/api/state"),
    toggle: (id) => request<State>("POST", `/api/events/${encodeURIComponent(id)}/check`),
    checkIn: () => request<MessageResponse>("POST", "/api/checkin"),
    decide: (id, action) => request<State>("POST", `/api/proposals/${encodeURIComponent(id)}`, { action }),
  };
}

const baseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, "");

// Mock only in dev or in an explicit static build: a production build without a URL must fail visibly.
const useMock = !baseUrl && (import.meta.env.DEV || import.meta.env.VITE_USE_MOCK === "true");
export const api: Api = useMock ? createMockApi() : createHttpApi(baseUrl ?? "");
