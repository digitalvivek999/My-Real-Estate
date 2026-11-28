"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, Send, ShieldCheck } from "lucide-react";

interface EnquiryBoxProps {
  propertyId: string;
  ownerId: string;
  listedByRole: string;
}

export function EnquiryBox({
  propertyId,
  ownerId,
  listedByRole,
}: EnquiryBoxProps) {
  const [message, setMessage] = useState(
    "Hello, I am interested in this property. Please share availability and visit timings."
  );
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: propertyId,
          receiver_id: ownerId,
          message,
          contact_consent: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Could not send enquiry.");
        return;
      }
      setStatus("sent");
    } catch {
      setStatus("error");
      setErrorMsg("Network error while sending enquiry.");
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex items-center gap-2 text-xs tracking-wider text-soft-gold uppercase">
        <Lock className="h-3.5 w-3.5" />
        Masked Contact &amp; Secure Enquiry
      </div>
      <p className="mt-2 text-xs text-beige">
        Phone numbers are hidden on public listings for privacy. Send a
        consent-based enquiry to the{" "}
        <span className="capitalize text-ivory">{listedByRole}</span>.
      </p>

      {status === "sent" ? (
        <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-950/40 p-4 text-xs text-emerald-200">
          Enquiry sent securely! You will be notified once the lister responds.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {errorMsg && (
            <div className="rounded-xl border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
              {errorMsg}{" "}
              {errorMsg.toLowerCase().includes("sign in") && (
                <Link href="/login" className="underline text-soft-gold">
                  Sign in here
                </Link>
              )}
            </div>
          )}

          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-gold/25 bg-espresso/80 p-3 text-xs text-ivory focus:border-gold focus:outline-none"
          />

          <label className="flex items-start gap-2 text-[11px] text-beige">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-gold"
            />
            <span>
              I consent to share my enquiry and contact preference with this
              lister.
            </span>
          </label>

          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-2.5 text-xs font-semibold text-espresso transition hover:bg-soft-gold disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {status === "sending" ? "Sending..." : "Send Secure Enquiry"}
          </button>
        </form>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-gold/15 pt-3 text-[11px] text-beige">
        <ShieldCheck className="h-4 w-4 text-gold" />
        Spam-protected &amp; audit-logged by AashiyanaX
      </div>
    </div>
  );
}
