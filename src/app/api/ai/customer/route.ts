import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  checkAiRateLimit,
  generateAiText,
  logAiUsage,
} from "@/lib/ai/provider";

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

    // Query real approved inventory (limited context, no private PII)
    const { data: listings } = await supabase
      .from("properties")
      .select(
        "title, slug, intent, price_inr, rent_inr, bhk, carpet_area_sqft, location:locations(name)"
      )
      .eq("moderation_status", "approved")
      .limit(8);

    const inventorySummary =
      listings && listings.length > 0
        ? JSON.stringify(listings)
        : "No approved listings are currently in the database.";

    const aiResult = await generateAiText({
      systemPrompt:
        "You are AashiyanaX Customer AI for Mumbai & MMR real estate. Answer concisely using ONLY the provided real inventory. NEVER invent listings, prices, lender interest rates, loan approvals, or private contact info.",
      userPrompt: `Real Inventory:\n${inventorySummary}\n\nUser Question: ${question}`,
    });

    await logAiUsage(user?.id ?? null, "customer", aiResult.provider);

    return NextResponse.json({
      reply: aiResult.text,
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
