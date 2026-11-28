import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  checkAiRateLimit,
  generateAiText,
  logAiUsage,
} from "@/lib/ai/provider";
import { formatINR } from "@/lib/format";

function buildDeterministicCustomerReply(
  question: string,
  listings: any[],
  matchedLocations: any[]
): string {
  const lower = question.toLowerCase();

  // 1. EMI / Loan affordability math (never fabricates lender rates or approvals)
  if (lower.includes("emi") || lower.includes("loan") || lower.includes("afford")) {
    let principal = 10_000_000; // default ₹1 Cr
    const crMatch = lower.match(/(\d+(?:\.\d+)?)\s*cr/);
    const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:l|lakh)/);
    if (crMatch) principal = Math.round( parseFloat(crMatch[1]) * 10_000_000 );
    else if (lakhMatch) principal = Math.round( parseFloat(lakhMatch[1]) * 100_000 );

    const yrMatch = lower.match(/(\d+)\s*(?:yr|year)/);
    const years = yrMatch ? Math.min(30, Math.max(5, parseInt(yrMatch[1], 10))) : 20;
    const rate = 8.75;
    const r = rate / 12 / 100;
    const n = years * 12;
    const factor = Math.pow(1 + r, n);
    const emi = Math.round((principal * r * factor) / (factor - 1));

    return [
      `Illustrative EMI Estimate for ${formatINR(principal)} over ${years} years (at ${rate}% p.a. illustrative):`,
      `• Estimated Monthly EMI: ₹${emi.toLocaleString("en-IN")} / month`,
      `• Use our interactive calculators at /property-tools or apply via Urban DSA at /home-loan/apply.`,
      `Note: Final eligibility, interest rates, and sanction decisions are made solely by the authorized bank or NBFC.`,
    ].join("\n");
  }

  // 2. Real Inventory & Locality lookup
  const lines: string[] = [];
  if (listings.length > 0) {
    lines.push(`Found ${listings.length} verified listing(s) in our Mumbai & MMR database:`);
    listings.slice(0, 5).forEach((p: any) => {
      const price =
        p.intent === "rent" || p.intent === "lease"
          ? `${formatINR(p.rent_inr)}/mo`
          : formatINR(p.price_inr);
      lines.push(
        `• ${p.title} (${p.bhk || p.intent.toUpperCase()}) — ${price} • /properties/${p.slug}`
      );
    });
  } else {
    lines.push(
      "There are currently 0 approved listings matching that query in the live database (AashiyanaX never fabricates listings or prices)."
    );
  }

  if (matchedLocations.length > 0) {
    lines.push(
      `\nTracked Mumbai & MMR areas matching your query: ${matchedLocations
        .map((l: any) => `${l.name} (${l.level})`)
        .join(", ")}.`
    );
  }

  lines.push(
    "\nExplore live filters & map search at /properties, or post a property at /list-property."
  );
  return lines.join("\n");
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const rateKey = user?.id || request.headers.get("x-forwarded-for") || "anon";
    if (!checkAiRateLimit(`cust:${rateKey}`)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait a minute." },
        { status: 429 }
      );
    }

    const { question } = (await request.json()) as { question?: string };
    if (!question || question.trim().length < 3) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    const [{ data: listings }, { data: locations }] = await Promise.all([
      supabase
        .from("properties")
        .select(
          "title, slug, intent, price_inr, rent_inr, bhk, carpet_area_sqft, location:locations(name)"
        )
        .eq("moderation_status", "approved")
        .limit(8),
      supabase
        .from("locations")
        .select("name, level")
        .eq("is_active", true)
        .limit(30),
    ]);

    const matchedLocations = (locations ?? []).filter((l) =>
      question.toLowerCase().includes(l.name.toLowerCase())
    );

    const inventorySummary =
      listings && listings.length > 0
        ? JSON.stringify(listings)
        : "No approved listings are currently in the database.";

    const aiResult = await generateAiText({
      systemPrompt:
        "You are AashiyanaX Customer AI for Mumbai & MMR real estate. Answer concisely using ONLY the provided real inventory. NEVER invent listings, prices, lender interest rates, loan approvals, or private contact info.",
      userPrompt: `Real Inventory:\n${inventorySummary}\n\nUser Question: ${question}`,
    });

    const finalReply = aiResult.configured
      ? aiResult.text
      : buildDeterministicCustomerReply(
          question,
          listings ?? [],
          matchedLocations
        );

    await logAiUsage(user?.id ?? null, "customer", aiResult.provider);

    return NextResponse.json({
      reply: finalReply,
      configured: aiResult.configured,
      matchedListings: listings ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Customer AI failed" },
      { status: 500 }
    );
  }
}
