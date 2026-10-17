"use server";

import { redirect } from "next/navigation";
import {
  ApiError,
  getCurrentUser,
  logoutUser,
  sendLoginOtp,
  verifyLoginOtp,
} from "@/lib/api";
import { clearSession, getSession, saveSession } from "@/lib/session";
import type { AuthFormState } from "./states";

const MOBILE_RE = /^\d{10}$/;

/** POST /auth/login — request an OTP for the mobile number. */
export async function sendOtpAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const mobile = String(formData.get("mobile") ?? "").trim();

  if (!MOBILE_RE.test(mobile)) {
    return { step: "mobile", mobile, error: "Enter a valid 10-digit mobile number." };
  }

  try {
    const res = await sendLoginOtp(mobile);
    return {
      step: "otp",
      mobile,
      debugOtp: res.otp !== undefined ? String(res.otp) : undefined,
    };
  } catch (err) {
    return {
      step: "mobile",
      mobile,
      error: err instanceof Error ? err.message : "Could not send the OTP.",
    };
  }
}

/** POST /auth/verify-otp — verify the OTP and store the session cookie. */
export async function verifyOtpAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const mobile = String(formData.get("mobile") ?? "").trim();
  const otp = String(formData.get("otp") ?? "").trim();
  const next = String(formData.get("next") ?? "");
  // Only allow same-site relative paths (…?next=/account, never //evil.com).
  const redirectTo =
    next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  if (!/^\d{4,8}$/.test(otp)) {
    return { step: "otp", mobile, error: "Enter the OTP you received." };
  }

  try {
    const res = await verifyLoginOtp(mobile, otp);
    await saveSession({ token: res.access_token, userId: res.user_id, mobile });
    try {
      await getCurrentUser(res.access_token);
    } catch {
      // token works even if the profile read fails
    }
  } catch (err) {
    return {
      step: "otp",
      mobile,
      error:
        err instanceof ApiError
          ? err.message
          : "Could not verify the OTP. Try again.",
    };
  }

  redirect(redirectTo);
}

/** POST /auth/logout — revoke the token and clear the cookie. */
export async function logoutAction(): Promise<void> {
  const session = await getSession();
  if (session) {
    try {
      await logoutUser(session.token);
    } catch {
      // token may already be invalid — still clear local session
    }
    await clearSession();
  }
  redirect("/");
}
