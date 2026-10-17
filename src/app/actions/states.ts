/** Shared server-action state shapes (import type from client forms). */

import type { ConsultationPayment } from "@/lib/api/types";

export type AuthFormState = {
  step: "mobile" | "otp";
  mobile: string;
  error?: string;
  /** Debug-mode OTP echoed back so devs can complete the flow locally. */
  debugOtp?: string;
};

export type FormState = {
  ok: boolean;
  message: string;
};

/** State returned by the consultation booking/payment server actions. */
export type PaymentActionState = {
  ok: boolean;
  message: string;
  /** Session missing — client should redirect to /login?next=… */
  needsLogin?: boolean;
  consultation_id?: number;
  payment?: ConsultationPayment;
  /** verify only: backend status after a successful signature check */
  status?: string;
  payment_status?: string | null;
};

/** State returned by createCheckoutOrderAction (razorpay/order). */
export type CheckoutStartState = FormState & {
  order?: {
    id: number;
    razorpay_order_id: string;
    subtotal: number;
    shipping_charge: number;
    discount: number;
    total_amount: number;
    currency: string;
  };
  razorpay?: {
    key_id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
};

/** State returned by getShippingRateAction (checkout/shipping-rate). */
export type ShippingRateState = FormState & {
  shipping_charge?: number;
  weight_kg?: number;
};
