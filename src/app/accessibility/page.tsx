import type { Metadata } from "next";
import { siteConfig } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Accessibility",
  description:
    "Accessibility statement for the Valasaravakkam Samithi website, with the known limitations and how to report a barrier.",
  path: "/accessibility",
  imageAlt: "Valasaravakkam Samithi accessibility statement",
});

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-surface px-4 py-12 dark:bg-[#17120e] sm:py-16">
      <article className="mx-auto max-w-3xl rounded-[2rem] border border-amber-900/10 bg-white px-6 py-10 shadow-xl shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:px-10 sm:py-12">
        <h1 className="text-gradient font-display text-4xl font-bold sm:text-5xl">
          Accessibility
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]">
          We want every devotee and visitor to be able to use this website. It is built with semantic
          headings, a skip-to-content link, labelled navigation, alt text on images, keyboard support
          for the gallery lightbox, and respect for the &quot;reduce motion&quot; system setting.
        </p>

        <h2 className="mt-9 border-l-4 border-[#C9A227] pl-3 font-display text-[22px] font-bold text-[#2B2118] dark:text-gray-100">
          Known limitations
        </h2>
        <ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]">
          <li className="mt-1.5">The website is in English only; Tamil translations are not yet available.</li>
          <li className="mt-1.5">
            Some older photographs have short or repeated descriptions, and the site&apos;s
            PDF-free content relies on images that may not convey everything to screen readers.
          </li>
          <li className="mt-1.5">
            The embedded Google Map is a third-party frame; a plain-text address and a directions
            link are provided next to it.
          </li>
        </ul>

        <h2 className="mt-9 border-l-4 border-[#C9A227] pl-3 font-display text-[22px] font-bold text-[#2B2118] dark:text-gray-100">
          Report a barrier
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]">
          If something is hard to use, please tell us what page you were on and what happened. Email{" "}
          <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
            {siteConfig.email}
          </a>{" "}
          or call {siteConfig.phone}. We will try to fix it and will offer the information in another
          format in the meantime.
        </p>
      </article>
    </div>
  );
}
