import { apiFetch, apiSend, qs } from "./client";
import type {
  Order,
  RazorpayOrderPayload,
  RazorpayVerifyPayload,
  ShippingRatePayload,
} from "./types";

/** POST /checkout/razorpay/order — creates the order + Razorpay session. */
export function createCheckoutOrder(
  token: string,
  userId: number,
  input: {
    name: string;
    email: string;
    phone: string;
    address1: string;
    address2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    redeem_points?: number;
  },
): Promise<RazorpayOrderPayload> {
  return apiSend<RazorpayOrderPayload>("/checkout/razorpay/order", {
    json: { ...input, user_id: userId },
    token,
  });
}

/** POST /checkout/razorpay/verify — verifies signature, marks order paid. */
export function verifyCheckoutPayment(
  token: string,
  input: {
    internal_order_id: number;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  },
): Promise<RazorpayVerifyPayload> {
  return apiSend<RazorpayVerifyPayload>("/checkout/razorpay/verify", {
    json: input,
    token,
  });
}

/** GET /checkout/shipping-rate?pincode= — requires the auth token. */
export function getShippingRate(
  pincode: string,
  token: string,
): Promise<ShippingRatePayload> {
  return apiFetch<ShippingRatePayload>(
    `/checkout/shipping-rate${qs({ pincode })}`,
    { token },
  );
}

/** GET /checkout/track?order_id= — order + shiprocket tracking fields. */
export async function trackOrder(
  orderId: number,
  token: string,
): Promise<Order | null> {
  const json = await apiFetch<{ ok?: boolean; order?: Order }>(
    `/checkout/track${qs({ order_id: orderId })}`,
    { token },
  );
  return json.order ?? null;
}

// ---------- Orders list (Orders folder) ----------

/** GET /my/view_orders?user_id= */
export async function getOrders(
  userId: number,
  token: string,
): Promise<Record<string, unknown>[]> {
  const json = await apiFetch<{ ok?: boolean; data?: Record<string, unknown>[] }>(
    `/my/view_orders${qs({ user_id: userId })}`,
    { token },
  );
  return json.data ?? [];
}

/**
 * GET /my/orders/{id} — KNOWN ISSUE in backend (method not implemented, 500).
 * Prefer trackOrder().
 */
export function getOrderDetail(orderId: number, token: string): Promise<unknown> {
  return apiFetch(`/my/orders/${orderId}`, { token });
}
