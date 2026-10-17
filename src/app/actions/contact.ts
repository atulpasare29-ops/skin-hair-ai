"use server";

import { apiSend } from "@/lib/api";
import type { FormState } from "./states";

/**
 * Contact form — the Laravel collection has no contact endpoint, so the
 * target is configurable via CONTACT_API_PATH (default "/contact").
 * On failure the message is logged server-side and an honest error is shown.
 */
export async function submitContact(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !message) {
    return { ok: false, message: "Please fill in your name and message." };
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  const path = process.env.CONTACT_API_PATH ?? "/contact";

  try {
    await apiSend(path, { json: { name, email, phone, message } });
    return { ok: true, message: "Thanks! We'll get back to you shortly." };
  } catch (err) {
    console.error("[contact] delivery failed:", err);
    return {
      ok: false,
      message:
        "We couldn't send your message right now. Please WhatsApp us — the number is on this page.",
    };
  }
}
