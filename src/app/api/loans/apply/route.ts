import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const loanApplySchema = z.object({
  full_name: z.string().min(2).max(120),
  mobile: z.string().min(10).max(15),
  email: z.string().email(),
  city: z.string().min(2).max(80),
  locality: z.string().min(2).max(120),
  employment_type: z.enum(["salaried", "self_employed"]),
  monthly_income_inr: z.number().int().positive(),
  existing_emi_inr: z.number().int().min(0).default(0),
  loan_purpose: z.string().min(2).max(120),
  desired_loan_amount_inr: z.number().int().positive(),
  estimated_property_value_inr: z.number().int().positive(),
  property_purchase_status: z.string().min(2).max(120),
  preferred_loan_type: z.string().min(2).max(120),
  consent_contact: z.literal(true),
  consent_share_lenders: z.literal(true),
  privacy_acknowledged: z.literal(true),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const parsed = loanApplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please complete all required fields and consent checkboxes.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceCode = `AX-LN-${Math.floor(100000 + Math.random() * 900000)}`;

    const { data: created, error } = await supabase
      .from("loan_applications")
      .insert({
        reference_code: referenceCode,
        customer_id: user?.id ?? null,
        full_name: d.full_name,
        mobile: d.mobile,
        email: d.email,
        city: d.city,
        locality: d.locality,
        employment_type: d.employment_type,
        monthly_income_inr: d.monthly_income_inr,
        existing_emi_inr: d.existing_emi_inr,
        loan_purpose: d.loan_purpose,
        desired_loan_amount_inr: d.desired_loan_amount_inr,
        estimated_property_value_inr: d.estimated_property_value_inr,
        property_purchase_status: d.property_purchase_status,
        preferred_loan_type: d.preferred_loan_type,
        consent_contact: true,
        consent_share_lenders: true,
        privacy_acknowledged: true,
        consent_recorded_at: new Date().toISOString(),
        status: "enquiry_submitted",
      })
      .select("id, reference_code, status, created_at")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Failed to submit loan enquiry" },
        { status: 500 }
      );
    }

    await supabase.from("loan_status_history").insert({
      loan_application_id: created.id,
      previous_status: null,
      new_status: "enquiry_submitted",
      changed_by: user?.id ?? null,
      note: "Initial enquiry submitted with explicit customer consent.",
    });

    return NextResponse.json({ application: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Loan submission failed" },
      { status: 500 }
    );
  }
}
