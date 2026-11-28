"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Landmark } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { siteConfig } from "@/config/site";

export default function LoanApplyPage() {
  const [step, setStep] = useState(1);

  // Step 1: Personal
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [locality, setLocality] = useState("");

  // Step 2: Employment
  const [employmentType, setEmploymentType] = useState<
    "salaried" | "self_employed"
  >("salaried");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [existingEmi, setExistingEmi] = useState("0");

  // Step 3: Property & Loan
  const [loanPurpose, setLoanPurpose] = useState("Purchase Ready Property");
  const [desiredAmount, setDesiredAmount] = useState("");
  const [propertyValue, setPropertyValue] = useState("");
  const [purchaseStatus, setPurchaseStatus] = useState("Property Shortlisted");
  const [preferredLoanType, setPreferredLoanType] = useState("Home Loan");

  // Step 4: Consent
  const [consentContact, setConsentContact] = useState(false);
  const [consentShare, setConsentShare] = useState(false);
  const [privacyAck, setPrivacyAck] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/loans/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          city,
          locality,
          employment_type: employmentType,
          monthly_income_inr: Number(monthlyIncome),
          existing_emi_inr: Number(existingEmi || 0),
          loan_purpose: loanPurpose,
          desired_loan_amount_inr: Number(desiredAmount),
          estimated_property_value_inr: Number(propertyValue),
          property_purchase_status: purchaseStatus,
          preferred_loan_type: preferredLoanType,
          consent_contact: consentContact,
          consent_share_lenders: consentShare,
          privacy_acknowledged: privacyAck,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check all fields and consent boxes.");
        return;
      }
      setReferenceCode(data.application.reference_code);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
            <Landmark className="h-3.5 w-3.5" /> {siteConfig.dsaPartner.name}{" "}
            Loan Enquiry
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Apply for Home Loan Assistance
          </h1>
          <p className="mt-1 text-xs text-beige">
            Step {step} of 4 • Minimal enquiry — no documents required upfront.
          </p>
        </div>

        {referenceCode ? (
          <div className="glass-panel rounded-2xl p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
              Enquiry Submitted
            </h2>
            <p className="mt-2 text-sm text-beige">
              Your Reference Code:{" "}
              <span className="font-mono font-semibold text-soft-gold">
                {referenceCode}
              </span>
            </p>
            <p className="mt-2 text-xs text-beige">
              Status: <strong className="text-ivory">Enquiry Submitted</strong>.
              Note: Submitting an enquiry does not constitute loan approval.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex rounded-full bg-gold px-6 py-2.5 text-xs font-semibold text-espresso"
            >
              View in Dashboard
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="glass-panel space-y-5 rounded-2xl p-6 sm:p-8"
          >
            {error && (
              <div className="rounded-xl border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-soft-gold">
                  Step 1 — Personal Details
                </h2>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile Number"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (e.g. Mumbai)"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Locality (e.g. Bandra West)"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso"
                >
                  Continue to Employment →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-soft-gold">
                  Step 2 — Employment Details
                </h2>
                <select
                  value={employmentType}
                  onChange={(e) =>
                    setEmploymentType(
                      e.target.value as "salaried" | "self_employed"
                    )
                  }
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                >
                  <option value="salaried">Salaried</option>
                  <option value="self_employed">Self-Employed</option>
                </select>
                <input
                  type="number"
                  required
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  placeholder="Monthly Net Income (INR)"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
                <input
                  type="number"
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(e.target.value)}
                  placeholder="Existing Monthly EMIs (INR)"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 rounded-xl border border-gold/30 py-2.5 text-sm text-ivory"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-2/3 rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso"
                  >
                    Continue to Property &amp; Loan →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-soft-gold">
                  Step 3 — Property &amp; Loan Details
                </h2>
                <select
                  value={preferredLoanType}
                  onChange={(e) => setPreferredLoanType(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                >
                  <option>Home Loan</option>
                  <option>Resale Property Home Loan</option>
                  <option>Under-Construction Property Home Loan</option>
                  <option>Home Loan Balance Transfer</option>
                  <option>Top-Up Loan</option>
                  <option>Loan Against Property</option>
                  <option>Commercial Property Loan</option>
                </select>
                <input
                  type="text"
                  required
                  value={loanPurpose}
                  onChange={(e) => setLoanPurpose(e.target.value)}
                  placeholder="Loan Purpose"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    required
                    value={desiredAmount}
                    onChange={(e) => setDesiredAmount(e.target.value)}
                    placeholder="Desired Loan Amount (INR)"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                  <input
                    type="number"
                    required
                    value={propertyValue}
                    onChange={(e) => setPropertyValue(e.target.value)}
                    placeholder="Estimated Property Value (INR)"
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
                <select
                  value={purchaseStatus}
                  onChange={(e) => setPurchaseStatus(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                >
                  <option>Property Shortlisted</option>
                  <option>Agreement / Allotment Ready</option>
                  <option>Still Exploring Properties</option>
                </select>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-1/3 rounded-xl border border-gold/30 py-2.5 text-sm text-ivory"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="w-2/3 rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso"
                  >
                    Continue to Consent →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-soft-gold">
                  Step 4 — Consent &amp; Disclosure
                </h2>
                <label className="flex items-start gap-2.5 text-xs text-beige">
                  <input
                    type="checkbox"
                    required
                    checked={consentContact}
                    onChange={(e) => setConsentContact(e.target.checked)}
                    className="mt-0.5 accent-gold"
                  />
                  <span>
                    I grant permission for AashiyanaX and Urban DSA loan
                    specialists to contact me regarding this enquiry.
                  </span>
                </label>
                <label className="flex items-start gap-2.5 text-xs text-beige">
                  <input
                    type="checkbox"
                    required
                    checked={consentShare}
                    onChange={(e) => setConsentShare(e.target.checked)}
                    className="mt-0.5 accent-gold"
                  />
                  <span>
                    I consent to share relevant application details with
                    authorized banks/NBFCs for eligibility evaluation.
                  </span>
                </label>
                <label className="flex items-start gap-2.5 text-xs text-beige">
                  <input
                    type="checkbox"
                    required
                    checked={privacyAck}
                    onChange={(e) => setPrivacyAck(e.target.checked)}
                    className="mt-0.5 accent-gold"
                  />
                  <span>
                    I acknowledge the privacy policy and understand that final
                    loan sanction rests solely with the lending institution.
                  </span>
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-1/3 rounded-xl border border-gold/30 py-2.5 text-sm text-ivory"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-2/3 rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Loan Enquiry"}
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
