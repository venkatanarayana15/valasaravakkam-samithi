"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Homepage sections in reading order. Passed to the scroll-spy so it can tell
 * which section (even one without a nav item) is currently being read.
 */
export const HOME_SECTIONS = [
  "hero",
  "this-week",
  "upcoming-events",
  "services",
  "balvikas-highlight",
  "about",
  "memories",
  "coordinators",
  "stats",
  "contact",
];

/**
 * Maps a homepage section to the nav href(s) it belongs to. Sections without
 * an entry (coordinators, stats) intentionally highlight nothing instead of
 * leaving a stale item active.
 */
const SECTION_HREFS: Record<string, string[]> = {
  hero: ["/#hero"],
  "this-week": ["/#upcoming-events", "/#this-week"],
  "upcoming-events": ["/#upcoming-events", "/#this-week"],
  services: ["/#services"],
  "balvikas-highlight": ["/balvikas"],
  about: ["/#about"],
  memories: ["/gallery"],
  contact: ["/#contact"],
};

/** True when `href` is the nav item for the section currently being read. */
export function isHomeSectionActive(active: string | null, href: string): boolean {
  if (!active) return false;
  return SECTION_HREFS[active.replace(/^#/, "")]?.includes(href) ?? false;
}

/**
 * Hash-section scroll-spy shared by the header and the mobile bottom nav.
 * `sections` are element ids (without "#") and must be referentially stable.
 *
 * The section crossing the upper third of the viewport is the one being read.
 * Scroll position is used instead of intersection callbacks so the highlight
 * stays deterministic during fast scrolling.
 */
export function useActiveSection(sections: string[]): string | null {
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    // Resolve real DOM order once per run; a section may be absent (e.g. the
    // Events block when nothing is upcoming).
    const ordered = sections
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((s): s is { id: string; el: HTMLElement } => Boolean(s.el))
      .sort((a, b) =>
        a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      )
      .map((s) => s.id);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.min(320, window.innerHeight * 0.35);
      let current: string | null = null;
      for (const id of ordered) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = `#${id}`;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections, pathname]);

  return active;
}
