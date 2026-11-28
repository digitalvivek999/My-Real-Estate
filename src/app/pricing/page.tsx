"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

const PLANS = [
  {
    name: "Owner Basic",
    price: 0,
    desc: "Direct owner-buyer listings with zero compulsory commission.",
    features: [
      "1 Active Property Listing",
      "Masked Contact & Enquiries",
      "Mumbai & MMR Map Placement",
    ],
  },
  {
    name: "Featured Listing",
    price: 1499,
    desc: "Priority placement in Mumbai & MMR search results for 30 days.",
    features: [
      "Top Search Placement",
      "Featured Gold Badge",
      "Seller AI Description Studio",
    ],
  },
  {
    name: "Agent / Builder Pro",
    price: 4999,
    desc: "Built for active Mumbai & MMR brokers and developers.",
    features: [
      "Up to 25 Active Listings",
      "Lead Management & Analytics",
      "Priority Verification Queue",
    ],
  },
];

export default function PricingPage() {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function startTestOrder(planName: string, amount: number) {
    setStatusMsg(null);
    if (amount === 0) {
      setStatusMsg("Owner Basic is free—post your property anytime!");
      return;
    }
    const res = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount_inr: amount, purpose: planName }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Could not create Razorpay test order.");
      return;
    }
    setStatusMsg(`Test order created: ${data.order_id} (Test Mode Only)`);
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Transparent Monetization (Test
            Mode)
          </span>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory">
            Plans for Owners, Agents &amp; Builders
          </h1>
          <p className="mt-2 text-sm text-beige">
            Direct owner-buyer transactions never carry compulsory commission.
          </p>
        </div>

        {statusMsg && (
          <div className="mx-auto mt-6 max-w-xl rounded-xl border border-gold/30 bg-mocha p-3 text-center text-xs text-soft-gold">
            {statusMsg}
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className="glass-panel flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <h2 className="font-serif text-2xl font-semibold text-soft-gold">
                  {plan.name}
                </h2>
                <p className="mt-2 text-xs text-beige">{plan.desc}</p>
                <p className="mt-5 font-serif text-3xl font-semibold text-ivory">
                  {plan.price === 0
                    ? "Free"
                    : `₹${plan.price.toLocaleString("en-IN")}`}
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-beige">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-gold" /> {f}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => startTestOrder(plan.name, plan.price)}
                className="mt-6 w-full rounded-xl bg-gold py-2.5 text-xs font-semibold text-espresso transition hover:bg-soft-gold"
              >
                {plan.price === 0 ? "Start Free" : "Create Test Order"}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
