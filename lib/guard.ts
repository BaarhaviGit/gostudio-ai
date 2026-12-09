import { createHash, timingSafeEqual } from "node:crypto";
import { ACCESS_CODE_HEADER } from "./access-contract";

const NO_STORE = { "Cache-Control": "no-store" };

function jsonError(message: string, status: number): Response {
  return Response.json(
    { error: message },
    { status, headers: NO_STORE },
  );
}

/** Hash both sides so the comparison is constant-time and length-agnostic. */
function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function isAccessCodeRequired(): boolean {
  return Boolean(process.env.ACCESS_CODE?.trim());
}

/**
 * Validate a supplied access code. When ACCESS_CODE is unset the guard is
 * disabled and every request is allowed.
 */
export function isValidAccessCode(provided: string | null): boolean {
  const expected = process.env.ACCESS_CODE?.trim();
  if (!expected) return true;
  if (!provided) return false;

  return timingSafeEqual(digest(provided), digest(expected));
}

/**
 * Returns a 401 response when the shared access code is required and missing
 * or incorrect. Returns null when the request may continue.
 */
export function guardAccess(request: Request): Response | null {
  if (!isAccessCodeRequired()) return null;

  if (isValidAccessCode(request.headers.get(ACCESS_CODE_HEADER))) {
    return null;
  }

  return jsonError("Enter the access code to continue.", 401);
}

const DEFAULT_DAILY_RUN_CAP = 100;

let capDay = "";
let capCount = 0;

function dailyRunCap(): number {
  const raw = process.env.DAILY_RUN_CAP;
  const parsed = raw === undefined ? Number.NaN : Number(raw);

  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_DAILY_RUN_CAP;

  return Math.floor(parsed);
}

/**
 * Best-effort global generation cap held in this server process's memory.
 *
 * In-memory counters reset on serverless cold starts and are per-instance, so
 * this is only a coarse safety net — not a hard billing guarantee. Use a
 * durable store (Redis, database, etc.) if the cap must be exact.
 */
export function guardDailyCap(): Response | null {
  const today = new Date().toISOString().slice(0, 10);

  if (today !== capDay) {
    capDay = today;
    capCount = 0;
  }

  if (capCount >= dailyRunCap()) {
    return jsonError(
      "The app has reached its daily generation limit. Try again tomorrow.",
      429,
    );
  }

  capCount += 1;
  return null;
}
