"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Landmark,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { siteConfig } from "@/config/site";
import { formatINR } from "@/lib/format";

const LOAN_CATEGORIES = [
  {
    name: "Home Loan",
    desc: "Ready-to-move residential flats, villas, and independent houses across Mumbai & MMR.",
  },
  {
    name: "Resale Property Home Loan",
    desc: "Structured financing for verified resale societies with clear title.",
  },
  {
    name: "Under-Construction Home Loan",
    desc: "Tranche-based disbursement for MahaRERA-registered projects.",
  },
  {
    name: "Home Loan Balance Transfer",
    desc: "Explore refinancing options with authorized lending partners.",
  },
  {
    name: "Top-Up Loan",
    desc: "Additional funding over your existing home loan.",
  },
  {
    name: "Loan Against Property",
    desc: "Unlock capital against residential or commercial real estate.",
  },
  {
    name: "Commercial Property Loan",
    desc: "Financing for offices, retail shops, showrooms, and warehouses.",
  },
  {
    name: "Other Eligible Property Finance",
    desc: "Speak with an Urban DSA specialist for bespoke property finance options.",
  },
];

export default function HomeLoanPage() {
  const [loanAmount, setLoanAmount] = useState(7500000);
  const [ratePercent, setRatePercent] = useState(8.75);
  const [tenureYears, setTenureYears] = useState(20);

  const [monthlyIncome, setMonthlyIncome] = useState(180000);
  const [existingEmi, setExistingEmi] = useState(15000);

  const emi = useMemo(() => {
    const r = ratePercent / 12 / 100;
    const n = tenureYears * 12;
    if (r === 0) return Math.round(loanAmount / n);
    const factor = Math.pow(1 + r, n);
    return Math.round((loanAmount * r * factor) / (factor - 1));
  }, [loanAmount, ratePercent, tenureYears]);

  const indicativeEligibility = useMemo(() => {
    // Indicative 50% FOIR capacity estimate (non-binding; bank makes final decision)
    const availableMonthly = Math.max(0, monthlyIncome * 0.5 - existingEmi);
    const r = 0.0875 / 12;
    const n = 240;
    const factor = Math.pow(1 + r, n);
    return Math.round((availableMonthly * (factor - 1)) / (r * factor));
  }, [monthlyIncome, existingEmi]);

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* HERO */}
        <section className="glass-panel rounded-3xl p-8 sm:p-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3.5 py-1 text-xs tracking-wider text-soft-gold uppercase">
            <Landmark className="h-3.5 w-3.5" />
            In Partnership with {siteConfig.dsaPartner.name}
          </div>
          <h1 className="mt-4 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
            Home Loan &amp; Property Finance Assistance
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-beige sm:text-base">
            Explore verified property finance options across Mumbai City &amp;
            MMR. Submit a simple enquiry, estimate your EMI, and track your
            application transparently.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/home-loan/apply"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-espresso transition hover:bg-soft-gold"
            >
              Apply for Home Loan <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/home-loan/apply"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-sm font-semibold text-soft-gold transition hover:bg-gold/15"
            >
              <PhoneCall className="h-4 w-4" /> Request a Callback
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-5 py-3 text-sm text-beige transition hover:text-ivory"
            >
              Track Existing Application
            </Link>
          </div>
        </section>

        {/* INTERACTIVE EMI + ELIGIBILITY ESTIMATOR */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs tracking-wider text-gold uppercase">
              <Calculator className="h-4 w-4" /> Calculate Indicative EMI
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs text-beige">
                  <span>Loan Amount</span>
                  <span className="font-semibold text-ivory">
                    {formatINR(loanAmount)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={100000000}
                  step={500000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="mt-2 w-full accent-gold"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-beige">
                  <span>Indicative Interest Rate (% p.a.)</span>
                  <span className="font-semibold text-ivory">
                    {ratePercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={14}
                  step={0.1}
                  value={ratePercent}
                  onChange={(e) => setRatePercent(Number(e.target.value))}
                  className="mt-2 w-full accent-gold"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-beige">
                  <span>Tenure (Years)</span>
                  <span className="font-semibold text-ivory">
                    {tenureYears} yrs
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="mt-2 w-full accent-gold"
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-gold/25 bg-espresso/70 p-4">
              <span className="text-xs text-beige">Estimated Monthly EMI</span>
              <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                ₹{emi.toLocaleString("en-IN")} / month
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs tracking-wider text-gold uppercase">
              <CheckCircle2 className="h-4 w-4" /> Check Indicative Eligibility
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-beige">
                  Net Monthly Income (INR)
                </label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-beige">
                  Existing Monthly EMIs (INR)
                </label>
                <input
                  type="number"
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(Number(e.target.value))}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-gold/25 bg-espresso/70 p-4">
              <span className="text-xs text-beige">
                Indicative Borrowing Capacity (20 yrs @ 8.75% illustrative)
              </span>
              <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                {formatINR(indicativeEligibility)}
              </p>
              <p className="mt-1 text-[11px] text-beige">
                *Illustrative only. Final sanction &amp; rate are determined
                solely by the lending bank/NBFC.
              </p>
            </div>
          </div>
        </section>

        {/* LOAN PRODUCT CATEGORIES */}
        <section className="mt-12">
          <h2 className="font-serif text-3xl font-semibold text-ivory">
            Property Finance Categories
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LOAN_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="glass-panel flex h-full flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <h3 className="font-serif text-xl font-semibold text-soft-gold">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-beige">
                    {cat.desc}
                  </p>
                </div>
                <Link
                  href="/home-loan/apply"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ivory hover:text-soft-gold"
                >
                  Enquire Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* COMPLIANCE DISCLOSURE */}
        <section className="mt-10 rounded-2xl border border-gold/25 bg-mocha/60 p-5 text-xs leading-relaxed text-beige">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <p>{siteConfig.dsaPartner.disclosure}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
