"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BsCheck2Circle,
  BsChevronRight,
  BsGeoAltFill,
  BsLockFill,
  BsShieldLockFill,
  BsTelephoneFill,
  BsWhatsapp,
} from "react-icons/bs";
import { FaBrain, FaChildren, FaComments, FaHeart, FaLeaf, FaLightbulb, FaMusic, FaOm } from "react-icons/fa6";
import { asset, siteConfig as staticSiteConfig } from "@/lib/data";
import { BALVIKAS_CENTRES, BALVIKAS_FILTERS, type BalvikasCentre } from "@/lib/balvikas-centres";
import { DEFAULT_SLUG, tenantContactUrl } from "@/lib/tenants";
import SectionTitle from "@/components/SectionTitle";
import Reveal from "@/components/Reveal";

const FORMSUBMIT_URL = "https://formsubmit.co/8d83ef3758007b64d1254ddb0557f410";
const REVEAL_HIDE_MS = 60_000;

type GalleryImageLite = { src: string; title: string; description: string };

const BENEFITS: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <FaHeart />,
    title: "Character & values",
    text: "Honesty, kindness, respect for parents, teachers and elders, sharing and self-discipline become daily habits.",
  },
  {
    icon: <FaBrain />,
    title: "Concentration & calm mind",
    text: "Silent sitting and prayer improve focus, memory and emotional balance — which helps in studies too.",
  },
  {
    icon: <FaComments />,
    title: "Confidence & communication",
    text: "Singing, storytelling, speaking and group activities remove stage fear and build self-confidence.",
  },
  {
    icon: <FaLightbulb />,
    title: "Curiosity & imagination",
    text: "Questions, stories and activities develop the thought process, creativity and love of learning.",
  },
  {
    icon: <FaLeaf />,
    title: "Good habits & health",
    text: "Cleanliness, punctuality, gratitude before food, and limiting bad habits and screen time through value-based routines.",
  },
  {
    icon: <FaChildren />,
    title: "Leadership & service",
    text: "Older children do projects, seminars and seva (service) activities, learning teamwork and compassion.",
  },
  {
    icon: <FaOm />,
    title: "Cultural & spiritual roots",
    text: "Children learn prayers, festivals, great epics and lives of saints in a simple, joyful way.",
  },
  {
    icon: <FaMusic />,
    title: "A positive friends circle",
    text: "A safe, disciplined peer group guided by caring gurus, away from negative influences.",
  },
];

const AGE_GROUPS = [
  {
    group: "Group 1",
    ages: "5–7 years",
    text: "Group activities, singing, storytelling, prayer and silent sitting. Learning through play, songs and stories.",
  },
  {
    group: "Group 2",
    ages: "8–10 years",
    text: "Develop curiosity, and strengthen the thought process and imagination. Stories, discussions, games and activities that make children think and ask \u201Cwhy\u201D.",
  },
  {
    group: "Group 3",
    ages: "11–14 years",
    text: "Practice through projects and seminars in the organisation. Leadership, public speaking, service projects and applying values to real-life situations.",
  },
];

const HUMAN_VALUES = [
  { name: "Truth", sanskrit: "Sathyam", line: "Speak the truth and be honest at home and in schoolwork.", bar: "bg-sky-500" },
  { name: "Right Conduct", sanskrit: "Dharmam", line: "Do what is right — be helpful, punctual and responsible.", bar: "bg-orange-500" },
  { name: "Peace", sanskrit: "Shanthi", line: "Stay calm, think before reacting, and keep a quiet mind.", bar: "bg-emerald-500" },
  { name: "Love", sanskrit: "Prema", line: "Be kind and caring to family, friends and everyone around you.", bar: "bg-rose-500" },
  { name: "Non-Violence", sanskrit: "Ahimsa", line: "Never hurt — in words or actions — any person or living being.", bar: "bg-violet-500" },
];

const CLASS_STEPS = [
  "Prayer",
  "Silent Sitting / Guided Visualisation",
  "Group Singing",
  "Story",
  "Games & Activities",
  "A value to practise at home this week",
];

const FAQS: { q: string; a: string }[] = [
  { q: "Is Balvikas really free?", a: "Yes — everything is completely free. There are no fees, no books to buy, no exams and no competition." },
  { q: "What age can my child join?", a: "Children aged 5 to 14 years, in three age groups: 5–7, 8–10 and 11–14. Ask the centre guru which groups run at that centre." },
  { q: "Is it tuition? Will it help studies?", a: "No, it is not tuition. Balvikas builds concentration, discipline and character that support school studies and success in life." },
  { q: "Which religion is it?", a: "Balvikas is values education open to children of all backgrounds. Prayers and stories draw from all faiths and the lives of great people." },
  { q: "How long is each class, and on which day?", a: "Each class is about one hour, weekly. Class day and start time vary by centre — please call or WhatsApp the guru of your nearest centre to confirm." },
  { q: "Can parents sit in the class?", a: "Yes. Parents are welcome to observe a class — especially the first one — and see the Education in Human Values programme themselves." },
  { q: "What if we miss a class?", a: "Just inform the guru on WhatsApp. Your child can continue from the next week — every child is encouraged at their own pace." },
  { q: "How do I enrol?", a: "Choose the centre nearest your home, call or WhatsApp the guru (or send the enquiry form below), bring your child for a free trial class, and enrol free." },
];

/* ---------------- Centre card with tap-to-reveal ---------------- */

type RevealStage = "idle" | "challenge" | "loading" | "revealed";

function CentreCard({ centre, index }: { centre: BalvikasCentre; index: number }) {
  const [stage, setStage] = useState<RevealStage>("idle");
  const [question, setQuestion] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [answer, setAnswer] = useState("");
  const [phone, setPhone] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function startChallenge() {
    setError(null);
    setStage("loading");
    try {
      const res = await fetch(`/api/balvikas-contact?centre=${encodeURIComponent(centre.id)}`, {
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        challengeId?: string;
        question?: string;
        error?: string;
      };
      if (!res.ok || !data.challengeId || !data.question) {
        throw new Error(data.error || "Could not start the human check. Please try the enquiry form below.");
      }
      setChallengeId(data.challengeId);
      setQuestion(data.question);
      setAnswer("");
      setStage("challenge");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try the enquiry form below.");
      setStage("idle");
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStage("loading");
    try {
      const res = await fetch("/api/balvikas-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ centreId: centre.id, challengeId, answer }),
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        phone?: string;
        whatsapp?: string;
        error?: string;
      };
      if (!res.ok || !data.phone) {
        throw new Error(data.error || "That answer was not quite right. Please try a new question.");
      }
      setPhone(data.phone);
      setWhatsapp(data.whatsapp ?? `https://wa.me/91${data.phone}`);
      setStage("revealed");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setPhone(null);
        setWhatsapp(null);
        setStage("idle");
      }, REVEAL_HIDE_MS);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That answer was not quite right. Please try a new question.");
      setStage("idle");
    }
  }

  const revealed = stage === "revealed" && phone;

  return (
    <article className="flex h-full flex-col rounded-[1.75rem] border border-amber-900/10 bg-white p-6 shadow-lg shadow-amber-950/5 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/15 dark:border-white/10 dark:bg-[#211a14]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark font-display text-lg font-bold text-white shadow-md shadow-primary/30">
          {index + 1}
        </span>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
          {centre.filterArea}
        </span>
      </div>

      <h3 className="mt-4 font-display text-[22px] font-bold leading-snug text-[#2B2118] dark:text-gray-100">
        {centre.area}
      </h3>
      <p className="mt-1 font-semibold text-primary-dark dark:text-[#e0c46a]">{centre.guru}</p>

      <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">
        <BsGeoAltFill className="mt-0.5 shrink-0 text-[#C9A227]" aria-hidden="true" />
        {centre.address}
      </p>

      <div className="mt-4 space-y-2 rounded-2xl bg-amber-50 p-3.5 text-sm dark:bg-white/5">
        <p className="flex items-center gap-2 text-[#5c4f42] dark:text-slate-300">
          <BsTelephoneFill className="shrink-0 text-primary" aria-hidden="true" />
          {revealed ? (
            <a href={`tel:+91${phone}`} className="font-bold text-[#2B2118] underline-offset-2 hover:underline dark:text-white">
              +91 {phone.slice(0, 5)} {phone.slice(5)}
            </a>
          ) : (
            <span aria-label={`Phone number masked: ${centre.maskedPhone}`}>{centre.maskedPhone}</span>
          )}
        </p>
        <p className="text-[#5c4f42] dark:text-slate-300">
          <strong className="font-semibold text-[#2B2118] dark:text-gray-100">Class day &amp; time:</strong> please
          call or WhatsApp the guru to confirm.
        </p>
        <p className="text-[#5c4f42] dark:text-slate-300">
          <strong className="font-semibold text-[#2B2118] dark:text-gray-100">Ages 5–14</strong> — ask the guru
          which age groups run at this centre.
        </p>
      </div>

      <div className="mt-auto pt-5">
        {revealed ? (
          <div role="status" className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:+91${phone}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                <BsTelephoneFill aria-hidden="true" /> Call Guru
              </a>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#128c4a] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-600/25 transition hover:bg-[#0e7a3f]"
                >
                  <BsWhatsapp aria-hidden="true" /> WhatsApp
                </a>
              )}
            </div>
            <p className="text-xs text-muted dark:text-gray-400">
              For this child&apos;s Balvikas enquiry only, please. The number hides again in 60 seconds.
            </p>
          </div>
        ) : stage === "challenge" || stage === "loading" ? (
          <form onSubmit={verify} className="space-y-2.5 rounded-2xl border border-primary/25 bg-primary/5 p-3.5 dark:bg-[#C9A227]/10">
            <label htmlFor={`reveal-${centre.id}`} className="block text-sm font-semibold text-[#2B2118] dark:text-gray-100">
              <BsShieldLockFill className="mr-1.5 inline text-primary" aria-hidden="true" />
              Human check: what is {question}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id={`reveal-${centre.id}`}
                value={answer}
                onChange={(e) => setAnswer(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
                inputMode="numeric"
                autoComplete="off"
                required
                aria-label={`Answer for ${centre.area}: ${question}`}
                className="w-24 rounded-full border border-amber-900/15 bg-white px-4 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 dark:border-white/15 dark:bg-[#17120e] dark:text-white"
              />
              <button
                type="submit"
                disabled={stage === "loading" || !answer}
                className="min-h-[44px] rounded-full bg-primary px-5 py-2 text-sm font-bold text-white transition hover:bg-primary-dark disabled:opacity-60"
              >
                {stage === "loading" ? "Checking…" : "Show Number"}
              </button>
              <button
                type="button"
                onClick={startChallenge}
                className="min-h-[44px] rounded-full px-3 py-2 text-sm font-semibold text-primary-dark underline-offset-2 hover:underline dark:text-[#e0c46a]"
              >
                New question
              </button>
            </div>
            <p className="text-xs leading-relaxed text-muted dark:text-gray-400">
              This quick check stops bots from harvesting guru numbers in bulk.
            </p>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startChallenge}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:bg-primary-dark"
            >
              <BsShieldLockFill aria-hidden="true" /> Show Number
            </button>
            <button
              type="button"
              onClick={startChallenge}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-green-600/40 px-5 py-2.5 text-sm font-bold text-[#128c4a] transition hover:bg-green-600 hover:text-white dark:text-green-400"
            >
              <BsLockFill aria-hidden="true" className="text-xs" /> WhatsApp
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-2.5 text-sm font-medium text-red-600 dark:text-red-300">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <a
            href={centre.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-primary-dark underline-offset-2 hover:underline dark:text-[#e0c46a]"
          >
            <BsGeoAltFill aria-hidden="true" /> Get Directions
          </a>
          <span className="text-[11px] text-muted dark:text-gray-500">Numbers are only for Balvikas enquiries.</span>
        </div>
      </div>
    </article>
  );
}

/* ---------------- Enquiry form ---------------- */

function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const parentName = String(data.get("parentName") || "").trim();
    const rawPhone = String(data.get("phone") || "").replace(/\D/g, "");
    const phone = rawPhone.length === 12 && rawPhone.startsWith("91") ? rawPhone.slice(2) : rawPhone;
    const age = Number(data.get("childAge"));
    const centreId = String(data.get("centre") || "");
    const centre = BALVIKAS_CENTRES.find((c) => c.id === centreId);
    const message = String(data.get("message") || "").trim();
    if (data.get("_honey")) return; // bot filled the honeypot — silently drop
    if (!parentName) return setFormError("Please tell us your name.");
    if (!/^[6-9]\d{9}$/.test(phone)) return setFormError("Please enter a valid 10-digit mobile / WhatsApp number.");
    if (!Number.isInteger(age) || age < 5 || age > 14) return setFormError("Balvikas is for children aged 5–14. Please enter your child's age in years.");
    if (!centre) return setFormError("Please choose a preferred centre.");

    const subject = `Balvikas enquiry — ${centre.area}`;
    const payload: Record<string, string> = {
      name: parentName,
      email: "",
      phone,
      purpose: "Balvikas admission",
      subject,
      message: `Preferred centre: ${centre.area} (${centre.guru})\nChild's age: ${age} years\n\n${message}`,
      _honey: "",
    };
    setStatus("sending");
    try {
      try {
        const res = await fetch(tenantContactUrl(DEFAULT_SLUG), {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("catalyst unavailable");
      } catch {
        const fd = new FormData(form);
        fd.delete("_honey");
        fd.set("_subject", subject);
        fd.set("phone", phone);
        const res = await fetch(FORMSUBMIT_URL, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });
        if (!res.ok) throw new Error("formsubmit failed");
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const inputClass =
    "w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/35 dark:border-white/15 dark:bg-[#17120e] dark:text-gray-100";
  const labelClass = "mb-1.5 block text-sm font-semibold dark:text-gray-200";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-xl shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:p-8"
    >
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bv-parent-name" className={labelClass}>
            Your name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input id="bv-parent-name" name="parentName" type="text" required autoComplete="name" className={inputClass} placeholder="e.g. Priya Sharma" />
        </div>
        <div>
          <label htmlFor="bv-phone" className={labelClass}>
            Mobile / WhatsApp number <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input id="bv-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={inputClass} placeholder="98XXXXXXXX" />
        </div>
        <div>
          <label htmlFor="bv-age" className={labelClass}>
            Child&apos;s age (years) <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input id="bv-age" name="childAge" type="number" required min={5} max={14} inputMode="numeric" className={inputClass} placeholder="5–14" />
        </div>
        <div>
          <label htmlFor="bv-centre" className={labelClass}>
            Preferred centre <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <select id="bv-centre" name="centre" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Choose a centre
            </option>
            {BALVIKAS_CENTRES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.area} — {c.guru}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bv-message" className={labelClass}>
            Message (optional)
          </label>
          <textarea id="bv-message" name="message" rows={4} className={inputClass} placeholder="Anything the guru should know — preferred day, questions about the class…" />
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted dark:text-gray-400">
        Please share only the child&apos;s age — never the child&apos;s full name, school name, photo or date of
        birth. Your details are used only to contact you about Balvikas. We never sell or share your number.
      </p>
      {formError && (
        <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10 dark:text-red-300">
          {formError}
        </p>
      )}
      <div className="mt-5" role="status" aria-live="polite">
        {status === "sending" && <p className="mb-2 text-sm font-medium text-primary-dark dark:text-[#e0c46a]">Sending your enquiry…</p>}
        {status === "sent" && (
          <p className="mb-3 rounded-2xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:bg-green-500/10 dark:text-green-300">
            Thank you! Your enquiry has been sent. A Balvikas guru or Samithi volunteer will contact you on call or
            WhatsApp shortly.
          </p>
        )}
        {status === "error" && (
          <p className="mb-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10 dark:text-red-300">
            Something went wrong sending your enquiry. Please try again, or call the Samithi at {staticSiteConfig.phone}.
          </p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send Enquiry"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

export default function BalvikasExperience({ images }: { images: GalleryImageLite[] }) {
  const [filter, setFilter] = useState<(typeof BALVIKAS_FILTERS)[number]>("All Areas");
  const visible =
    filter === "All Areas" ? BALVIKAS_CENTRES : BALVIKAS_CENTRES.filter((c) => c.filterArea === filter);
  const centralPhoneDigits = staticSiteConfig.phone.replace(/\D/g, "").slice(-10);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-[#8a6d12] text-white">
        <Image
          src={asset("/assets/img/sssso-emblem-192.png")}
          alt=""
          aria-hidden="true"
          width={320}
          height={320}
          className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 object-contain opacity-20 sm:h-80 sm:w-80"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20 md:py-24">
          <Reveal>
            <div className="flex flex-wrap gap-2">
              {["100% Free", "Ages 5–14", `${BALVIKAS_CENTRES.length} Centres Near You`].map((b) => (
                <span
                  key={b}
                  className="rounded-full border border-white/35 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest backdrop-blur"
                >
                  {b}
                </span>
              ))}
            </div>
            <h1 className="mt-6 max-w-3xl font-display text-4xl font-black leading-[1.08] sm:text-5xl md:text-6xl">
              Sri Sathya Sai Balvikas
            </h1>
            <p className="mt-3 font-display text-xl italic text-amber-200 sm:text-2xl">
              Education in Human Values — Blossoming Human Excellence in Children
            </p>
            <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-white/85 sm:text-base">
              Balvikas is a free weekly values-education programme for children aged 5 to 14, run by the
              Valasaravakkam Samithi of the Sri Sathya Sai Seva Organisation. Through stories, group singing,
              prayer, silent sitting, games and activities, children learn to practise the five human values —
              Truth, Right Conduct, Peace, Love and Non-Violence — in daily life at home, in school and with
              friends. It is not tuition and not religious instruction for one faith; it is character-building
              education open to children of all backgrounds. Everything is completely free.
            </p>
            <p className="mt-4 text-lg font-bold text-amber-200">அனைத்தும் முற்றிலும் இலவசம்!</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#centres"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-bold text-primary-dark shadow-xl transition hover:-translate-y-0.5 hover:bg-amber-50"
              >
                Find a Centre Near You
              </a>
              <a
                href="#enquiry"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/45 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Talk to a Balvikas Guru
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What / benefits */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <SectionTitle
              title="What is Balvikas?"
              description="A joyful weekly class where children learn values through stories, songs and activities — never through lectures or exams."
            />
          </Reveal>
          <div className="grid gap-8 lg:grid-cols-12">
            <Reveal delay={80} className="lg:col-span-5">
              <div className="h-full rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-lg shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100">Simply explained, for parents</h2>
                <ul className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#5c4f42] dark:text-slate-300">
                  {[
                    "A weekly one-hour class led by trained Balvikas gurus (teachers) from the Samithi. Please confirm the class day and time with the guru of your centre.",
                    "Children learn through joy, not lectures: stories of great lives, value-based games, group singing and bhajans, prayer, silent sitting, group activities, and projects and seminars for older children.",
                    "Parents are welcome to observe a class and see the Education in Human Values programme themselves before enrolling.",
                    "No fees, no books to buy, no exams, no competition — every child is encouraged at their own pace.",
                  ].map((line) => (
                    <li key={line} className="flex gap-2.5">
                      <BsCheck2Circle className="mt-1 shrink-0 text-lg text-green-600 dark:text-green-400" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {BENEFITS.map((b, i) => (
                <Reveal key={b.title} delay={i * 60}>
                  <div className="group h-full rounded-3xl border border-amber-900/10 bg-white p-5 shadow-md shadow-amber-950/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl dark:border-white/10 dark:bg-[#211a14]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-lg text-white shadow-md shadow-primary/30 transition group-hover:scale-105">
                      {b.icon}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#2B2118] dark:text-gray-100">{b.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">{b.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={120}>
            <p className="mx-auto mt-8 max-w-3xl rounded-2xl bg-amber-50 px-5 py-4 text-center text-sm leading-relaxed text-[#7c4a03] dark:bg-amber-500/10 dark:text-amber-200">
              Balvikas supports school education — it builds the character and concentration that help children
              succeed in studies and life.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Age groups + values */}
      <section className="bg-surface py-14 dark:bg-[#211a14] sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <SectionTitle
              title="Age Groups"
              description="Children learn in three friendly groups, matched to their age and stage of understanding."
            />
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {AGE_GROUPS.map((g, i) => (
              <Reveal key={g.group} delay={i * 90}>
                <article className="h-full rounded-[2rem] border border-amber-900/10 bg-white p-6 text-center shadow-lg shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                  <p className="font-display text-5xl font-black text-primary/25 dark:text-primary/30">{i + 1}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100">{g.group}</h3>
                  <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    {g.ages}
                  </span>
                  <p className="mt-4 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">{g.text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100}>
            <h2 className="mt-16 text-center font-display text-3xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-4xl">
              The Five Human Values
            </h2>
            <div className="mx-auto mt-4 flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-[2px] w-12 rounded-full bg-gradient-to-r from-transparent to-[#C9A227]" />
              <span className="block h-2 w-2 rotate-45 rounded-[2px] bg-[#C9A227]" />
              <span className="h-[2px] w-12 rounded-full bg-gradient-to-l from-transparent to-[#C9A227]" />
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {HUMAN_VALUES.map((v, i) => (
              <Reveal key={v.name} delay={i * 70}>
                <article className="h-full overflow-hidden rounded-3xl border border-amber-900/10 bg-white shadow-md shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                  <div className={`h-2 ${v.bar}`} aria-hidden="true" />
                  <div className="p-5 text-center">
                    <h3 className="font-display text-lg font-bold leading-tight text-[#2B2118] dark:text-gray-100">{v.name}</h3>
                    <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-[#8a6d12] dark:text-amber-300">{v.sanskrit}</p>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#5c4f42] dark:text-slate-300">{v.line}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-12 rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-lg shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14] sm:p-8">
              <h3 className="text-center font-display text-2xl font-bold text-[#2B2118] dark:text-gray-100">
                How a Balvikas class works
              </h3>
              <ol className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                {CLASS_STEPS.map((step, i) => (
                  <li key={step} className="flex items-center gap-2.5">
                    <span className="rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-dark dark:bg-[#C9A227]/15 dark:text-[#f0d98a]">
                      {step}
                    </span>
                    {i < CLASS_STEPS.length - 1 && (
                      <span aria-hidden="true" className="text-[#C9A227]">
                        →
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Centres */}
      <section id="centres" className="scroll-mt-28 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <SectionTitle
              title="Find a Balvikas Centre Near You"
              description="Join our Balvikas centre located near you. Call or WhatsApp the guru to confirm the class day/time and enrol your child — everything is free."
            />
          </Reveal>

          <Reveal delay={80}>
            <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter centres by area">
              {BALVIKAS_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm font-bold transition ${
                    filter === f
                      ? "bg-primary text-white shadow-lg shadow-primary/30"
                      : "border border-amber-900/15 bg-white text-[#5c4f42] hover:border-primary/50 hover:text-primary-dark dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="mt-4 text-center text-sm font-semibold text-muted dark:text-gray-400">
              Showing {visible.length} of {BALVIKAS_CENTRES.length} centres
            </p>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((centre, i) => (
              <Reveal key={centre.id} delay={(i % 3) * 80}>
                <CentreCard centre={centre} index={BALVIKAS_CENTRES.indexOf(centre)} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={100}>
            <p className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2 text-center text-sm leading-relaxed text-muted dark:text-gray-400">
              <BsShieldLockFill className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                To protect our gurus&apos; privacy, full numbers appear only after a quick human check and hide
                again after 60 seconds. Numbers are shared only for Balvikas enquiries — please do not use them
                for marketing.
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* How to join + enquiry */}
      <section className="bg-surface py-14 dark:bg-[#211a14] sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <SectionTitle
              title="How to Join"
              description="Four simple steps — and the first class is a free trial where parents are welcome to observe and watch."
            />
          </Reveal>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Choose your centre", text: "Pick the Balvikas centre nearest your home from the seven centres above." },
              { title: "Call or WhatsApp the guru", text: "Say Vanakkam, ask about the class day and time, and book your visit." },
              { title: "Come for a free trial class", text: "Bring your child along — parents may sit in and observe the full class." },
              { title: "Enrol free, attend weekly", text: "That is it. Your child joins their age group and learns with friends every week." },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 80}>
                <li className="h-full rounded-3xl border border-amber-900/10 bg-white p-6 shadow-md shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark font-display text-xl font-bold text-white shadow-md shadow-primary/30">
                    {i + 1}
                  </span>
                  <h3 className="mt-3.5 font-display text-lg font-bold text-[#2B2118] dark:text-gray-100">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>

          <div id="enquiry" className="mt-14 grid scroll-mt-28 gap-8 lg:grid-cols-12">
            <Reveal delay={80} className="lg:col-span-5">
              <div className="h-full rounded-[2rem] bg-gradient-to-br from-primary-dark via-primary to-[#8a6d12] p-6 text-white shadow-xl shadow-primary/25 sm:p-8">
                <h2 className="font-display text-3xl font-bold leading-tight">Prefer we contact you?</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-white/85">
                  Send this short enquiry and the Samithi will pass it to the right guru. This is the safest way
                  to reach us — gurus&apos; personal numbers stay private.
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-white/90">
                  {[
                    "You share your number with us — we never publish it.",
                    "We only ask for your child's age, never their name, school, photo or date of birth.",
                    "Your details are used only to contact you about Balvikas. We never sell or share your number.",
                  ].map((line) => (
                    <li key={line} className="flex gap-2.5">
                      <BsCheck2Circle className="mt-0.5 shrink-0 text-lg text-amber-300" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-2xl border border-white/25 bg-white/10 p-4 text-sm backdrop-blur">
                  <p className="font-semibold">Prefer to talk first?</p>
                  <a href={`tel:+91${centralPhoneDigits}`} className="mt-1 inline-block font-bold text-amber-200 underline-offset-2 hover:underline">
                    Call the Samithi: {staticSiteConfig.phone}
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={160} className="lg:col-span-7">
              <EnquiryForm />
            </Reveal>
          </div>
        </div>
      </section>

      {/* For parents + FAQ */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <SectionTitle
              title="For Parents"
              description="Everything about Balvikas is run openly, by volunteers of the Sri Sathya Sai Seva Organisation."
            />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Completely free", text: "Run entirely by volunteer gurus of the Samithi. No fees — ever." },
              { title: "Parents welcome", text: "Attend or observe a class, and practise the same values at home with your child." },
              { title: "Open to all", text: "Children of all religions and backgrounds are warmly welcome." },
              { title: "A safe, known place", text: "Classes are held at homes and temple premises known to the Samithi, led by the named gurus listed above." },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 70}>
                <div className="h-full rounded-3xl border border-amber-900/10 bg-white p-5 shadow-md shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                  <BsCheck2Circle className="text-2xl text-green-600 dark:text-green-400" aria-hidden="true" />
                  <h3 className="mt-2.5 font-display text-lg font-bold text-[#2B2118] dark:text-gray-100">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-muted dark:text-gray-400">
            What to bring: children are encouraged to arrive a few minutes early with a small notebook and pencil —
            please confirm details with your centre guru.
          </p>

          <Reveal delay={100}>
            <h2 className="mt-16 text-center font-display text-3xl font-bold text-[#2B2118] dark:text-gray-100 sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </Reveal>
          <div className="mx-auto mt-8 grid max-w-5xl gap-3 lg:grid-cols-2">
            {FAQS.map((f, i) => (
              <Reveal key={f.q} delay={(i % 2) * 70}>
                <details className="group h-full rounded-3xl border border-amber-900/10 bg-white px-5 py-4 shadow-md shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-[17px] font-bold text-[#2B2118] outline-none [&::-webkit-details-marker]:hidden dark:text-gray-100">
                    {f.q}
                    <span aria-hidden="true" className="shrink-0 text-[#C9A227] transition-transform duration-300 group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5c4f42] dark:text-slate-300">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery strip (no download buttons for children's photos) */}
      {images.length > 0 && (
        <section className="bg-surface py-14 dark:bg-[#211a14] sm:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <Reveal>
              <SectionTitle
                title="Balvikas Moments"
                description="Glimpses of Balvikas classes, celebrations and seva by our children and gurus."
              />
            </Reveal>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img, i) => (
                <Reveal key={`${img.src}-${i}`} delay={i * 70}>
                  <figure className="overflow-hidden rounded-[1.75rem] border border-amber-900/10 bg-white shadow-lg shadow-amber-950/5 dark:border-white/10 dark:bg-[#211a14]">
                    <div className="relative aspect-[4/3] w-full bg-slate-200 dark:bg-slate-700">
                      <Image
                        src={img.src}
                        alt={`${img.title}${img.description ? ` – ${img.description}` : ""}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="px-4 py-3.5">
                      <p className="font-display text-base font-bold text-[#2B2118] dark:text-gray-100">{img.title}</p>
                      <p className="mt-0.5 text-xs text-muted dark:text-gray-400">{img.description}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <div className="mt-9 text-center">
              <Link
                href="/gallery/balvikas"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary-dark"
              >
                See Balvikas Gallery
                <BsChevronRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Closing CTA */}
      <section className="px-4 pb-16 pt-4 sm:pb-20">
        <Reveal>
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-dark via-primary to-[#8a6d12] px-6 py-12 text-center text-white shadow-2xl shadow-primary/25 sm:px-10">
            <Image
              src={asset("/assets/img/sssso-emblem-192.png")}
              alt=""
              aria-hidden="true"
              width={220}
              height={220}
              className="pointer-events-none absolute -left-8 -top-10 h-52 w-52 object-contain opacity-15"
            />
            <div className="relative">
              <h2 className="font-display text-3xl font-black leading-tight sm:text-4xl">
                Give your child the gift of values.
              </h2>
              <p className="mt-3 text-lg font-bold text-amber-200">அனைத்தும் முற்றிலும் இலவசம்!</p>
              <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed text-white/85">
                Everything is completely free. Find your nearest centre — or send an enquiry and we will call you.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#centres"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-bold text-primary-dark shadow-xl transition hover:-translate-y-0.5 hover:bg-amber-50"
                >
                  Find a Centre Near You
                </a>
                <a
                  href={`tel:+91${centralPhoneDigits}`}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/45 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Call the Samithi
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
