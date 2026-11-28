import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to track your loan application." },
        { status: 401 }
      );
    }

    const ref = new URL(request.url).searchParams.get("ref")?.trim();

    let query = supabase
      .from("loan_applications")
      .select(
        "id, reference_code, preferred_loan_type, desired_loan_amount_inr, city, locality, status, created_at, updated_at"
      )
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (ref) {
      query = query.eq("reference_code", ref);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ applications: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tracking failed" },
      { status: 500 }
    );
  }
}
