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

    const { property_id, owner_id } = (await request.json()) as {
      property_id?: string;
      owner_id?: string;
    };

    if (!property_id || !owner_id) {
      return NextResponse.json(
        { error: "property_id and owner_id required" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("contact_reveals").upsert(
      {
        property_id,
        requester_id: user.id,
        owner_id,
        consented_at: new Date().toISOString(),
      },
      { onConflict: "property_id,requester_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      logged: true,
      message:
        "Contact request logged with consent. Lister will respond via AashiyanaX masked workflow.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Contact reveal failed" },
      { status: 500 }
    );
  }
}
