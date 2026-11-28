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

    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    if (!checkAiRateLimit(`seller:${user.id}`)) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const { task, details } = (await request.json()) as {
      task?: string;
      details?: string;
    };

    if (!details || details.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide property or enquiry details." },
        { status: 400 }
      );
    }

    const aiResult = await generateAiText({
      systemPrompt:
        "You are AashiyanaX Seller & Agent AI. Help write accurate, luxury property descriptions, SEO titles, listing quality checklists, and polite enquiry replies for Mumbai & MMR. Never invent RERA IDs, amenities, or prices not provided by the user.",
      userPrompt: `Task: ${task || "Generate listing description & SEO title"}\nDetails:\n${details}`,
    });

    await logAiUsage(user.id, "seller_agent", aiResult.provider);
    return NextResponse.json({ reply: aiResult.text, configured: aiResult.configured });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Seller AI failed" },
      { status: 500 }
    );
  }
}
