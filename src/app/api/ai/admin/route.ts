import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithRoles } from "@/lib/auth";
import {
  checkAiRateLimit,
  generateAiText,
  logAiUsage,
} from "@/lib/ai/provider";

export async function POST(request: NextRequest) {
  try {
    const ctx = await getCurrentUserWithRoles();
    if (!ctx || !ctx.isSuperAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!checkAiRateLimit(`admin:${ctx.userId}`)) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const { prompt } = (await request.json()) as { prompt?: string };
    const supabase = await createClient();

    const [{ data: pendingProps }, { data: openReports }] = await Promise.all([
      supabase
        .from("properties")
        .select("id, title, intent, price_inr, rent_inr, ai_risk_score, moderation_status")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("reports")
        .select("id, reason, details, status")
        .eq("status", "open")
        .limit(20),
    ]);

    const aiResult = await generateAiText({
      systemPrompt:
        "You are AashiyanaX Admin Moderation AI. Flag potential duplicate titles, suspicious pricing outliers, and summarize customer complaints for human review. Never recommend automatic permanent bans; flag for human review only.",
      userPrompt: `Pending/Recent Listings: ${JSON.stringify(pendingProps ?? [])}\nOpen Reports: ${JSON.stringify(openReports ?? [])}\nAdmin Request: ${prompt || "Summarize moderation risks and open reports."}`,
    });

    await logAiUsage(ctx.userId, "admin", aiResult.provider);
    return NextResponse.json({ reply: aiResult.text, configured: aiResult.configured });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Admin AI failed" },
      { status: 500 }
    );
  }
}
