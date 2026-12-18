import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using the Valasaravakkam Samithi website: content accuracy, external links, photographs and contact.",
  path: "/terms",
  imageAlt: "Valasaravakkam Samithi terms of use",
});

const p = "mt-3 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]";
const h2 =
  "mt-9 border-l-4 border-[#C9A227] pl-3 font-display text-[22px] font-bold text-[#2B2118] dark:text-gray-100";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface px-4 py-12 dark:bg-[#17120e] sm:py-16">
      <article className="mx-auto max-w-3xl rounded-[2rem] border border-amber-900/10 bg-white px-6 py-10 shadow-xl shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:px-10 sm:py-12">
        <h1 className="text-gradient font-display text-4xl font-bold sm:text-5xl">Terms of Use</h1>
        <p className={p}>
          By using this website you agree to these terms. The site is operated by{" "}
          {siteConfig.name}, {siteConfig.orgName}, {siteConfig.zone}.
        </p>

        <h2 className={h2}>Information on this site</h2>
        <p className={p}>
          We try to keep activity timings, addresses and event details accurate and up to date, but
          they can change, especially on festival days. Please confirm with the Samithi before
          travelling. Nothing here is medical, legal or financial advice.
        </p>

        <h2 className={h2}>Contact form</h2>
        <p className={p}>
          Do not use the form to send emergency or sensitive information. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            privacy notice
          </Link>{" "}
          for how messages and photographs are handled.
        </p>

        <h2 className={h2}>Photographs and content</h2>
        <p className={p}>
          Photographs, text and the Samithi emblem belong to the Samithi or their respective
          owners. You may share links to the site, and print material for personal or devotional
          use. Do not republish photographs of children or use the content commercially without
          permission.
        </p>

        <h2 className={h2}>External links</h2>
        <p className={p}>
          Links to YouTube, Facebook, Instagram, Google Maps and other sites lead to services we do
          not control. Their terms and privacy policies apply once you leave this site.
        </p>

        <h2 className={h2}>Donations</h2>
        <p className={p}>
          This website does not accept payments or donations. Contact the Samithi directly for any
          contribution.
        </p>

        <h2 className={h2}>Changes</h2>
        <p className={p}>
          We may update these terms as the site changes. The latest version is always on this page.
        </p>

        <p className="mt-10 text-sm text-muted dark:text-gray-400">
          Questions?{" "}
          <Link href="/#contact" className="underline underline-offset-2">
            Contact the Samithi
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
            {siteConfig.email}
          </a>
          . Sai Ram.
        </p>
      </article>
    </div>
  );
}
