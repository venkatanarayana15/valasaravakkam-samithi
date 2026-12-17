"use client";

import { useState } from "react";
import Link from "next/link";
import { BsCalendarEvent, BsGeoAlt } from "react-icons/bs";
import {
  FaOm,
  FaDrum,
  FaUsers,
  FaUtensils,
  FaBookOpen,
  FaBagShopping,
} from "react-icons/fa6";
import { type Service } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";
import { scheduleDayLabel } from "@/lib/schedule";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";

const iconMap: Record<string, React.ReactNode> = {
  "fa-om": <FaOm />,
  "fa-drum": <FaDrum />,
  "fa-users": <FaUsers />,
  "fa-utensils": <FaUtensils />,
  "fa-bag-shopping": <FaBagShopping />,
  "fa-book-open": <FaBookOpen />,
};

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-4 shrink-0">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Unconfirmed values from the CMS read as a quiet note, never as fact. */
const confirmClass = (text?: string) =>
  text && /confirm/i.test(text) ? "italic text-amber-700 dark:text-amber-300" : "";

function ServiceCard({ service }: { service: Service }) {
  const [open, setOpen] = useState(false);
  const sentences = service.description.split(/(?<=[.!?])\s+/);
  const schedule = sentences[0] ?? service.description;
  const details = sentences.slice(1).join(" ");
  const panelId = `service-details-${service.title.replace(/\s+/g, "-").toLowerCase()}`;
  const isBalvikas = service.title.toLowerCase().includes("balvikas");

  return (
    <TiltCard maxTilt={5} scale={1.02}>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Service: ${service.title}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(!open);
          }
        }}
        className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.5rem] border p-5 text-left transition duration-300 sm:p-6 ${
          open
            ? "border-primary/35 bg-white shadow-xl shadow-amber-950/10 ring-1 ring-primary/20 dark:border-primary/40 dark:bg-[#2a211a] dark:ring-primary/25"
            : "border-amber-900/10 bg-white/90 shadow-md shadow-amber-950/5 hover:-translate-y-0.5 hover:border-amber-700/25 hover:shadow-xl hover:shadow-amber-950/10 dark:border-white/10 dark:bg-[#211a14] dark:hover:border-white/20"
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent opacity-0 transition group-hover:opacity-100"
        />

        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl text-white shadow-md shadow-primary/25 transition duration-300 group-hover:rotate-3 group-hover:scale-105 sm:h-14 sm:w-14 sm:text-2xl"
            style={{
              background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))",
            }}
          >
            {iconMap[service.icon]}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-lg font-bold leading-snug text-[#241d15] transition-colors group-hover:text-primary-dark dark:text-slate-100 dark:group-hover:text-[#e0c46a] sm:text-xl">
                {service.title}
              </h3>
              <span
                aria-hidden="true"
                className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs transition duration-300 ${
                  open
                    ? "rotate-180 border-primary/40 bg-primary/10 text-primary dark:border-primary/50 dark:text-[#e0c46a]"
                    : "border-amber-900/15 text-[#a16207] group-hover:border-amber-700/35 dark:border-white/15 dark:text-amber-300"
                }`}
              >
                ▾
              </span>
            </div>
            {/* Day, time and venue stay visible when collapsed so the card is
                scannable without tapping every one. */}
            {service.schedule ? (
              <dl className="mt-2.5 space-y-1.5 text-[13px] font-medium leading-relaxed text-[#8a5a12] dark:text-amber-200/90">
                <div className="flex items-start gap-1.5">
                  <BsCalendarEvent aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <dt className="sr-only">Day</dt>
                  <dd>{scheduleDayLabel(service.schedule)}</dd>
                </div>
                <div className="flex items-start gap-1.5">
                  <ClockIcon />
                  <dt className="sr-only">Time</dt>
                  <dd className={confirmClass(service.schedule.time)}>
                    {service.schedule.time ?? "[CONFIRM time]"}
                  </dd>
                </div>
                <div className="flex items-start gap-1.5">
                  <BsGeoAlt aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <dt className="sr-only">Venue</dt>
                  <dd className={confirmClass(service.schedule.venue)}>
                    {service.schedule.venue ?? "[CONFIRM venue]"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 flex items-start gap-1.5 text-[13px] font-medium leading-relaxed text-[#8a5a12] dark:text-amber-200/90">
                <ClockIcon />
                <span>{schedule}</span>
              </p>
            )}
          </div>
        </div>

        {isBalvikas && (
          <Link
            href="/balvikas"
            onClick={(e) => e.stopPropagation()}
            className="mt-4 inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:bg-primary-dark"
          >
            See Balvikas Centres Near You
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {details && (
          <div
            id={panelId}
            className={`mt-3 overflow-hidden text-sm leading-relaxed text-[#57503f] transition-all duration-500 dark:text-slate-300 ${
              open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="gold-line mb-3" aria-hidden="true" />
            <p>{details}</p>
            <a
              href="#contact"
              onClick={(e) => e.stopPropagation()}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-dark underline-offset-4 hover:underline dark:text-[#e0c46a]"
            >
              Ask about this activity <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

        {details && (
          <span className="mt-auto pt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#a16207]/80 transition group-hover:text-[#a16207] dark:text-amber-300/70">
            {open ? "Tap to collapse" : "Tap for details"}
          </span>
        )}
      </div>
    </TiltCard>
  );
}

export default function Services() {
  const { services, content } = useSiteData();
  if (services.length === 0) return null;
  const list = services;
  return (
    <section id="services" className="py-12 sm:py-16 md:py-20 dark:bg-[#17120e]">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <SectionTitle
            eyebrow={copy(content, "home.services.eyebrow", "Weekly Activities")}
            title={copy(content, "home.services.title", "Regular Activities")}
            description={copy(
              content,
              "home.services.description",
              "At Sri Sathya Sai Seva Organisation – Valasaravakkam Samithi, we serve with love through spiritual activities, Narayana Seva, and community outreach. Guided by Baba's message of 'Love All, Serve All,' our initiatives uplift hearts, homes, and humanity. Timings can change on festival days — call the Samithi to confirm.",
            )}
          />
        </Reveal>
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((service, i) => (
            <Reveal key={`${service.title}-${i}`} delay={i * 100}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
