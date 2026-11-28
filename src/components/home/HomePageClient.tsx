"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  Compass,
  Factory,
  Home,
  Landmark,
  MapPin,
  Search,
  Sparkles,
  Trees,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { siteConfig } from "@/config/site";
import type { PropertyListing } from "@/lib/format";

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

const MMR_QUICK_SEARCH = [
  "Worli",
  "Bandra West",
  "Powai",
  "Andheri West",
  "Thane",
  "Navi Mumbai",
];

const DEMO_SHOWCASE = [
  {
    title: "Sea-Facing Sky Residence (Showcase)",
    locality: "Worli Sea Face, South Mumbai",
    price: "DEMO — Indicative",
    specs: "4 BHK • 2,650 sq.ft Carpet",
    image: "/images/twilight-twin-towers.jpg",
  },
  {
    title: "Curved Oceanfront Sky Villa (Showcase)",
    locality: "Bandra West, Western Suburbs",
    price: "DEMO — Indicative",
    specs: "3 BHK • 1,920 sq.ft Carpet",
    image: "/images/curved-ocean-balcony.jpg",
  },
  {
    title: "Coastal Heritage Tower (Showcase)",
    locality: "Malabar Hill, South Mumbai",
    price: "DEMO — Indicative",
    specs: "4 BHK • 3,100 sq.ft Carpet",
    image: "/images/coastal-luxury-tower.jpg",
  },
];

const CATEGORIES = [
  {
    title: "Residential",
    items: "1 RK, 1–5+ BHK, Villa, Duplex, Penthouse, PG",
    icon: Home,
    href: "/properties?intent=buy",
  },
  {
    title: "Commercial",
    items: "Offices, Showrooms, Retail, Warehouses, Co-working",
    icon: Building2,
    href: "/properties?intent=lease",
  },
  {
    title: "Industrial",
    items: "Factories, Industrial Sheds & Industrial Land",
    icon: Factory,
    href: "/properties?intent=buy",
  },
  {
    title: "Land & Plots",
    items: "Residential Plots, Commercial Plots & Farmhouses",
    icon: Trees,
    href: "/properties?intent=buy",
  },
];

const LOCALITIES = [
  {
    name: "South Mumbai",
    sub: "Worli • Lower Parel • Malabar Hill • Colaba",
    href: "/properties-in-mumbai",
  },
  {
    name: "Western Suburbs",
    sub: "Bandra West • Juhu • Andheri • Borivali",
    href: "/1-bhk-for-rent-in-andheri",
  },
  {
    name: "Powai & Central",
    sub: "Powai • Chembur • Mulund",
    href: "/properties-in-powai",
  },
  {
    name: "Navi Mumbai",
    sub: "Vashi • Kharghar • Seawoods • Nerul",
    href: "/properties-in-navi-mumbai",
  },
  {
    name: "Thane",
    sub: "Ghodbunder Road • Hiranandani Estate",
    href: "/properties-in-thane",
  },
  {
    name: "Mira-Bhayandar",
    sub: "Mira Road East • Western Corridor",
    href: "/flats-for-sale-in-mumbai",
  },
];

export function HomePageClient({
  featuredProperties,
}: {
  featuredProperties: PropertyListing[];
}) {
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
        {/* 1. CINEMATIC ARABIAN SEA & MUMBAI SKYLINE HERO */}
        <section className="relative overflow-hidden border-b border-gold/20">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="/images/mumbai-sealink-hero.jpg"
              alt="Mumbai Bandra-Worli Sea Link and Arabian Sea skyline"
              className="animate-ocean-drift h-full w-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/85 to-espresso/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso via-transparent to-espresso/60" />
          </div>

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
            <div className="lg:col-span-7">
              <div className="hero-stagger mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-mocha/85 px-3.5 py-1.5 text-xs tracking-wider text-soft-gold uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Mumbai City &amp; MMR Luxury Real Estate
              </div>

              <h1 className="hero-stagger font-serif text-4xl leading-[1.06] font-semibold tracking-tight text-ivory sm:text-5xl lg:text-6xl">
                Curated Residences &amp;{" "}
                <span className="gold-gradient-text">
                  Intelligent Property Finance
                </span>
              </h1>

              <p className="hero-stagger mt-5 max-w-2xl text-base leading-relaxed text-beige sm:text-lg">
                {siteConfig.brandName} unites verified Mumbai &amp; MMR
                properties, 3D architectural previews, masked contact privacy,
                and compliant{" "}
                <span className="text-soft-gold">
                  {siteConfig.dsaPartner.name}
                </span>{" "}
                home loan assistance.
              </p>

              {/* ADVANCED SEARCH BAR */}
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
                          : "bg-espresso/65 text-beige hover:text-ivory"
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
                      className="w-full rounded-xl border border-gold/25 bg-espresso/85 py-3 pr-4 pl-10 text-sm text-ivory placeholder:text-beige/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <Link
                    href={`/properties?intent=${intent}&q=${encodeURIComponent(
                      query
                    )}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-espresso transition hover:bg-soft-gold"
                  >
                    <Search className="h-4 w-4" />
                    Explore
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-beige">
                  <span className="text-soft-gold">Popular MMR:</span>
                  {MMR_QUICK_SEARCH.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setQuery(loc)}
                      className="rounded-md border border-gold/20 bg-espresso/60 px-2.5 py-1 transition hover:border-gold/50 hover:text-ivory"
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5"
            >
              <div className="glass-panel relative h-[390px] overflow-hidden rounded-3xl border border-gold/30 sm:h-[450px]">
                <LuxuryTowersScene />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. FEATURED PROPERTIES (REAL DB OR CLEARLY LABELED DEMO) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs tracking-widest text-gold uppercase">
                Curated Inventory
              </span>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
                {featuredProperties.length > 0
                  ? "Featured Mumbai & MMR Properties"
                  : "Architectural Showcase (DEMO)"}
              </h2>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-soft-gold hover:underline"
            >
              View All Properties <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredProperties.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {DEMO_SHOWCASE.map((item) => (
                <div
                  key={item.title}
                  className="glass-panel overflow-hidden rounded-2xl"
                >
                  <div className="relative h-56 w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-amber-900/90 px-3 py-1 text-[10px] font-semibold tracking-wider text-amber-200 uppercase">
                      DEMO — Not Verified
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-serif text-xl font-semibold text-soft-gold">
                      {item.price}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-ivory">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-beige">{item.locality}</p>
                    <p className="mt-3 border-t border-gold/15 pt-3 text-xs text-beige">
                      {item.specs}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. PROPERTY CATEGORIES */}
        <section className="border-y border-gold/15 bg-mocha/40 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs tracking-widest text-gold uppercase">
              Marketplace Categories
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
              Residential, Commercial, Industrial &amp; Land
            </h2>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.title}
                    href={cat.href}
                    className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1 hover:border-gold/50"
                  >
                    <div>
                      <Icon className="h-7 w-7 text-gold" />
                      <h3 className="mt-4 font-serif text-2xl font-semibold text-ivory">
                        {cat.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-beige">
                        {cat.items}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-soft-gold">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. MUMBAI CITY & MMR LOCALITIES */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs tracking-widest text-gold uppercase">
            <Compass className="h-4 w-4" /> Geographic Architecture
          </div>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
            Explore Mumbai City &amp; MMR Localities
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LOCALITIES.map((loc) => (
              <Link
                key={loc.name}
                href={loc.href}
                className="glass-panel flex items-center justify-between rounded-2xl p-5 transition hover:border-gold/50"
              >
                <div>
                  <h3 className="font-serif text-xl font-semibold text-soft-gold">
                    {loc.name}
                  </h3>
                  <p className="mt-1 text-xs text-beige">{loc.sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-gold" />
              </Link>
            ))}
          </div>
        </section>

        {/* 5. SIGNATURE COASTAL ARCHITECTURE + URBAN DSA HOME LOANS */}
        <section className="border-y border-gold/15 bg-mocha/40 py-16">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <img
                src="/images/twilight-twin-towers.jpg"
                alt="Mumbai twilight skyline twin towers"
                className="col-span-2 h-56 w-full rounded-2xl object-cover border border-gold/25"
              />
              <img
                src="/images/curved-ocean-balcony.jpg"
                alt="Curved oceanfront sky balcony"
                className="h-44 w-full rounded-2xl object-cover border border-gold/25"
              />
              <img
                src="/images/coastal-luxury-tower.jpg"
                alt="Coastal luxury residential tower"
                className="h-44 w-full rounded-2xl object-cover border border-gold/25"
              />
            </div>

            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-espresso/80 px-3.5 py-1 text-xs text-soft-gold uppercase">
                <Landmark className="h-3.5 w-3.5" />
                {siteConfig.dsaPartner.name} Partner Finance
              </div>
              <h2 className="mt-4 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
                Home Loan &amp; Property Finance Assistance
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-beige">
                Apply for Home Loans, Resale Loans, Under-Construction Loans,
                Balance Transfers, or Loan Against Property with transparent
                11-stage tracking and role-isolated privacy.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/home-loan/apply"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-semibold text-espresso transition hover:bg-soft-gold"
                >
                  Apply for Home Loan <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/home-loan"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-xs font-semibold text-soft-gold transition hover:bg-gold/15"
                >
                  Check Eligibility &amp; EMI
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CALCULATORS, GUIDES & AI STUDIO */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass-panel flex flex-col justify-between rounded-2xl p-7">
              <div>
                <Calculator className="h-7 w-7 text-gold" />
                <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
                  10 Property Financial Calculators
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-beige">
                  EMI, Home Affordability, Rental Yield, Rent vs Buy,
                  Maharashtra Stamp Duty, Registration, Area Converter,
                  Brokerage, Property ROI, and Eligibility.
                </p>
              </div>
              <Link
                href="/property-tools"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-soft-gold hover:underline"
              >
                Open Financial Tools <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="glass-panel flex flex-col justify-between rounded-2xl p-7">
              <div>
                <BookOpen className="h-7 w-7 text-gold" />
                <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
                  Mumbai Guides &amp; Seller AI Studio
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-beige">
                  Explore Maharashtra RERA, Stamp Duty, and locality buying
                  guides—or draft luxury property descriptions with Seller AI.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-soft-gold hover:underline"
                >
                  Read Guides <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/ai-studio"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory hover:text-soft-gold"
                >
                  Open AI Studio <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
