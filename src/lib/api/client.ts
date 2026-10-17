/**
 * Server-side HTTP client for the Laravel backend.
 * Never import this from a client component — use `@/lib/links` for pure helpers.
 */

export const API_BASE =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "https://drrichaaiclinic.com/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type ApiEnvelope<T> = {
  status?: boolean;
  ok?: boolean;
  status_code?: number;
  message?: string;
  payload?: T;
  data?: T;
};

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export function qs(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const str = search.toString();
  return str ? `?${str}` : "";
}

/** Backend sends mixed envelopes: {payload}, {data} or a raw object. */
export function unwrap<T>(json: unknown): T {
  if (json && typeof json === "object") {
    const env = json as ApiEnvelope<T>;
    if (env.payload !== undefined && env.payload !== null) return env.payload;
    if (env.data !== undefined && env.data !== null) return env.data;
    return json as T;
  }
  return json as T;
}

function extractErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object") {
    const b = body as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (b.errors) {
      const first = Object.values(b.errors)[0];
      if (first?.[0]) return first[0];
    }
    if (b.message) return b.message;
  }
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "Not found.";
  if (status >= 500) return "The server had a problem. Please try again.";
  return `Request failed (${status}).`;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text().catch(() => "");
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

type TransportInit = RequestInit & { timeoutMs?: number; token?: string | null };

async function request(path: string, init: TransportInit): Promise<Response> {
  const { timeoutMs = 15000, token, headers, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${API_BASE}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers ?? {}),
      },
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.");
    }
    throw new ApiError(
      err instanceof Error ? err.message : "Unable to reach the server.",
    );
  } finally {
    clearTimeout(timer);
  }
}

/** GET — returns the raw parsed JSON body (throws ApiError on failure). */
export async function apiFetch<T>(
  path: string,
  init?: TransportInit,
): Promise<T> {
  const res = await request(path, { ...init, method: "GET" });
  const body = await parseBody(res);
  if (!res.ok) throw new ApiError(extractErrorMessage(body, res.status), res.status);
  return body as T;
}

/** GET with envelope unwrapping; returns `fallback` when the call fails. */
export async function getEnvelope<T>(path: string, fallback: T): Promise<T> {
  try {
    const json = await apiFetch<ApiEnvelope<T>>(path);
    return unwrap<T>(json) ?? fallback;
  } catch {
    return fallback;
  }
}

export type SendOptions = {
  method?: "POST" | "PUT" | "PATCH" | "DELETE";
  json?: unknown;
  form?: FormData;
  token?: string | null;
  timeoutMs?: number;
};

/** Mutating request (JSON or multipart). Throws ApiError with the backend message. */
export async function apiSend<T>(path: string, opts: SendOptions = {}): Promise<T> {
  const { method = "POST", json, form, token, timeoutMs } = opts;
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (form) {
    body = form; // browser/fetch sets multipart boundary
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  const res = await request(path, {
    method,
    body,
    headers,
    token,
    timeoutMs,
  });
  const parsed = await parseBody(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(parsed, res.status), res.status);
  }
  return parsed as T;
}

/** Convert a plain object into FormData (Files pass through untouched). */
export function toFormData(
  fields: Record<string, string | number | boolean | File | null | undefined>,
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === "") continue;
    if (typeof File !== "undefined" && value instanceof File) {
      if (value.size > 0) form.append(key, value);
      continue;
    }
    form.append(key, String(value));
  }
  return form;
}
