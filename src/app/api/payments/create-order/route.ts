import crypto from "node:crypto";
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

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId.includes("xxxx")) {
      return NextResponse.json(
        {
          error:
            "Razorpay test keys are not configured in .env.local yet. Live payments remain disabled.",
        },
        { status: 503 }
      );
    }

    const { amount_inr, purpose } = (await request.json()) as {
      amount_inr?: number;
      purpose?: string;
    };

    if (!amount_inr || amount_inr <= 0 || !purpose) {
      return NextResponse.json(
        { error: "Valid amount_inr and purpose required" },
        { status: 400 }
      );
    }

    // Create Razorpay Order via REST API (server-side only)
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amount_inr * 100,
        currency: "INR",
        receipt: `ax_${crypto.randomBytes(6).toString("hex")}`,
      }),
    });

    const rzpOrder = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: rzpOrder?.error?.description || "Razorpay order failed" },
        { status: 502 }
      );
    }

    await supabase.from("payment_orders").insert({
      user_id: user.id,
      razorpay_order_id: rzpOrder.id,
      amount_inr,
      purpose,
      status: "created",
      is_test_mode: keyId.startsWith("rzp_test_"),
    });

    return NextResponse.json({
      order_id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      key_id: keyId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order creation failed" },
      { status: 500 }
    );
  }
}
