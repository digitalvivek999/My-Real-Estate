"use client";

import Link from "next/link";
import { Building2, Calculator, Landmark, Menu, X } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gold/20 bg-espresso/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/40 bg-mocha text-gold">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif text-xl font-semibold tracking-wide text-ivory">
              {siteConfig.brandName}
            </span>
            <span className="block text-[10px] tracking-[0.22em] text-gold uppercase">
              Mumbai &amp; MMR
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-beige md:flex">
          <Link href="/properties" className="transition hover:text-soft-gold">
            Properties
          </Link>
          <Link
            href="/list-property"
            className="transition hover:text-soft-gold"
          >
            Post Property
          </Link>
          <Link
            href="/home-loan"
            className="flex items-center gap-1.5 transition hover:text-soft-gold"
          >
            <Landmark className="h-4 w-4 text-gold" />
            Home Loans
          </Link>
          <Link
            href="/property-tools"
            className="flex items-center gap-1.5 transition hover:text-soft-gold"
          >
            <Calculator className="h-4 w-4 text-gold" />
            Calculators
          </Link>
          <Link href="/blog" className="transition hover:text-soft-gold">
            Guides
          </Link>
          <Link href="/dashboard" className="transition hover:text-soft-gold">
            Dashboard
          </Link>
          <Link href="/login" className="transition hover:text-soft-gold">
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-gold px-4 py-2 font-medium text-espresso transition hover:bg-soft-gold"
          >
            Get Started
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-gold/25 p-2 text-ivory md:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gold/15 bg-mocha px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm text-ivory">
            <Link href="/properties" onClick={() => setOpen(false)}>
              Properties
            </Link>
            <Link href="/list-property" onClick={() => setOpen(false)}>
              Post Property
            </Link>
            <Link href="/home-loan" onClick={() => setOpen(false)}>
              Home Loans (Urban DSA)
            </Link>
            <Link href="/home-loan" onClick={() => setOpen(false)}>
              Calculators
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)}>
              Dashboard
            </Link>
            <Link href="/login" onClick={() => setOpen(false)}>
              Sign In
            </Link>
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex justify-center rounded-full bg-gold px-4 py-2 font-medium text-espresso"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
