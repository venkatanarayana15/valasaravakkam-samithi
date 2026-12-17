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

/** Human label for a service's recurrence, e.g. "Every Saturday". */
export function scheduleDayLabel(schedule?: ServiceSchedule): string {
  if (!schedule) return "[CONFIRM day]";
  switch (schedule.kind) {
    case "weekly":
      return schedule.weekday != null ? `Every ${WEEKDAYS[schedule.weekday]}` : "[CONFIRM day]";
    case "nth-weekday":
      return schedule.weekday != null && schedule.nth
        ? `${ordinal(schedule.nth)} ${WEEKDAYS[schedule.weekday]}`
        : "[CONFIRM day]";
    case "monthly-day":
      return schedule.day ? `${ordinal(schedule.day)} of every month` : "[CONFIRM day]";
    case "last-weekday":
      return schedule.weekday != null ? `Last ${WEEKDAYS[schedule.weekday]}` : "[CONFIRM day]";
    default:
      return "[CONFIRM day]";
  }
}

/** True when a recurring activity falls on the given calendar day. */
export function serviceOccursOn(schedule: ServiceSchedule | undefined, date: Date): boolean {
  if (!schedule) return false;
  const weekday = date.getDay();
  switch (schedule.kind) {
    case "weekly":
      return schedule.weekday === weekday;
    case "nth-weekday":
      return schedule.weekday === weekday && Math.ceil(date.getDate() / 7) === schedule.nth;
    case "monthly-day":
      return date.getDate() === schedule.day;
    case "last-weekday": {
      const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      return schedule.weekday === weekday && date.getDate() + 7 > daysInMonth;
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
