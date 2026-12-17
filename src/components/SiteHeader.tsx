"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BsHouse,
  BsFileEarmarkText,
  BsImages,
  BsHddStack,
  BsMortarboard,
  BsPeople,
  BsPerson,
  BsEnvelope,
} from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import { asset } from "@/lib/data";
import {
  HOME_SECTIONS,
  isHomeSectionActive,
  useActiveSection,
} from "@/lib/use-active-section";

const iconMap: Record<string, React.ReactNode> = {
  "bi-house": <BsHouse className="size-4" />,
  "bi-file-earmark-text": <BsFileEarmarkText className="size-4" />,
  "bi-images": <BsImages className="size-4" />,
  "bi-hdd-stack": <BsHddStack className="size-4" />,
  "bi-mortarboard": <BsMortarboard className="size-4" />,
  "bi-people": <BsPeople className="size-4" />,
  "bi-person": <BsPerson className="size-4" />,
  "bi-envelope": <BsEnvelope className="size-4" />,
};

export default function SiteHeader() {
  const { siteConfig, navLinks, upcomingEvents } = useSiteData();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  // The Events section hides itself when nothing is upcoming. Keep the nav
  // item (the requested order includes it) but point it at This Week instead
  // of a missing anchor.
  const headerNav = useMemo(
    () =>
      navLinks.map((l) =>
        l.href === "/#upcoming-events" && upcomingEvents.length === 0
          ? { ...l, href: "/#this-week" }
          : l,
      ),
    [navLinks, upcomingEvents],
  );

  const sections = HOME_SECTIONS;
  const active = useActiveSection(sections);

  const isActive = (href: string) => {
    if (pathname !== "/") return pathname === href || pathname.startsWith(`${href}/`);
    return isHomeSectionActive(active, href);
  };


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Mobile top bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-[#FFF9F0]/92 backdrop-blur-xl transition-shadow dark:bg-[#17120e]/95 lg:hidden ${
          scrolled ? "shadow-lg shadow-amber-950/15 dark:shadow-black/40" : "border-b border-[#6B1F2A]/10 dark:border-white/10"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-3 sm:h-16 sm:px-4">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5">
            <Image
              src={asset("/assets/img/sssso-emblem-192.png")}
              alt="Sri Sathya Sai Seva Organisations emblem"
              width={42}
              height={42}
              className="h-10 w-10 shrink-0 object-contain drop-shadow sm:h-11 sm:w-11"
            />
            <span className="text-gradient-static truncate font-display text-lg font-bold sm:text-xl">
              {siteConfig.name}
            </span>
          </Link>
        </div>
      </header>

      {/* Desktop top navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 hidden bg-[#FFF9F0]/92 backdrop-blur-xl transition-all dark:bg-[#17120e]/95 lg:block ${
          scrolled
            ? "shadow-xl shadow-amber-950/15 dark:shadow-black/50"
            : "border-b border-[#6B1F2A]/10 dark:border-white/10"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6 xl:gap-6">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image
              src={asset("/assets/img/sssso-emblem-192.png")}
              alt="Sri Sathya Sai Seva Organisations emblem"
              width={52}
              height={52}
              className="h-[52px] w-[52px] object-contain drop-shadow"
            />
            <span className="text-gradient-static hidden font-display text-[22px] font-bold xl:inline">
              {siteConfig.name}
            </span>
          </Link>

          {/* Nav links */}
          <nav aria-label="Primary navigation">
            <ul className="flex items-center gap-0.5 lg:gap-0.5 xl:gap-1">
              {headerNav.map((link) => {
                const current = isActive(link.href);
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-full py-2 text-sm font-medium transition lg:px-2.5 xl:gap-2 xl:px-3 2xl:px-4 ${
                        current
                          ? "bg-primary text-white shadow-lg shadow-primary/25"
                          : "text-[#5c4f42] hover:bg-[#6B1F2A]/5 hover:text-[#6B1F2A] dark:text-[#d6c8b4] dark:hover:bg-white/10 dark:hover:text-white"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`hidden 2xl:inline ${current ? "text-white" : "text-[#C9A227] dark:text-[#e0c46a]"}`}
                      >
                        {iconMap[link.icon]}
                      </span>
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Primary CTA */}
          <Link
            href="/#contact"
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-lg lg:inline-flex"
          >
            Join Us
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>
    </>
  );
}
