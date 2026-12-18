import type { FaqEntry } from "@/lib/seo";

/**
 * Visible FAQ. Render the SAME entries that feed the FAQPage JSON-LD so the
 * structured data always matches what a reader (and an answer engine) sees.
 */
export default function FaqBlock({ entries }: { entries?: FaqEntry[] }) {
  if (!entries || entries.length === 0) return null;
  return (
    <div id="faq" className="mt-10 scroll-mt-28 sm:mt-12">
      <div className="paper-card p-6 sm:p-8">
        <p className="eyebrow">Common questions</p>
        <h3 className="mt-1.5 font-display text-2xl font-bold text-[#2B2118] dark:text-slate-100 sm:text-[26px]">
          Frequently asked questions
        </h3>
        <dl className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
          {entries.map((entry) => (
            <div key={entry.question} className="border-l-2 border-[#C9A227]/50 pl-4">
              <dt className="font-display text-[17px] font-bold leading-snug text-[#2B2118] dark:text-slate-100">
                {entry.question}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">
                {entry.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
