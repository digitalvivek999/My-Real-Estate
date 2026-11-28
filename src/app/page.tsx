"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  Building,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { siteConfig } from "@/config/site";

const LuxuryTowersScene = dynamic(
  () =>
    import("@/components/three/LuxuryTowersScene").then(
      (mod) => mod.LuxuryTowersScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[380px] items-center justify-center rounded-2xl border border-gold/20 bg-mocha/40 text-sm text-beige">
        Loading 3D Architectural Showcase...
      </div>
    ),
  }
);

const MMR_LOCALITIES = [
  "Worli, South Mumbai",
  "Bandra West, Western Suburbs",
  "Powai, Eastern Suburbs",
  "Andheri West, Mumbai Suburban",
  "Vashi, Navi Mumbai",
  "Hiranandani Estate, Thane",
  "Mira Road East, Mira-Bhayandar",
];

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [intent, setIntent] = useState<"buy" | "rent" | "lease">("buy");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />

      <main ref={heroRef}>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-gold/15">
          {/* Dynamic Ocean / Arabian Sea Background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80"
              alt="Arabian Sea coastline backdrop"
              className="animate-ocean-drift h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/92 via-white/75 to-mocha/85" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(13,92,77,0.14),transparent_52%)]" />
          </div>

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
            <div className="lg:col-span-7">
              <div className="hero-stagger mb-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha/80 px-3.5 py-1.5 text-xs tracking-wider text-soft-gold uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Mumbai City &amp; MMR Real Estate Ecosystem
              </div>

              <h1 className="hero-stagger font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-ivory sm:text-5xl lg:text-6xl">
                Curated Luxury Homes &amp;{" "}
                <span className="gold-gradient-text">
                  Intelligent Property Finance
                </span>
              </h1>

              <p className="hero-stagger mt-5 max-w-2xl text-base leading-relaxed text-beige sm:text-lg">
                {siteConfig.brandName} unites verified residences, commercial
                landmarks, 3D architectural previews, and compliant{" "}
                <span className="text-soft-gold">
                  {siteConfig.dsaPartner.name}
                </span>{" "}
                home loan assistance across South Mumbai, Suburbs, Navi Mumbai,
                and Thane.
              </p>

              {/* ADVANCED PROPERTY SEARCH BAR */}
              <div className="hero-stagger glass-panel mt-8 rounded-2xl p-4 shadow-2xl">
                <div className="mb-3 flex flex-wrap gap-2">
                  {(["buy", "rent", "lease"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setIntent(tab)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                        intent === tab
                          ? "bg-gold text-espresso"
                          : "bg-espresso/60 text-beige hover:text-ivory"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <MapPin className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search Worli, Bandra, Powai, Thane, Navi Mumbai..."
                      className="w-full rounded-xl border border-gold/25 bg-espresso/80 py-3 pr-4 pl-10 text-sm text-ivory placeholder:text-beige/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <Link
                    href={`/properties?intent=${intent}&q=${encodeURIComponent(query)}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-espresso transition hover:bg-soft-gold"
                  >
                    <Search className="h-4 w-4" />
                    Explore
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-beige">
                  <span className="text-gold/80">Popular MMR:</span>
                  {MMR_LOCALITIES.slice(0, 4).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setQuery(loc)}
                      className="rounded-md border border-gold/15 bg-espresso/50 px-2.5 py-1 transition hover:border-gold/40 hover:text-ivory"
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3D INTERACTIVE CANVAS */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5"
            >
              <div className="glass-panel relative h-[400px] overflow-hidden rounded-3xl border border-gold/30 sm:h-[460px]">
                <LuxuryTowersScene />
              </div>
            </motion.div>
          </div>
        </section>

        {/* CORE PILLARS */}
        <section
          id="explore"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="glass-panel rounded-2xl p-6">
              <Building className="mb-4 h-7 w-7 text-gold" />
              <h2 className="font-serif text-2xl font-semibold text-ivory">
                Mumbai City &amp; MMR Hierarchy
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-beige">
                Dedicated geographic architecture separating South Mumbai,
                Western &amp; Central Suburbs, Navi Mumbai, Thane, and
                Mira-Bhayandar—scalable pan-India.
              </p>
            </div>

            <div id="home-loan" className="glass-panel rounded-2xl p-6">
              <Landmark className="mb-4 h-7 w-7 text-gold" />
              <h2 className="font-serif text-2xl font-semibold text-ivory">
                Home Loan &amp; {siteConfig.dsaPartner.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-beige">
                Multi-step loan enquiry, transparent 11-stage tracking, and
                role-isolated DSA lead management. Final sanction rests solely
                with authorized banks/NBFCs.
              </p>
            </div>

            <div id="tools" className="glass-panel rounded-2xl p-6">
              <ShieldCheck className="mb-4 h-7 w-7 text-gold" />
              <h2 className="font-serif text-2xl font-semibold text-ivory">
                Verified &amp; Masked Contact
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-beige">
                RERA-ready listings, Row Level Security, consent-based contact
                reveal, and AI-assisted moderation without fabricating prices or
                approvals.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-mocha/60 p-6">
            <div>
              <p className="text-xs tracking-widest text-gold uppercase">
                Phase 2 Foundation Active
              </p>
              <p className="mt-1 text-sm text-beige">
                Next phases will activate full property listings, search + map,
                dashboards, Urban DSA workflow, AI assistants, and Razorpay test
                mode.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-espresso transition hover:bg-soft-gold"
            >
              Create Account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
