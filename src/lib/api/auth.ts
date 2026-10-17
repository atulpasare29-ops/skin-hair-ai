import { apiFetch, apiSend, qs, type ApiEnvelope, unwrap } from "./client";
import type {
  AuthUser,
  DashboardPayload,
  LoginOtpResponse,
  ProfileSummary,
  VerifyOtpResponse,
} from "./types";

/** POST /auth/login — sends an OTP to the mobile number. */
export function sendLoginOtp(mobileNo: string): Promise<LoginOtpResponse> {
  return apiSend<LoginOtpResponse>("/auth/login", {
    json: { mobile_no: mobileNo },
  });
}

/** POST /auth/verify-otp — returns the bearer token + user id. */
export function verifyLoginOtp(
  mobileNo: string,
  otp: string,
): Promise<VerifyOtpResponse> {
  return apiSend<VerifyOtpResponse>("/auth/verify-otp", {
    json: { mobile_no: mobileNo, otp },
  });
}

/** POST /auth/logout — invalidates the token server-side. */
export function logoutUser(token: string): Promise<unknown> {
  return apiSend("/auth/logout", { method: "POST", token });
}

/** GET /user — the raw authenticated user object from the token. */
export function getCurrentUser(token: string): Promise<AuthUser> {
  return apiFetch<AuthUser>("/user", { token });
}

/** POST /auth/about_yourself — create/update profile basics. */
export function saveAboutYourself(
  token: string,
  input: {
    full_name?: string;
    age?: number | string;
    gender?: string;
    phone_no?: string;
    email?: string;
  },
): Promise<AuthUser> {
  return apiSend<ApiEnvelope<AuthUser>>("/auth/about_yourself", {
    json: input,
    token,
  }).then((json) => unwrap<AuthUser>(json));
}

/** GET /auth/dashboard_data?user_id= */
export async function getDashboardData(
  userId: number,
  token?: string,
): Promise<DashboardPayload> {
  const json = await apiFetch<ApiEnvelope<DashboardPayload>>(
    `/auth/dashboard_data${qs({ user_id: userId })}`,
    { token },
  );
  return unwrap<DashboardPayload>(json) ?? { user: null, treatments: [] };
}

/** GET /auth/get_profile_data?user_id= */
export async function getProfileData(
  userId: number,
  token?: string,
): Promise<ProfileSummary | null> {
  try {
    const json = await apiFetch<ApiEnvelope<ProfileSummary>>(
      `/auth/get_profile_data${qs({ user_id: userId })}`,
      { token },
    );
    return unwrap<ProfileSummary>(json);
  } catch {
    return null;
  }
}
