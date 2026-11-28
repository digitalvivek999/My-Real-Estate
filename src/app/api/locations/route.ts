import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const level = searchParams.get("level")?.trim() || "";

    let query = supabase
      .from("locations")
      .select(
        "id, parent_id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (q) {
      query = query.ilike("name", `%${q}%`);
    }
    if (level) {
      query = query.eq("level", level);
    }

    const { data, error } = await query.limit(100);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ locations: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load locations" },
      { status: 500 }
    );
  }
}
