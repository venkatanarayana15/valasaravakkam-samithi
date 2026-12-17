/**
 * Deterministic date/time labels for CMS events. Intl is avoided on purpose:
 * server and browser ICU versions can differ and cause hydration mismatches.
 * Format: "Sat 4 Jul 2026, 5:30 PM".
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type IsoParts = {
  weekday: string;
  day: number;
  month: string;
  year: string;
  time: string;
};

export function isoParts(iso?: string): IsoParts | null {
  if (!iso) return null;
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const [, year, month, day, hour, minute] = m;
  const d = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(d.getTime())) return null;
  let time = "";
  if (hour && minute) {
    const h = Number(hour);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    time = `${h12}:${minute} ${ampm}`;
  }
  return {
    weekday: WEEKDAYS[d.getUTCDay()],
    day: Number(day),
    month: MONTHS[Number(month) - 1],
    year,
    time,
  };
}

export function startLabel(iso?: string): string {
  const p = isoParts(iso);
  if (!p) return "";
  return `${p.weekday} ${p.day} ${p.month} ${p.year}${p.time ? `, ${p.time}` : ""}`;
}

export function timeRange(startsAt?: string, endsAt?: string): string {
  const s = isoParts(startsAt);
  const e = isoParts(endsAt);
  if (!s?.time) return "";
  if (!e?.time || e.time === s.time) return s.time;
  return `${s.time} – ${e.time}`;
}

/** Whole calendar days covered by an event (inclusive), e.g. 30 for 16 Dec → 14 Jan. */
export function eventDayCount(startsAt?: string, endsAt?: string): number {
  if (!startsAt) return 0;
  const s = new Date(startsAt);
  const e = endsAt ? new Date(endsAt) : s;
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const day = 86_400_000;
  const sd = Date.UTC(s.getFullYear(), s.getMonth(), s.getDate());
  const ed = Date.UTC(e.getFullYear(), e.getMonth(), e.getDate());
  return Math.max(1, Math.round((ed - sd) / day) + 1);
}

/** "Sat 4 Jul 2026 – Mon 3 Aug 2026" for multi-day events, start label otherwise. */
export function eventRangeLabel(startsAt?: string, endsAt?: string): string {
  const s = isoParts(startsAt);
  const e = isoParts(endsAt);
  if (!s) return "";
  if (!e || eventDayCount(startsAt, endsAt) <= 1) return startLabel(startsAt);
  return `${s.weekday} ${s.day} ${s.month} ${s.year} – ${e.weekday} ${e.day} ${e.month} ${e.year}`;
}
