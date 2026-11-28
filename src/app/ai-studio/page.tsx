"use client";

import { useState } from "react";
import { Bot, ShieldAlert, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export default function AiStudioPage() {
  const [sellerTask, setSellerTask] = useState(
    "Generate property description & SEO title"
  );
  const [sellerDetails, setSellerDetails] = useState("");
  const [sellerReply, setSellerReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runSellerAi(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/ai/seller", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: sellerTask, details: sellerDetails }),
      });
      const data = await res.json();
      setSellerReply(data.reply || data.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
          <Sparkles className="h-3.5 w-3.5" /> AashiyanaX AI Studio
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory">
          Seller, Agent &amp; Listing AI Assistant
        </h1>
        <p className="mt-2 text-sm text-beige">
          Draft luxury property descriptions, SEO titles, and enquiry replies
          without fabricating amenities or RERA details.
        </p>

        <form
          onSubmit={runSellerAi}
          className="glass-panel mt-8 space-y-4 rounded-2xl p-6"
        >
          <select
            value={sellerTask}
            onChange={(e) => setSellerTask(e.target.value)}
            className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
          >
            <option>Generate property description &amp; SEO title</option>
            <option>Suggest listing quality improvements</option>
            <option>Draft polite buyer/tenant enquiry reply</option>
          </select>

          <textarea
            rows={4}
            required
            value={sellerDetails}
            onChange={(e) => setSellerDetails(e.target.value)}
            placeholder="Paste your property specs (BHK, locality in Mumbai/MMR, carpet area, amenities, price)..."
            className="w-full rounded-xl border border-gold/25 bg-espresso/80 p-4 text-sm text-ivory"
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-sm font-semibold text-espresso disabled:opacity-50"
          >
            <Bot className="h-4 w-4" />
            {loading ? "Generating..." : "Run Seller AI"}
          </button>

          {sellerReply && (
            <div className="mt-4 rounded-xl border border-gold/25 bg-espresso/70 p-4 text-xs leading-relaxed whitespace-pre-line text-ivory">
              {sellerReply}
            </div>
          )}
        </form>

        <div className="mt-6 flex items-start gap-2 rounded-xl border border-gold/20 bg-mocha/50 p-4 text-xs text-beige">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>
            AI outputs are rate-limited, usage-logged, and require human review
            before publishing.
          </span>
        </div>
      </main>
    </div>
  );
}
