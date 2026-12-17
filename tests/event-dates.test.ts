import { describe, it, expect } from "vitest";
import {
  isoParts,
  startLabel,
  timeRange,
  eventDayCount,
  eventRangeLabel,
} from "@/lib/event-dates";

describe("isoParts", () => {
  it("formats a full ISO timestamp deterministically", () => {
    expect(isoParts("2026-07-04T17:30")).toEqual({
      weekday: "Sat",
      day: 4,
      month: "Jul",
      year: "2026",
      time: "5:30 PM",
    });
  });

  it("handles midnight and noon", () => {
    expect(isoParts("2026-01-01T00:00")?.time).toBe("12:00 AM");
    expect(isoParts("2026-01-01T12:00")?.time).toBe("12:00 PM");
  });

  it("returns null for missing or malformed input", () => {
    expect(isoParts()).toBeNull();
    expect(isoParts("not-a-date")).toBeNull();
  });
});

describe("startLabel / timeRange", () => {
  it("includes the time only when present", () => {
    expect(startLabel("2026-07-04")).toBe("Sat 4 Jul 2026");
    expect(startLabel("2026-07-04T17:30")).toBe("Sat 4 Jul 2026, 5:30 PM");
  });

  it("shows a range only when start and end times differ", () => {
    expect(timeRange("2026-07-04T17:30", "2026-07-04T19:00")).toBe("5:30 PM – 7:00 PM");
    expect(timeRange("2026-07-04T17:30", "2026-07-04T17:30")).toBe("5:30 PM");
    expect(timeRange("2026-07-04", "2026-07-04T19:00")).toBe("");
  });
});

describe("eventDayCount", () => {
  it("counts a single-day event as one day", () => {
    expect(eventDayCount("2026-07-04T10:00")).toBe(1);
    expect(eventDayCount("2026-07-04T10:00", "2026-07-04T18:00")).toBe(1);
  });

  it("counts both ends of a multi-day programme", () => {
    // 16 Dec → 14 Jan is 30 calendar days.
    expect(eventDayCount("2026-12-16T08:00", "2027-01-14T20:00")).toBe(30);
    // 1 Nov → 18 Dec is 48 days.
    expect(eventDayCount("2026-11-01T08:00", "2026-12-18T20:00")).toBe(48);
  });

  it("never goes below one and tolerates bad input", () => {
    expect(eventDayCount("2026-07-04", "2026-07-03")).toBe(1);
    expect(eventDayCount()).toBe(0);
    expect(eventDayCount("garbage")).toBe(0);
  });
});

describe("eventRangeLabel", () => {
  it("shows the start label for a single-day event", () => {
    expect(eventRangeLabel("2026-07-04T17:30", "2026-07-04T19:00")).toBe("Sat 4 Jul 2026, 5:30 PM");
  });

  it("shows start and end dates for a long-running programme", () => {
    expect(eventRangeLabel("2026-12-16T08:00", "2027-01-14T20:00")).toBe(
      "Wed 16 Dec 2026 – Thu 14 Jan 2027"
    );
  });

  it("falls back to the start label when the end date is missing", () => {
    expect(eventRangeLabel("2026-07-04T17:30")).toBe("Sat 4 Jul 2026, 5:30 PM");
    expect(eventRangeLabel()).toBe("");
  });
});
