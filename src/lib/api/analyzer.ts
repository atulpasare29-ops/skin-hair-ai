import { apiFetch, apiSend, toFormData } from "./client";
import type { AnalysisResult } from "./types";

type AnalyzeInput = {
  front: File;
  /** Optional second angle — omitted from the payload when absent. */
  side?: File;
  user_id?: number;
  questions?: Record<string, string>;
};

function buildForm(input: AnalyzeInput): FormData {
  return toFormData({
    front: input.front,
    side: input.side,
    type: "skin",
    user_id: input.user_id,
    ...Object.fromEntries(
      Object.entries(input.questions ?? {}).map(([k, v]) => [
        `questions[${k}]`,
        v,
      ]),
    ),
  });
}

/** POST /analyzer/skin — guest analysis (multipart photos). */
export function analyzeSkin(input: AnalyzeInput): Promise<AnalysisResult> {
  return apiSend<AnalysisResult>("/analyzer/skin", {
    form: buildForm(input),
    timeoutMs: 60000,
  });
}

/** POST /analyzer/skin/auth — same but stores recommendations (Bearer). */
export function analyzeSkinAuthed(
  token: string,
  input: AnalyzeInput,
): Promise<AnalysisResult> {
  return apiSend<AnalysisResult>("/analyzer/skin/auth", {
    form: buildForm(input),
    token,
    timeoutMs: 60000,
  });
}

/** POST /analyzer/hair — guest hair analysis (multipart photos + questions). */
export function analyzeHair(input: AnalyzeInput): Promise<AnalysisResult> {
  const form = toFormData({
    front: input.front,
    side: input.side,
    user_id: input.user_id,
    ...Object.fromEntries(
      Object.entries(input.questions ?? {}).map(([k, v]) => [
        `questions[${k}]`,
        v,
      ]),
    ),
  });
  return apiSend<AnalysisResult>("/analyzer/hair", {
    form,
    timeoutMs: 60000,
  });
}

/** POST /analyzer/hair/auth — stores recommendations (Bearer). */
export function analyzeHairAuthed(
  token: string,
  input: AnalyzeInput,
): Promise<AnalysisResult> {
  const form = toFormData({
    front: input.front,
    side: input.side,
    user_id: input.user_id,
    ...Object.fromEntries(
      Object.entries(input.questions ?? {}).map(([k, v]) => [
        `questions[${k}]`,
        v,
      ]),
    ),
  });
  return apiSend<AnalysisResult>("/analyzer/hair/auth", {
    form,
    token,
    timeoutMs: 60000,
  });
}

/** GET /analyzer/task/{taskId} — polls PerfectCorp results. */
export function getAnalysisTask(
  taskId: string,
  opts: { scanId?: number | null; token?: string | null } = {},
): Promise<AnalysisResult> {
  const query = opts.scanId ? `?scan_id=${opts.scanId}` : "";
  return apiFetch<AnalysisResult>(`/analyzer/task/${taskId}${query}`, {
    timeoutMs: 30000,
    token: opts.token,
  });
}
