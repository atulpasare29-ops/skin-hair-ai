"use server";

import { redirect } from "next/navigation";
import { analyzeHairAuthed, analyzeSkinAuthed, getAnalysisTask } from "@/lib/api";
import type { AnalysisResult } from "@/lib/api/types";
import { getSession } from "@/lib/session";

/**
 * Runs the AI analysis for a completed scan.
 * Requires a logged-in session — guests are redirected to login and return
 * to the same scan afterwards.
 * Photos travel as multipart FormData (front JPEG + optional side JPEG) so
 * the Laravel `/analyzer/skin` or `/analyzer/hair` endpoint receives them
 * directly. Only the front photo is required.
 */
export async function analyzeScanAction(
  formData: FormData,
): Promise<AnalysisResult> {
  const mode = formData.get("mode") === "hair" ? "hair" : "skin";
  const scanUrl = `/ai-analyser/scan?mode=${mode}`;

  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(scanUrl)}`);
  }

  const front = formData.get("front");
  const side = formData.get("side");

  if (!(front instanceof File) || front.size === 0) {
    throw new Error("Please capture a front photo.");
  }

  const sideFile = side instanceof File && side.size > 0 ? side : undefined;

  const questionsRaw = formData.get("questions");
  const questions =
    typeof questionsRaw === "string" && questionsRaw.trim().length > 0
      ? (JSON.parse(questionsRaw) as Record<string, string>)
      : undefined;

  // The analyzer endpoints require `user_id` even when called with a token.
  const input = { front, side: sideFile, questions, user_id: session.userId };

  // Logged-in scans are stored against the account (…/analyzer/…/auth).
  return mode === "hair"
    ? analyzeHairAuthed(session.token, input)
    : analyzeSkinAuthed(session.token, input);
}

/**
 * Polls `GET /analyzer/task/{taskId}` until PerfectCorp finishes.
 * The Bearer token lets the backend verify scan ownership (`ownsScan`)
 * so the final report is persisted against the user's scan row.
 */
export async function getAnalysisTaskAction(
  taskId: string,
  scanId?: number | null,
): Promise<AnalysisResult> {
  const session = await getSession();
  return getAnalysisTask(taskId, {
    scanId: scanId ?? null,
    token: session?.token ?? null,
  });
}
