import { NextResponse } from "next/server";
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

    const [
      { data: profile },
      { data: savedProps },
      { data: savedSearches },
      { data: sentEnquiries },
      { data: loanApps },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email, phone, city, verification_status")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("saved_properties")
        .select(
          "created_at, property:properties(id, title, slug, intent, price_inr, rent_inr, bhk, location:locations(name))"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("saved_searches")
        .select("id, name, filters, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("enquiries")
        .select(
          "id, message, status, created_at, property:properties(id, title, slug)"
        )
        .eq("sender_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("loan_applications")
        .select(
          "id, reference_code, preferred_loan_type, desired_loan_amount_inr, status, created_at"
        )
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      profile,
      savedProperties: savedProps ?? [],
      savedSearches: savedSearches ?? [],
      sentEnquiries: sentEnquiries ?? [],
      loanApplications: loanApps ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load dashboard" },
      { status: 500 }
    );
  }
}
