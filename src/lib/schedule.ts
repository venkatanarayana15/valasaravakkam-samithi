import type { ServiceSchedule } from "./data";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function ordinal(n: number): string {
  const suffix = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  return `${n}${suffix}`;
}

/**
 * Data Store integer columns can arrive as strings ("6"): normalize before
 * comparing, otherwise strict equality against Date#getDay() never matches.
 */
function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** Human label for a service's recurrence, e.g. "Every Saturday". */
export function scheduleDayLabel(schedule?: ServiceSchedule): string {
  if (!schedule) return "[CONFIRM day]";
  const weekday = toNumber(schedule.weekday);
  const nth = toNumber(schedule.nth);
  const day = toNumber(schedule.day);
  switch (schedule.kind) {
    case "weekly":
      return weekday != null ? `Every ${WEEKDAYS[weekday]}` : "[CONFIRM day]";
    case "nth-weekday":
      return weekday != null && nth
        ? `${ordinal(nth)} ${WEEKDAYS[weekday]}`
        : "[CONFIRM day]";
    case "monthly-day":
      return day ? `${ordinal(day)} of every month` : "[CONFIRM day]";
    case "last-weekday":
      return weekday != null ? `Last ${WEEKDAYS[weekday]}` : "[CONFIRM day]";
    default:
      return "[CONFIRM day]";
  }
}

/** True when a recurring activity falls on the given calendar day. */
export function serviceOccursOn(schedule: ServiceSchedule | undefined, date: Date): boolean {
  if (!schedule) return false;
  const weekday = date.getDay();
  const scheduleWeekday = toNumber(schedule.weekday);
  switch (schedule.kind) {
    case "weekly":
      return scheduleWeekday === weekday;
    case "nth-weekday":
      return scheduleWeekday === weekday && Math.ceil(date.getDate() / 7) === toNumber(schedule.nth);
    case "monthly-day":
      return date.getDate() === toNumber(schedule.day);
    case "last-weekday": {
      const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      return scheduleWeekday === weekday && date.getDate() + 7 > daysInMonth;
    }
    default:
      return false;
  }
}

/**
 * Rough minutes-since-midnight used only for ordering a day's items.
 * Unconfirmed or unparseable times sort to the end.
 */
export function parseTimeToMinutes(time?: string): number {
  if (!time || /confirm/i.test(time)) return 24 * 60;
  const match = time.match(/(\d{1,2})(?::(\d{2}))?/);
  if (!match) return 24 * 60;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = time.match(/\b(AM|PM)\b/i)?.[1]?.toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}
