"use client";

import Image from "next/image";
import Link from "next/link";
import { FaChildren, FaBroom, FaDrum, FaHandHoldingHeart } from "react-icons/fa6";
import SectionTitle from "@/components/SectionTitle";
import TiltCard from "@/components/TiltCard";
import CategoryGallery from "@/components/gallery/CategoryGallery";
import { useSiteData } from "@/lib/site-data";
import { tenantBasePath } from "@/lib/tenants";
import { copy } from "@/lib/copy";
import type { GalleryCategory } from "@/lib/data";

const iconMap: Record<string, React.ReactNode> = {
  "fa-children": <FaChildren className="text-4xl" />,
  "fa-broom": <FaBroom className="text-4xl" />,
  "fa-drum": <FaDrum className="text-4xl" />,
  "fa-hand-holding-heart": <FaHandHoldingHeart className="text-4xl" />,
};

/** Folder cards shared by /gallery and /s/[slug]/gallery. */
export function GalleryFolderGrid({
  categories,
  basePath,
}: {
  categories: GalleryCategory[];
  basePath: string;
}) {
  const { content } = useSiteData();
  const totalPhotos = categories.reduce((n, c) => n + c.images.length, 0);
  // The fullest album leads the page; every category still gets its own link.
  const featured =
    categories.length > 1
      ? [...categories].sort((a, b) => b.images.length - a.images.length)[0]
      : null;
  const rest = featured
    ? categories.filter((c) => c.slug !== featured.slug)
    : categories;

  return (
    <div className="mx-auto max-w-7xl">
      <SectionTitle
        eyebrow={copy(content, "gallery.index.eyebrow", "Photo Archive")}
        title={copy(content, "gallery.index.title", "Gallery Folders")}
        description={copy(content, "gallery.index.description", "Photos from Balvikas, temple cleaning, bhajans and other seva moments.")}
        level={1}
      />
      {categories.length > 0 && (
        <p className="-mt-4 mb-8 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300">
          {categories.length} album{categories.length === 1 ? "" : "s"} · {totalPhotos} photo
          {totalPhotos === 1 ? "" : "s"}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mx-auto max-w-xl text-center text-muted dark:text-gray-400">
          No gallery folders yet. Add categories with images in the admin panel.
        </p>
      ) : (
        <>
          {featured && (
            <Link
              href={`${basePath}/gallery/${featured.slug}`}
              className="shine group mb-6 grid overflow-hidden rounded-[1.5rem] border border-[#6B1F2A]/10 bg-white shadow-xl shadow-amber-950/5 transition duration-300 hover:-translate-y-1 hover:border-[#C9A227]/40 hover:shadow-2xl hover:shadow-primary/15 dark:border-white/10 dark:bg-[#211a14] md:mb-8 md:grid-cols-2"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-700 md:aspect-auto md:min-h-[320px]">
                {featured.images[0] ? (
                  <Image
                    src={featured.images[0].src}
                    alt={`${featured.label} – ${featured.images[0].title}`}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-primary">
                    {iconMap[featured.icon]}
                  </span>
                )}
                <span
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40 ring-2 ring-[#C9A227]/50">
                  {iconMap[featured.icon]}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#FFF9F0]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6B1F2A] shadow-sm backdrop-blur">
                  {featured.images.length} photo{featured.images.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex flex-col justify-center gap-3 p-6 sm:p-8">
                <p className="eyebrow">Featured album</p>
                <h2 className="font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-3xl">
                  {featured.label}
                </h2>
                <p className="text-sm leading-relaxed text-muted dark:text-gray-400">
                  {featured.description}
                </p>
                <span className="mt-1 inline-flex w-fit items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a6d12] transition group-hover:text-primary dark:text-amber-300 dark:group-hover:text-[#e0c46a]">
                  Explore {featured.images.length} photo{featured.images.length === 1 ? "" : "s"}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </Link>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {rest.map((category) => {
              const cover = category.images[0];
              const count = category.images.length;
              return (
                <TiltCard key={category.slug} maxTilt={8} scale={1.03}>
                  <Link
                    href={`${basePath}/gallery/${category.slug}`}
                    className="shine group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-[#6B1F2A]/10 bg-white shadow-lg shadow-amber-950/5 transition duration-300 hover:-translate-y-1 hover:border-[#C9A227]/40 hover:shadow-2xl hover:shadow-primary/15 dark:border-white/10 dark:bg-[#211a14]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-700">
                      {cover ? (
                        <Image
                          src={cover.src}
                          alt={`${category.label} – ${cover.title}`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-primary">
                          {iconMap[category.icon]}
                        </span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" aria-hidden="true" />
                      <span className="gallery-folder-icon absolute left-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40 ring-2 ring-[#C9A227]/50">
                        {iconMap[category.icon]}
                      </span>
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-[#FFF9F0]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6B1F2A] shadow-sm backdrop-blur">
                        {count} photo{count === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h2 className="font-display text-xl font-bold text-[#2B2118] dark:text-gray-100">
                        {category.label}
                      </h2>
                      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-muted dark:text-gray-400">
                        {category.description}
                      </p>
                      <span className="mt-4 inline-flex w-fit items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a6d12] transition group-hover:text-primary dark:text-amber-300 dark:group-hover:text-[#e0c46a]">
                        Explore
                        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </>
      )}
      <p className="mt-8 text-center text-xs leading-relaxed text-muted dark:text-gray-400">
        Photos are shared for the Samithi family. Please do not re-publish images of children.
        Parents can ask for a photo to be removed via the{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          privacy notice
        </Link>
        .
      </p>
    </div>
  );
}

/** Tenant gallery index: reads the tenant provider, links stay in-tenant. */
export function TenantGalleryIndex() {
  const { slug, galleryCategories, tenantError } = useSiteData();
  if (tenantError) return null;
  return <GalleryFolderGrid categories={galleryCategories} basePath={tenantBasePath(slug)} />;
}

/** Tenant category view: finds the folder or shows the empty message. */
export function TenantCategory({ categorySlug }: { categorySlug: string }) {
  const { slug, galleryCategories, tenantError } = useSiteData();
  if (tenantError) return null;
  const found = galleryCategories.find((c) => c.slug === categorySlug);
  if (!found) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="font-display text-lg font-bold text-[#2B2118] dark:text-gray-100">
          Gallery folder not found
        </p>
        <Link
          href={`${tenantBasePath(slug)}/gallery`}
          className="mt-4 inline-block text-sm font-bold text-primary-dark dark:text-[#e0c46a]"
        >
          ← Back to gallery
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl">
      <CategoryGallery category={found} />
    </div>
  );
}
