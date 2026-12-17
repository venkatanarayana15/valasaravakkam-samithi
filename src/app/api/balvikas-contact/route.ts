import { NextResponse } from "next/server";
import { getBalvikasCentre } from "@/lib/balvikas-centres";
import {
  createChallenge,
  hashIp,
  parsePhonesEnv,
  recordRevealAttempt,
  revealLimitReason,
  verifyChallenge,
} from "@/lib/balvikas-contact";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  return fwd.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Issue a single-use human-check challenge for one centre. */
export async function GET(req: Request) {
  const centreId = new URL(req.url).searchParams.get("centre") ?? "";
  if (!getBalvikasCentre(centreId)) {
    return NextResponse.json({ error: "Unknown centre" }, { status: 400, headers: NO_STORE });
  }
  const { id, a, b } = createChallenge(centreId);
  return NextResponse.json(
    { challengeId: id, question: `${a} + ${b} = ?`, centreId },
    { headers: NO_STORE },
  );
}

/**
 * Verify the human check, then return ONLY that centre's number.
 * Full numbers come exclusively from the server-only BALVIKAS_PHONES_JSON
 * env var — they are never present in public HTML/JS/data files.
 */
export async function POST(req: Request) {
  let body: { centreId?: unknown; challengeId?: unknown; answer?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400, headers: NO_STORE });
  }
  const centreId = typeof body.centreId === "string" ? body.centreId : "";
  const challengeId = typeof body.challengeId === "string" ? body.challengeId : "";
  if (!getBalvikasCentre(centreId)) {
    return NextResponse.json({ error: "Unknown centre" }, { status: 400, headers: NO_STORE });
  }

  const ipHash = hashIp(clientIp(req));
  const limited = revealLimitReason(ipHash, centreId);
  if (limited) {
    return NextResponse.json({ error: limited }, { status: 429, headers: NO_STORE });
  }
  recordRevealAttempt(ipHash, centreId);

  if (!verifyChallenge(challengeId, centreId, body.answer)) {
    return NextResponse.json(
      { error: "That answer was not quite right. Please try a new question." },
      { status: 400, headers: NO_STORE },
    );
  }

  const phone = parsePhonesEnv(process.env.BALVIKAS_PHONES_JSON).get(centreId);
  if (!phone) {
    return NextResponse.json(
      {
        error:
          "Phone numbers are not published here yet. Please use the enquiry form below and the Samithi will contact you.",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const text = encodeURIComponent(
    "Vanakkam, I would like to enquire about Balvikas classes for my child.",
  );
  return NextResponse.json(
    { phone, whatsapp: `https://wa.me/91${phone}?text=${text}` },
    { headers: NO_STORE },
  );
}
