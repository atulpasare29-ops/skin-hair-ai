import { apiFetch, apiSend, qs } from "./client";
import type {
  RoutineLogsPayload,
  RoutineProductsPayload,
  RoutineTrackersPayload,
  WeeklyProgressPayload,
} from "./types";

/** GET /routine/trackers — trackers + current week breakdown. */
export function getRoutineTrackers(token: string): Promise<RoutineTrackersPayload> {
  return apiFetch<RoutineTrackersPayload>("/routine/trackers", { token });
}

/** GET /routine/trackers/{id} — single tracker with logs/stats. */
export function getRoutineTracker(
  token: string,
  trackerId: number,
): Promise<unknown> {
  return apiFetch(`/routine/trackers/${trackerId}`, { token });
}

/** GET /routine/products?category=&start=&end= — grouped by time slot. */
export function getRoutineProducts(
  token: string,
  params?: { category?: string; start?: string; end?: string },
): Promise<RoutineProductsPayload> {
  const search = qs({
    category: params?.category ?? "all",
    start: params?.start,
    end: params?.end,
  });
  return apiFetch<RoutineProductsPayload>(`/routine/products${search}`, {
    token,
  });
}

/** GET /routine/logs?category=&start=&end= — key = `{tracker}|{date}|{slot}`. */
export function getRoutineLogs(
  token: string,
  params?: { category?: string; start?: string; end?: string },
): Promise<RoutineLogsPayload> {
  const search = qs({
    category: params?.category ?? "all",
    start: params?.start,
    end: params?.end,
  });
  return apiFetch<RoutineLogsPayload>(`/routine/logs${search}`, { token });
}

/** POST /routine/update-progress — mark a slot completed/skipped. */
export function updateRoutineProgress(
  token: string,
  input: {
    tracker_id: number;
    log_date: string;
    time_slot: "morning" | "evening" | "default";
    status: "completed" | "skipped";
  },
): Promise<unknown> {
  return apiSend("/routine/update-progress", { json: input, token });
}

/** GET /routine/weekly-progress — summary + streak. */
export function getWeeklyProgress(token: string): Promise<WeeklyProgressPayload> {
  return apiFetch<WeeklyProgressPayload>("/routine/weekly-progress", { token });
}
