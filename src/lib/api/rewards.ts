import { apiFetch, apiSend, type ApiEnvelope, unwrap } from "./client";
import type {
  ApplyRewardsResult,
  ProductRecommendationsPayload,
  RewardsPayload,
  StoredRecommendationsPayload,
} from "./types";

// ---------- Rewards ----------

/** GET /user/rewards — { ok, reward_points, rewards } (no payload envelope). */
export async function getRewards(token: string): Promise<RewardsPayload> {
  const json = await apiFetch<{
    ok?: boolean;
    reward_points?: number;
    rewards?: RewardsPayload["rewards"];
  }>("/user/rewards", { token });
  return { reward_points: json.reward_points ?? 0, rewards: json.rewards ?? [] };
}

/** POST /user/apply-reward-points — validates redemption, returns discount (₹). */
export function applyRewardPoints(
  token: string,
  redeemPoints: number,
): Promise<ApplyRewardsResult> {
  return apiSend<ApplyRewardsResult>("/user/apply-reward-points", {
    json: { redeem_points: redeemPoints },
    token,
  });
}

// ---------- Recommendations ----------

/**
 * GET /recommendations/ — KNOWN ISSUE in backend (index() commented out, 500).
 * Returns [] instead of throwing so callers stay usable.
 */
export async function getRecommendationsIndex(): Promise<unknown[]> {
  try {
    const json = await apiFetch<ApiEnvelope<unknown[]>>("/recommendations/");
    return unwrap<unknown[]>(json) ?? [];
  } catch {
    return [];
  }
}

/** GET /recommendations/product_recommendation?user_id=&limit= */
export function getProductRecommendations(
  userId: number,
  token: string,
  limit = 6,
): Promise<ProductRecommendationsPayload> {
  const search = `?user_id=${userId}&limit=${limit}`;
  return apiFetch<ApiEnvelope<ProductRecommendationsPayload>>(
    `/recommendations/product_recommendation${search}`,
    { token },
  ).then((json) => unwrap(json));
}

/** GET /recommendations/user/stored?type=skin */
export function getStoredRecommendations(
  token: string,
  type?: "skin" | "hair" | "weight",
): Promise<StoredRecommendationsPayload> {
  const search = type ? `?type=${type}` : "";
  return apiFetch<ApiEnvelope<StoredRecommendationsPayload>>(
    `/recommendations/user/stored${search}`,
    { token },
  ).then((json) => unwrap(json) ?? { data: [] });
}
