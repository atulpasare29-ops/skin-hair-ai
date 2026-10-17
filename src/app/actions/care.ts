"use server";

import { revalidatePath } from "next/cache";
import {
  analyzeHair,
  analyzeSkin,
  bookConsultation,
  createConsultationPaymentOrder,
  markAllNotificationsRead,
  markNotificationRead,
  registerDevice,
  removeDevice,
  sendChat,
  sendGuestChat,
  updateRoutineProgress,
  verifyConsultationPayment,
} from "@/lib/api";
import { getSession as readSession } from "@/lib/session";
import type { FormState, PaymentActionState } from "./states";

// ---------- Consultations ----------

export type ConsultationBookingInput = {
  consultation_type: "online" | "offline";
  consultation_category: "skin_care" | "hair_care" | "weight_management";
  appointment_date: string;
  appointment_time: string;
  skin_type?: string;
  concern_type?: string;
  duration_of_problem?: string;
  treatment_history?: string;
  /** Optional treatment booked alongside the consultation; the backend
   *  reads its price from the DB so the total = consultation + treatment. */
  treatment_id?: number;
};

/**
 * POST /consultations/book — creates the consultation AND its Razorpay
 * order. Returns the `payment` payload needed to open the checkout.
 */
export async function startConsultationBookingAction(
  input: ConsultationBookingInput,
): Promise<PaymentActionState> {
  try {
    const session = await readSession();
    if (!session?.userId) {
      return {
        ok: false,
        needsLogin: true,
        message: "Please log in to book your consultation.",
      };
    }
    if (!input.appointment_date || !input.appointment_time) {
      return { ok: false, message: "Please pick a date and time." };
    }

    const res = await bookConsultation({
      user_id: session.userId,
      ...input,
    });
    if (!res.consultation?.id) {
      return { ok: false, message: res.message || "Could not create the booking." };
    }
    return {
      ok: true,
      message: res.message ?? "Consultation booked.",
      consultation_id: res.consultation.id,
      payment: res.payment,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not book." };
  }
}

/** POST /consultations/payment/order — refreshes the Razorpay order. */
export async function createConsultationPaymentAction(
  consultationId: number,
): Promise<PaymentActionState> {
  try {
    const res = await createConsultationPaymentOrder(consultationId);
    if (res.ok === false || !res.payment?.razorpay_order_id) {
      return { ok: false, message: res.message ?? "Could not start payment." };
    }
    return {
      ok: true,
      message: "Payment order created.",
      consultation_id: res.consultation_id ?? consultationId,
      payment: res.payment,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not start payment." };
  }
}

/** POST /consultations/payment/verify — verifies signature, marks paid. */
export async function verifyConsultationPaymentAction(input: {
  consultation_id: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<PaymentActionState> {
  try {
    const res = await verifyConsultationPayment(input);
    if (res.ok === false) {
      return { ok: false, message: res.message ?? "Verification failed." };
    }
    revalidatePath("/account");
    return {
      ok: true,
      message: res.message ?? "Payment successful.",
      consultation_id: res.consultation_id,
      status: res.status,
      payment_status: res.payment_status,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Verification failed." };
  }
}

// ---------- AI Analyzer ----------

async function analyzerFields(formData: FormData) {
  const session = await readSession();
  const str = (key: string) => String(formData.get(key) ?? "").trim();
  return {
    front: formData.get("front") as File,
    side: formData.get("side") as File,
    user_id: session?.userId,
    questions: {
      main_concern: str("main_concern"),
      scalp_type: str("scalp_type"),
      duration: str("duration"),
      chemical_treatment: str("chemical_treatment"),
      concern_type: str("concern_type"),
      skin_type: str("skin_type"),
    },
  };
}

/** POST /analyzer/skin — guest skin analysis. */
export async function analyzeSkinAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const input = await analyzerFields(formData);
    if (!input.front?.size) {
      return { ok: false, message: "Please add a front photo." };
    }
    await analyzeSkin(input);
    return { ok: true, message: "Analysis complete." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Analysis failed." };
  }
}

/** POST /analyzer/hair — guest hair analysis. */
export async function analyzeHairAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const input = await analyzerFields(formData);
    if (!input.front?.size) {
      return { ok: false, message: "Please add a front photo." };
    }
    await analyzeHair(input);
    return { ok: true, message: "Analysis complete." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Analysis failed." };
  }
}

// ---------- Routine Tracker ----------

/** POST /routine/update-progress */
export async function updateRoutineProgressAction(input: {
  tracker_id: number;
  log_date: string;
  time_slot: "morning" | "evening" | "default";
  status: "completed" | "skipped";
}): Promise<void> {
  const session = await readSession();
  if (!session) throw new Error("Please log in to track your routine.");
  await updateRoutineProgress(session.token, input);
  revalidatePath("/account");
}

// ---------- Notifications ----------

/** POST /notifications/read/{id} */
export async function markNotificationReadAction(notificationId: number): Promise<void> {
  const session = await readSession();
  if (!session) throw new Error("Please log in.");
  await markNotificationRead(session.token, notificationId);
  revalidatePath("/account");
}

/** POST /notifications/read-all */
export async function markAllNotificationsReadAction(): Promise<void> {
  const session = await readSession();
  if (!session) throw new Error("Please log in.");
  await markAllNotificationsRead(session.token);
  revalidatePath("/account");
}

/** POST /notifications/register-device */
export async function registerDeviceAction(input: {
  fcm_token: string;
  platform: string;
  device_name?: string;
}): Promise<void> {
  const session = await readSession();
  if (!session) throw new Error("Please log in.");
  await registerDevice(session.token, input);
}

/** DELETE /notifications/device/{id} */
export async function removeDeviceAction(deviceId: number): Promise<void> {
  const session = await readSession();
  if (!session) throw new Error("Please log in.");
  await removeDevice(session.token, deviceId);
}

// ---------- Chatbot ----------

/** POST /chatbot/guest/send */
export async function sendGuestChatAction(message: string): Promise<FormState> {
  try {
    const res = await sendGuestChat(message);
    return { ok: true, message: res.reply };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "SkinBot is unavailable." };
  }
}

/** POST /chatbot/send — authenticated, persists the thread. */
export async function sendChatAction(
  message: string,
  sessionId?: string,
): Promise<FormState> {
  try {
    const session = await readSession();
    if (!session) return { ok: false, message: "Please log in to chat." };
    const res = await sendChat(session.token, message, sessionId);
    return { ok: true, message: res.reply };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "SkinBot is unavailable." };
  }
}
