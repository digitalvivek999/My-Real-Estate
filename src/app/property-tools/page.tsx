"use client";

import { useState } from "react";
import { Calculator, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { formatINR } from "@/lib/format";

type ToolId =
  | "emi"
  | "affordability"
  | "rental_yield"
  | "rent_vs_buy"
  | "stamp_duty"
  | "registration"
  | "area"
  | "brokerage"
  | "roi"
  | "eligibility";

const TOOLS: { id: ToolId; label: string }[] = [
  { id: "emi", label: "1. EMI Calculator" },
  { id: "affordability", label: "2. Home Affordability" },
  { id: "rental_yield", label: "3. Rental Yield" },
  { id: "rent_vs_buy", label: "4. Rent vs Buy" },
  { id: "stamp_duty", label: "5. Maharashtra Stamp Duty" },
  { id: "registration", label: "6. Registration Charges" },
  { id: "area", label: "7. Area Converter" },
  { id: "brokerage", label: "8. Brokerage Calculator" },
  { id: "roi", label: "9. Property ROI" },
  { id: "eligibility", label: "10. Home Loan Eligibility" },
];

export default function PropertyToolsPage() {
  const [active, setActive] = useState<ToolId>("emi");

  // Shared numeric inputs
  const [amount, setAmount] = useState(10000000);
  const [rate, setRate] = useState(8.75);
  const [years, setYears] = useState(20);
  const [monthlyRent, setMonthlyRent] = useState(45000);
  const [monthlyIncome, setMonthlyIncome] = useState(200000);
  const [existingEmi, setExistingEmi] = useState(15000);
  const [stampRatePct, setStampRatePct] = useState(6);
  const [regCap, setRegCap] = useState(30000);
  const [areaSqft, setAreaSqft] = useState(1000);
  const [brokeragePct, setBrokeragePct] = useState(1);
  const [appreciationPct, setAppreciationPct] = useState(6);

  const r = rate / 12 / 100;
  const n = years * 12;
  const emi =
    r === 0
      ? Math.round(amount / n)
      : Math.round((amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));

  const maxLoanCapacity = Math.round(
    (Math.max(0, monthlyIncome * 0.5 - existingEmi) * (Math.pow(1 + r, n) - 1)) /
      (r * Math.pow(1 + r, n) || 1)
  );

  const grossRentalYield = (((monthlyRent * 12) / (amount || 1)) * 100).toFixed(2);
  const stampDuty = Math.round((amount * stampRatePct) / 100);
  const brokerageAmt = Math.round((amount * brokeragePct) / 100);
  const projectedValue = Math.round(
    amount * Math.pow(1 + appreciationPct / 100, years)
  );

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
          <Calculator className="h-3.5 w-3.5" /> 10 Property Financial Tools
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory">
          Mumbai &amp; MMR Property Calculators
        </h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* TOOL SELECTOR */}
          <div className="space-y-2 lg:col-span-4">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActive(t.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                  active === t.id
                    ? "border-gold bg-gold text-espresso"
                    : "border-gold/20 bg-mocha/60 text-beige hover:text-ivory"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* CALCULATOR PANEL */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-8">
            <h2 className="font-serif text-2xl font-semibold text-soft-gold">
              {TOOLS.find((t) => t.id === active)?.label}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(active === "emi" ||
                active === "rental_yield" ||
                active === "rent_vs_buy" ||
                active === "stamp_duty" ||
                active === "registration" ||
                active === "brokerage" ||
                active === "roi") && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Property / Loan Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {(active === "emi" || active === "rent_vs_buy") && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Interest Rate (% p.a.)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {(active === "emi" ||
                active === "rent_vs_buy" ||
                active === "roi" ||
                active === "affordability" ||
                active === "eligibility") && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Tenure / Horizon (Years)
                  </label>
                  <input
                    type="number"
                    value={years}
                    onChange={(e) => setYears(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {(active === "rental_yield" || active === "rent_vs_buy") && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Monthly Rent (INR)
                  </label>
                  <input
                    type="number"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {(active === "affordability" || active === "eligibility") && (
                <>
                  <div>
                    <label className="mb-1 block text-xs text-beige">
                      Monthly Net Income (INR)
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
                </>
              )}

              {active === "stamp_duty" && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Configurable Stamp Duty Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={stampRatePct}
                    onChange={(e) => setStampRatePct(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {active === "registration" && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Configurable Registration Cap / Fee (INR)
                  </label>
                  <input
                    type="number"
                    value={regCap}
                    onChange={(e) => setRegCap(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {active === "area" && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Area in Square Feet (sq.ft)
                  </label>
                  <input
                    type="number"
                    value={areaSqft}
                    onChange={(e) => setAreaSqft(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {active === "brokerage" && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Brokerage Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={brokeragePct}
                    onChange={(e) => setBrokeragePct(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}

              {active === "roi" && (
                <div>
                  <label className="mb-1 block text-xs text-beige">
                    Expected Annual Appreciation (%)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={appreciationPct}
                    onChange={(e) => setAppreciationPct(Number(e.target.value))}
                    className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
                  />
                </div>
              )}
            </div>

            {/* RESULT DISPLAY */}
            <div className="mt-8 rounded-2xl border border-gold/30 bg-espresso/80 p-6">
              {active === "emi" && (
                <div>
                  <p className="text-xs text-beige">Estimated Monthly EMI</p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    ₹{emi.toLocaleString("en-IN")} / month
                  </p>
                </div>
              )}
              {(active === "affordability" || active === "eligibility") && (
                <div>
                  <p className="text-xs text-beige">
                    Indicative Loan Eligibility (50% FOIR)
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {formatINR(maxLoanCapacity)}
                  </p>
                </div>
              )}
              {active === "rental_yield" && (
                <div>
                  <p className="text-xs text-beige">Gross Annual Rental Yield</p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {grossRentalYield}% p.a.
                  </p>
                </div>
              )}
              {active === "rent_vs_buy" && (
                <div className="space-y-1 text-sm">
                  <p>
                    Estimated Monthly EMI:{" "}
                    <strong className="text-soft-gold">
                      ₹{emi.toLocaleString("en-IN")}
                    </strong>
                  </p>
                  <p>
                    Current Monthly Rent:{" "}
                    <strong className="text-ivory">
                      ₹{monthlyRent.toLocaleString("en-IN")}
                    </strong>
                  </p>
                </div>
              )}
              {active === "stamp_duty" && (
                <div>
                  <p className="text-xs text-beige">
                    Estimated Stamp Duty (@ {stampRatePct}%)
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {formatINR(stampDuty)}
                  </p>
                </div>
              )}
              {active === "registration" && (
                <div>
                  <p className="text-xs text-beige">
                    Estimated Registration Charge (1% capped at{" "}
                    {formatINR(regCap)})
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {formatINR(Math.min(regCap, Math.round(amount * 0.01)))}
                  </p>
                </div>
              )}
              {active === "area" && (
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <span className="text-beige">Sq. Meters</span>
                    <p className="font-semibold text-soft-gold">
                      {(areaSqft * 0.092903).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-beige">Sq. Yards</span>
                    <p className="font-semibold text-soft-gold">
                      {(areaSqft / 9).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-beige">Guntha</span>
                    <p className="font-semibold text-soft-gold">
                      {(areaSqft / 1089).toFixed(3)}
                    </p>
                  </div>
                  <div>
                    <span className="text-beige">Acres</span>
                    <p className="font-semibold text-soft-gold">
                      {(areaSqft / 43560).toFixed(4)}
                    </p>
                  </div>
                </div>
              )}
              {active === "brokerage" && (
                <div>
                  <p className="text-xs text-beige">
                    Estimated Brokerage (@ {brokeragePct}%)
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {formatINR(brokerageAmt)}
                  </p>
                </div>
              )}
              {active === "roi" && (
                <div>
                  <p className="text-xs text-beige">
                    Projected Property Value after {years} years
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold text-soft-gold">
                    {formatINR(projectedValue)}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-start gap-2 text-[11px] text-beige">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <span>
                Stamp duty, registration, and tax inputs are configurable. Verify
                current Maharashtra government rates before execution.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
