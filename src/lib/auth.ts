import { getCurrentUser as fetchCurrentUser } from "@/lib/api";
import type { AuthUser } from "@/lib/api";
import { getSession } from "@/lib/session";

/**
 * Returns the logged-in user for the current request, or null when there is
 * no valid session (server-only — reads the httpOnly session cookie).
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSession();
  if (!session) return null;
  try {
    return await fetchCurrentUser(session.token);
  } catch {
    // expired/revoked token — treat as logged out
    return null;
  }
}

export type { AuthUser };
