/**
 * Server-side API layer for the Richa Laravel backend.
 * Mirrors Richa_API_Postman_Collection.json — every endpoint lives here.
 * All functions must only ever run on the server (Server Components,
 * Server Actions, Route Handlers).
 */
export * from "./client";
export * from "./types";
export * from "./storefront";
export * from "./auth";
export * from "./profile";
export * from "./rewards";
export * from "./cart";
export * from "./checkout";
export * from "./consultations";
export * from "./analyzer";
export * from "./reports";
export * from "./notifications";
export * from "./routine";
export * from "./chatbot";

import { apiFetch } from "./client";
import type { HealthPayload } from "./types";

/** GET / — health check. */
export function healthCheck(): Promise<HealthPayload> {
  return apiFetch<HealthPayload>("/");
}
