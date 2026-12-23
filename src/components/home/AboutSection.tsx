"use client";

import Image from "next/image";
import Link from "next/link";
import { BsEnvelope, BsGeoAlt, BsTelephone } from "react-icons/bs";
import { siteConfig as staticSiteConfig, asset } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { copy } from "@/lib/copy";
import { tenantBasePath } from "@/lib/tenants";
import Reveal from "@/components/Reveal";

export default function AboutSection() {
  const { aboutSections, siteConfig, slug, content } = useSiteData();
  if (aboutSections.length === 0) return null;
  const sections = aboutSections;
  const config = siteConfig ?? staticSiteConfig;
  const base = tenantBasePath(slug);
  const phoneDigits = config.phone.replace(/\D/g, "").slice(-10);

  return (
    <section id="about" className="relative overflow-hidden py-12 sm:py-16 md:py-20 dark:bg-[#17120e]">
      <div className="absolute inset-0">
        <Image
          src={asset("/assets/img/hero-bg.jpg")}
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#2B2118]/35" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <Reveal>
          <div className="overflow-hidden rounded-[1.5rem] border border-[#6B1F2A]/15 bg-[#FFF9F0] shadow-2xl dark:border-white/10 dark:bg-[#211a14]">
            <div className="grid lg:grid-cols-[0.85fr_1.4fr]">
              {/* Identity rail */}
              <aside className="flex flex-col items-center gap-4 border-b border-[#6B1F2A]/10 bg-[#FFF6E9] px-6 py-9 text-center dark:bg-[#2a211a] lg:items-start lg:border-b-0 lg:border-r lg:px-8 lg:py-11 lg:text-left">
                <Image
                  src={asset("/assets/img/sssso-emblem-192.png")}
                  alt=""
                  aria-hidden="true"
                  width={72}
                  height={72}
                  className="h-16 w-16 object-contain"
                />
                <div>
                  <p className="eyebrow">Who we are</p>
                  <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] font-bold leading-none text-[#2B2118] dark:text-[#f0e8dc]">
                    {copy(content, "home.about.title", "About")}
                  </h2>
                </div>
                <p className="font-display text-lg italic leading-snug text-[#6B1F2A] dark:text-amber-200">
                  {config.tagline}
                </p>
                <ul className="mt-1 w-full space-y-2.5 text-sm text-[#5c4f42] dark:text-slate-300">
                  <li className="flex items-start justify-center gap-2 lg:justify-start">
                    <BsGeoAlt className="mt-1 shrink-0 text-[#8a6d12]" aria-hidden="true" />
                    <span>{config.address}</span>
                  </li>
                  <li className="flex items-center justify-center gap-2 lg:justify-start">
                    <BsTelephone className="shrink-0 text-[#8a6d12]" aria-hidden="true" />
                    <a href={`tel:+91${phoneDigits}`} className="hover:underline">
                      {config.phone}
                    </a>
                  </li>
                  <li className="flex items-center justify-center gap-2 lg:justify-start">
                    <BsEnvelope className="shrink-0 text-[#8a6d12]" aria-hidden="true" />
                    <a href={`mailto:${config.email}`} className="break-all hover:underline">
                      {config.email}
                    </a>
                  </li>
                </ul>
                <div className="mt-2 flex flex-wrap justify-center gap-2.5 lg:justify-start">
                  <Link
                    href={`${base}/#services`}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
                  >
                    See weekly activities
                  </Link>
                  <Link
                    href={`${base}/#contact`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-primary/40 px-5 py-2 text-sm font-semibold text-primary-dark transition hover:bg-primary hover:text-white dark:border-[#e0c46a]/50 dark:text-[#e0c46a] dark:hover:bg-[#e0c46a] dark:hover:text-[#17120e]"
                  >
                    Contact us
                  </Link>
                </div>
              </aside>

              {/* Story */}
              <div className="px-6 py-9 sm:px-9 sm:py-11 lg:px-10">
                <p className="text-[17px] leading-[1.8] text-[#2B2118] first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-[3.4rem] first-letter:font-bold first-letter:leading-[0.78] first-letter:text-[#6B1F2A] dark:text-slate-200 dark:first-letter:text-amber-200">
                  {copy(
                    content,
                    "home.about.intro",
                    "The Sri Sathya Sai Seva Organisation is a spiritual, service-oriented organisation inspired by the teachings of Bhagawan Sri Sathya Sai Baba, who emphasised the message: “Love All, Serve All. Help Ever, Hurt Never.” Valasaravakkam Samithi serves the community through seva (selfless service), spiritual activities, and educational programs that embody Swami's values of truth, righteousness, peace, love, and non-violence.",
                  )}
                </p>

                <div className="gold-line my-7" aria-hidden="true" />

                <h3 className="font-display text-xl font-bold text-[#2B2118] dark:text-slate-100">
                  {sections[0].heading || "Core Activities of the Samithi"}
                </h3>
                <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {sections[0].items.map((item) => (
                    <li key={item.strong} className="flex gap-2.5 text-[15px] leading-relaxed text-[#5c4f42] dark:text-slate-300">
                      <span aria-hidden="true" className="mt-0.5 text-[10px] text-[#C9A227]">
                        ◆
                      </span>
                      <span>
                        <strong className="font-semibold text-[#2B2118] dark:text-slate-100">{item.strong}</strong>
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="gold-line my-7" aria-hidden="true" />

                <blockquote className="border-l-2 border-[#C9A227] pl-4 font-display text-lg italic leading-relaxed text-[#6B1F2A] dark:border-amber-400/60 dark:text-amber-100">
                  <strong className="not-italic">Our Mission:</strong>{" "}
                  {copy(
                    content,
                    "home.about.mission",
                    "To inspire individuals to live a righteous and purposeful life through selfless service and devotion, in alignment with Bhagawan's vision of “Transforming Self to Transform the World.”",
                  )}
                </blockquote>

                <div className="gold-line my-7" aria-hidden="true" />

                <h3 className="font-display text-xl font-bold text-[#2B2118] dark:text-slate-100">
                  {copy(content, "home.about.values", "The Five Human Values")}
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    {
                      id: "truth", name: "Truth",
                      sanskrit: "Sathyam",
                      line: "Speak the truth and be honest at home and in schoolwork.",
                      bar: "#0ea5e9",
                    },
                    {
                      id: "right-conduct", name: "Right Conduct",
                      sanskrit: "Dharmam",
                      line: "Do what is right — be helpful, punctual and responsible.",
                      bar: "#E67E22",
                    },
                    {
                      id: "peace", name: "Peace",
                      sanskrit: "Shanthi",
                      line: "Stay calm, think before reacting, and keep a quiet mind.",
                      bar: "#0F766E",
                    },
                    {
                      id: "love", name: "Love",
                      sanskrit: "Prema",
                      line: "Be kind and caring to family, friends and everyone around you.",
                      bar: "#be123c",
                    },
                    {
                      id: "non-violence", name: "Non-Violence",
                      sanskrit: "Ahimsa",
                      line: "Never hurt, in words or actions, any person or living being.",
                      bar: "#6B1F2A",
                    },
                  ].map((value) => (
                    <li
                      key={value.id}
                      className="overflow-hidden rounded-xl border border-amber-900/10 bg-white/80 dark:border-white/10 dark:bg-white/[0.04]"
                    >
                      <span aria-hidden="true" className="block h-1.5 w-full" style={{ background: value.bar }} />
                      <div className="p-3">
                        <p className="font-display text-[15px] font-bold leading-tight text-[#2B2118] dark:text-slate-100">
                          {copy(content, `home.about.value.${value.id}.title`, value.name)}
                        </p>
                        <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a6d12] dark:text-amber-300">
                          {value.sanskrit}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5c4f42] dark:text-slate-300">
                          {copy(content, `home.about.value.${value.id}.line`, value.line)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-[15px] leading-relaxed text-[#5c4f42] dark:text-slate-300">
                  <strong className="font-semibold text-[#2B2118] dark:text-slate-100">Join us:</strong>{" "}
                  {copy(
                    content,
                    "home.about.join",
                    "Everyone is welcome to be part of this loving and spiritual journey. Whether through seva, devotion, or learning, the Samithi offers opportunities for all to grow and serve together.",
                  )}
                </p>

                <p className="mt-5 text-xs leading-relaxed text-muted dark:text-slate-400">
                  We do not collect donations online through this website. For seva contributions,
                  please contact the Samithi directly. Looking for another samithi?{" "}
                  <Link href="/samithis" className="underline underline-offset-2">
                    Browse the Samithi directory
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
