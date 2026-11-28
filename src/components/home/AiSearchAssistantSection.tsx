"use client";

import { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";

const SAMPLE_PROMPTS = [
  "Show available 2 BHK properties in Powai or Bandra",
  "Compare buying vs renting in Western Suburbs",
  "Explain EMI for a ₹1.5 Cr home loan over 20 years",
];

export function AiSearchAssistantSection() {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAsk(promptText?: string) {
    const q = (promptText ?? question).trim();
    if (q.length < 3 || loading) return;
    setQuestion(q);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setReply(data.reply || data.error || "Unable to respond right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="reveal-section border-y border-gold/20 bg-espresso py-20 text-ivory lg:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-mocha px-3.5 py-1 text-xs font-semibold tracking-wider text-soft-gold uppercase">
            <Sparkles className="h-3.5 w-3.5" /> AI Property Search Assistant
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Ask {`AashiyanaX`} AI About Mumbai &amp; MMR Inventory
          </h2>
          <p className="mt-2 text-sm text-beige">
            Searches real database inventory, compares localities, and explains
            EMI affordability—never fabricates listings, rates, or approvals.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleAsk(p)}
                className="rounded-full border border-gold/25 bg-mocha/70 px-3.5 py-1.5 text-xs text-beige transition hover:border-gold hover:text-ivory"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about Worli, Bandra, Powai, Navi Mumbai, or EMI..."
              className="flex-1 rounded-2xl border border-gold/30 bg-mocha/70 px-4 py-3.5 text-sm text-ivory placeholder:text-beige/60 focus:border-soft-gold focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold px-6 py-3.5 text-sm font-semibold text-espresso transition hover:bg-soft-gold disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {loading ? "Thinking..." : "Ask AI"}
            </button>
          </form>

          {reply && (
            <div className="mt-6 rounded-2xl border border-gold/25 bg-mocha/60 p-5 text-sm leading-relaxed whitespace-pre-line text-ivory">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-soft-gold uppercase">
                <Bot className="h-4 w-4" /> AI Assistant Response
              </div>
              {reply}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
