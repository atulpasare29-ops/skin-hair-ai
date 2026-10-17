"use server";

import { redirect } from "next/navigation";
import { analyzeHairAuthed, analyzeSkinAuthed } from "@/lib/api";
import type { AnalysisResult } from "@/lib/api/types";
import { getSession } from "@/lib/session";

/**
 * Runs the AI analysis for a completed scan.
 * Requires a logged-in session — guests are redirected to login and return
 * to the same scan afterwards.
 * Photos travel as multipart FormData (front + side JPEGs) so the Laravel
 * `/analyzer/skin` or `/analyzer/hair` endpoint receives them directly.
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

  if (!(front instanceof File) || !(side instanceof File)) {
    throw new Error("Please capture both a front and a side photo.");
  }

  const questionsRaw = formData.get("questions");
  const questions =
    typeof questionsRaw === "string" && questionsRaw.trim().length > 0
      ? (JSON.parse(questionsRaw) as Record<string, string>)
      : undefined;

  // The analyzer endpoints require `user_id` even when called with a token.
  const input = { front, side, questions, user_id: session.userId };

  // Logged-in scans are stored against the account (…/analyzer/…/auth).
  return mode === "hair"
    ? analyzeHairAuthed(session.token, input)
    : analyzeSkinAuthed(session.token, input);
}
