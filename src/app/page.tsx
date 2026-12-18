import type { Metadata } from "next";
import SamithiHome from "@/components/home/SamithiHome";
import JsonLd from "@/components/JsonLd";
import { buildHomeJsonLd, buildFaqJsonLd, faqEntries, pageMetadata } from "@/lib/seo";
import { getServerSiteData } from "@/lib/server-data";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Valasaravakkam Samithi | Sri Sathya Sai Seva Organisation, Chennai Metro West" },
  description:
    "Official website of Valasaravakkam Samithi (Sri Sathya Sai Seva Organisation, Chennai Metro West). Weekly bhajans, Balvikas for children, Narayana Seva, Sai Protein, temple cleaning and study circle. Love All, Serve All. Help Ever, Hurt Never.",
  path: "/",
  imageAlt: "Valasaravakkam Samithi — Sri Sathya Sai Seva Organisation, Chennai",
});

export default async function Home() {
  const data = await getServerSiteData();
  const jsonLd = buildHomeJsonLd(data);
  const contact = {
    phone: data.siteConfig.phone,
    email: data.siteConfig.email,
    address: data.siteConfig.address,
    tagline: data.siteConfig.tagline,
  };
  // The visible FAQ and the FAQPage JSON-LD come from the same entries.
  const faq = faqEntries(data.siteConfig.name, contact, data.services);

  return (
    <>
      <JsonLd graph={jsonLd} id="jsonld-home" />
      <JsonLd graph={buildFaqJsonLd(data.siteConfig.name, contact, data.services)} id="jsonld-faq" />
      <SamithiHome faq={faq} />
    </>
  );
}
