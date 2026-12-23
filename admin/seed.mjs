import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");

const seed = {
  siteconfig: {
    siteConfig: {
      name: "Valasaravakkam Samithi",
      shortName: "SSSSO",
      orgName: "Sri Sathya Sai Seva Organisation",
      zone: "Chennai Metro West",
      tagline: "Love All, Serve All. Help Ever, Hurt Never.",
      email: "valasaravakkamsamithi1@gmail.com",
      phone: "+91 9087951742",
      address:
        "17, Chintamani Vinayagar Koil St, Alwartirunagar, Chennai, Tamil Nadu 600087",
      whatsapp: "https://chat.whatsapp.com/FRGkXU2sH6X2AlEqkrvtlP",
      youtube: "https://www.youtube.com/@valasaravakkamsamithi9258",
      mapsEmbed:
        "https://www.google.com/maps/embed?pb=!1m2!2m1!1s17%2C%20Chintamani%20Vinayagar%20Koil%20St%2C%20Alwartirunagar%2C%20Chennai%2C%20Tamil%20Nadu%20600087",
    },
    socialLinks: [
      { label: "Twitter", icon: "bi-twitter-x", href: "#", color: "text-white" },
      { label: "Facebook", icon: "bi-facebook", href: "https://www.facebook.com/SSSSOCMW/", color: "text-[#1a6ab0]" },
      { label: "Instagram", icon: "bi-instagram", href: "https://www.instagram.com/sssso_tn/", color: "text-[#f262d8]" },
      { label: "YouTube", icon: "fab-youtube", href: "https://www.youtube.com/@valasaravakkamsamithi9258", color: "text-[#ef0000]" },
    ],
  },
  stats: [
    { icon: "bi-emoji-smile", value: 132, label: "Total Members", suffix: "In our samithi" },
    { icon: "bi-journal-richtext", value: 56, label: "Balvikas Children", suffix: "In our samithi" },
    { icon: "bi-house", value: 6, label: "Balvikas Centers", suffix: "in valasaravakkam" },
    { icon: "bi-people", value: 20, label: "Youth", suffix: "members in samithi" },
  ],
  activities: [
    { name: "Service", value: 100 },
    { name: "Bhajans", value: 90 },
    { name: "Temple Cleaning", value: 75 },
    { name: "Balvikas", value: 80 },
    { name: "Sai Protein", value: 90 },
    { name: "Other Programs", value: 85 },
  ],
  events: [
    {
      title: "Sri Sathya Sai Ratha Mahotsavam – Valasaravakkam Samithi",
      date: "Save the Date",
      description:
        "Join us for 3 days of divine celebrations with bhajans, Balvikas performances, poojas, cultural events, and the sacred Ratha Yatra!",
    },
    {
      title: "July 4 (Fri, 5:30 PM onwards)",
      date: "Day 1",
      location: "Valasaravakkam Samithi",
      mapsUrl: "https://maps.app.goo.gl/8KXq7uX8tu13MUPb7",
      description: "Ashtotram, Bhajans, Balvikas Programs, and Narayana Seva.",
    },
    {
      title: "July 5 (Sat, 7:00 AM onwards)",
      date: "Day 2",
      location: "Kankaiaman Temple",
      mapsUrl: "https://maps.app.goo.gl/oUpremDC6Yke7zAT8",
      description:
        "Procession, Mangala Vadhyam, Sahasranamam, Vilakku Pooja, Bhajans, Maha Mangala Aarathi & Narayana Seva.",
    },
    {
      title: "July 6 (Sun, 5:30 AM onwards)",
      date: "Day 3",
      location: "Valasaravakkam Samithi",
      mapsUrl: "https://maps.app.goo.gl/8KXq7uX8tu13MUPb7",
      description:
        "Ratham Procession, Mangala Vadhyam, Balvikas Cultural Program, Bhajans, Maha Mangala Aarathi & Narayana Seva.",
    },
  ],
  services: [
    {
      icon: "fa-drum",
      title: "Bhajans",
      description:
        "Bhajans are held every Saturday from 5:30 to 7:00 PM in the Samithi. Devotees gather to offer soulful singing at the Divine Lotus Feet. The atmosphere fills with peace, love, and spiritual energy. All are welcome to join this weekly satsang with Swami's grace.",
      schedule: { kind: "weekly", weekday: 6, time: "5:30 – 7:00 PM", venue: "Samithi, Alwartirunagar" },
    },
    {
      icon: "fa-users",
      title: "Balvikas",
      description:
        "Balvikas classes are held every Sunday for 1 hour with love and care. Children engage in stories, bhajans, slokas, and value-based activities. These sessions build character, devotion, and discipline. It's a joyful journey that brings them closer to Swami each week.",
      schedule: { kind: "weekly", weekday: 0, time: "1 hour · [CONFIRM start time]", venue: "7 centres (see Balvikas page)" },
    },
    {
      icon: "fa-book-open",
      title: "Study Circle",
      description:
        "Study Circle is held every 3rd Saturday from 5:30 to 7:00 PM in the Samithi. Devotees gather to discuss Swami's teachings and explore their deeper meaning. It's a space for reflection, learning, and spiritual growth through shared wisdom. Together, we walk the path of truth, guided by Sai's divine message.",
      schedule: { kind: "nth-weekday", nth: 3, weekday: 6, time: "5:30 – 7:00 PM", venue: "Samithi [CONFIRM venue]" },
    },
    {
      icon: "fa-om",
      title: "Temple Cleaning",
      description:
        "Temple cleaning Seva is held every 3rd Sunday from 9:00 to 11:00 AM. Devotees join hands to lovingly clean and sanctify the Samithi premises. It's a humble offering of service, purity, and gratitude to Swami. All are welcome to participate in this act of devotion and unity.",
      schedule: { kind: "nth-weekday", nth: 3, weekday: 0, time: "9:00 – 11:00 AM", venue: "Temple premises [CONFIRM temple]" },
    },
    {
      icon: "fa-utensils",
      title: "Narayana Seva",
      description:
        "Every 20th of the month, we offer Narayana Seva with love and devotion. Freshly cooked food is distributed to the needy and hungry in nearby areas. It's not just feeding the body—it's feeding the soul through selfless service. This act of love reflects Swami's message: 'Love All, Serve All.'",
      schedule: { kind: "monthly-day", day: 20, time: "[CONFIRM time]", venue: "Samithi, Alwartirunagar" },
    },
    {
      icon: "fa-bag-shopping",
      title: "Sai Protein",
      description:
        "Every last Thursday of the month, Sai Protein is packed with love by devotees. These nutritious packets are offered to pregnant women and TB patients. They are distributed at Chinna Porur Government Hospital as part of our monthly seva. Each packet carries Swami's blessings, care, and compassion.",
      schedule: { kind: "last-weekday", weekday: 4, time: "[CONFIRM time]", venue: "Samithi (packing) · Chinna Porur Govt Hospital (distribution)" },
    },
  ],
  coordinators: [
    {
      name: "Anand N S",
      role: "Convenor",
      image: "/assets/img/testimonials/download.jpeg",
      description:
        "The Convenor leads the Samithi with devotion, humility, and discipline, upholding Baba's teachings. He coordinate all seva, spiritual, and educational activities with unity and love. He act as a bridge between members and higher organizational levels. Maintaining records and encouraging participation in all wings is part of their sacred duty.",
    },
    {
      name: "Venkata Narayana",
      role: "Gents Service Co-ordinator",
      image: "/assets/img/testimonials/testimonials-2.jpg",
      description:
        "The Service Coordinator plans and organizes all seva activities with dedication and discipline. They ensure regular Narayana Seva, medical camps, environmental efforts, and community outreach. They inspire volunteers to serve with love, humility, and unity. Documentation and reporting of service activities is also their key responsibility.",
    },
    {
      name: "Hari Haran",
      role: "Gents Youth Co-ordinator",
      image: "/assets/img/testimonials/hari.jpg",
      description:
        "The Youth Coordinator guides Sai youth in spiritual, service, and leadership activities. They inspire young minds to live Baba's message through discipline, seva, and devotion. They organize youth satsangs, service projects, and training sessions. Their focus is to build character, unity, and commitment among the younger generation.",
    },
    {
      name: "Venkata Narayana",
      role: "IT Co-ordinator",
      image: "/assets/img/testimonials/testimonials-2.jpg",
      description:
        "The IT Coordinator manages all digital and technical needs of the Samithi. They maintain websites, communication platforms, and support online seva initiatives. They help document activities, design media, and streamline event coordination. Bridging technology and seva, they enable efficient and inspired service delivery.",
    },
    {
      name: "Meenakshi",
      role: "Mahilas Service Co-ordinator",
      image: "/assets/img/testimonials/download.jpeg",
      description:
        "The Service Coordinator plans and organizes all seva activities with dedication and discipline. They ensure regular Narayana Seva, medical camps, environmental efforts, and community outreach. They inspire volunteers to serve with love, humility, and unity. Documentation and reporting of service activities is also their key responsibility.",
    },
    {
      name: "Selvakani",
      role: "Mahilas Youth Co-ordinator",
      image: "/assets/img/testimonials/download.jpeg",
      description:
        "The Youth Coordinator guides Sai youth in spiritual, service, and leadership activities. They inspire young minds to live Baba's message through discipline, seva, and devotion. They organize youth satsangs, service projects, and training sessions. Their focus is to build character, unity, and commitment among the younger generation.",
    },
    {
      name: "Rajeshwari",
      role: "Mahilas Spiritual Co-ordinator",
      image: "/assets/img/testimonials/download.jpeg",
      description:
        "The Spiritual Coordinator leads all devotional activities like bhajans, study circles, and japa sessions. They nurture the spiritual growth of members through regular satsangs and scriptural study. They ensure all programs align with Bhagawan's teachings and calendar. Inspiring inner transformation through collective prayer and devotion is their core mission.",
    },
    {
      name: "Rajesh",
      role: "Gents spiritual Co-ordinator",
      image: "/assets/img/testimonials/download.jpeg",
      description:
        "The Spiritual Coordinator leads all devotional activities like bhajans, study circles, and japa sessions. They nurture the spiritual growth of members through regular satsangs and scriptural study. They ensure all programs align with Bhagawan's teachings and calendar. Inspiring inner transformation through collective prayer and devotion is their core mission.",
    },
  ],
  gallery: [
    {
      slug: "balvikas",
      label: "Balvikas",
      icon: "fa-children",
      description:
        "Spiritual education for children — stories, bhajans, slokas and value-based activities that build character.",
      images: [
        { src: "/assets/img/gallery/balvikas/balvikas1.jpg", title: "Balvikas class", description: "Balvikas class at the center in Ramar Temple" },
        { src: "/assets/img/gallery/balvikas/balvikas2.jpg", title: "Saptaham", description: "Sai Saptaham by past Balvikas students" },
        { src: "/assets/img/gallery/balvikas/balvikas3.jpg", title: "Narayana seva", description: "Narayana seva by Balvikas children" },
        { src: "/assets/img/gallery/balvikas/summer-camp.jpg", title: "Summer camp", description: "Summer camp at Venkateswara school" },
        { src: "/assets/img/gallery/balvikas/navarathri.jpg", title: "Navarathri celebration", description: "Navarathri celebration by Balvikas children" },
      ],
    },
    {
      slug: "temple-cleaning",
      label: "Temple Cleaning",
      icon: "fa-broom",
      description:
        "Devotees join hands every 3rd Sunday to lovingly clean and sanctify temple premises.",
      images: [
        { src: "/assets/img/gallery/balvikas/balvikas4.jpg", title: "Temple cleaning at Ramar Temple", description: "3rd Sunday seva at Ramar Temple" },
        { src: "/assets/img/gallery/balvikas/balvikas5.jpg", title: "Temple cleaning at Shiva Temple", description: "3rd Sunday seva at Shiva Temple" },
      ],
    },
    {
      slug: "bhajans",
      label: "Bhajans",
      icon: "fa-drum",
      description:
        "Weekly devotional singing and satsangs filled with peace, love and spiritual energy.",
      images: [
        { src: "/assets/img/gallery/balvikas/bhajans.jpg", title: "Special bhajans", description: "Special bhajans by Sai members" },
      ],
    },
    {
      slug: "other",
      label: "Other Services",
      icon: "fa-hand-holding-heart",
      description:
        "Community outreach and celebration moments — Nagarsankirtan, festivals, Sai Protein packing and seva in action.",
      images: [
        { src: "/assets/img/gallery/balvikas/christmas.jpg", title: "Christmas celebration", description: "Christmas celebrations at the Samithi" },
        { src: "/assets/img/gallery/balvikas/nagarsankirtan.jpg", title: "Nagarsankirtan", description: "Nagarsankirtan during Margazhi" },
        { src: "/assets/img/gallery/balvikas/buttermilk.jpg", title: "Buttermilk seva", description: "Buttermilk seva distributed in May" },
        { src: "/assets/img/gallery/other/sai-protein.jpg", title: "Sai Protein packing", description: "Nutritious packets packed with love for pregnant women and TB patients" },
      ],
    },
  ],
  homegallery: [
    { src: "/assets/img/gallery/balvikas/balvikas1.jpg", title: "Balvikas", description: "Balvikas class at the center in Ramar Temple" },
    { src: "/assets/img/gallery/balvikas/summer-camp.jpg", title: "Summer Camp", description: "Summer camp at Venkateswara school" },
    { src: "/assets/img/gallery/balvikas/navarathri.jpg", title: "Navarathri celebration", description: "Navarathri celebration by Balvikas children" },
  ],
  about: [
    {
      heading: "Core Activities of the Samithi",
      items: [
        { strong: "Bhajans and Study Circles:", text: " weekly devotional singing and satsangs." },
        { strong: "Service Projects:", text: " Annadanam (free food distribution), Narayana Seva, Sai Protein and temple cleaning." },
        { strong: "Balvikas:", text: " spiritual education for children to cultivate character and values." },
        { strong: "Youth Seva:", text: " involvement of Sai youth in service, leadership, and social transformation initiatives." },
        { strong: "Festival Celebrations:", text: " spiritual celebrations including Gurupoornima, Swami's Birthday, and Mahashivaratri." },
      ],
    },
  ],
  members: [],
  balvikas: [],
  content: [
    { key: "home.hero.welcome", value: "Welcome to" },
    { key: "home.hero.summary", value: "Weekly bhajans, seva activities and free Balvikas classes for children in Valasaravakkam, Chennai — all are welcome." },
    { key: "home.hero.cta.primary", value: "See This Week's Activities" },
    { key: "home.hero.cta.secondary", value: "Balvikas for Children (Free)" },
    { key: "home.hero.trust.location", value: "Valasaravakkam, Chennai" },
    { key: "home.hero.trust.free", value: "All activities free" },
    { key: "home.hero.trust.welcome", value: "Everyone welcome" },
    { key: "home.events.eyebrow", value: "Festival Chronicle" },
    { key: "home.events.title", value: "Upcoming Events" },
    { key: "home.events.description", value: "Forthcoming celebrations and seva programs. Every event shows its date, venue and contact so you can plan to attend." },
    { key: "home.services.eyebrow", value: "Weekly Activities" },
    { key: "home.services.title", value: "Regular Activities" },
    { key: "home.services.description", value: "At Sri Sathya Sai Seva Organisation – Valasaravakkam Samithi, we serve with love through spiritual activities, Narayana Seva, and community outreach. Guided by Baba's message of 'Love All, Serve All,' our initiatives uplift hearts, homes, and humanity. Timings can change on festival days — call the Samithi to confirm." },
    { key: "home.thisweek.eyebrow", value: "Next 7 Days" },
    { key: "home.thisweek.title", value: "This Week at the Samithi" },
    { key: "home.thisweek.description", value: "Bhajans, Balvikas, seva and special programmes in the next seven days. Timings marked [CONFIRM] are being verified with the Samithi." },
    { key: "home.memories.eyebrow", value: "Photo Journal" },
    { key: "home.memories.title", value: "Memories" },
    { key: "home.memories.cta", value: "View Full Gallery" },
    { key: "home.balvikas.eyebrow", value: "Education in Human Values" },
    { key: "home.balvikas.title", value: "Free Balvikas Classes for Children Aged 5–14" },
    { key: "home.balvikas.description", value: "A joyful weekly class where children learn values through stories, singing, prayer, silent sitting and games. Open to all backgrounds — no fees, no books to buy, no exams." },
    { key: "home.balvikas.cta", value: "Find a Centre Near You" },
    { key: "home.balvikas.bullet.1", value: "Character, confidence and concentration" },
    { key: "home.balvikas.bullet.2", value: "Three friendly age groups" },
    { key: "home.balvikas.bullet.3", value: "Parents are welcome to observe" },
    { key: "home.balvikas.bullet.4", value: "Everything is completely free" },
    { key: "home.balvikas.excellence.title", value: "Blossoming Human Excellence in Children" },
    { key: "home.balvikas.excellence.text", value: "Truth, Right Conduct, Peace, Love and Non-Violence are practised at home, in school and with friends." },
    { key: "home.coordinators.eyebrow", value: "Seva Council" },
    { key: "home.coordinators.title", value: "Coordinators" },
    { key: "home.coordinators.description", value: "The seva council serving Valasaravakkam Samithi" },
    { key: "home.contact.eyebrow", value: "Reach Us" },
    { key: "home.contact.title", value: "Contact" },
    { key: "home.contact.description", value: "Whether you have questions, wish to join our seva activities, or simply seek spiritual guidance, feel free to reach out. Let's serve with love and grow on the path shown by Bhagawan Sri Sathya Sai Baba. Contact the Valasaravakkam Samithi today – Love All, Serve All." },
    { key: "home.about.title", value: "About" },
    { key: "home.about.intro", value: "The Sri Sathya Sai Seva Organisation is a spiritual, service-oriented organisation inspired by the teachings of Bhagawan Sri Sathya Sai Baba, who emphasised the message: “Love All, Serve All. Help Ever, Hurt Never.” Valasaravakkam Samithi serves the community through seva (selfless service), spiritual activities, and educational programs that embody Swami's values of truth, righteousness, peace, love, and non-violence." },
    { key: "home.about.mission", value: "To inspire individuals to live a righteous and purposeful life through selfless service and devotion, in alignment with Bhagawan's vision of “Transforming Self to Transform the World.”" },
    { key: "home.about.join", value: "Everyone is welcome to be part of this loving and spiritual journey. Whether through seva, devotion, or learning, the Samithi offers opportunities for all to grow and serve together." },
    { key: "home.about.values", value: "The Five Human Values" },
    { key: "home.about.value.truth.title", value: "Truth" },
    { key: "home.about.value.truth.line", value: "Speak the truth and be honest at home and in schoolwork." },
    { key: "home.about.value.right-conduct.title", value: "Right Conduct" },
    { key: "home.about.value.right-conduct.line", value: "Do what is right — be helpful, punctual and responsible." },
    { key: "home.about.value.peace.title", value: "Peace" },
    { key: "home.about.value.peace.line", value: "Stay calm, think before reacting, and keep a quiet mind." },
    { key: "home.about.value.love.title", value: "Love" },
    { key: "home.about.value.love.line", value: "Be kind and caring to family, friends and everyone around you." },
    { key: "home.about.value.non-violence.title", value: "Non-Violence" },
    { key: "home.about.value.non-violence.line", value: "Never hurt, in words or actions, any person or living being." },
    { key: "home.footer.note", value: "Open to all for bhajans, Balvikas and seva activities. Please confirm timings on festival days." },
    { key: "gallery.index.eyebrow", value: "Photo Archive" },
    { key: "gallery.index.title", value: "Gallery Folders" },
    { key: "gallery.index.description", value: "Photos from Balvikas, temple cleaning, bhajans and other seva moments." }
  ],
};

export default seed;

// Direct invocation seeds the real data dir; import() only reuses the shape.
if (process.argv[1] && process.argv[1].endsWith("seed.mjs")) {
  for (const [name, data] of Object.entries(seed)) {
    const file = path.join(DATA_DIR, `${name}.json`);
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    console.log(`seeded ${name}.json`);
  }
}
