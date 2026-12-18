import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BsCheckCircle, BsChevronLeft } from "react-icons/bs";
import { asset } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Thank You",
  description: "Your message has been submitted successfully.",
  path: "/thank-you",
  noindex: true,
});

export default function ThankYouPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-surface px-4 py-16 dark:bg-[#17120e] sm:min-h-screen">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[1.5rem] border border-[#6B1F2A]/10 bg-[#FFF9F0] px-6 py-10 text-center shadow-2xl shadow-amber-950/10 dark:border-white/10 dark:bg-[#211a14] sm:px-10">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[var(--color-primary)] via-[#E67E22] to-[#C9A227]"
        />
        <Image
          src={asset("/assets/img/sssso-emblem-192.png")}
          alt=""
          aria-hidden="true"
          width={56}
          height={56}
          className="mx-auto h-12 w-12 object-contain opacity-90"
        />
        <span className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#0F766E]/10 ring-8 ring-[#0F766E]/5 dark:bg-[#0F766E]/20 dark:ring-[#0F766E]/10">
          <BsCheckCircle className="text-5xl text-[#0F766E] dark:text-teal-300" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-4xl font-bold text-[#6B1F2A] dark:text-[#f3e5d0]">
          Thank You!
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted dark:text-gray-300">
          Your message has been successfully submitted. We appreciate your message —
          it will be very helpful to us.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl"
        >
          <BsChevronLeft className="text-xl" aria-hidden="true" />
          Return to Home
        </Link>
      </div>
    </div>
  );
}
