import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Notice",
  description:
    "How Valasaravakkam Samithi handles the information you share through this website, including contact-form details and photographs of children.",
  path: "/privacy",
  imageAlt: "Valasaravakkam Samithi privacy notice",
});

const sectionClass = "mt-9";
const h2Class =
  "border-l-4 border-[#C9A227] pl-3 font-display text-[22px] font-bold text-[#2B2118] dark:text-gray-100";
const pClass = "mt-2 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]";
const liClass = "mt-1.5 text-sm leading-relaxed text-[#374151] dark:text-gray-300 sm:text-[15px]";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-surface px-4 py-12 dark:bg-[#17120e] sm:py-16">
      <article className="mx-auto max-w-3xl rounded-[2rem] border border-amber-900/10 bg-white px-6 py-10 shadow-xl shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:px-10 sm:py-12">
        <h1 className="text-gradient font-display text-4xl font-bold sm:text-5xl">Privacy Notice</h1>
        <p className={pClass}>
          This website is run by {siteConfig.name}, part of the {siteConfig.orgName}, {siteConfig.zone}.
          This notice explains what happens to information you share here.
        </p>

        <section className={sectionClass}>
          <h2 className={h2Class}>Contact form and email</h2>
          <p className={pClass}>
            When you send the contact form, the details you enter (name, email, optional phone number,
            subject, purpose and message) are delivered to the Samithi by email or stored in the
            Samithi&apos;s content system so a volunteer can reply. We use them only to answer your
            enquiry. We do not sell or share them for marketing.
          </p>
          <p className={pClass}>
            Messages are sent through FormSubmit and/or the Samithi&apos;s Catalyst-hosted service as
            technical delivery providers. If you prefer, email us directly at{" "}
            <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
              {siteConfig.email}
            </a>
            .
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>Cookies and local storage</h2>
          <p className={pClass}>
            The site stores your light/dark theme choice in your browser&apos;s local storage. It does
            not use advertising cookies or trackers. The embedded Google Map and the WhatsApp group
            link are operated by their own services and are governed by their own privacy policies
            once you open them.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>Photographs, including children</h2>
          <p className={pClass}>
            Gallery and homepage photographs show Balvikas children and volunteers. Images are
            published for the Samithi family and are publicly visible on the internet.
          </p>
          <ul className="mt-2 list-disc pl-5">
            <li className={liClass}>
              If you are a parent or guardian and do not want a child&apos;s photo to appear, contact
              us and we will remove it promptly.
            </li>
            <li className={liClass}>
              Please do not re-publish photographs of children from this site elsewhere.
            </li>
            <li className={liClass}>
              We ask parents for consent before photographing children at our events; if a photo was
              published without consent, tell us and it will be taken down.
            </li>
          </ul>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>WhatsApp group</h2>
          <p className={pClass}>
            The group invite is not published on this website. If you would like to join, use the
            contact form and a volunteer will share the invite with you. Once you join, other members
            can see what you post, so do not share personal details there.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>Your choices</h2>
          <p className={pClass}>
            You can ask us to correct or delete a message you sent, or a photo you appear in, by
            contacting the Samithi at{" "}
            <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
              {siteConfig.email}
            </a>{" "}
            or {siteConfig.phone}. We keep enquiries only as long as needed to handle them.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>Donations</h2>
          <p className={pClass}>
            This website does not collect money or payment details. For seva contributions, contact
            the Samithi directly.
          </p>
        </section>

        <p className="mt-10 text-sm text-muted dark:text-gray-400">
          Questions about this notice? <Link href="/#contact" className="underline underline-offset-2">Contact the Samithi</Link>.
          Sai Ram.
        </p>
      </article>
    </div>
  );
}
