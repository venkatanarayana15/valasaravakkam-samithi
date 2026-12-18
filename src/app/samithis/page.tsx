import type { Metadata } from "next";
import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import JsonLd from "@/components/JsonLd";
import { tenantApiBase } from "@/lib/tenants";
import { pageMetadata, SITE_URL, WEBSITE_ID } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Find Your Samithi",
  description:
    "Browse every Sri Sathya Sai Seva Organisation samithi on this network — Love All, Serve All.",
  path: "/samithis",
  imageAlt: "Find your Samithi",
});

type DirectoryEntry = { slug: string; name: string; district: string };

async function getDirectory(): Promise<DirectoryEntry[]> {
  // Build/dev without a function backend: no server to call (relative
  // /api/* would hang the prerender) — serve the built-in entry.
  const base = tenantApiBase();
  if (!base) {
    return [{ slug: "valasaravakkam", name: "Valasaravakkam Samithi", district: "Chennai" }];
  }
  try {
    const res = await fetch(`${base}/samithis`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error("directory unavailable");
    const json = (await res.json()) as { samithis?: DirectoryEntry[] };
    if (Array.isArray(json.samithis)) return json.samithis;
  } catch {
    // Fall through to the built-in entry below.
  }
  return [{ slug: "valasaravakkam", name: "Valasaravakkam Samithi", district: "Chennai" }];
}

// Temporary home during the multi-tenant rollout: at cutover this moves to
// `/` (nextplan.md D3) and Valasaravakkam moves to `/s/valasaravakkam`.
export default async function SamithisDirectory() {
  const list = await getDirectory();
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/samithis#page`,
      name: "Find Your Samithi",
      url: `${SITE_URL}/samithis`,
      isPartOf: { "@id": WEBSITE_ID },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Samithis", item: `${SITE_URL}/samithis` },
      ],
    },
    {
      "@type": "ItemList",
      itemListElement: list.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.name,
        url: `${SITE_URL}/s/${s.slug}`,
      })),
    },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <JsonLd graph={graph} id="jsonld-samithis" />
      <label htmlFor="samithi-search" className="sr-only">
        Search samithis
      </label>
      <input
        id="samithi-search"
        type="search"
        placeholder="Search by samithi or district…"
        className="mx-auto mb-8 block w-full max-w-xl rounded-full border border-amber-900/15 bg-white px-5 py-3.5 text-sm shadow-lg shadow-amber-950/5 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
  // Client-side filter without extra JS framework: the list is small,
      // so a tiny inline script that hides non-matching <li> is enough and
      // keeps the page fully indexable (all links rendered server-side).
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `addEventListener('DOMContentLoaded',function(){var q=document.getElementById('samithi-search');var items=[...document.querySelectorAll('ul li')];if(!q)return;q.addEventListener('input',function(){var v=q.value.toLowerCase().trim();items.forEach(function(li){var t=li.textContent.toLowerCase();li.style.display=!v||t.includes(v)?'':"none"})})})`,
        }}
      />
      <SectionTitle
        title="Find Your Samithi"
        description="Every samithi on this network, sharing one template and one motto — Love All, Serve All. Type a name like “Porur” to filter instantly."
        level={1}
      />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/s/${s.slug}`}
              className="group flex h-full flex-col rounded-[1.75rem] border border-amber-900/10 bg-white p-6 shadow-lg shadow-amber-950/5 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/15 dark:border-slate-700 dark:bg-slate-900"
            >
              <span className="font-display text-xl font-bold text-[#2B2118] transition-colors group-hover:text-primary-dark dark:text-slate-100 dark:group-hover:text-[#e0c46a]">
                {s.name}
              </span>
              {s.district ? (
                <span className="mt-2 inline-flex w-fit items-center rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                  {s.district}
                </span>
              ) : null}
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary-dark dark:text-[#e0c46a]">
                Visit website
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 ? (
        <p className="mt-6 text-center text-sm text-muted dark:text-gray-400">
          No samithis listed yet — Sai Ram, please check back soon.
        </p>
      ) : null}
    </div>
  );
}
