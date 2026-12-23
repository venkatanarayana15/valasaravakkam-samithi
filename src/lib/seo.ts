import type { Metadata } from "next";
import { siteConfig, services as staticServices, ASSET_BASE } from "./data";
import { DEFAULT_SLUG } from "./tenants";

/**
 * Canonical site origin. Single source of truth for metadataBase, sitemap,
 * robots and JSON-LD ids. Override per environment with NEXT_PUBLIC_SITE_URL.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.valasaravakkamsamithi.linkpc.net"
).replace(/\/$/, "");

/** Stable @ids so entities across pages resolve to the same nodes. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}#website`;

/** Absolute @id for a page's WebPage node. */
export function webPageId(path: string): string {
  return `${SITE_URL}${path === "/" ? "/" : path}#webpage`;
}

/**
 * Plain string for a Metadata title (which may be a template object).
 */
function titleText(title: Metadata["title"]): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") {
    if ("absolute" in title && title.absolute) return title.absolute;
    if ("default" in title && title.default) return title.default;
  }
  return "";
}

/**
 * Standard page metadata: canonical + matching Open Graph/Twitter so every
 * route declares its own URL instead of inheriting the homepage's.
 */
export function pageMetadata(input: {
  title: Metadata["title"];
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  siteName?: string;
}): Metadata {
  const {
    title,
    description,
    path,
    image = "/assets/img/hero-bg.jpg",
    imageAlt = "Valasaravakkam Samithi",
    noindex = false,
    siteName = siteConfig.name,
  } = input;
  const ogTitle = titleText(title) || siteName;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: path,
      siteName,
      title: ogTitle,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [image],
    },
  };
}

/** Brand palette - must match globals.css theme-1 (manifest, og, theme-color). */
export const BRAND = {
  primary: "#6B1F2A",
  royal: "#0F766E",
  sky: "#E67E22",
  dark: "#2B2118",
};

export type JsonLdGraph = Record<string, unknown>[];

/** Tenant-specific organization identity for the /s/<slug> JSON-LD. */
export type TenantOrg = {
  id: string;
  url: string;
  name: string;
  alternateName?: string;
  description?: string;
  telephone?: string;
  email?: string;
  address?: string;
  sameAs?: string[];
};

/**
 * Derive a tenant's Organization/LocalBusiness identity from its own
 * DB-backed SiteData (record slug + siteconfig + social links), never the
 * homepage defaults. Missing fields fall back gracefully; an un-configured
 * tenant still never emits another samithi's name/phone/address.
 */
export function buildTenantOrg(data: {
  slug?: string;
  siteConfig?: Partial<typeof siteConfig>;
  socialLinks?: { href?: string }[];
}): TenantOrg {
  const slug = typeof data.slug === "string" && data.slug ? data.slug : DEFAULT_SLUG;
  const cfg = data.siteConfig || {};
  const fallbackName = prettyOrgName(slug);
  const name = cfg.name?.trim() ? cfg.name.trim() : `${fallbackName} Samithi`;
  const sameAs = (data.socialLinks || [])
    .map((l) => l?.href)
    .filter((href): href is string => !!href && /^https?:\/\//i.test(href) && href !== "#");
  return {
    id: `${SITE_URL}/s/${slug}#organization`,
    url: `${SITE_URL}/s/${slug}`,
    name,
    alternateName: cfg.orgName?.trim() || cfg.shortName?.trim() || undefined,
    description: `Sri Sathya Sai Seva Organisation – ${name}. Organization of the Sri Sathya Sai Seva Organisation with bhajans, Balvikas, seva and spiritual programs.`,
    telephone: cfg.phone?.trim() || undefined,
    email: cfg.email?.trim() || undefined,
    address: cfg.address?.trim() || undefined,
    sameAs,
  };
}

function prettyOrgName(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ")
    .trim();
}

/** Parse a free-text address ("17, … St, Chennai, Tamil Nadu 600087") into PostalAddress fields. Unknown parts are simply omitted. */
function toPostalAddress(raw: string | undefined): Record<string, string> {
  const fallback: Record<string, string> = { "@type": "PostalAddress", addressCountry: "IN" };
  if (!raw || typeof raw !== "string") return fallback;
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return fallback;

  const out: Record<string, string> = { "@type": "PostalAddress", addressCountry: "IN" };
  const rest = [...parts];
  const pinMatch = rest[rest.length - 1].match(/\d{6}/);
  if (pinMatch) {
    out.postalCode = pinMatch[0];
    rest[rest.length - 1] = rest[rest.length - 1].replace(/\d{6}/, "").trim();
    if (!rest[rest.length - 1]) rest.pop();
  }
  const last = rest[rest.length - 1] || "";
  if (/tamil nadu|andhra pradesh|telangana|karnataka|kerala|maharashtra|gujarat|rajasthan|uttar pradesh|west bengal|delhi\b|haryana|punjab|bihar|odisha|assam|goa|jharkhand|chhattisgarh|madhya pradesh/i.test(last)) {
    out.addressRegion = rest.pop() || last;
  } else if (last) {
    out.addressLocality = rest.pop() || last;
  }
  if (rest.length) out.addressLocality = rest.pop() || "";
  if (rest.length) out.streetAddress = rest.join(", ");
  return out;
}

/**
 * JSON-LD @graph for the home page. Kept to types Google actively uses for
 * rich results: Organization (knowledge panel), LocalBusiness (local pack —
 * the Samithi has a fixed address and phone), and Event (for upcoming
 * programs). Rebuilding per render keeps CMS edits reflected in the markup.
 * Pass `tenant` (from `buildTenantOrg`) for /s/<slug> pages so each samithi
 * publishes its own identity; the root page omits it and uses siteConfig.
 */
export function buildHomeJsonLd(
  data: {
    upcomingEvents: {
      title: string;
      startsAt?: string;
      endsAt?: string;
      date?: string;
      description?: string;
      location?: string;
      address?: string;
      mapsUrl?: string;
    }[];
  },
  tenant?: TenantOrg,
): JsonLdGraph {
  const org = tenant ? {
    "@type": ["Organization", "LocalBusiness"],
    "@id": tenant.id,
    name: tenant.name,
    ...(tenant.alternateName ? { alternateName: tenant.alternateName } : {}),
    description: tenant.description,
    url: tenant.url,
    logo: `${SITE_URL}/assets/img/sssso-emblem-192.png`,
    image: `${SITE_URL}/assets/img/sathya-sai-100-years-logo.png`,
    ...(tenant.telephone ? { telephone: tenant.telephone } : {}),
    ...(tenant.email ? { email: tenant.email } : {}),
    address: toPostalAddress(tenant.address),
    sameAs: tenant.sameAs && tenant.sameAs.length ? tenant.sameAs : [siteConfig.youtube],
  } : {
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    slogan: siteConfig.tagline,
    description:
      "Sri Sathya Sai Seva Organisation – Valasaravakkam Samithi, Chennai Metro West. Weekly bhajans, Balvikas, Narayana Seva, Sai Protein, temple cleaning and study circle.",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/assets/img/sssso-emblem-512.png`,
      width: 512,
      height: 512,
    },
    image: `${SITE_URL}/assets/img/hero-bg.jpg`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    address: toPostalAddress(siteConfig.address),
    hasMap: siteConfig.mapsDirections,
    sameAs: [
      "https://www.facebook.com/SSSSOCMW/",
      "https://www.instagram.com/sssso_tn/",
      siteConfig.youtube,
    ],
    areaServed: { "@type": "City", name: "Chennai" },
    knowsAbout: [
      "Bhajans",
      "Balvikas",
      "Education in Human Values",
      "Narayana Seva",
      "Sai Protein",
      "Temple cleaning seva",
      "Study circle",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: siteConfig.phone,
      email: siteConfig.email,
      areaServed: "IN",
      availableLanguage: ["English"],
    },
  };

  const orgId = tenant ? tenant.id : ORG_ID;
  const orgUrl = tenant ? tenant.url : SITE_URL;
  const orgName = tenant ? tenant.name : siteConfig.name;
  const websiteId = `${orgUrl}#website`;
  const webpageId = `${orgUrl}#webpage`;
  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    url: orgUrl,
    name: orgName,
    inLanguage: "en-IN",
    publisher: { "@id": orgId },
  };
  const webpage = {
    "@type": "WebPage",
    "@id": webpageId,
    url: orgUrl,
    name: `${orgName} | Sri Sathya Sai Seva Organisation`,
    description: tenant
      ? `Official website of ${orgName} under the Sri Sathya Sai Seva Organisation.`
      : "Official website of Valasaravakkam Samithi, Sri Sathya Sai Seva Organisation, Chennai Metro West.",
    isPartOf: { "@id": websiteId },
    about: { "@id": orgId },
    publisher: { "@id": orgId },
    dateModified: new Date().toISOString().slice(0, 10),
    inLanguage: "en-IN",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#hero", "#upcoming-events", "#services", "#contact", "#faq"],
    },
  };
  const events = data.upcomingEvents.slice(0, 8).map((e) => ({
    "@type": "Event",
    name: e.title,
    description: e.description || undefined,
    location: e.location
      ? {
          "@type": "Place",
          name: e.location,
          address: e.address || e.location,
        }
      : undefined,
    // Only real ISO dates from the CMS are emitted; free-text labels like
    // "Day 1" or "Save the date" are not dates and are skipped.
    ...(e.startsAt ? { startDate: e.startsAt } : {}),
    ...(e.endsAt ? { endDate: e.endsAt } : {}),
    url: e.mapsUrl || `${orgUrl}/#upcoming-events`,
    image: `${SITE_URL}/assets/img/sathya-sai-100-years-logo.png`,
    organizer: { "@id": orgId },
  }));

  return [org, website, webpage, ...events];
}

/** JSON-LD for gallery pages (CollectionPage + breadcrumb + ImageGallery). */
export function buildGalleryJsonLd(
  categories: { slug: string; label: string; description: string; images: unknown[] }[],
  basePath = "/gallery",
): JsonLdGraph {
  const pageUrl = `${SITE_URL}${basePath}`;
  const isIndex = basePath === "/gallery";
  const crumbs = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    ...(isIndex
      ? [{ "@type": "ListItem", position: 2, name: "Gallery", item: pageUrl }]
      : [
          { "@type": "ListItem", position: 2, name: "Gallery", item: `${SITE_URL}/gallery` },
          { "@type": "ListItem", position: 3, name: categories[0]?.label || "Gallery", item: pageUrl },
        ]),
  ];
  const absoluteImage = (src: string): string => {
    if (/^https?:\/\//i.test(src)) return src;
    return `${ASSET_BASE || SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
  };
  return [
    {
      "@type": "CollectionPage",
      "@id": `${pageUrl}#page`,
      name: `${categories[0]?.label || "Gallery"} | Valasaravakkam Samithi`,
      url: pageUrl,
      isPartOf: { "@id": ORG_ID },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: crumbs,
    },
    ...categories.map((c) => ({
      "@type": "ImageGallery",
      name: c.label,
      description: c.description,
      url: isIndex ? `${SITE_URL}/gallery/${c.slug}` : pageUrl,
      ...(Array.isArray(c.images) && c.images.length > 0
        ? {
            image: c.images
              .map((i) => (i as { src?: string }).src)
              .filter((s): s is string => !!s)
              .slice(0, 12)
              .map(absoluteImage),
          }
        : {}),
    })),
  ];
}

/**
 * FAQ entries for answer engines (Google rich results, voice assistants) and
 * generative-engine citations. Every Q&A is DERIVED from shipped content
 * (service descriptions, site config) — no invented facts. The same entries
 * feed the visible FAQ and the FAQPage JSON-LD so they can never diverge.
 */
export type FaqEntry = { question: string; answer: string };

export function faqEntries(
  orgName: string = siteConfig.name,
  contact?: { phone?: string; email?: string; address?: string; tagline?: string },
  services: { title: string; description: string }[] = staticServices,
): FaqEntry[] {
  const firstSentence = (text: string): string => {
    const m = text.split(/(?<=[.!?])\s/)[0]?.trim();
    return m || text.trim();
  };
  const phone = contact?.phone || siteConfig.phone;
  const email = contact?.email || siteConfig.email;
  const address = contact?.address || siteConfig.address;
  const tagline = contact?.tagline || siteConfig.tagline;
  const out: FaqEntry[] = services.slice(0, 4).map((s) => ({
    question: `What is ${s.title} at ${orgName}?`,
    answer: firstSentence(s.description),
  }));
  out.push(
    {
      question: `Where is ${orgName} located?`,
      answer: `${orgName} is at ${address}.`,
    },
    {
      question: `How do I contact ${orgName}?`,
      answer: `Phone ${phone} or email ${email}. You can also use the contact form on this website.`,
    },
    {
      question: `Is there any fee to join ${orgName} programs?`,
      answer: `No. All programs are free and open to all. ${tagline}`,
    },
    {
      question: `What is the motto of ${orgName}?`,
      answer: tagline,
    },
  );
  return out.slice(0, 8);
}

export function buildFaqJsonLd(
  orgName: string = siteConfig.name,
  contact?: { phone?: string; email?: string; address?: string; tagline?: string },
  services?: { title: string; description: string }[],
  pageUrl: string = SITE_URL,
): JsonLdGraph {
  return [
    {
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: faqEntries(orgName, contact, services).map((q) => ({
        "@type": "Question",
        name: q.question,
        acceptedAnswer: { "@type": "Answer", text: q.answer },
      })),
    },
  ];
}
