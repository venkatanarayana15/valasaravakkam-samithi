"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BsChevronLeft } from "react-icons/bs";
import type { GalleryCategory } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { tenantBasePath } from "@/lib/tenants";
import Lightbox from "@/components/Lightbox";
import TiltCard from "@/components/TiltCard";
import DownloadButton from "@/components/DownloadButton";
import SectionTitle from "@/components/SectionTitle";

export default function CategoryGallery({ category }: { category: GalleryCategory }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { slug } = useSiteData();
  // Children's photos are never offered as downloads.
  const privatePhotos = category.slug === "balvikas";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`${tenantBasePath(slug)}/gallery`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#6B1F2A]/20 bg-white/85 px-5 py-2.5 text-sm font-bold text-primary-dark shadow-sm backdrop-blur transition hover:bg-primary hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
          >
            <BsChevronLeft className="text-xl" aria-hidden="true" />
            Back to gallery
          </Link>
          <span aria-hidden="true" className="hidden text-muted sm:inline">/</span>
          <span className="hidden truncate font-display text-lg font-bold text-[#2B2118] dark:text-gray-100 sm:inline">
            {category.label}
          </span>
        </div>
        <span className="rounded-full bg-[#C9A227]/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7a5d0e] dark:bg-amber-400/15 dark:text-amber-300">
          {category.images.length} photo{category.images.length === 1 ? "" : "s"}
        </span>
      </div>

      <SectionTitle
        level={1}
        eyebrow="Gallery Folder"
        title={`${category.label} Gallery`}
        description={category.description}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:gap-6 lg:grid-cols-3 lg:gap-7">
        {category.images.map((image, i) => (
          <div key={image.src} className={i === 0 && category.images.length > 1 ? "sm:col-span-2 lg:col-span-2" : ""}>
            <TiltCard maxTilt={7} scale={1.03}>
              <div className="shine group relative block h-full w-full overflow-hidden rounded-[1.25rem] border border-[#6B1F2A]/10 bg-white shadow-lg shadow-amber-950/5 transition duration-300 hover:shadow-2xl hover:shadow-primary/15 dark:border-white/10 dark:bg-[#2a211a]">
                <button
                  type="button"
                  aria-label={`View ${image.title} in lightbox`}
                  onClick={() => setLightboxIndex(i)}
                  className="relative block w-full cursor-pointer"
                >
                  <div
                    className={`relative w-full bg-slate-200 dark:bg-slate-700 ${
                      i === 0 && category.images.length > 1 ? "aspect-[16/10] sm:aspect-[16/9]" : "aspect-[4/3]"
                    }`}
                  >
                    <Image
                      src={image.src}
                      alt={`${image.title} – ${image.description}`}
                      fill
                      sizes={
                        i === 0 && category.images.length > 1
                          ? "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw"
                          : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      }
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
                {/* Always-visible caption: hover-only text is unreachable on
                    touch screens and by keyboard. */}
                <div className="flex items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-[#2B2118] dark:text-slate-100">
                      {image.title}
                    </p>
                    <p className="truncate text-xs text-muted dark:text-slate-400">
                      {image.description}
                    </p>
                  </div>
                  {!privatePhotos && (
                    <DownloadButton
                      href={image.src}
                      label={`Download ${image.title}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg text-primary transition hover:bg-primary hover:text-white dark:bg-primary/20 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
                    />
                  )}
                </div>
              </div>
            </TiltCard>
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted dark:text-gray-400">
        Please do not re-publish photos of children. Parents can ask for a photo to be removed via the{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          privacy notice
        </Link>
        .
      </p>

      <Lightbox
        images={category.images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
        canDownload={() => !privatePhotos}
      />
    </>
  );
}
