"use client";

import { useMemo, useSyncExternalStore } from "react";
import { BsClock, BsGeoAlt } from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import { parseTimeToMinutes, serviceOccursOn } from "@/lib/schedule";
import { eventDayCount, eventRangeLabel } from "@/lib/event-dates";
import { copy } from "@/lib/copy";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type WeekItem = {
  id: string;
  title: string;
  time: string;
  venue: string;
  sort: number;
};

type WeekDay = {
  key: string;
  label: string;
  dateLabel: string;
  highlighted: boolean;
  items: WeekItem[];
};

type LongEvent = {
  id: string;
  title: string;
  range: string;
  time: string;
  venue: string;
  ongoing: boolean;
};

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Client-only "today" without setState-in-effect: the server snapshot is
// empty (skeleton), the client snapshot is the local calendar day. The key is
// a string, so repeated reads stay referentially stable.
const noopSubscribe = () => () => {};
function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
}
function serverTodayKey(): string {
  return "";
}

function clock(minutes: number): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${ampm}` : `${h12} ${ampm}`;
}

/** Local date -> "5:30 – 7:00 PM" for a CMS event (ISO strings, may cross days). */
function eventTime(startsAt?: string, endsAt?: string): string {
  if (!startsAt || !/T\d{2}:\d{2}/.test(startsAt)) return "[CONFIRM time]";
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return "[CONFIRM time]";
  const startMin = start.getHours() * 60 + start.getMinutes();
  if (!endsAt) return clock(startMin);
  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) return clock(startMin);
  const endMin = end.getHours() * 60 + end.getMinutes();
  return endMin === startMin ? clock(startMin) : `${clock(startMin)} – ${clock(endMin)}`;
}

export default function ThisWeek() {
  const { services, upcomingEvents, content } = useSiteData();
  // Dates are read on the client only so prerendered HTML (built on another
  // day) can never disagree with the browser and cause a hydration mismatch.
  const key = useSyncExternalStore(noopSubscribe, todayKey, serverTodayKey);
  const today = useMemo<Date | null>(() => {
    const [y, m, d] = key.split("-").map(Number);
    return y ? new Date(y, m, d) : null;
  }, [key]);

  const { days, longEvents } = useMemo<{ days: WeekDay[]; longEvents: LongEvent[] }>(() => {
    if (!today) return { days: [], longEvents: [] };
    const windowEnd = new Date(today);
    windowEnd.setDate(today.getDate() + 6);
    windowEnd.setHours(23, 59, 59, 999);

    // Multi-day programmes get one compact entry with their full range
    // instead of repeating on every day row.
    const longEvents: LongEvent[] = [];
    for (const [i, event] of upcomingEvents.entries()) {
      if (!event.startsAt) continue;
      const start = new Date(event.startsAt);
      if (Number.isNaN(start.getTime())) continue;
      const end = event.endsAt ? new Date(event.endsAt) : start;
      if (Number.isNaN(end.getTime())) continue;
      if (eventDayCount(event.startsAt, event.endsAt) <= 1) continue;
      if (end < today || start > windowEnd) continue;
      longEvents.push({
        id: `long-${i}`,
        title: event.title,
        range: eventRangeLabel(event.startsAt, event.endsAt),
        time: eventTime(event.startsAt, event.endsAt),
        venue: event.location || event.address || "[CONFIRM venue]",
        ongoing: start <= today,
      });
    }

    const out: WeekDay[] = [];
    for (let offset = 0; offset < 7; offset++) {
      const date = new Date(today);
      date.setDate(today.getDate() + offset);
      const items: WeekItem[] = [];

      for (const [i, service] of services.entries()) {
        if (!serviceOccursOn(service.schedule, date)) continue;
        items.push({
          id: `service-${i}-${offset}`,
          title: service.title,
          time: service.schedule?.time ?? "[CONFIRM time]",
          venue: service.schedule?.venue ?? "[CONFIRM venue]",
          sort: parseTimeToMinutes(service.schedule?.time),
        });
      }

      for (const [i, event] of upcomingEvents.entries()) {
        if (!event.startsAt) continue;
        if (eventDayCount(event.startsAt, event.endsAt) > 1) continue;
        const start = new Date(event.startsAt);
        if (Number.isNaN(start.getTime()) || !sameDay(start, date)) continue;
        items.push({
          id: `event-${i}-${offset}`,
          title: event.title,
          time: eventTime(event.startsAt, event.endsAt),
          venue: event.location || event.address || "[CONFIRM venue]",
          sort: start.getHours() * 60 + start.getMinutes(),
        });
      }

      if (items.length === 0) continue;
      items.sort((a, b) => a.sort - b.sort);
      out.push({
        key: date.toISOString().slice(0, 10),
        label: offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : WEEKDAY_SHORT[date.getDay()],
        dateLabel: `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`,
        highlighted: offset <= 1,
        items,
      });
    }
    return { days: out, longEvents };
  }, [today, services, upcomingEvents]);

  return (
    <section id="this-week" className="scroll-mt-28 py-12 sm:py-16 md:py-20 dark:bg-[#17120e]">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <SectionTitle
            eyebrow={copy(content, "home.thisweek.eyebrow", "Next 7 Days")}
            title={copy(content, "home.thisweek.title", "This Week at the Samithi")}
            description={copy(
              content,
              "home.thisweek.description",
              "Bhajans, Balvikas, seva and special programmes in the next seven days. Timings marked [CONFIRM] are being verified with the Samithi.",
            )}
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="paper-card overflow-hidden">
            {!today ? (
              <div className="space-y-4 p-5 sm:p-6" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-amber-900/[0.06] dark:bg-white/5" />
                ))}
              </div>
            ) : days.length === 0 && longEvents.length === 0 ? (
              <div className="p-6 text-center sm:p-8">
                <p className="font-display text-lg font-bold text-[#2B2118] dark:text-slate-100">
                  No dated programmes in the next 7 days.
                </p>
                <p className="mt-2 text-sm text-muted dark:text-slate-400">
                  Weekly bhajans, Balvikas classes and seva continue as usual.
                </p>
                <a
                  href="#services"
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                  See all regular activities
                </a>
              </div>
            ) : (
              <>
                {longEvents.length > 0 && (
                  <div className="border-b border-amber-900/10 p-5 dark:border-white/10 sm:p-6">
                    <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
                      Long-running programmes
                    </p>
                    <ul className="space-y-3">
                      {longEvents.map((event) => (
                        <li key={event.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              event.ongoing
                                ? "bg-primary text-white"
                                : "bg-primary/10 text-primary-dark dark:bg-primary/20 dark:text-[#e0c46a]"
                            }`}
                          >
                            {event.ongoing ? "Ongoing" : "Multi-day"}
                          </span>
                          <span className="font-display text-base font-bold text-[#2B2118] dark:text-slate-100">
                            {event.title}
                          </span>
                          <span className="text-xs font-semibold text-[#8a6d12] dark:text-amber-300">
                            {event.range}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted dark:text-slate-400">
                            <BsClock aria-hidden="true" />
                            {event.time}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted dark:text-slate-400">
                            <BsGeoAlt aria-hidden="true" />
                            {event.venue}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {days.map((day, idx) => (
                <div
                  key={day.key}
                  className={`grid gap-3 p-5 sm:grid-cols-[8.5rem_1fr] sm:gap-5 sm:p-6 ${
                    idx > 0 ? "border-t border-amber-900/10 dark:border-white/10" : ""
                  }`}
                >
                  <div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
                        day.highlighted
                          ? "bg-primary text-white"
                          : "bg-primary/[0.08] text-primary dark:bg-primary/20 dark:text-[#e0c46a]"
                      }`}
                    >
                      {day.label}
                    </span>
                    <p className="mt-1.5 font-display text-sm font-bold text-[#5c4f42] dark:text-slate-300">
                      {day.dateLabel}
                    </p>
                  </div>
                  <ul className="space-y-3">
                    {day.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                      >
                        <span className="font-display text-base font-bold text-[#2B2118] dark:text-slate-100">
                          {item.title}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a6d12] dark:text-amber-300">
                          <BsClock aria-hidden="true" />
                          {item.time}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-muted dark:text-slate-400">
                          <BsGeoAlt aria-hidden="true" />
                          {item.venue}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
