import { apiFetch, apiSend, qs } from "./client";
import type { ChatHistoryPayload, ChatReply } from "./types";

/** POST /chatbot/guest/send — no auth, no history persisted. */
export function sendGuestChat(
  message: string,
  history?: { role: string; content: string }[],
): Promise<ChatReply> {
  return apiSend<ChatReply>("/chatbot/guest/send", {
    json: { message, history },
    timeoutMs: 60000,
  });
}

/** POST /chatbot/send — persisted; pass session_id to continue a thread. */
export function sendChat(
  token: string,
  message: string,
  sessionId?: string,
): Promise<ChatReply> {
  return apiSend<ChatReply>("/chatbot/send", {
    json: { message, session_id: sessionId },
    token,
    timeoutMs: 60000,
  });
}

/** GET /chatbot/history?session_id=&limit= */
export function getChatHistory(
  token: string,
  sessionId: string,
  limit = 50,
): Promise<ChatHistoryPayload> {
  return apiFetch<ChatHistoryPayload>(
    `/chatbot/history${qs({ session_id: sessionId, limit })}`,
    { token },
  );
}

/** DELETE /chatbot/history — clears a session. */
export function clearChatHistory(
  token: string,
  sessionId: string,
): Promise<unknown> {
  return apiSend("/chatbot/history", {
    method: "DELETE",
    json: { session_id: sessionId },
    token,
  });
}
