"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle, ShieldCheck, X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function WhatsAppSupportButton({
  label = "WhatsApp Support",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [topic, setTopic] = useState("Property Discovery (Mumbai & MMR)");

  const configuredNumber = siteConfig.whatsapp.number.replace(/[^\d]/g, "");

  function handleLaunch() {
    if (!consent || !configuredNumber) return;
    const text = encodeURIComponent(
      `${siteConfig.whatsapp.defaultMessage} Topic: ${topic}`
    );
    window.open(
      `https://wa.me/${configuredNumber}?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/45 bg-emerald-950/75 px-5 py-3 text-xs font-semibold text-emerald-200 backdrop-blur-md transition hover:scale-105 hover:bg-emerald-800/80 active:scale-95 ${className}`}
      >
        <MessageCircle className="h-4 w-4 text-emerald-300" />
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 text-ivory">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-soft-gold uppercase">
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                WhatsApp Concierge Support
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close WhatsApp support modal"
                className="text-beige hover:text-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1.5 block text-beige">
                  How can we assist you?
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/85 px-3 py-2.5 text-ivory"
                >
                  <option>Property Discovery (Mumbai &amp; MMR)</option>
                  <option>List My Property</option>
                  <option>Home Loan &amp; Urban DSA Enquiry</option>
                  <option>Customer Support / Verification</option>
                </select>
              </div>

              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-beige">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-gold"
                />
                <span>
                  I consent to connect with {siteConfig.brandName} customer
                  support via WhatsApp regarding my selected enquiry.
                </span>
              </label>

              {configuredNumber ? (
                <button
                  type="button"
                  disabled={!consent}
                  onClick={handleLaunch}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                >
                  Continue to WhatsApp
                </button>
              ) : (
                <div className="rounded-xl border border-gold/25 bg-espresso/80 p-3.5 text-beige">
                  <p>
                    Official WhatsApp business number is not configured in{" "}
                    <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> yet. Use our
                    secure enquiry form instead:
                  </p>
                  <Link
                    href="/home-loan/apply"
                    onClick={() => setOpen(false)}
                    className="mt-2 inline-block font-semibold text-soft-gold underline"
                  >
                    Submit Secure Enquiry →
                  </Link>
                </div>
              )}

              <p className="flex items-center gap-1.5 text-[11px] text-beige">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" />
                Consent-based &amp; privacy-first support.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
