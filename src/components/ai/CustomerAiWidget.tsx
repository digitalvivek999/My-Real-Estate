"use client";

import { useState } from "react";
import { MessageSquare, Send, Sparkles, X } from "lucide-react";

export function CustomerAiWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function askAi(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setReply(data.reply || data.error || "Unable to respond right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {open ? (
        <div className="glass-panel flex w-[340px] flex-col rounded-2xl border border-gold/35 shadow-2xl sm:w-[380px]">
          <div className="flex items-center justify-between border-b border-gold/20 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-soft-gold uppercase">
              <Sparkles className="h-4 w-4" /> AashiyanaX AI Concierge
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Concierge"
              className="text-beige hover:text-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto p-4 text-xs leading-relaxed text-beige">
            {reply ? (
              <p className="whitespace-pre-line text-ivory">{reply}</p>
            ) : (
              <p>
                Ask me about Mumbai &amp; MMR localities, real listings, or EMI
                affordability. I never invent prices or loan approvals.
              </p>
            )}
          </div>

          <form
            onSubmit={askAi}
            className="flex gap-2 border-t border-gold/20 p-3"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about Powai, Bandra, EMI..."
              className="flex-1 rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send question"
              className="rounded-xl bg-gold px-3 py-2 text-espresso disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-3 text-xs font-semibold text-espresso shadow-xl transition hover:bg-soft-gold"
        >
          <MessageSquare className="h-4 w-4" /> AI Concierge
        </button>
      )}
    </div>
  );
}
