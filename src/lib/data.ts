/**
 * Asset base URL. Empty = serve from local /public (current behavior).
 * Set NEXT_PUBLIC_ASSET_BASE=https://samithi-assets-development.zohostratus.in
 * after uploading public/assets to the Catalyst Stratus bucket — all image
 * helpers below switch origin automatically. No other code changes needed.
 */
export const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "";

export const asset = (p: string) => encodeURI(ASSET_BASE + p);

const ADDRESS =
  "17, Chintamani Vinayagar Koil St, Alwartirunagar, Chennai, Tamil Nadu 600087";

export const siteConfig = {
  name: "Valasaravakkam Samithi",
  shortName: "SSSSO",
  orgName: "Sri Sathya Sai Seva Organisation",
  zone: "Chennai Metro West",
  tagline: "Love All, Serve All. Help Ever, Hurt Never.",
  email: "valasaravakkamsamithi1@gmail.com",
  phone: "+91 9087951742",
  address: ADDRESS,
  // The public group invite is no longer published: anyone on the internet
  // could join. Visitors now ask to join through the contact form. To restore
  // the direct invite, set whatsapp back to whatsappGroup.
  whatsappGroup: "https://chat.whatsapp.com/FRGkXU2sH6X2AlEqkrvtlP",
  whatsapp: "/#contact",
  youtube: "https://www.youtube.com/@valasaravakkamsamithi9258",
  // Plain-place pin on the printed address (no API key needed). The old
  // `maps?q=…&output=embed` URL now 301-redirects with
  // `X-Frame-Options: SAMEORIGIN`, which browsers refuse to frame, so the
  // direct embed endpoint is used instead. The old embed was a Street View
  // panorama labelled with a different street, which made the map look like
  // the Samithi was somewhere else.
  mapsEmbed: `https://www.google.com/maps/embed?pb=!1m2!2m1!1s${encodeURIComponent(ADDRESS)}`,
  mapsDirections: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS)}`,
};

/**
 * Legacy CMS values may still hold the old `maps?q=…&output=embed` URL, which
 * is no longer framable. Rewrite it to the equivalent direct embed URL.
 */
export function normalizeMapsEmbed(url: string): string {
  const m = url.match(/^https?:\/\/(?:www\.|maps\.)google\.com\/maps\?(?:[^#]*&)?q=([^&]+)/);
  if (!m) return url;
  let q = m[1];
  try {
    q = encodeURIComponent(decodeURIComponent(q));
  } catch {
    // Keep the raw query if it is not valid percent-encoding.
  }
  return `https://www.google.com/maps/embed?pb=!1m2!2m1!1s${q}`;
}

// Absolute-hash hrefs (/#section) so the same nav works from every route —
// bare #section links do nothing on /gallery etc.
export const navLinks = [
  { label: "Home", href: "/#hero", icon: "bi-house" },
  { label: "Events", href: "/#upcoming-events", icon: "bi-file-earmark-text" },
  { label: "Activities", href: "/#services", icon: "bi-hdd-stack" },
  { label: "Balvikas", href: "/balvikas", icon: "bi-mortarboard" },
  { label: "About", href: "/#about", icon: "bi-person" },
  { label: "Gallery", href: "/gallery", icon: "bi-images" },
  { label: "Contact", href: "/#contact", icon: "bi-envelope" },
];

export const socialLinks = [
  { label: "Facebook", icon: "bi-facebook", href: "https://www.facebook.com/SSSSOCMW/", color: "text-[#1a6ab0]" },
  { label: "Instagram", icon: "bi-instagram", href: "https://www.instagram.com/sssso_tn/", color: "text-[#f262d8]" },
  { label: "YouTube", icon: "fab-youtube", href: siteConfig.youtube, color: "text-[#ef0000]" },
];

export const stats = [
  { icon: "bi-emoji-smile", value: 132, label: "Total Members", suffix: "in our Samithi" },
  { icon: "bi-journal-richtext", value: 56, label: "Balvikas Children", suffix: "attending weekly classes" },
  { icon: "bi-house", value: 7, label: "Balvikas Centres", suffix: "across Valasaravakkam" },
  { icon: "bi-people", value: 20, label: "Youth", suffix: "active youth members" },
];

// Participation-percentage bars were removed: the numbers had no period,
// definition or source and read as template filler. The Activities section
// hides itself when this list is empty.
export const activityLevels: { name: string; value: number }[] = [];

export type UpcomingEvent = {
  title: string;
  /** ISO start, e.g. "2026-07-04T17:30:00+05:30". Events without one are hidden. */
  startsAt?: string;
  /** ISO end (optional). Used for expiry and the "until" label. */
  endsAt?: string;
  /** Short display label, e.g. "Sat 4 Jul, 5:30 PM". */
  date?: string;
  description?: string;
  location?: string;
  address?: string;
  mapsUrl?: string;
  contact?: string;
  image?: string;
};

/**
 * Auto-expiry: a past event can never be shown as "upcoming" again. Both the
 * homepage and the chat assistant read the same filtered list, so they cannot
 * disagree. Undated entries are hidden too — an event you cannot date is not
 * an upcoming event, and this is what let a July 2025 festival stay on the
 * site for 17 months.
 */
export function isUpcomingEvent(event: UpcomingEvent, now: number = Date.now()): boolean {
  const raw = event.endsAt || event.startsAt;
  if (!raw) return false;
  const t = new Date(raw).getTime();
  return !Number.isNaN(t) && t >= now;
}

export function upcomingOnly(events: UpcomingEvent[], now: number = Date.now()): UpcomingEvent[] {
  const startOf = (e: UpcomingEvent) => new Date(e.startsAt || e.endsAt || 0).getTime();
  return events
    .filter((e) => isUpcomingEvent(e, now))
    .sort((a, b) => startOf(a) - startOf(b)); // soonest first
}

/**
 * Archive of past programmes. They are kept for reference but are filtered out
 * of the site automatically once their end date passes. Add new events with
 * startsAt/endsAt (and the admin CMS fields of the same name).
 */
export const upcomingEvents: UpcomingEvent[] = [
  {
    title: "Sri Sathya Sai Ratha Mahotsavam – Valasaravakkam Samithi",
    startsAt: "2025-07-04T17:30:00+05:30",
    endsAt: "2025-07-06T21:00:00+05:30",
    description:
      "Three days of divine celebrations with bhajans, Balvikas performances, poojas, cultural events, and the sacred Ratha Yatra.",
    image: asset("/assets/img/ratha-mahotsavam-bg.png"),
  },
  {
    title: "Ratha Mahotsavam – Day 1",
    startsAt: "2025-07-04T17:30:00+05:30",
    date: "Fri 4 Jul, 5:30 PM",
    location: "Valasaravakkam Samithi",
    address: ADDRESS,
    mapsUrl: "https://maps.app.goo.gl/8KXq7uX8tu13MUPb7",
    description: "Ashtottaram, bhajans, Balvikas programs and Narayana Seva.",
  },
  {
    title: "Ratha Mahotsavam – Day 2",
    startsAt: "2025-07-05T07:00:00+05:30",
    date: "Sat 5 Jul, 7:00 AM",
    location: "Gangaiamman Temple",
    mapsUrl: "https://maps.app.goo.gl/oUpremDC6Yke7zAT8",
    description:
      "Procession, Mangala Vadhyam, Sahasranamam, Vilakku Pooja, bhajans, Maha Mangala Aarathi and Narayana Seva.",
  },
  {
    title: "Ratha Mahotsavam – Day 3",
    startsAt: "2025-07-06T05:30:00+05:30",
    date: "Sun 6 Jul, 5:30 AM",
    location: "Valasaravakkam Samithi",
    address: ADDRESS,
    mapsUrl: "https://maps.app.goo.gl/8KXq7uX8tu13MUPb7",
    description:
      "Ratham procession, Mangala Vadhyam, Balvikas cultural program, bhajans, Maha Mangala Aarathi and Narayana Seva.",
  },
];

export type ServiceSchedule = {
  kind: "weekly" | "nth-weekday" | "monthly-day" | "last-weekday";
  /** 0 = Sunday … 6 = Saturday (weekly / nth-weekday / last-weekday). */
  weekday?: number;
  /** Occurrence in the month for nth-weekday: 1 = first … 4 = fourth. */
  nth?: number;
  /** Day of month for monthly-day. */
  day?: number;
  /** Display time, or "[CONFIRM time]" when the Samithi has not confirmed it. */
  time?: string;
  /** Display venue, or "[CONFIRM venue]". */
  venue?: string;
};

export type Service = {
  icon: string;
  title: string;
  description: string;
  schedule?: ServiceSchedule;
};

// Order here is the order of the activity cards on the homepage.
export const services: Service[] = [
  {
    icon: "fa-drum",
    title: "Bhajans",
    description:
      "Bhajans are held every Saturday from 5:30 to 7:00 PM at the Samithi (17, Chintamani Vinayagar Koil St, Alwartirunagar). Devotees gather to offer soulful singing at the Divine Lotus Feet. No singing experience is needed — sit, listen, and join the refrain. All are welcome.",
    schedule: {
      kind: "weekly",
      weekday: 6,
      time: "5:30 – 7:00 PM",
      venue: "Samithi, Alwartirunagar",
    },
  },
  {
    icon: "fa-users",
    title: "Balvikas",
    description:
      "Balvikas classes are held every Sunday for one hour. Children learn through stories, bhajans, slokas and value-based activities that build character, devotion and discipline. Classes run at seven centres across Valasaravakkam, Alwarthirunagar, West KK Nagar and Virugambakkam. Call +91 9087951742 or send an enquiry to enrol your child and confirm your nearest centre's start time.",
    schedule: {
      kind: "weekly",
      weekday: 0,
      time: "1 hour · [CONFIRM start time]",
      venue: "7 centres (see Balvikas page)",
    },
  },
  {
    icon: "fa-book-open",
    title: "Study Circle",
    description:
      "Study Circle is held on the 3rd Saturday from 5:30 to 7:00 PM at the Samithi. Devotees discuss Swami's teachings and explore their deeper meaning through reflection, learning and shared wisdom. Because it shares the regular bhajan slot, please contact us to confirm that evening's venue.",
    schedule: {
      kind: "nth-weekday",
      nth: 3,
      weekday: 6,
      time: "5:30 – 7:00 PM",
      venue: "Samithi [CONFIRM venue]",
    },
  },
  {
    icon: "fa-om",
    title: "Temple Cleaning",
    description:
      "Temple cleaning seva is held every 3rd Sunday from 9:00 to 11:00 AM. Devotees join hands to lovingly clean and sanctify temple premises in our neighbourhood (Ramar Temple and Shiva Temple have both been served). It is a humble offering of service, purity, and gratitude to Swami. All are welcome.",
    schedule: {
      kind: "nth-weekday",
      nth: 3,
      weekday: 0,
      time: "9:00 – 11:00 AM",
      venue: "Temple premises [CONFIRM temple]",
    },
  },
  {
    icon: "fa-utensils",
    title: "Narayana Seva",
    description:
      "Narayana Seva is offered on the 20th of every month. Volunteers gather at the Samithi to cook and pack food, which is distributed to the needy and hungry in nearby areas. It is not just feeding the body — it is feeding the soul through selfless service. Call us to volunteer or contribute.",
    schedule: {
      kind: "monthly-day",
      day: 20,
      time: "[CONFIRM time]",
      venue: "Samithi, Alwartirunagar",
    },
  },
  {
    icon: "fa-bag-shopping",
    title: "Sai Protein",
    description:
      "Sai Protein is packed on the last Thursday of every month. Nutritious packets are prepared with love and distributed to pregnant women and TB patients at Chinna Porur Government Hospital. Each packet carries Swami's blessings, care and compassion. Call us to join the packing or distribution.",
    schedule: {
      kind: "last-weekday",
      weekday: 4,
      time: "[CONFIRM time]",
      venue: "Samithi (packing) · Chinna Porur Govt Hospital (distribution)",
    },
  },
];

export type Coordinator = {
  name: string;
  role: string;
  image: string;
  description: string;
};

export const coordinators: Coordinator[] = [
  {
    name: "Anand N S",
    role: "Convenor",
    image: "",
    description:
      "The Convenor leads the Samithi with devotion, humility, and discipline, upholding Baba's teachings. He coordinates all seva, spiritual, and educational activities with unity and love. He acts as a bridge between members and the higher organisation. Maintaining records and encouraging participation in every wing is part of this sacred duty.",
  },
  {
    name: "Venkata Narayana",
    role: "Gents Service & IT Coordinator",
    image: asset("/assets/img/testimonials/testimonials-2.jpg"),
    description:
      "The Service Coordinator plans and organises seva activities with dedication and discipline — Narayana Seva, Sai Protein, temple cleaning, and community outreach. He also manages the Samithi's digital needs: the website, communication platforms, documentation and media. He inspires volunteers to serve with love and keeps service records up to date.",
  },
  {
    name: "Hari Haran",
    role: "Gents Youth Coordinator",
    image: asset("/assets/img/testimonials/hari.jpg"),
    description:
      "The Gents Youth Coordinator guides Sai youth in spiritual, service, and leadership activities. He inspires young minds to live Baba's message through discipline, seva, and devotion, and organises youth satsangs, service projects, and training sessions. His focus is character, unity, and commitment among the younger generation.",
  },
  {
    name: "Meenakshi",
    role: "Mahilas Service Coordinator",
    image: "",
    description:
      "The Mahilas Service Coordinator organises the women's seva activities with dedication and discipline. She coordinates Narayana Seva, Sai Protein packing, and community outreach, inspiring volunteers to serve with love, humility, and unity. She also documents and reports each service activity.",
  },
  {
    name: "Selvakani",
    role: "Mahilas Youth Coordinator",
    image: "",
    description:
      "The Mahilas Youth Coordinator guides young women in spiritual, service, and leadership activities. She encourages them to live Baba's message through discipline, seva, and devotion, and organises youth satsangs, service projects, and training sessions. Her focus is character, unity, and commitment among the younger generation.",
  },
  {
    name: "Rajeshwari",
    role: "Mahilas Spiritual Coordinator",
    image: "",
    description:
      "The Mahilas Spiritual Coordinator leads devotional activities for women members — bhajans, study circles, and japa sessions. She nurtures spiritual growth through regular satsangs and scriptural study, and aligns programs with Bhagawan's teachings and calendar. Inspiring inner transformation through collective prayer and devotion is her core mission.",
  },
  {
    name: "Rajesh",
    role: "Gents Spiritual Coordinator",
    image: "",
    description:
      "The Gents Spiritual Coordinator guides the men's devotional activities, including bhajans, study circles, and japa sessions. He supports members' spiritual growth through satsangs and scriptural study, and helps keep programs in line with Bhagawan's teachings and calendar. His aim is inner transformation through collective prayer and devotion.",
  },
];

export type GalleryImage = {
  src: string;
  title: string;
  description: string;
};

export type GalleryCategory = {
  slug: string;
  label: string;
  icon: string;
  description: string;
  images: GalleryImage[];
};

const img = (path: string) => asset(path);

export const galleryCategories: GalleryCategory[] = [
  {
    slug: "balvikas",
    label: "Balvikas",
    icon: "fa-children",
    description:
      "Spiritual education for children — stories, bhajans, slokas and value-based activities that build character.",
    images: [
      {
        src: img("/assets/img/gallery/balvikas/balvikas1.jpg"),
        title: "Balvikas class",
        description: "Balvikas class at the center in Ramar Temple",
      },
      {
        src: img("/assets/img/gallery/balvikas/balvikas2.jpg"),
        title: "Saptaham",
        description: "Sai Saptaham by past Balvikas students",
      },
      {
        src: img("/assets/img/gallery/balvikas/balvikas3.jpg"),
        title: "Narayana seva",
        description: "Narayana seva by Balvikas children",
      },
      {
        src: img("/assets/img/gallery/balvikas/summer-camp.jpg"),
        title: "Summer camp",
        description: "Summer camp at Venkateswara school",
      },
      {
        src: img("/assets/img/gallery/balvikas/navarathri.jpg"),
        title: "Navarathri celebration",
        description: "Navarathri celebration by Balvikas children",
      },
    ],
  },
  {
    slug: "temple-cleaning",
    label: "Temple Cleaning",
    icon: "fa-broom",
    description:
      "Devotees join hands every 3rd Sunday to lovingly clean and sanctify temple premises.",
    images: [
      {
        src: img("/assets/img/gallery/balvikas/balvikas4.jpg"),
        title: "Temple cleaning at Ramar Temple",
        description: "3rd Sunday seva at Ramar Temple",
      },
      {
        src: img("/assets/img/gallery/balvikas/balvikas5.jpg"),
        title: "Temple cleaning at Shiva Temple",
        description: "3rd Sunday seva at Shiva Temple",
      },
    ],
  },
  {
    slug: "bhajans",
    label: "Bhajans",
    icon: "fa-drum",
    description:
      "Weekly devotional singing and satsangs filled with peace, love and spiritual energy.",
    images: [
      {
        src: img("/assets/img/gallery/balvikas/bhajans.jpg"),
        title: "Special bhajans",
        description: "Special bhajans by Sai members",
      },
    ],
  },
  {
    slug: "other",
    label: "Other Services",
    icon: "fa-hand-holding-heart",
    description:
      "Community outreach and celebration moments — Nagarsankirtan, festivals, Sai Protein packing and seva in action.",
    images: [
      {
        src: img("/assets/img/gallery/balvikas/christmas.jpg"),
        title: "Christmas celebration",
        description: "Christmas celebrations at the Samithi",
      },
      {
        src: img("/assets/img/gallery/balvikas/nagarsankirtan.jpg"),
        title: "Nagarsankirtan",
        description: "Nagarsankirtan during Margazhi",
      },
      {
        src: img("/assets/img/gallery/balvikas/buttermilk.jpg"),
        title: "Buttermilk seva",
        description: "Buttermilk seva distributed in May",
      },
      {
        src: img("/assets/img/gallery/other/sai-protein.jpg"),
        title: "Sai Protein packing",
        description: "Nutritious packets packed with love for pregnant women and TB patients",
      },
    ],
  },
];

export const homeGalleryImages: GalleryImage[] = [
  {
    src: img("/assets/img/gallery/balvikas/balvikas1.jpg"),
    title: "Balvikas",
    description: "Balvikas class at the center in Ramar Temple",
  },
  {
    src: img("/assets/img/gallery/balvikas/summer-camp.jpg"),
    title: "Summer Camp",
    description: "Summer camp at Venkateswara school",
  },
  {
    src: img("/assets/img/gallery/balvikas/navarathri.jpg"),
    title: "Navarathri celebration",
    description: "Navarathri celebration by Balvikas children",
  },
];

export const aboutSections = [
  {
    heading: "Core Activities of the Samithi",
    items: [
      {
        strong: "Bhajans and Study Circles:",
        text: " weekly devotional singing and satsangs.",
      },
      {
        strong: "Service Projects:",
        text: " Annadanam (free food distribution), Narayana Seva, Sai Protein and temple cleaning.",
      },
      {
        strong: "Balvikas:",
        text: " spiritual education for children to cultivate character and values.",
      },
      {
        strong: "Youth Seva:",
        text: " involvement of Sai youth in service, leadership, and social transformation initiatives.",
      },
      {
        strong: "Festival Celebrations:",
        text: " spiritual celebrations including Gurupoornima, Swami's Birthday, and Mahashivaratri.",
      },
    ],
  },
];
