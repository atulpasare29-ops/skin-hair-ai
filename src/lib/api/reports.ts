import { apiFetch } from "./client";
import type { AnalysisReport } from "./types";

/** GET /my/analysis-reports — combined skin + hair scan history. */
export async function getAnalysisReports(
  token: string,
): Promise<AnalysisReport[]> {
  const json = await apiFetch<{ ok?: boolean; data?: AnalysisReport[] }>(
    "/my/analysis-reports",
    { token },
  );
  return json.data ?? [];
}

/** GET /my/reports/{type}/{id} — type is "skin" or "hair". */
export function getReport(
  token: string,
  type: "skin" | "hair",
  reportId: number,
): Promise<AnalysisReport> {
  return apiFetch<AnalysisReport>(`/my/reports/${type}/${reportId}`, { token });
}
