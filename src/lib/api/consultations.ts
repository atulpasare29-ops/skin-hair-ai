import { apiFetch, apiSend, toFormData, unwrap } from "./client";
import type {
  AppointmentsPayload,
  BookConsultationPayload,
  ConsultationInput,
  PaymentOrderPayload,
  PaymentVerifyPayload,
} from "./types";

/**
 * POST /consultations/book — multipart. Creates the consultation and its
 * Razorpay order in one call; response = { ok, consultation, payment }.
 */
export function bookConsultation(
  input: ConsultationInput & { user_id?: number },
): Promise<BookConsultationPayload> {
  const form = toFormData({
    user_id: input.user_id,
    consultation_type: input.consultation_type,
    consultation_category: input.consultation_category,
    appointment_date: input.appointment_date,
    appointment_time: input.appointment_time,
    skin_type: input.skin_type,
    concern_type: input.concern_type,
    duration_of_problem: input.duration_of_problem,
    treatment_history: input.treatment_history,
    treatment_id: input.treatment_id,
    skin_photo: input.skin_photo ?? undefined,
  });
  return apiSend<BookConsultationPayload>("/consultations/book", { form });
}

/** POST /consultations/payment/order — creates/refreshes the payment order. */
export function createConsultationPaymentOrder(
  consultationId: number,
): Promise<PaymentOrderPayload> {
  return apiSend("/consultations/payment/order", {
    json: { consultation_id: consultationId },
  });
}

/** POST /consultations/payment/verify — verifies signature. */
export function verifyConsultationPayment(input: {
  consultation_id: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<PaymentVerifyPayload> {
  return apiSend("/consultations/payment/verify", { json: input });
}

/** GET /my/appointments — requires Bearer token. */
export async function getAppointments(
  token: string,
): Promise<AppointmentsPayload> {
  const json = await apiFetch<AppointmentsPayload>("/my/appointments", {
    token,
  });
  return (
    unwrap<AppointmentsPayload>(json) ?? {
      upcoming_appointments: [],
      past_appointments: [],
    }
  );
}
