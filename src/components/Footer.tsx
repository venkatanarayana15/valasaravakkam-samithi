"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteData } from "@/lib/site-data";
import { asset } from "@/lib/data";
import { tenantBasePath } from "@/lib/tenants";
import { copy } from "@/lib/copy";
import SocialIcon from "@/components/SocialIcon";

export default function Footer() {
  const { siteConfig, socialLinks, slug, content } = useSiteData();
  const base = tenantBasePath(slug);
  const year = new Date().getFullYear();

  const footerLinks = [
    { label: "Home", href: `${base}/` },
    { label: "Balvikas", href: "/balvikas" },
    { label: "Gallery", href: `${base}/gallery` },
    { label: "Contact", href: `${base}/#contact` },
    { label: "FAQ", href: `${base}/#faq` },
    { label: "All Samithis", href: "/samithis" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Accessibility", href: "/accessibility" },
  ];

  return (
    <footer className="bg-[#2B2118] text-[#f0e8dc]">
      <div className="h-1 bg-gradient-to-r from-[var(--color-primary)] via-[#E67E22] to-[#C9A227]" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid gap-10 text-center md:grid-cols-[1.4fr_1fr_1.3fr] md:text-left">
          {/* Identity */}
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-3">
              <Image
                src={asset("/assets/img/sssso-emblem-192.png")}
                alt=""
                aria-hidden="true"
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
              />
              <div>
                <p className="font-display text-xl font-bold leading-tight text-[#FFF9F0]">
                  {siteConfig.name}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0c46a]">
                  {siteConfig.orgName}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm italic leading-relaxed text-[#c9b99f]">
              {siteConfig.tagline}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5 md:justify-start">
              {/* Hide placeholder links (# / @YourChannel) until real URLs exist */}
              {socialLinks.filter((l) => l.href && l.href !== "#" && !l.href.startsWith("@")).map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#d8c6a4] transition hover:-translate-y-0.5 hover:border-transparent hover:bg-primary hover:text-white"
                >
                  <SocialIcon icon={link.icon} className="size-5" />
                </a>
              ))}
              <a
                href={siteConfig.whatsapp}
                target={siteConfig.whatsapp.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label="Request to join the WhatsApp group"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#4ade80] transition hover:-translate-y-0.5 hover:border-transparent hover:bg-green-600 hover:text-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Explore */}
          <nav aria-label="Footer">
            <p className="font-display text-lg font-bold text-[#FFF9F0]">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[#c9b99f] transition hover:text-[#e0c46a]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Visit */}
          <div>
            <p className="font-display text-lg font-bold text-[#FFF9F0]">Visit us</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#c9b99f]">
              {siteConfig.address}
            </p>
            <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm md:justify-start">
              <a href={ "tel:" + siteConfig.phone.replace(/\D/g, "") } className="font-semibold text-[#e0c46a] transition hover:text-[#f0d98a]">
                {siteConfig.phone}
              </a>
              <a href={ "mailto:" + siteConfig.email } className="break-all font-semibold text-[#e0c46a] transition hover:text-[#f0d98a]">
                {siteConfig.email}
              </a>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#a99a85]">
              {copy(
                content,
                "home.footer.note",
                "Open to all for bhajans, Balvikas and seva activities. Please confirm timings on festival days.",
              )}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-center text-xs text-[#a99a85] md:flex-row md:text-left">
          <p>
            © {year} {siteConfig.orgName} ({siteConfig.shortName}) — Valasaravakkam Samithi, {siteConfig.zone}. All rights reserved.
          </p>
          <p>
            Designed &amp; developed by Valasaravakkam Samithi Youth. This is the official website of the Valasaravakkam Samithi.
          </p>
        </div>
      </div>
    </footer>
  );
}
