import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reportSchema = z.object({
  property_id: z.string().uuid().optional(),
  reported_user_id: z.string().uuid().optional(),
  reason: z.string().min(3).max(120),
  details: z.string().min(10).max(1000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report details" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("reports").insert({
      reporter_id: user.id,
      property_id: parsed.data.property_id ?? null,
      reported_user_id: parsed.data.reported_user_id ?? null,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
      status: "open",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ reported: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit report" },
      { status: 500 }
    );
  }
}
