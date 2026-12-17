"use client";

import Image from "next/image";
import { asset } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";

const particles = [
  { left: "8%", size: 6, delay: 0, duration: 11 },
  { left: "18%", size: 4, delay: 2.5, duration: 14 },
  { left: "30%", size: 5, delay: 5, duration: 12 },
  { left: "42%", size: 3, delay: 1.5, duration: 15 },
  { left: "55%", size: 6, delay: 4, duration: 13 },
  { left: "68%", size: 4, delay: 0.8, duration: 12 },
  { left: "80%", size: 5, delay: 3.2, duration: 14 },
  { left: "92%", size: 3, delay: 6, duration: 11 },
];

export default function Hero() {
  const { siteConfig, content } = useSiteData();
  return (
    <section
      id="hero"
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden sm:min-h-[80vh] md:min-h-[88vh]"
    >
      {/* Warm photo backdrop */}
      <Image
        src={asset("/assets/img/hero-bg.jpg")}
        alt=""
        fill
        sizes="100vw"
        priority
        className="animate-kenburns object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2B2118]/85 via-[#2B2118]/30 to-[#2B2118]/55" />
      <div className="absolute inset-0 bg-[radial-gradient(72%_58%_at_50%_44%,rgba(43,33,24,0.4),transparent_76%)]" />

      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {particles.map((p, i) => (
          <span
            key={i}
            className="particle"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Ivory invitation panel */}
      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="hero-enter rounded-[1.75rem] border border-white/70 bg-[#FFF9F0]/95 px-6 py-9 text-center shadow-[0_30px_80px_-30px_rgba(43,33,24,0.8)] backdrop-blur-md dark:border-white/10 dark:bg-[#211a14]/95 sm:px-10 sm:py-12">
          <Image
            src={asset("/assets/img/sssso-emblem-192.png")}
            alt=""
            aria-hidden="true"
            width={84}
            height={84}
            priority
            className="mx-auto h-16 w-16 object-contain drop-shadow-sm sm:h-20 sm:w-20"
          />

          <p className="mt-5 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8a6d12] dark:text-amber-300 sm:text-[11px] sm:tracking-[0.34em]">
            <span aria-hidden="true" className="h-px w-7 bg-[#C9A227]/70" />
            {copy(content, "home.hero.welcome", "Welcome to")}
            <span aria-hidden="true" className="h-px w-7 bg-[#C9A227]/70" />
          </p>

          <h1 className="mt-4 font-display text-[clamp(1.9rem,5.4vw,3.4rem)] font-black leading-[1.06] tracking-[-0.02em] text-[#6B1F2A] dark:text-[#f3e5d0]">
            {siteConfig.orgName}
          </h1>
          <h2 className="mt-3 font-display text-xl font-semibold text-[#2B2118] dark:text-[#f0e8dc] sm:text-2xl md:text-[28px]">
            {siteConfig.name}
          </h2>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#8a6d12] dark:text-amber-300/90 sm:text-xs">
            {siteConfig.zone}
          </p>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#5c4f42] dark:text-slate-300">
            {copy(
              content,
              "home.hero.summary",
              "Weekly bhajans, seva activities and free Balvikas classes for children in Valasaravakkam, Chennai — all are welcome.",
            )}
          </p>

          <p className="mx-auto mt-4 max-w-lg font-display text-lg italic leading-snug text-[#6B1F2A] dark:text-amber-200 sm:text-xl">
            <span aria-hidden="true" className="text-[#C9A227]">“</span>
            {siteConfig.tagline}
            <span aria-hidden="true" className="text-[#C9A227]">”</span>
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#this-week"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl"
            >
              {copy(content, "home.hero.cta.primary", "See This Week's Activities")}
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="/balvikas"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#0F766E]/50 bg-[#0F766E]/5 px-7 py-3 text-sm font-bold text-[#0F766E] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0F766E] hover:text-white dark:border-teal-400/40 dark:text-teal-300 dark:hover:bg-teal-500 dark:hover:text-[#17120e]"
            >
              {copy(content, "home.hero.cta.secondary", "Balvikas for Children (Free)")}
            </a>
          </div>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a6a4f] dark:text-slate-400 sm:text-xs">
            {[
              copy(content, "home.hero.trust.location", "Valasaravakkam, Chennai"),
              copy(content, "home.hero.trust.free", "All activities free"),
              copy(content, "home.hero.trust.welcome", "Everyone welcome"),
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#C9A227]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <a
          href="#this-week"
          aria-label="Scroll to this week's activities"
          className="group mx-auto mt-8 flex w-fit flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/75 transition hover:text-white"
        >
          Scroll
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition group-hover:bg-white/20">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="size-4 animate-bounce"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </a>
      </div>

      <div className="hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24" aria-hidden="true" />
    </section>
  );
}
