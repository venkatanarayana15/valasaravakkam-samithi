"use client";

import {
  BsEmojiSmile,
  BsJournalRichtext,
  BsHouse,
  BsPeople,
} from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import Reveal from "@/components/Reveal";

const iconMap: Record<string, React.ReactNode> = {
  "bi-emoji-smile": <BsEmojiSmile className="size-6" />,
  "bi-journal-richtext": <BsJournalRichtext className="size-6" />,
  "bi-house": <BsHouse className="size-6" />,
  "bi-people": <BsPeople className="size-6" />,
};

export default function Stats() {
  const { stats } = useSiteData();
  if (stats.length === 0) return null;
  const list = stats;
  return (
    <section id="stats" className="py-12 sm:py-16 md:py-20 dark:bg-[#17120e]">
      <div className="mx-auto max-w-7xl px-4">
        <div className="paper-card relative overflow-hidden px-5 py-10 sm:px-8 sm:py-12">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[var(--color-primary)] via-[#E67E22] to-[#C9A227]"
          />
          <div className="grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-amber-900/10 dark:lg:divide-white/10">
            {list.map((stat, i) => (
              <Reveal key={`${stat.label}-${i}`} delay={i * 100}>
                <div className="group flex h-full flex-col items-center px-2 text-center sm:px-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary/[0.07] text-primary transition duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/30 group-hover:bg-primary/10 dark:border-primary/25 dark:bg-primary/10">
                    {iconMap[stat.icon]}
                  </div>
                  <p className="mt-4 font-display text-[2.5rem] font-extrabold leading-none text-primary dark:text-[#f0d98a] sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7a6a4f] dark:text-slate-300">
                    {stat.label}
                  </p>
                  {stat.suffix && (
                    <p className="mt-1 text-xs leading-relaxed text-muted dark:text-slate-400">
                      {stat.suffix}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted dark:text-slate-500">
          Counts as of <span className="italic">[CONFIRM month year]</span>. Member counts are
          approximate and updated periodically by the Samithi.
        </p>
      </div>
    </section>
  );
}
