"use client";

import { useState, type FormEvent } from "react";
import { BsArrowRight, BsEnvelope, BsGeoAlt, BsTelephone } from "react-icons/bs";
import { siteConfig as staticSiteConfig, normalizeMapsEmbed } from "@/lib/data";
import { useSiteData } from "@/lib/site-data";
import { tenantContactUrl } from "@/lib/tenants";
import { copy } from "@/lib/copy";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";
import FaqBlock from "@/components/home/FaqBlock";
import type { FaqEntry } from "@/lib/seo";

const FORMSUBMIT_URL = "https://formsubmit.co/8d83ef3758007b64d1254ddb0557f410";

const labelClass = "mb-2 block text-sm font-semibold text-[#2B2118] dark:text-slate-200";
const requiredMark = (
  <span className="text-[#E67E22]" aria-hidden="true">
    *
  </span>
);

export default function ContactSection({ faq }: { faq?: FaqEntry[] }) {
  const { siteConfig, slug, content } = useSiteData();
  const config = siteConfig ?? staticSiteConfig;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const phoneDigits = config.phone.replace(/\D/g, "").slice(-10);

  async function postToCatalyst(payload: Record<string, string>) {
    // Absolute function URL on static hosting (Slate), same-origin rewrite in dev.
    const res = await fetch(tenantContactUrl(slug), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("catalyst unavailable");
  }

  async function postToFormSubmit(form: HTMLFormElement) {
    const formData = new FormData(form);
    formData.delete("_honey");
    const res = await fetch(FORMSUBMIT_URL, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    });
    if (!res.ok) throw new Error("formsubmit failed");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      purpose: String(data.get("purpose") || ""),
      subject: String(data.get("subject") || ""),
      message: String(data.get("message") || ""),
      _honey: String(data.get("_honey") || ""),
    };
    setStatus("sending");

    try {
      // Catalyst first (stores + notifies), FormSubmit as legacy fallback.
      try {
        await postToCatalyst(payload);
      } catch {
        await postToFormSubmit(form);
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="py-10 sm:py-12 md:py-16 dark:bg-[#17120e]">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <SectionTitle
            eyebrow={copy(content, "home.contact.eyebrow", "Reach Us")}
            title={copy(content, "home.contact.title", "Contact")}
            description={copy(
              content,
              "home.contact.description",
              "Whether you have questions, wish to join our seva activities, or simply seek spiritual guidance, feel free to reach out. Let's serve with love and grow on the path shown by Bhagawan Sri Sathya Sai Baba. Contact the Valasaravakkam Samithi today – Love All, Serve All.",
            )}
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Info */}
          <div className="lg:col-span-5">
            <Reveal delay={100}>
              <div className="paper-card h-full p-6 sm:p-7">
                <h3 className="font-display text-2xl font-bold text-[#2B2118] dark:text-slate-100">
                  Visit or call
                </h3>
                <p className="mt-1 text-sm text-muted dark:text-slate-400">
                  The Samithi is open to all. Please confirm timings on festival days.
                </p>

                <div className="mt-6 space-y-5">
                  <div className="flex gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-lg text-primary ring-1 ring-primary/15 dark:bg-primary/15 dark:text-[#e0c46a]">
                      <BsGeoAlt aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300">
                        Address
                      </h4>
                      <p className="mt-1 text-base leading-relaxed text-[#5c4f42] dark:text-slate-300">
                        {config.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-lg text-primary ring-1 ring-primary/15 dark:bg-primary/15 dark:text-[#e0c46a]">
                      <BsTelephone aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300">
                        Call us
                      </h4>
                      <a
                        href={`tel:+91${phoneDigits}`}
                        className="mt-1 block text-base font-semibold text-[#2B2118] transition hover:text-primary dark:text-slate-200 dark:hover:text-[#e0c46a]"
                      >
                        {config.phone}
                      </a>
                      <p className="text-xs text-muted dark:text-slate-500">Samithi contact number</p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-lg text-primary ring-1 ring-primary/15 dark:bg-primary/15 dark:text-[#e0c46a]">
                      <BsEnvelope aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a6d12] dark:text-amber-300">
                        Email us
                      </h4>
                      <a
                        href={`mailto:${config.email}`}
                        className="mt-1 block break-all text-base font-semibold text-[#2B2118] transition hover:text-primary dark:text-slate-200 dark:hover:text-[#e0c46a]"
                      >
                        {config.email}
                      </a>
                      <p className="text-xs text-muted dark:text-slate-500">We usually reply within 2–3 days</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-[1rem] border border-[#6B1F2A]/10 shadow-sm dark:border-white/10">
                  <iframe
                    src={normalizeMapsEmbed(config.mapsEmbed)}
                    title="Valasaravakkam Samithi location map"
                    className="h-[220px] w-full border-0 sm:h-[250px]"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <a
                    href={config.mapsDirections}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark"
                  >
                    <BsGeoAlt aria-hidden="true" />
                    Get directions to the Samithi
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <Reveal delay={200}>
              <form onSubmit={handleSubmit} className="paper-card p-6 sm:p-8">
                <h3 className="font-display text-2xl font-bold text-[#2B2118] dark:text-slate-100">
                  Send a message
                </h3>
                <p className="mt-1 text-sm text-muted dark:text-slate-400">
                  Tell us how we can help and we will get back to you.
                </p>

                <input type="hidden" name="_next" value="/thank-you" />
                <input type="hidden" name="_template" value="table" />
                <input type="hidden" name="_captcha" value="false" />
                {/* Honeypot — humans never see it; bots fill it and get silently dropped */}
                <input
                  type="text"
                  name="_honey"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute h-0 w-0 overflow-hidden opacity-0"
                />

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="name-field" className={labelClass}>
                      Your Name {requiredMark}
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name-field"
                      required
                      autoComplete="name"
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="email-field" className={labelClass}>
                      Your Email {requiredMark}
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email-field"
                      required
                      autoComplete="email"
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone-field" className={labelClass}>
                      Phone{" "}
                      <span className="font-normal text-muted">(optional, for a callback)</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      id="phone-field"
                      autoComplete="tel"
                      inputMode="tel"
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="purpose-field" className={labelClass}>
                      I am writing about
                    </label>
                    <select name="purpose" id="purpose-field" defaultValue="General enquiry" className="field">
                      <option>General enquiry</option>
                      <option>Balvikas admission</option>
                      <option>Join a seva activity</option>
                      <option>Volunteer / youth wing</option>
                      <option>Join WhatsApp group</option>
                      <option>Contribute to seva</option>
                      <option>Website feedback</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="subject-field" className={labelClass}>
                      Subject {requiredMark}
                    </label>
                    <input
                      type="text"
                      name="subject"
                      id="subject-field"
                      required
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="message-field" className={labelClass}>
                      Message {requiredMark}
                    </label>
                    <textarea name="message" id="message-field" rows={6} required className="field resize-y" />
                  </div>
                </div>

                <p className="mt-5 rounded-xl bg-[#FFF6E9] px-4 py-3 text-xs leading-relaxed text-muted dark:bg-white/5 dark:text-slate-400">
                  Fields marked <span className="text-[#E67E22]">*</span> are required. We use the
                  details you send only to reply to your enquiry; they are emailed to the Samithi
                  and are not stored on this website. Read our{" "}
                  <a href="/privacy" className="underline underline-offset-2 hover:text-primary">
                    privacy notice
                  </a>
                  . We usually reply within 2–3 days.
                </p>

                <div className="mt-5" role="status" aria-live="polite">
                  {status === "sending" && (
                    <div className="mb-2 text-sm font-medium text-primary-dark dark:text-[#e0c46a]">
                      Sending message...
                    </div>
                  )}
                  {status === "sent" && (
                    <div className="mb-3 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:bg-green-500/10 dark:text-green-300">
                      Thank you! Your message has been sent. The Samithi usually replies within 2–3 days.
                    </div>
                  )}
                  {status === "error" && (
                    <div className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10 dark:text-red-300">
                      Something went wrong while sending your message. Please try again, or email us
                      directly at {config.email}.
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-white shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending..." : "Send Message"}
                    <BsArrowRight aria-hidden="true" />
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
        <FaqBlock entries={faq} />
      </div>
    </section>
  );
}
