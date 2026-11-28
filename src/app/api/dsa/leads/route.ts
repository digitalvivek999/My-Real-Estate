import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithRoles } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const ctx = await getCurrentUserWithRoles();
    if (!ctx) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!ctx.isLoanTeam) {
      return NextResponse.json(
        { error: "Forbidden: Loan team role required" },
        { status: 403 }
      );
    }

    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";

    let query = supabase
      .from("loan_applications")
      .select(
        "id, reference_code, full_name, mobile, email, city, locality, employment_type, monthly_income_inr, existing_emi_inr, loan_purpose, desired_loan_amount_inr, estimated_property_value_inr, preferred_loan_type, status, assigned_to, lending_partner_id, follow_up_at, disbursed_amount_inr, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (status) query = query.eq("status", status);
    if (city) query = query.ilike("city", `%${city}%`);

    const [{ data: leads, error }, { data: partners }, { data: dsaSettings }] =
      await Promise.all([
        query,
        supabase
          .from("lending_partners")
          .select("id, name, partner_type")
          .eq("is_active", true),
        supabase.from("dsa_settings").select("*").limit(1).maybeSingle(),
      ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      leads: leads ?? [],
      partners: partners ?? [],
      dsaSettings,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load DSA leads" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getCurrentUserWithRoles();
    if (!ctx || !ctx.isLoanTeam) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      id: string;
      status?: string;
      note?: string;
      follow_up_at?: string;
      disbursed_amount_inr?: number;
      lending_partner_id?: string | null;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Lead id required" }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("loan_applications")
      .select("status")
      .eq("id", body.id)
      .single();

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (body.status) updates.status = body.status;
    if (body.follow_up_at !== undefined) updates.follow_up_at = body.follow_up_at;
    if (body.disbursed_amount_inr !== undefined)
      updates.disbursed_amount_inr = body.disbursed_amount_inr;
    if (body.lending_partner_id !== undefined)
      updates.lending_partner_id = body.lending_partner_id;

    const { error } = await supabase
      .from("loan_applications")
      .update(updates)
      .eq("id", body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (body.status && existing && body.status !== existing.status) {
      await supabase.from("loan_status_history").insert({
        loan_application_id: body.id,
        previous_status: existing.status,
        new_status: body.status,
        changed_by: ctx.userId,
        note: body.note || null,
      });
    }

    if (body.note) {
      await supabase.from("loan_notes").insert({
        loan_application_id: body.id,
        author_id: ctx.userId,
        note: body.note,
      });
    }

    await supabase.from("audit_logs").insert({
      actor_id: ctx.userId,
      action: "update_loan_lead",
      entity_type: "loan_application",
      entity_id: body.id,
      metadata: updates,
    });

    return NextResponse.json({ updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update lead" },
      { status: 500 }
    );
  }
}
