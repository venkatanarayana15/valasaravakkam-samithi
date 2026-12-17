"use client";

import { useMemo } from "react";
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
import {
  HOME_SECTIONS,
  isHomeSectionActive,
  useActiveSection,
} from "@/lib/use-active-section";

const iconMap: Record<string, React.ReactNode> = {
  "bi-house": <BsHouse className="size-5" />,
  "bi-file-earmark-text": <BsFileEarmarkText className="size-5" />,
  "bi-images": <BsImages className="size-5" />,
  "bi-hdd-stack": <BsHddStack className="size-5" />,
  "bi-mortarboard": <BsMortarboard className="size-5" />,
  "bi-people": <BsPeople className="size-5" />,
  "bi-person": <BsPerson className="size-5" />,
  "bi-envelope": <BsEnvelope className="size-5" />,
};

const shortLabels: Record<string, string> = {
  "/#hero": "Home",
  "/#upcoming-events": "Events",
  "/#memories": "Memories",
  "/#services": "Activities",
  "/balvikas": "Balvikas",
  "/gallery": "Gallery",
  "/#coordinators": "Council",
  "/#about": "About",
  "/#contact": "Contact",
};

// Five primary destinations on a phone, in reach order. The desktop header
// carries the full list.
const MOBILE_HREFS = ["/#hero", "/#upcoming-events", "/#services", "/balvikas", "/#contact"];

export default function BottomNav() {
  const { navLinks, upcomingEvents } = useSiteData();
  const pathname = usePathname();

  const hasEvents = upcomingEvents.length > 0;
  const mobileLinks = useMemo(
    () =>
      MOBILE_HREFS.map((href) => {
        const link = navLinks.find((l) => l.href === href);
        if (!link) return null;
        // Events section is hidden when empty: point the item at This Week
        // rather than dropping it from the requested nav order.
        if (href === "/#upcoming-events" && !hasEvents) return { ...link, href: "/#this-week" };
        return link;
      }).filter((l): l is (typeof navLinks)[number] => Boolean(l)),
    [navLinks, hasEvents],
  );

  const active = useActiveSection(HOME_SECTIONS);

  const isActive = (href: string) => {
    if (pathname !== "/") return pathname === href || pathname.startsWith(`${href}/`);
    return isHomeSectionActive(active, href);
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Mobile navigation"
    >
        <div className="bottom-nav-enter mx-auto mb-2 w-[calc(100%-1rem)] max-w-md rounded-2xl border border-[#6B1F2A]/10 bg-[#FFF9F0]/95 px-1 py-0.5 shadow-[0_-6px_30px_rgba(43,33,24,0.15)] backdrop-blur-xl dark:border-white/10 dark:bg-[#211a14]/95 dark:shadow-[0_-6px_30px_rgba(0,0,0,0.5)] sm:mb-3 sm:px-1.5 sm:py-1">
        <ul className="flex items-center justify-between gap-0.5">
          {mobileLinks.map((link) => {
            const current = isActive(link.href);
            return (
              <li key={link.href} className="flex-1">
                <a
                   href={link.href}
                   aria-current={current ? "page" : undefined}
                   className="group flex flex-col items-center gap-0.5 py-1"
                 >
                   <span
                     className={`flex size-9 items-center justify-center rounded-xl transition-all duration-200 ${
                       current
                         ? "bg-primary text-white shadow-[0_4px_14px_rgba(107,31,42,0.42)] -translate-y-0.5 scale-105"
                         : "text-[#7a6a57] group-active:scale-90 dark:text-[#c9b99f]"
                     }`}
                   >
                     {iconMap[link.icon]}
                   </span>
                   <span
                     className={`text-[11px] font-medium transition-colors ${
                       current
                         ? "font-bold text-primary dark:text-[#e0c46a]"
                         : "text-[#7a6a57] dark:text-[#c9b99f]"
                     }`}
                   >
                     {shortLabels[link.href] ?? link.label}
                   </span>
                 </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
