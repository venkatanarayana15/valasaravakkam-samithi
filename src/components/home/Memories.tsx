"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";
import { tenantBasePath } from "@/lib/tenants";
import Reveal from "@/components/Reveal";
import Lightbox from "@/components/Lightbox";

/** Children's photos are never offered as downloads. */
const isPrivateChildPhoto = (src: string) => src.includes("/balvikas/");

/**
 * Compact gallery preview: one horizontal row of thumbnails (a swipeable
 * strip on phones), with captions kept visible as an overlay. The full
 * archive lives on the gallery pages.
 */
export default function Memories() {
  const { homeGalleryImages, slug, content } = useSiteData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  if (homeGalleryImages.length === 0) return null;
  const images = homeGalleryImages.slice(0, 6);
  const base = tenantBasePath(slug);

  return (
    <section id="memories" className="bg-surface py-8 sm:py-10 dark:bg-[#211a14]">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{copy(content, "home.memories.eyebrow", "Photo Journal")}</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-3xl">
              {copy(content, "home.memories.title", "Memories")}
            </h2>
          </div>
          <Link
            href={`${base}/gallery`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#6B1F2A]/20 bg-white/80 px-4 py-2 text-sm font-bold text-primary-dark transition hover:bg-primary hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
          >
            {copy(content, "home.memories.cta", "View Full Gallery")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <Reveal>
          <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center sm:gap-4">
            {images.map((image, i) => (
              <button
                key={`${image.src}-${i}`}
                type="button"
                aria-label={`View ${image.title} in lightbox`}
                onClick={() => setLightboxIndex(i)}
                className="group relative aspect-square w-[42vw] max-w-[220px] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#6B1F2A]/10 bg-white shadow-md shadow-amber-950/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl dark:border-white/10 dark:bg-[#2a211a] sm:w-auto sm:min-w-0 sm:flex-1 sm:rounded-2xl"
              >
                <Image
                  src={image.src}
                  alt={`${image.title}${image.description ? ` – ${image.description}` : ""}`}
                  fill
                  sizes="(max-width: 640px) 42vw, 16vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 to-transparent"
                />
                <span className="absolute inset-x-0 bottom-0 truncate px-2.5 pb-2 text-left text-[11px] font-semibold text-white sm:text-xs">
                  {image.title}
                </span>
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <Lightbox
        images={images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
        canDownload={(image) => !isPrivateChildPhoto(image.src)}
      />
    </section>
  );
}
