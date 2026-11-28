import Link from "next/link";
import { Building2, Landmark, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-gold/20 bg-mocha/60 text-beige">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/40 bg-espresso text-gold">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-semibold text-ivory">
                {siteConfig.brandName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-beige">
              {siteConfig.tagline}. Verified property discovery, masked contact
              protection, and transparent home finance assistance.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-soft-gold uppercase">
              Mumbai &amp; MMR
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/properties-in-mumbai" className="hover:text-ivory">
                  Properties in Mumbai
                </Link>
              </li>
              <li>
                <Link href="/properties-in-powai" className="hover:text-ivory">
                  Properties in Powai
                </Link>
              </li>
              <li>
                <Link
                  href="/properties-in-navi-mumbai"
                  className="hover:text-ivory"
                >
                  Properties in Navi Mumbai
                </Link>
              </li>
              <li>
                <Link href="/properties-in-thane" className="hover:text-ivory">
                  Properties in Thane
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-soft-gold uppercase">
              Finance &amp; Tools
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/home-loan" className="hover:text-ivory">
                  Home Loans ({siteConfig.dsaPartner.name})
                </Link>
              </li>
              <li>
                <Link href="/home-loan/apply" className="hover:text-ivory">
                  Apply for Home Loan
                </Link>
              </li>
              <li>
                <Link href="/property-tools" className="hover:text-ivory">
                  10 Financial Calculators
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-ivory">
                  Plans &amp; Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-soft-gold uppercase">
              Platform &amp; AI
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/list-property" className="hover:text-ivory">
                  Post a Property
                </Link>
              </li>
              <li>
                <Link href="/ai-studio" className="hover:text-ivory">
                  Seller &amp; Agent AI Studio
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-ivory">
                  Mumbai Real Estate Guides
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-ivory">
                  User Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-gold/20 bg-espresso/60 p-4 text-[11px] leading-relaxed text-beige">
          <div className="flex items-start gap-2">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <p>{siteConfig.dsaPartner.disclosure}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gold/15 pt-6 text-xs">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.brandName}. Built for
            Mumbai &amp; MMR.
          </p>
          <p className="inline-flex items-center gap-1.5 text-soft-gold">
            <ShieldCheck className="h-4 w-4" /> Masked Contact &amp; RLS
            Protected
          </p>
        </div>
      </div>
    </footer>
  );
}
