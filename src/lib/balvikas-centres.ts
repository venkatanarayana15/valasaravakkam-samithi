/**
 * Public Balvikas centre directory (Valasaravakkam Samithi).
 *
 * SECURITY (prompt §3A): this module is shipped to the browser, so it must
 * NEVER contain a guru's full phone number. `maskedPhone` shows only the
 * first 5 digits; the full numbers live server-side only (the
 * BALVIKAS_PHONES_JSON environment variable — see src/app/api/balvikas-contact)
 * and are returned one centre at a time after a human check + rate limit.
 *
 * Class day/time per centre is intentionally NOT listed: the pamphlet does
 * not publish it and the Samithi has not confirmed it yet, so cards say
 * "call to confirm" instead of inventing timings.
 */

export type BalvikasFilterArea =
  | "Valasaravakkam"
  | "Alwarthirunagar"
  | "West KK Nagar"
  | "Virugambakkam";

export type BalvikasCentre = {
  id: string;
  guru: string;
  /** Card heading, e.g. "Ramakrishna Nagar, Valasaravakkam". */
  area: string;
  filterArea: BalvikasFilterArea;
  address: string;
  /** First 5 digits + bullets — safe to publish. */
  maskedPhone: string;
  mapsUrl: string;
};

export const BALVIKAS_FILTERS: ("All Areas" | BalvikasFilterArea)[] = [
  "All Areas",
  "Valasaravakkam",
  "Alwarthirunagar",
  "West KK Nagar",
  "Virugambakkam",
];

function mapsUrlFor(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

// NOTE (centre 6): pincode conflict in the pamphlet — English page says
// Chennai-600087, Tamil page says Chennai-600092. Virugambakkam's pincode is
// 600092, so that is used here; the Samithi should confirm before print.
const RAW: Omit<BalvikasCentre, "mapsUrl">[] = [
  {
    id: "vasantha",
    guru: "Smt. Vasantha",
    area: "Ramakrishna Nagar, Valasaravakkam",
    filterArea: "Valasaravakkam",
    address: "No.196, Tagore Street, Ramakrishna Nagar, Valasaravakkam, Chennai-600087",
    maskedPhone: "96772 •••••",
  },
  {
    id: "rajeswari",
    guru: "Smt. Rajeswari",
    area: "Devi Karumari Amman Nagar, Valasaravakkam",
    filterArea: "Valasaravakkam",
    address:
      "105 & 108, Vimal Ruby Flats, Devi Karumari Amman Nagar, Rajagopalan Street, Valasaravakkam, Chennai-600087",
    maskedPhone: "94451 •••••",
  },
  {
    id: "anand-vijayakumari",
    guru: "Shri. Anand Kumar & Smt. Vijayakumari",
    area: "Alwarthirunagar",
    filterArea: "Alwarthirunagar",
    address: "Flat No.S1, Sai Nivas, 187 Nakkeeran Street, Alwarthirunagar, Valasaravakkam, Chennai-600087",
    maskedPhone: "95000 •••••",
  },
  {
    id: "meenakshi-sivakumar",
    guru: "Smt. Meenakshi Sivakumar",
    area: "Alwarthiru Nagar Annexe",
    filterArea: "Alwarthirunagar",
    address: "No.85/3, 1st Floor, Madhu Apartment, 1st Main Road, Alwarthiru Nagar Annexe, Chennai-600087",
    maskedPhone: "95382 •••••",
  },
  {
    id: "priyadarshini",
    guru: "Smt. Priyadarshini V",
    area: "West KK Nagar",
    filterArea: "West KK Nagar",
    address:
      "1st Floor, Unique Homes, No.1/14, Loganathan Street, Near Meenakshi Engineering College, West KK Nagar, Chennai-600078",
    maskedPhone: "99445 •••••",
  },
  {
    id: "niranjana-balu",
    guru: "Smt. Niranjana Balu",
    area: "Virugambakkam",
    filterArea: "Virugambakkam",
    address: "3A/5B, Supreme Gardens, Thangal Ulvoy Street, Virugambakkam, Chennai-600092",
    maskedPhone: "98847 •••••",
  },
  {
    id: "aparna",
    guru: "Ms. Aparna",
    area: "Meenakshi Amman Nagar, Alwarthirunagar",
    filterArea: "Alwarthirunagar",
    address: "Ramar Temple, VOC Street, Meenakshi Amman Nagar, Alwarthiru Nagar, Chennai-600087",
    maskedPhone: "79043 •••••",
  },
];

export const BALVIKAS_CENTRES: BalvikasCentre[] = RAW.map((c) => ({
  ...c,
  mapsUrl: mapsUrlFor(c.address),
}));

export function getBalvikasCentre(id: string): BalvikasCentre | undefined {
  return BALVIKAS_CENTRES.find((c) => c.id === id);
}
