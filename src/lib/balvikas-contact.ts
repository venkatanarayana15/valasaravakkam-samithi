/**
 * Server-side logic for the Balvikas tap-to-reveal phone endpoint.
 *
 * Full guru numbers NEVER live in public code/data — they come from the
 * BALVIKAS_PHONES_JSON environment variable (server-only). This module adds:
 *  - a single-use arithmetic human check (swap for Cloudflare Turnstile
 *    when site keys are available; the route contract stays the same),
 *  - per-IP rate limits: max 5 reveal attempts/hour, max 3 distinct
 *    centres/day,
 *  - IP hashing so raw IPs are not retained.
 *
 * Honest limit (see prompt §3A): this stops bulk/automated harvesting.
 * A determined human who passes the check can still copy one number —
 * that is unavoidable for any number a parent can call.
 */
import { createHash, randomUUID } from "node:crypto";

export function normalizeIndianMobile(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Parse BALVIKAS_PHONES_JSON: {"centre-id": "98XXXXXXXX", ...}. Invalid entries are dropped. */
export function parsePhonesEnv(json: string | undefined): Map<string, string> {
  const out = new Map<string, string>();
  if (!json) return out;
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return out;
    for (const [id, value] of Object.entries(parsed)) {
      const phone = normalizeIndianMobile(value as string);
      if (phone) out.set(id, phone);
    }
  } catch {
    return out;
  }
  return out;
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

/* ---------------- Human-check challenges (single-use, 3 min TTL) ---------------- */

type Challenge = { centreId: string; answer: number; expires: number };
const challenges = new Map<string, Challenge>();
const CHALLENGE_TTL_MS = 3 * 60_000;

export function createChallenge(
  centreId: string,
  rng: () => number = Math.random,
  now: number = Date.now(),
): { id: string; a: number; b: number } {
  const a = 2 + Math.floor(rng() * 8); // 2..9
  const b = 2 + Math.floor(rng() * 8);
  const id = randomUUID();
  challenges.set(id, { centreId, answer: a + b, expires: now + CHALLENGE_TTL_MS });
  return { id, a, b };
}

export function verifyChallenge(
  id: string,
  centreId: string,
  answerRaw: unknown,
  now: number = Date.now(),
): boolean {
  const ch = challenges.get(id);
  if (!ch) return false;
  challenges.delete(id); // single-use, whatever the outcome
  if (ch.expires < now || ch.centreId !== centreId) return false;
  const answer = typeof answerRaw === "string" ? Number(answerRaw) : answerRaw;
  return typeof answer === "number" && Number.isInteger(answer) && answer === ch.answer;
}

/* ---------------- Rate limiting (per hashed IP) ---------------- */

const MAX_ATTEMPTS_PER_HOUR = 5;
const MAX_CENTRES_PER_DAY = 3;
const HOUR_MS = 60 * 60_000;

type Bucket = { windowStart: number; attempts: number; centresByDay: Map<string, Set<string>> };
const buckets = new Map<string, Bucket>();

function dayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function bucketFor(ipHash: string, now: number): Bucket {
  let b = buckets.get(ipHash);
  if (!b || now - b.windowStart >= HOUR_MS) {
    b = { windowStart: now, attempts: 0, centresByDay: new Map() };
    buckets.set(ipHash, b);
  }
  return b;
}

/** Check before counting this attempt. Returns a reason string when limited. */
export function revealLimitReason(ipHash: string, centreId: string, now: number = Date.now()): string | null {
  const b = bucketFor(ipHash, now);
  if (b.attempts >= MAX_ATTEMPTS_PER_HOUR) {
    return "Too many reveal attempts. Please wait a while, or use the enquiry form below.";
  }
  const seen = b.centresByDay.get(dayKey(now)) ?? new Set<string>();
  if (!seen.has(centreId) && seen.size >= MAX_CENTRES_PER_DAY) {
    return "You have already viewed numbers for 3 centres today. Please use the enquiry form for others.";
  }
  return null;
}

export function recordRevealAttempt(ipHash: string, centreId: string, now: number = Date.now()): void {
  const b = bucketFor(ipHash, now);
  b.attempts += 1;
  const day = dayKey(now);
  const seen = b.centresByDay.get(day) ?? new Set<string>();
  seen.add(centreId);
  b.centresByDay.set(day, seen);
}

/** Test hook: clear all in-memory state between unit tests. */
export function resetBalvikasContactState(): void {
  challenges.clear();
  buckets.clear();
}
