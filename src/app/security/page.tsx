import type { Metadata } from "next";
import Link from "next/link";
import {
  BsBoxArrowUpRight,
  BsBug,
  BsCheck2Circle,
  BsEnvelope,
  BsEyeSlash,
  BsGlobe2,
  BsLock,
  BsShieldLock,
  BsUpload,
} from "react-icons/bs";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Security & Privacy",
  description:
    "Security and privacy information for the Valasaravakkam Samithi website — responsible disclosure, data handling, admin controls, and how we protect visitor information.",
  path: "/security",
  imageAlt: "Valasaravakkam Samithi security and privacy",
});

const chipClass =
  "inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/25 bg-[#0F766E]/[0.06] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E] dark:border-teal-400/30 dark:bg-teal-400/10 dark:text-teal-300";

const itemClass = "flex gap-2.5 text-sm leading-relaxed text-[#5c4f42] dark:text-gray-300";
const strongClass = "font-semibold text-[#2B2118] dark:text-gray-100";
const linkClass = "font-semibold text-primary underline-offset-2 hover:underline dark:text-[#e0c46a]";

function SectionCard({
  id,
  icon,
  title,
  children,
}: {
  id?: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article
      id={id}
      className="paper-card scroll-mt-28 p-6 sm:p-8"
    >
      <h2 className="flex items-center gap-3 font-display text-[22px] font-bold text-[#2B2118] dark:text-gray-100">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/15 text-lg text-[#8a6d12] dark:bg-amber-400/15 dark:text-amber-300">
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </article>
  );
}

function Check({ children }: { children: React.ReactNode }) {
  return (
    <li className={itemClass}>
      <BsCheck2Circle aria-hidden="true" className="mt-0.5 shrink-0 text-base text-[#0F766E] dark:text-teal-300" />
      <span>{children}</span>
    </li>
  );
}

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-surface px-4 py-12 dark:bg-[#17120e] sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6B1F2A] to-[#8a3a22] text-3xl text-[#F6D98A] shadow-lg shadow-amber-950/20">
            <BsShieldLock aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 justify-center">Trust &amp; safety</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-5xl">
            Security &amp; Privacy
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted dark:text-gray-400 sm:text-base">
            What we do to keep this site safe, what data we collect, and how to report a problem.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className={chipClass}>
              <BsLock aria-hidden="true" /> HTTPS only
            </span>
            <span className={chipClass}>
              <BsEyeSlash aria-hidden="true" /> No ad tracking
            </span>
            <span className={chipClass}>
              <BsShieldLock aria-hidden="true" /> Private data excluded
            </span>
          </div>
        </header>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="space-y-6">
            <SectionCard id="controls" icon={<BsShieldLock aria-hidden="true" />} title="Security Controls">
              <ul className="space-y-2.5">
                <Check>
                  <strong className={strongClass}>Admin authentication:</strong> content changes require a
                  signed-in admin. Passwords are stored as bcrypt hashes, sessions use random tokens
                  (stored hashed, 12-hour expiry) and repeated failed logins are rate-limited.
                </Check>
                <Check>
                  <strong className={strongClass}>Private data:</strong> members and Balvikas child
                  records are excluded from the public content API and readable only with an admin
                  session.
                </Check>
                <Check>
                  <strong className={strongClass}>Hardened responses:</strong> the site sends HSTS,
                  a strict Content-Security-Policy, X-Frame-Options, X-Content-Type-Options,
                  Referrer-Policy and Permissions-Policy.
                </Check>
                <Check>
                  <strong className={strongClass}>Path containment:</strong> static and uploaded files
                  are served with path-relative checks, so sibling directories cannot be escaped.
                </Check>
                <Check>
                  <strong className={strongClass}>Atomic writes:</strong> CMS changes go to a temporary
                  file, are synced, then renamed — a crash cannot leave half-written data.
                </Check>
              </ul>
            </SectionCard>

            <SectionCard id="data-handling" icon={<BsUpload aria-hidden="true" />} title="Data Handling">
              <p className="text-sm leading-relaxed text-[#5c4f42] dark:text-gray-300">
                This is a public informational site. Personal details managed in the admin CMS are
                never published on the public pages.
              </p>
              <ul className="mt-4 space-y-2.5">
                <Check>
                  <strong className={strongClass}>Contact form:</strong> messages go through a
                  server-side endpoint with validation, length caps and a honeypot to reduce spam.
                </Check>
                <Check>
                  <strong className={strongClass}>Balvikas enquiry:</strong> asks only for a parent
                  phone number, child age and preferred centre — never a child&apos;s name, photo or
                  date of birth.
                </Check>
                <Check>
                  <strong className={strongClass}>Uploaded images:</strong> only raster formats
                  (jpg, png, gif, webp) are accepted. SVG is rejected to prevent same-origin script
                  execution, and files are served with <code>nosniff</code> and sandboxing headers.
                </Check>
              </ul>
            </SectionCard>

            <SectionCard id="privacy" icon={<BsEyeSlash aria-hidden="true" />} title="Privacy">
              <p className="text-sm leading-relaxed text-[#5c4f42] dark:text-gray-300">
                We keep this site lightweight and respectful of visitors. A message you send through
                a form is used only to reply to you and is not published. We do not knowingly track
                visitors for advertising. Read the full{" "}
                <Link href="/privacy" className={linkClass}>
                  privacy notice
                </Link>
                .
              </p>
            </SectionCard>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <SectionCard id="responsible-disclosure" icon={<BsBug aria-hidden="true" />} title="Responsible Disclosure">
              <p className="text-sm leading-relaxed text-[#5c4f42] dark:text-gray-300">
                Found a security problem? Please report it privately and give us reasonable time to
                fix it before sharing it publicly. We appreciate responsible researchers.
              </p>
              <a
                href="mailto:valasaravakkamsamithi1@gmail.com?subject=Security%20report"
                className="mt-4 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-dark"
              >
                <BsEnvelope aria-hidden="true" />
                Email a security report
              </a>
              <p className="mt-3 text-xs leading-relaxed text-muted dark:text-gray-400">
                For sensitive reports use email, not the public WhatsApp group. You can also use the{" "}
                <Link href="/#contact" className={linkClass}>
                  contact form
                </Link>
                .
              </p>
            </SectionCard>

            <SectionCard id="contact" icon={<BsGlobe2 aria-hidden="true" />} title="Contact">
              <ul className="space-y-3 text-sm text-[#5c4f42] dark:text-gray-300">
                <li className="flex items-center gap-2.5">
                  <BsEnvelope aria-hidden="true" className="shrink-0 text-[#8a6d12] dark:text-amber-300" />
                  <a href="mailto:valasaravakkamsamithi1@gmail.com" className="break-all hover:underline">
                    valasaravakkamsamithi1@gmail.com
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <BsGlobe2 aria-hidden="true" className="shrink-0 text-[#8a6d12] dark:text-amber-300" />
                  <Link href="/#contact" className="hover:underline">
                    Contact section on the home page
                  </Link>
                </li>
                <li className="flex items-start gap-2.5">
                  <BsBoxArrowUpRight aria-hidden="true" className="mt-1 shrink-0 text-[#8a6d12] dark:text-amber-300" />
                  <a
                    href="https://chat.whatsapp.com/FRGkXU2sH6X2AlEqkrvtlP"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp group (public — use email for sensitive reports)
                  </a>
                </li>
              </ul>
              <Link
                href="/"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#6B1F2A]/25 px-5 py-2.5 text-sm font-semibold text-[#6B1F2A] transition hover:bg-[#6B1F2A] hover:text-white dark:border-[#e0c46a]/40 dark:text-[#e0c46a] dark:hover:bg-[#e0c46a] dark:hover:text-[#17120e]"
              >
                Return to Home
              </Link>
            </SectionCard>
          </aside>
        </div>

        <p className="mt-10 text-center text-xs text-muted dark:text-gray-500">
          Last reviewed: 2026-12-23. This page reflects the site&apos;s current controls and is
          updated when they change.
        </p>
      </div>
    </div>
  );
}
