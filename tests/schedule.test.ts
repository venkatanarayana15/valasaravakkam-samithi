import { describe, it, expect } from "vitest";
import { scheduleDayLabel, serviceOccursOn } from "@/lib/schedule";
import type { ServiceSchedule } from "@/lib/data";

const date = (iso: string) => new Date(`${iso}T10:00:00`);
// Data Store int columns can come back as strings; the helpers must cope.
const asStrings = (s: ServiceSchedule): ServiceSchedule => s as unknown as ServiceSchedule;

describe("serviceOccursOn", () => {
  it("matches a weekly service on its weekday", () => {
    const saturday: ServiceSchedule = { kind: "weekly", weekday: 6 };
    expect(serviceOccursOn(saturday, date("2026-12-19"))).toBe(true);
    expect(serviceOccursOn(saturday, date("2026-12-20"))).toBe(false);
  });

  it("matches the nth weekday of the month", () => {
    const thirdSaturday: ServiceSchedule = { kind: "nth-weekday", nth: 3, weekday: 6 };
    expect(serviceOccursOn(thirdSaturday, date("2026-12-19"))).toBe(true);
    expect(serviceOccursOn(thirdSaturday, date("2026-12-12"))).toBe(false);
  });

  it("matches a day of the month", () => {
    const twentieth: ServiceSchedule = { kind: "monthly-day", day: 20 };
    expect(serviceOccursOn(twentieth, date("2026-12-20"))).toBe(true);
    expect(serviceOccursOn(twentieth, date("2026-12-21"))).toBe(false);
  });

  it("matches the last weekday of the month", () => {
    const lastThursday: ServiceSchedule = { kind: "last-weekday", weekday: 4 };
    expect(serviceOccursOn(lastThursday, date("2026-12-31"))).toBe(true);
    expect(serviceOccursOn(lastThursday, date("2026-12-24"))).toBe(false);
  });

  it("accepts numeric fields delivered as strings by the Data Store", () => {
    const fromDb = asStrings({ kind: "weekly", weekday: "6" as unknown as number });
    expect(serviceOccursOn(fromDb, date("2026-12-19"))).toBe(true);
    const nth = asStrings({ kind: "nth-weekday", nth: "3" as unknown as number, weekday: "6" as unknown as number });
    expect(serviceOccursOn(nth, date("2026-12-19"))).toBe(true);
  });

  it("returns false without a schedule", () => {
    expect(serviceOccursOn(undefined, date("2026-12-19"))).toBe(false);
  });
});

describe("scheduleDayLabel", () => {
  it("labels each recurrence kind", () => {
    expect(scheduleDayLabel({ kind: "weekly", weekday: 6 })).toBe("Every Saturday");
    expect(scheduleDayLabel({ kind: "nth-weekday", nth: 3, weekday: 6 })).toBe("3rd Saturday");
    expect(scheduleDayLabel({ kind: "monthly-day", day: 20 })).toBe("20th of every month");
    expect(scheduleDayLabel({ kind: "last-weekday", weekday: 4 })).toBe("Last Thursday");
  });

  it("handles string values and missing data", () => {
    expect(scheduleDayLabel(asStrings({ kind: "weekly", weekday: "6" as unknown as number }))).toBe("Every Saturday");
    expect(scheduleDayLabel(undefined)).toBe("[CONFIRM day]");
  });
});
