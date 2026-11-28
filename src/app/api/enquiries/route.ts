import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const enquirySchema = z.object({
  property_id: z.string().uuid(),
  receiver_id: z.string().uuid(),
  message: z.string().min(10, "Please enter at least 10 characters").max(1000),
  contact_consent: z.boolean().refine((v) => v === true, {
    message: "Consent is required to share your enquiry with the lister.",
  }),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to send an enquiry." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid enquiry", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("enquiries").insert({
      property_id: parsed.data.property_id,
      sender_id: user.id,
      receiver_id: parsed.data.receiver_id,
      message: parsed.data.message,
      contact_consent: parsed.data.contact_consent,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ sent: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send enquiry" },
      { status: 500 }
    );
  }
}
