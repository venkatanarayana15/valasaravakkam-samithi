"use client";

import Link from "next/link";
import { BsCheck2Circle, BsMortarboard } from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";
import { BALVIKAS_CENTRES } from "@/lib/balvikas-centres";
import Reveal from "@/components/Reveal";

/**
 * Homepage teaser for /balvikas. Centre data is Valasaravakkam-specific, so
 * the block only renders for that tenant; other samithis are unaffected.
 */
export default function BalvikasHighlight() {
  const { slug, content } = useSiteData();
  if (slug !== "valasaravakkam") return null;

  return (
    <section
      id="balvikas-highlight"
      aria-labelledby="balvikas-highlight-title"
      className="py-12 sm:py-16 md:py-20 dark:bg-[#17120e]"
    >
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.5rem] border border-[#0F766E]/25 bg-[#F4FBF8] shadow-xl shadow-teal-950/5 dark:border-teal-400/20 dark:bg-[#10201d]">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#0F766E] via-[#14b8a6] to-[#C9A227]"
            />
            <div className="grid gap-8 p-6 pl-8 sm:p-9 sm:pl-11 lg:grid-cols-[1.35fr_1fr] lg:items-center">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#0F766E] dark:text-teal-300">
                  <span aria-hidden="true" className="h-px w-6 bg-current opacity-50" />
                  {copy(content, "home.balvikas.eyebrow", "Education in Human Values")}
                </p>
                <h2
                  id="balvikas-highlight-title"
                  className="mt-3 font-display text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] text-[#123f3b] dark:text-teal-50"
                >
                  {copy(content, "home.balvikas.title", "Free Balvikas Classes for Children Aged 5–14")}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#3f5a54] dark:text-teal-100/80">
                  {copy(
                    content,
                    "home.balvikas.description",
                    "A joyful weekly class where children learn values through stories, singing, prayer, silent sitting and games. Open to all backgrounds — no fees, no books to buy, no exams.",
                  )}
                </p>
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {[
                    copy(content, "home.balvikas.bullet.1", "Character, confidence and concentration"),
                    copy(content, "home.balvikas.bullet.2", "Three friendly age groups"),
                    copy(content, "home.balvikas.bullet.3", "Parents are welcome to observe"),
                    copy(content, "home.balvikas.bullet.4", "Everything is completely free"),
                  ].map((line) => (
                    <li key={line} className="flex gap-2 text-[15px] text-[#3f5a54] dark:text-teal-100/85">
                      <BsCheck2Circle
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-lg text-[#0F766E] dark:text-teal-300"
                      />
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/balvikas"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0F766E] px-6 py-3 text-sm font-bold text-white shadow-md shadow-teal-900/25 transition hover:-translate-y-0.5 hover:bg-[#0b5c56]"
                  >
                    {copy(content, "home.balvikas.cta", "Find a Centre Near You")}
                    <span aria-hidden="true">→</span>
                  </Link>
                  <span className="text-sm font-medium text-[#5c4f42] dark:text-teal-100/70">
                    {BALVIKAS_CENTRES.length} centres · Ages 5–14 · 100% free
                  </span>
                </div>
              </div>

              <div className="rounded-[1.25rem] border border-[#0F766E]/20 bg-white/75 p-5 backdrop-blur dark:border-teal-400/20 dark:bg-white/5 sm:p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E]/10 text-2xl text-[#0F766E] dark:bg-teal-400/15 dark:text-teal-300">
                  <BsMortarboard aria-hidden="true" />
                </span>
                <p className="mt-3 font-display text-xl font-bold leading-snug text-[#123f3b] dark:text-teal-50">
                  {copy(content, "home.balvikas.excellence.title", "Blossoming Human Excellence in Children")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#4b645f] dark:text-teal-100/70">
                  {copy(
                    content,
                    "home.balvikas.excellence.text",
                    "Truth, Right Conduct, Peace, Love and Non-Violence are practised at home, in school and with friends.",
                  )}
                </p>
                <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Age", "5–14"],
                    ["Groups", "3"],
                    ["Fee", "Free"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#0F766E]/[0.07] px-2 py-2.5 dark:bg-teal-400/10">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4b645f] dark:text-teal-100/60">
                        {label}
                      </dt>
                      <dd className="mt-0.5 font-display text-lg font-bold text-[#0F766E] dark:text-teal-200">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
