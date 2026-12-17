import { describe, expect, it, beforeEach } from "vitest";
import {
  createChallenge,
  hashIp,
  normalizeIndianMobile,
  parsePhonesEnv,
  recordRevealAttempt,
  resetBalvikasContactState,
  revealLimitReason,
  verifyChallenge,
} from "../src/lib/balvikas-contact";
import { BALVIKAS_CENTRES } from "../src/lib/balvikas-centres";

const CENTRE = BALVIKAS_CENTRES[0].id;

describe("Balvikas centre privacy", () => {
  it("ships no full 10-digit mobile number in public centre data", () => {
    expect(BALVIKAS_CENTRES.length).toBeGreaterThan(0);
    const publicJson = JSON.stringify(BALVIKAS_CENTRES);
    // No 10-digit Indian mobile sequence anywhere in public data (only the
    // masked first-5-digits form is allowed).
    expect(publicJson).not.toMatch(/[6-9]\d{9}/);
    for (const centre of BALVIKAS_CENTRES) {
      expect(centre.maskedPhone).toMatch(/^\d{5} •{5}$/);
    }
  });
});

describe("normalizeIndianMobile", () => {
  it("accepts plain, +91 and 0-prefixed numbers", () => {
    expect(normalizeIndianMobile("9677262729")).toBe("9677262729");
    expect(normalizeIndianMobile("+91 96772 62729")).toBe("9677262729");
    expect(normalizeIndianMobile("09677262729")).toBe("9677262729");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeIndianMobile("12345")).toBeNull();
    expect(normalizeIndianMobile("1234567890")).toBeNull(); // must start 6-9
    expect(normalizeIndianMobile(9677262729)).toBeNull();
    expect(normalizeIndianMobile(undefined)).toBeNull();
  });
});

describe("parsePhonesEnv", () => {
  it("keeps only valid entries", () => {
    const map = parsePhonesEnv(
      JSON.stringify({ vasantha: "9677262729", broken: "123", other: "+91 94451 28113" }),
    );
    expect(map.get("vasantha")).toBe("9677262729");
    expect(map.get("other")).toBe("9445128113");
    expect(map.has("broken")).toBe(false);
  });

  it("returns an empty map for missing or malformed JSON", () => {
    expect(parsePhonesEnv(undefined).size).toBe(0);
    expect(parsePhonesEnv("not json").size).toBe(0);
    expect(parsePhonesEnv('["9677262729"]').size).toBe(0);
  });
});

describe("human check", () => {
  beforeEach(() => resetBalvikasContactState());

  it("is single-use and centre-bound", () => {
    const { id, a, b } = createChallenge(CENTRE);
    // wrong centre fails
    expect(verifyChallenge(id, "aparna", a + b)).toBe(false);
    // challenge was consumed even by the failed attempt
    expect(verifyChallenge(id, CENTRE, a + b)).toBe(false);
  });

  it("accepts the right answer once", () => {
    const { id, a, b } = createChallenge(CENTRE);
    expect(verifyChallenge(id, CENTRE, String(a + b))).toBe(true);
    expect(verifyChallenge(id, CENTRE, String(a + b))).toBe(false);
  });

  it("expires after three minutes", () => {
    const now = Date.now();
    const { id, a, b } = createChallenge(CENTRE, Math.random, now);
    expect(verifyChallenge(id, CENTRE, a + b, now + 3 * 60_000 + 1)).toBe(false);
  });
});

describe("rate limits", () => {
  beforeEach(() => resetBalvikasContactState());

  it("blocks after 5 attempts in an hour", () => {
    const ip = hashIp("203.0.113.9");
    for (let i = 0; i < 5; i++) {
      expect(revealLimitReason(ip, CENTRE)).toBeNull();
      recordRevealAttempt(ip, CENTRE);
    }
    expect(revealLimitReason(ip, CENTRE)).toMatch(/Too many/i);
  });

  it("blocks a 4th distinct centre in the same day", () => {
    const ip = hashIp("203.0.113.10");
    for (const centre of BALVIKAS_CENTRES.slice(0, 3)) {
      expect(revealLimitReason(ip, centre.id)).toBeNull();
      recordRevealAttempt(ip, centre.id);
    }
    expect(revealLimitReason(ip, BALVIKAS_CENTRES[3].id)).toMatch(/3 centres/i);
  });

  it("does not charge already-seen centres against the daily cap", () => {
    const ip = hashIp("203.0.113.11");
    for (const centre of BALVIKAS_CENTRES.slice(0, 3)) {
      recordRevealAttempt(ip, centre.id);
    }
    expect(revealLimitReason(ip, BALVIKAS_CENTRES[0].id)).toBeNull();
  });
});
