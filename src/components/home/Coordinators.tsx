"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";

/**
 * Coordinators — "Seva Council" template.
 *
 * The Convenor is featured in a warmer banner. The rest of the council sits
 * in a swipeable carousel (3 per row on laptops, 4 on wide screens); "View all"
 * expands the complete list with the full bios.
 */
export default function Coordinators() {
  const { coordinators, content } = useSiteData();
  const [showAll, setShowAll] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (coordinators.length === 0) return null;

  // The Convenor leads the council; everyone else follows. Never splice the
  // shared array from the data provider in place.
  const convenor = coordinators.find((c) => /convenor/i.test(c.role));
  const council = coordinators.filter((c) => c !== convenor);

  const initials = (name: string) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.9;
    el.scrollBy({ left: direction * step, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const card = (coordinator: (typeof council)[number], compact: boolean) => (
    <article className="arch-card group flex h-full flex-col items-center text-center">
      <div className="relative">
        <div className="arch-frame relative mx-auto h-40 w-32 sm:h-44 sm:w-36">
          {coordinator.image ? (
            <Image
              src={coordinator.image}
              alt={coordinator.name}
              fill
              sizes="(max-width: 640px) 128px, 144px"
              className="arch-img object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="arch-img flex h-full w-full items-center justify-center bg-gradient-to-b from-[#6B1F2A] to-[#3f1219] font-display text-4xl font-bold text-[#FFF9F0] dark:from-[#7a2b36] dark:to-[#3f1219]"
            >
              {initials(coordinator.name)}
            </span>
          )}
        </div>
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-1/2 h-px w-20 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227] to-transparent"
        />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-[#2B2118] dark:text-slate-100 sm:text-lg">
        {coordinator.name}
      </h3>
      <p className="mt-1.5 inline-flex rounded-full bg-primary/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary-dark dark:bg-primary/15 dark:text-[#e0c46a]">
        {coordinator.role}
      </p>
      {coordinator.description && (
        <p
          className={`mt-2.5 text-[13px] leading-relaxed text-muted dark:text-slate-400 sm:text-sm ${
            compact ? "line-clamp-3" : ""
          }`}
        >
          {coordinator.description}
        </p>
      )}
    </article>
  );

  return (
    <section id="coordinators" className="bg-white py-10 sm:py-12 md:py-16 dark:bg-[#17120e]">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <SectionTitle
            eyebrow={copy(content, "home.coordinators.eyebrow", "Seva Council")}
            title={copy(content, "home.coordinators.title", "Coordinators")}
            description={copy(content, "home.coordinators.description", "The seva council serving Valasaravakkam Samithi")}
          />
        </Reveal>

        {/* Featured convenor */}
        {convenor && (
          <Reveal delay={60}>
            <article className="relative mb-8 overflow-hidden rounded-[1.5rem] border border-[#C9A227]/30 bg-[#FFF6E9] shadow-xl shadow-amber-950/5 sm:mb-10 dark:border-[#C9A227]/25 dark:bg-[#211a14]">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[var(--color-primary)] via-[#E67E22] to-[#C9A227]"
              />
              <div className="flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:items-start sm:gap-7 sm:p-8 sm:text-left">
                <div className={`convenor-frame shrink-0 ${reducedMotion ? "" : "animate-glow"}`}>
                  {convenor.image ? (
                    <Image
                      src={convenor.image}
                      alt={convenor.name}
                      width={112}
                      height={112}
                      className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark font-display text-3xl font-bold text-white sm:h-28 sm:w-28"
                    >
                      {initials(convenor.name)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
                    {convenor.role}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#2B2118] dark:text-slate-100 sm:text-3xl">
                    {convenor.name}
                  </h3>
                  {convenor.description && (
                    <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-muted dark:text-slate-300 sm:text-[15px]">
                      {convenor.description}
                    </p>
                  )}
                  <a
                    href="#contact"
                    className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-primary/30 px-4 py-2 text-sm font-semibold text-primary-dark transition hover:bg-primary hover:text-white dark:border-[#e0c46a]/40 dark:text-[#e0c46a] dark:hover:bg-[#e0c46a] dark:hover:text-[#17120e]"
                  >
                    Contact via the Samithi <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        )}

        {/* Council controls */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-lg font-bold text-[#2B2118] dark:text-slate-100">
            The Council
            <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6d12] dark:text-amber-300">
              {council.length} members
            </span>
          </p>
          <div className="flex items-center gap-2">
            {!showAll && (
              <>
                <button
                  type="button"
                  aria-label="Previous coordinators"
                  onClick={() => scrollByCard(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6B1F2A]/20 bg-white text-primary-dark transition hover:bg-primary hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
                >
                  <BsChevronLeft className="text-lg" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next coordinators"
                  onClick={() => scrollByCard(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6B1F2A]/20 bg-white text-primary-dark transition hover:bg-primary hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
                >
                  <BsChevronRight className="text-lg" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="min-h-[40px] rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:bg-primary-dark"
            >
              {showAll ? "Show less" : "View all"}
            </button>
          </div>
        </div>

        {showAll ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {council.map((coordinator, i) => (
              <Reveal key={`${coordinator.name}-${coordinator.role}-${i}`} delay={(i % 3) * 60}>
                {card(coordinator, false)}
              </Reveal>
            ))}
          </div>
        ) : (
          <>
            <div
              ref={trackRef}
              role="region"
              aria-label="Coordinators carousel"
              tabIndex={0}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {council.map((coordinator, i) => (
                <div
                  key={`${coordinator.name}-${coordinator.role}-${i}`}
                  data-card
                  className="flex w-[86%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)] xl:w-[calc(25%-0.75rem)]"
                >
                  {card(coordinator, true)}
                </div>
              ))}
            </div>
            <p className="mt-1 text-center text-xs text-muted dark:text-slate-500 sm:hidden">
              Swipe to see more, or tap View all
            </p>
          </>
        )}

        <p className="mt-8 text-center text-sm leading-relaxed text-muted dark:text-slate-400">
          To reach any coordinator, please use the Samithi contact details.{" "}
          <a href="#contact" className="font-semibold text-primary-dark underline-offset-2 hover:underline dark:text-[#e0c46a]">
            Contact us
          </a>
          .
        </p>
      </div>
    </section>
  );
}
