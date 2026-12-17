"use client";

import { asset } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { eventDayCount, eventRangeLabel, isoParts, timeRange } from "@/lib/event-dates";
import { copy } from "@/lib/copy";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";
import Image from "next/image";

const EMBLEM = asset("/assets/img/sssso-emblem-192.png");
const CENTENARY = asset("/assets/img/sathya-sai-100-years-logo.png");

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M12 2a7 7 0 017 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 017-7zm0 9.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0" aria-hidden="true">
      <path
        d="M6.6 2h.9l1.6 4-1.3 1.2a13 13 0 006 6L15 12l4 1.6v.9a2.5 2.5 0 01-2.7 2.5A17.5 17.5 0 014.1 4.7 2.5 2.5 0 016.6 2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Upcoming Events — "Festival Chronicle" template.
 *
 * The list is already auto-expired by the data layer: past or undated events
 * never reach this component, so nothing stale can be shown as upcoming.
 */
export default function UpcomingEvents() {
  const { upcomingEvents, content } = useSiteData();

  // Hidden completely when nothing is upcoming: no empty shell, no stale event.
  if (upcomingEvents.length === 0) return null;

  const [featured, ...chronology] = upcomingEvents;
  const featuredParts = isoParts(featured?.startsAt);
  const featuredEnd = isoParts(featured?.endsAt);
  const featuredDays = eventDayCount(featured?.startsAt, featured?.endsAt);

  return (
    <section id="upcoming-events" className="bg-surface py-10 sm:py-12 md:py-16 dark:bg-[#211a14]">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <SectionTitle
            eyebrow={copy(content, "home.events.eyebrow", "Festival Chronicle")}
            title={copy(content, "home.events.title", "Upcoming Events")}
            description={copy(
              content,
              "home.events.description",
              "Forthcoming celebrations and seva programs. Every event shows its date, venue and contact so you can plan to attend.",
            )}
          />
        </Reveal>

        {/* Flagship festival banner */}
        {featured && (
          <Reveal delay={60}>
            <article className="festival-banner shine relative overflow-hidden rounded-[1.5rem] text-[#2B2118] shadow-xl shadow-amber-950/10 ring-1 ring-[#C9A227]/30 dark:text-slate-100">
              <div className="festival-banner-bg" aria-hidden="true" />
              <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:gap-8 md:p-10">
                {/* Twin crests */}
                <div className="flex items-center gap-4 md:flex-col md:gap-3">
                  <Image
                    src={EMBLEM}
                    alt="Sri Sathya Sai Seva Organisations emblem"
                    width={96}
                    height={96}
                    className="h-20 w-20 shrink-0 object-contain drop-shadow sm:h-24 sm:w-24"
                  />
                  <Image
                    src={CENTENARY}
                    alt="Sri Sathya Sai Centenary Celebrations logo, 100 years"
                    width={96}
                    height={96}
                    className="h-20 w-20 shrink-0 object-contain drop-shadow sm:h-24 sm:w-24"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
                    {featuredDays > 1 ? "Multi-day programme" : "Next Up"}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold leading-snug sm:text-[28px]">
                    {featured.title}
                  </h3>
                  {featuredDays > 1 && (
                    <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8a6d12] dark:text-amber-300">
                      {eventRangeLabel(featured.startsAt, featured.endsAt)}
                    </p>
                  )}
                  {featured.description && (
                    <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#5c4f42] dark:text-slate-300">
                      {featured.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                    {featured.location && (
                      <a
                        href={featured.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary-dark underline-offset-2 hover:underline dark:text-[#e0c46a]"
                      >
                        <PinIcon /> {featured.location}
                      </a>
                    )}
                    {featured.contact && (
                      <span className="inline-flex items-center gap-1.5 text-[#5c4f42] dark:text-slate-300">
                        <PhoneIcon /> {featured.contact}
                      </span>
                    )}
                  </div>
                </div>

                {featuredParts && (
                  <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-[#C9A227]/40 bg-white/60 px-4 py-3 text-center backdrop-blur dark:bg-black/20 md:flex-col md:gap-0 md:px-6 md:py-4">
                    <span className="font-display text-4xl font-black leading-none text-primary dark:text-[#f3e5d0] md:text-5xl">
                      {featuredParts.day}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300 md:mt-1">
                      {featuredParts.month} {featuredParts.year}
                    </span>
                    {featuredDays > 1 && featuredEnd && (
                      <span className="text-xs font-bold text-[#6B1F2A] dark:text-amber-200 md:mt-1">
                        → {featuredEnd.day} {featuredEnd.month} {featuredEnd.year}
                      </span>
                    )}
                    {featuredParts.time && (
                      <span className="text-xs font-semibold text-[#5c4f42] dark:text-slate-300 md:mt-1">
                        {featuredParts.time}
                      </span>
                    )}
                    {featuredDays > 1 && (
                      <span className="rounded-full bg-[#C9A227]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7a5d0e] dark:bg-amber-400/15 dark:text-amber-300 md:mt-1.5">
                        {featuredDays} days
                      </span>
                    )}
                  </div>
                )}
              </div>
            </article>
          </Reveal>
        )}

        {/* Chronology of remaining programmes */}
        {chronology.length > 0 && (
          <ol className="chronology mt-8 space-y-4 sm:mt-10 sm:space-y-5">
            {chronology.map((event, i) => {
              const days = eventDayCount(event.startsAt, event.endsAt);
              const when = event.date || eventRangeLabel(event.startsAt, event.endsAt);
              const time = timeRange(event.startsAt, event.endsAt);
              return (
                <Reveal key={`${event.title}-${i}`} delay={100 + i * 60}>
                  <li className="chronology-item relative pl-14 sm:pl-20">
                    {/* Gold sequence marker */}
                    <span
                      className="chronology-marker absolute left-0 top-5 flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-bold text-white shadow-md sm:h-11 sm:w-11 sm:text-base"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    <article className="rounded-xl border border-[#6B1F2A]/10 bg-white p-4 shadow-md shadow-amber-950/5 transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:shadow-xl dark:border-white/10 dark:bg-[#2a211a] sm:p-5">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h4 className="font-display text-base font-bold text-[#2B2118] dark:text-slate-100 sm:text-lg">
                          {event.title}
                        </h4>
                        {when && (
                          <span className="rounded-full bg-[#C9A227]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#7a5d0e] dark:bg-amber-400/15 dark:text-amber-300">
                            {when}
                          </span>
                        )}
                        {time && (
                          <span className="text-xs font-medium text-muted dark:text-slate-400">
                            {time}
                          </span>
                        )}
                        {days > 1 && (
                          <span className="rounded-full bg-primary/[0.08] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-dark dark:bg-primary/20 dark:text-[#e0c46a]">
                            {days} days
                          </span>
                        )}
                      </div>
                      {event.location && (
                        <a
                          href={event.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary-dark underline-offset-2 hover:underline dark:text-[#e0c46a]"
                        >
                          <PinIcon />
                          {event.location}
                        </a>
                      )}
                      {event.address && (
                        <p className="mt-1 text-xs text-muted dark:text-slate-400">{event.address}</p>
                      )}
                      {event.description && (
                        <p className="mt-2 text-[15px] leading-relaxed text-muted dark:text-slate-300">
                          {event.description}
                        </p>
                      )}
                      {event.contact && (
                        <p className="mt-2 text-xs font-medium text-muted dark:text-slate-400">
                          Contact: {event.contact}
                        </p>
                      )}
                    </article>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
