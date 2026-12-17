"use client";

import { useEffect, useState } from "react";
import { BsArrowUpShort } from "react-icons/bs";

export default function ScrollTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <nav aria-label="Back to top">
      <button
        type="button"
        onClick={toTop}
        aria-label="Scroll to top"
        className={`fixed bottom-20 right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-primary text-lg text-white shadow-lg shadow-primary/40 ring-4 ring-primary/20 transition-all hover:bg-primary-dark dark:bg-[#8a6d12] dark:hover:bg-blue-500 sm:bottom-4 sm:z-50 sm:h-10 sm:w-10 ${
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <BsArrowUpShort />
      </button>
    </nav>
  );
}
