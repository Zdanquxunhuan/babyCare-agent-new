import { z } from "zod";
import { contextHeaders } from "./context";
import { authHeaders } from "./auth";

const sessionEventSchema = z.object({
  seq: z.number(),
  type: z.string(),
  payload: z.unknown(),
  createdAt: z.string(),
});

const sessionSnapshotSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  phase: z.string(),
  lastEventId: z.number(),
  events: z.array(sessionEventSchema),
});

export type SessionEvent = z.infer<typeof sessionEventSchema>;
export type SessionSnapshot = z.infer<typeof sessionSnapshotSchema>;

async function postJson(path: string, body: unknown): Promise<unknown> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...contextHeaders(), ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: ${path}`);
  }
  return response.json();
}

export async function createSession(customerId: string): Promise<SessionSnapshot> {
  return sessionSnapshotSchema.parse(await postJson("/api/sessions", { customerId }));
}

export async function getSessionSnapshot(sessionId: string): Promise<SessionSnapshot> {
  const response = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Accept: "application/json", ...contextHeaders(), ...authHeaders() },
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: session snapshot`);
  }
  return sessionSnapshotSchema.parse(await response.json());
}

export async function sendSessionMessage(sessionId: string, content: string): Promise<void> {
  await postJson(`/api/sessions/${encodeURIComponent(sessionId)}/messages`, { content });
}

export async function saveSessionPlan(sessionId: string, skus: string[]): Promise<{ total: number }> {
  const response = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...contextHeaders(), ...authHeaders() },
    body: JSON.stringify({ skus }),
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: save plan`);
  }
  const plan = (await response.json()) as { total: number };
  return plan;
}

export async function checkoutSession(
  sessionId: string,
  payment: string,
): Promise<{ id: string; total: number; status: string }> {
  const response = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Idempotency-Key": `${sessionId}-${Date.now()}`,
      ...contextHeaders(),
      ...authHeaders(),
    },
    body: JSON.stringify({ payment }),
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: checkout`);
  }
  return response.json();
}

export function subscribeSession(
  sessionId: string,
  onEvent: (event: SessionEvent) => void,
  onError?: () => void,
): () => void {
  const source = new EventSource(`/api/sessions/${encodeURIComponent(sessionId)}/events`);

  const listener = (event: MessageEvent<string>) => {
    try {
      const parsed = sessionEventSchema.parse(JSON.parse(event.data));
      onEvent(parsed);
    } catch {
      // Ignore malformed frames; a bad frame must not crash the reception page.
    }
  };

  const types = [
    "session.context",
    "message.user",
    "message.delta",
    "run.step",
    "need.updated",
    "recommendation.ready",
    "guardrail.block",
    "error",
  ];
  types.forEach((type) => source.addEventListener(type, listener as EventListener));

  source.onerror = () => {
    onError?.();
  };

  return () => source.close();
}
