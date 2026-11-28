import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const { property_id } = (await request.json()) as { property_id?: string };
    if (!property_id) {
      return NextResponse.json(
        { error: "property_id is required" },
        { status: 400 }
      );
    }

    const { data: existing } = await supabase
      .from("saved_properties")
      .select("property_id")
      .eq("user_id", user.id)
      .eq("property_id", property_id)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("saved_properties")
        .delete()
        .eq("user_id", user.id)
        .eq("property_id", property_id);
      return NextResponse.json({ saved: false });
    }

    const { error } = await supabase.from("saved_properties").insert({
      user_id: user.id,
      property_id,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ saved: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to toggle favorite" },
      { status: 500 }
    );
  }
}
