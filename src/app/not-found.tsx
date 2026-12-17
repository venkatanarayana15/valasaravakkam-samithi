import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/data";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-surface px-4 py-16 text-center dark:bg-[#17120e] sm:min-h-screen">
      {/* React 19 hoists <title> into <head>; not-found.tsx cannot export metadata. */}
      <title>Page not found | Valasaravakkam Samithi</title>
      <div className="relative w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-[#6B1F2A]/10 bg-[#FFF9F0] px-6 py-12 shadow-2xl shadow-amber-950/10 dark:border-white/10 dark:bg-[#211a14] sm:px-10">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[var(--color-primary)] via-[#E67E22] to-[#C9A227]"
        />
        <Image
          src={asset("/assets/img/sssso-emblem-192.png")}
          alt=""
          aria-hidden="true"
          width={64}
          height={64}
          className="mx-auto h-14 w-14 object-contain opacity-90"
        />
        <p className="eyebrow mt-5 justify-center">Lost in the temple?</p>
        <h1 className="mt-2 font-display text-7xl font-black leading-none text-[#6B1F2A] dark:text-[#f3e5d0] sm:text-8xl">
          404
        </h1>
        <div className="mx-auto mt-5 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C9A227]/80" />
          <span className="block h-1.5 w-1.5 rotate-45 rounded-[2px] bg-[#C9A227]" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C9A227]/80" />
        </div>
        <p className="mt-5 font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-3xl">
          Page not found
        </p>
        <p className="mt-3 text-base leading-relaxed text-muted dark:text-gray-300">
          The page you are looking for could not be found.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted dark:text-gray-400">
          You may have followed an old link. Try the homepage, the gallery, or contact the Samithi.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary-dark"
          >
            Return to Home
          </Link>
          <Link
            href="/gallery"
            className="rounded-full border border-primary/40 px-7 py-3 text-sm font-bold text-primary-dark transition hover:bg-primary hover:text-white dark:border-[#e0c46a]/50 dark:text-[#e0c46a] dark:hover:bg-[#e0c46a] dark:hover:text-[#17120e]"
          >
            View Gallery
          </Link>
        </div>
      </div>
    </div>
  );
}
