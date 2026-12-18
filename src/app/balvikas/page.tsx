import type { Metadata } from "next";
import { getServerSiteData } from "@/lib/server-data";
import { SITE_URL, WEBSITE_ID, pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import BalvikasExperience from "@/components/balvikas/BalvikasExperience";
import { BALVIKAS_FAQ } from "@/lib/balvikas-faq";

export const metadata: Metadata = pageMetadata({
  title: "Balvikas Centres in Valasaravakkam | Free Education in Human Values for Children 5–14",
  description:
    "Free Sri Sathya Sai Balvikas classes for children aged 5–14 at 7 centres in Valasaravakkam, Alwarthirunagar, West KK Nagar and Virugambakkam. Education in Human Values — Truth, Right Conduct, Peace, Love, Non-Violence. Everything is free.",
  path: "/balvikas",
  imageAlt: "Free Balvikas classes for children aged 5–14 in Valasaravakkam",
});

export default async function BalvikasPage() {
  const { galleryCategories, siteConfig } = await getServerSiteData();
  const balvikasGallery =
    galleryCategories.find((c) => c.slug === "balvikas")?.images.slice(0, 6) ?? [];

  // No guru phone numbers in structured data — only the central Samithi
  // number (already public in the footer/contact section).
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/balvikas#page`,
      name: "Balvikas Centres in Valasaravakkam | Free Education in Human Values for Children 5–14",
      url: `${SITE_URL}/balvikas`,
      description:
        "Sri Sathya Sai Balvikas — free weekly Education in Human Values classes for children aged 5–14 at seven centres in Valasaravakkam, Chennai.",
      isPartOf: { "@id": WEBSITE_ID },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/balvikas#organization`,
      name: "Sri Sathya Sai Balvikas — Valasaravakkam Samithi",
      alternateName: "Education in Human Values",
      url: `${SITE_URL}/balvikas`,
      logo: `${SITE_URL}/assets/img/sssso-emblem-192.png`,
      telephone: siteConfig.phone,
      email: siteConfig.email,
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      address: {
        "@type": "PostalAddress",
        streetAddress: siteConfig.address,
        addressLocality: "Chennai",
        addressRegion: "Tamil Nadu",
        postalCode: "600087",
        addressCountry: "IN",
      },
      areaServed: ["Valasaravakkam", "Alwarthirunagar", "West KK Nagar", "Virugambakkam"],
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/balvikas#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Balvikas", item: `${SITE_URL}/balvikas` },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/balvikas#faq`,
      mainEntity: BALVIKAS_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] dark:bg-[#17120e]">
      <JsonLd graph={graph} id="jsonld-balvikas" />
      <BalvikasExperience images={balvikasGallery} />
    </div>
  );
}
