import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithRoles } from "@/lib/auth";

export async function GET() {
  try {
    const ctx = await getCurrentUserWithRoles();
    if (!ctx) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!ctx.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden: Super Admin access required" },
        { status: 403 }
      );
    }

    const supabase = await createClient();
    const [{ data: properties }, { data: reports }, { data: users }] =
      await Promise.all([
        supabase
          .from("properties")
          .select(
            "id, title, slug, intent, listed_by_role, price_inr, rent_inr, moderation_status, verification_status, ai_risk_score, created_at, location:locations(name)"
          )
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("reports")
          .select("id, reason, details, status, created_at, property_id")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("profiles")
          .select("id, full_name, email, verification_status, is_blocked, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

    return NextResponse.json({
      properties: properties ?? [],
      reports: reports ?? [],
      users: users ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Admin fetch failed" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getCurrentUserWithRoles();
    if (!ctx || !ctx.isSuperAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { property_id, moderation_status, verification_status } =
      (await request.json()) as {
        property_id?: string;
        moderation_status?: string;
        verification_status?: string;
      };

    if (!property_id) {
      return NextResponse.json(
        { error: "property_id is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (moderation_status) updates.moderation_status = moderation_status;
    if (verification_status) updates.verification_status = verification_status;

    const { error } = await supabase
      .from("properties")
      .update(updates)
      .eq("id", property_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await supabase.from("audit_logs").insert({
      actor_id: ctx.userId,
      action: "moderate_property",
      entity_type: "property",
      entity_id: property_id,
      metadata: updates,
    });

    return NextResponse.json({ updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Moderation update failed" },
      { status: 500 }
    );
  }
}
