import { cookies } from "next/headers";
import { ApiError } from "@/lib/api/client";

export const SESSION_COOKIE = "richa_session";

export type Session = {
  token: string;
  userId: number;
  mobile?: string;
};

/** Read the auth session from the httpOnly cookie (server-only). */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const decoded = decodeURIComponent(raw);
    const parsed = JSON.parse(decoded) as Session;
    if (parsed?.token && parsed?.userId) return parsed;
  } catch {
    // corrupted cookie — ignore
  }
  return null;
}

/** Like getSession but throws 401 when there is no valid session. */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    throw new ApiError("Please log in to continue.", 401);
  }
  return session;
}

export async function saveSession(session: Session): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, encodeURIComponent(JSON.stringify(session)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
