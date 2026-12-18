/**
 * Balvikas FAQ entries. Shared by the visible FAQ on /balvikas and the
 * FAQPage JSON-LD so structured data always matches what parents can read.
 */
export type BalvikasFaqEntry = { q: string; a: string };

export const BALVIKAS_FAQ: BalvikasFaqEntry[] = [
  { q: "Is Balvikas really free?", a: "Yes — everything is completely free. There are no fees, no books to buy, no exams and no competition." },
  { q: "What age can my child join?", a: "Children aged 5 to 14 years, in three age groups: 5–7, 8–10 and 11–14. Ask the centre guru which groups run at that centre." },
  { q: "Is it tuition? Will it help studies?", a: "No, it is not tuition. Balvikas builds concentration, discipline and character that support school studies and success in life." },
  { q: "Which religion is it?", a: "Balvikas is values education open to children of all backgrounds. Prayers and stories draw from all faiths and the lives of great people." },
  { q: "How long is each class, and on which day?", a: "Each class is about one hour, weekly. Class day and start time vary by centre — please call or WhatsApp the guru of your nearest centre to confirm." },
  { q: "Can parents sit in the class?", a: "Yes. Parents are welcome to observe a class — especially the first one — and see the Education in Human Values programme themselves." },
  { q: "What if we miss a class?", a: "Just inform the guru on WhatsApp. Your child can continue from the next week — every child is encouraged at their own pace." },
  { q: "How do I enrol?", a: "Choose the centre nearest your home, call or WhatsApp the guru (or send the enquiry form below), bring your child for a free trial class, and enrol free." },
];
