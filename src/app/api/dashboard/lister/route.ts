import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ data: listings }, { data: leads }] = await Promise.all([
      supabase
        .from("properties")
        .select(
          "id, title, slug, intent, price_inr, rent_inr, moderation_status, verification_status, is_available, is_featured, created_at, location:locations(name)"
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("enquiries")
        .select(
          "id, message, status, contact_consent, created_at, property:properties(id, title, slug)"
        )
        .eq("receiver_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      listings: listings ?? [],
      leads: leads ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load lister data" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { property_id, is_available } = (await request.json()) as {
      property_id?: string;
      is_available?: boolean;
    };

    if (!property_id || typeof is_available !== "boolean") {
      return NextResponse.json(
        { error: "property_id and is_available are required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("properties")
      .update({ is_available, updated_at: new Date().toISOString() })
      .eq("id", property_id)
      .eq("owner_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update listing" },
      { status: 500 }
    );
  }
}
