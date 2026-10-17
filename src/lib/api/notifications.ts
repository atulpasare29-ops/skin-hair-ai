import { apiFetch, apiSend, qs } from "./client";
import type { NotificationsPayload } from "./types";

/** GET /notifications?per_page= — paginated list + unread_count. */
export function getNotifications(
  token: string,
  perPage = 15,
  page?: number,
): Promise<NotificationsPayload> {
  return apiFetch<NotificationsPayload>(
    `/notifications${qs({ per_page: perPage, page })}`,
    { token },
  );
}

/** GET /notifications/unread-count — badge counters. */
export function getUnreadCount(token: string): Promise<number> {
  return apiFetch<{ ok?: boolean; unread_count?: number }>(
    "/notifications/unread-count",
    { token },
  ).then((r) => r.unread_count ?? 0);
}

/** POST /notifications/read/{id} */
export function markNotificationRead(
  token: string,
  notificationId: number,
): Promise<unknown> {
  return apiSend(`/notifications/read/${notificationId}`, { token });
}

/** POST /notifications/read-all */
export function markAllNotificationsRead(token: string): Promise<unknown> {
  return apiSend("/notifications/read-all", { token });
}

/** POST /notifications/register-device — FCM token registration. */
export function registerDevice(
  token: string,
  input: { fcm_token: string; platform: string; device_name?: string },
): Promise<unknown> {
  return apiSend("/notifications/register-device", { json: input, token });
}

/** DELETE /notifications/device/{id} */
export function removeDevice(token: string, deviceId: number): Promise<unknown> {
  return apiSend(`/notifications/device/${deviceId}`, {
    method: "DELETE",
    token,
  });
}
