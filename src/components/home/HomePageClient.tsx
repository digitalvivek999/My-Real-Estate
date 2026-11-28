"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Calculator,
  Compass,
  Factory,
  Heart,
  Home,
  Landmark,
  Lock,
  MapPin,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { siteConfig } from "@/config/site";
import { formatINR, type PropertyListing } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger);

const LuxuryTowersScene = dynamic(
  () =>
    import("@/components/three/LuxuryTowersScene").then(
      (mod) => mod.LuxuryTowersScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-3xl border border-gold/25 bg-mocha/50 text-sm text-beige">
        Loading 3D Mumbai Skyline...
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
    items: "1 RK, 1–5+ BHK, Villa, Duplex, Penthouse, PG & Hostel",
    icon: Home,
    href: "/properties?intent=buy",
  },
  {
    title: "Commercial",
    items: "Offices, Showrooms, Retail, Warehouses & Co-working",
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

const TRUST_PILLARS = [
  {
    title: "MahaRERA Transparency",
    desc: "Dedicated RERA registration fields and clear project ownership disclosures on listings.",
    icon: BadgeCheck,
  },
  {
    title: "Masked Contact Privacy",
    desc: "Phone numbers stay hidden in public APIs; contact happens via consent-logged enquiries.",
    icon: Lock,
  },
  {
    title: "AI Fraud & Price Guard",
    desc: "AI risk scoring flags duplicate listings and outlier pricing for human moderation review.",
    icon: ShieldCheck,
  },
];

export function HomePageClient({
  featuredProperties,
}: {
  featuredProperties: PropertyListing[];
}) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [intent, setIntent] = useState<"buy" | "rent" | "lease">("buy");
  const [query, setQuery] = useState("");
  const [bhkFilter, setBhkFilter] = useState("");
  const [demoSaved, setDemoSaved] = useState<Record<string, boolean>>({});

  // Interactive Home Loan EMI preview state
  const [loanAmt, setLoanAmt] = useState(12500000);
  const [loanTenure, setLoanTenure] = useState(20);
  const previewEmi = useMemo(() => {
    const r = 8.75 / 12 / 100;
    const n = loanTenure * 12;
    const f = Math.pow(1 + r, n);
    return Math.round((loanAmt * r * f) / (f - 1));
  }, [loanAmt, loanTenure]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((sec) => {
        gsap.from(sec, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sec,
            start: "top 84%",
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-espresso text-ivory">
      <Navbar />

      <main>
        {/* 1 & 2. CINEMATIC OCEAN VIDEO HERO + ADVANCED SEARCH + 3D SKYLINE */}
        <section className="relative overflow-hidden border-b border-gold/20">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <video
              autoPlay
              muted
              loop
              playsInline
              poster="/images/mumbai-sealink-hero.jpg"
              className="h-full w-full object-cover opacity-50"
            >
              <source src="/videos/ocean-hero.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/85 to-espresso/55" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso via-transparent to-espresso/65" />
          </div>

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-7">
              <div className="hero-stagger mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-mocha/85 px-4 py-1.5 text-xs font-medium tracking-wider text-soft-gold uppercase backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                Mumbai City &amp; MMR Luxury Real Estate
              </div>

              <h1 className="hero-stagger font-serif text-4xl leading-[1.04] font-semibold tracking-tight text-ivory sm:text-6xl lg:text-[64px]">
                Curated Coastal Living &amp;{" "}
                <span className="gold-gradient-text">
                  Intelligent Property Finance
                </span>
              </h1>

              <p className="hero-stagger mt-6 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
                {siteConfig.brandName} unites verified Mumbai &amp; MMR
                residences, interactive 3D architecture, masked contact privacy,
                and compliant{" "}
                <span className="font-semibold text-soft-gold">
                  {siteConfig.dsaPartner.name}
                </span>{" "}
                home loan assistance.
              </p>

              {/* ADVANCED GLASSMORPHIC SEARCH PANEL */}
              <div className="hero-stagger glass-panel mt-8 rounded-3xl p-5 shadow-2xl">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {(["buy", "rent", "lease"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setIntent(tab)}
                      className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase transition duration-200 ${
                        intent === tab
                          ? "bg-gold text-espresso shadow-md"
                          : "bg-espresso/65 text-beige hover:text-ivory"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <MapPin className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-gold" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Worli, Bandra West, Powai, Thane, Navi Mumbai..."
                      className="w-full rounded-2xl border border-gold/30 bg-espresso/85 py-3.5 pr-4 pl-11 text-sm text-ivory placeholder:text-beige/65 focus:border-soft-gold focus:outline-none"
                    />
                  </div>
                  <select
                    value={bhkFilter}
                    onChange={(e) => setBhkFilter(e.target.value)}
                    aria-label="Select BHK"
                    className="rounded-2xl border border-gold/30 bg-espresso/85 px-4 py-3.5 text-sm text-ivory focus:border-soft-gold focus:outline-none"
                  >
                    <option value="">Any BHK</option>
                    <option value="1 BHK">1 BHK</option>
                    <option value="2 BHK">2 BHK</option>
                    <option value="3 BHK">3 BHK</option>
                    <option value="4 BHK">4 BHK</option>
                  </select>
                  <MagneticButton
                    href={`/properties?intent=${intent}&q=${encodeURIComponent(
                      query
                    )}${bhkFilter ? `&bhk=${encodeURIComponent(bhkFilter)}` : ""}`}
                    className="rounded-2xl px-7 py-3.5"
                  >
                    <Search className="h-4 w-4" />
                    Explore
                  </MagneticButton>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-beige">
                  <span className="font-medium text-soft-gold">
                    Popular MMR:
                  </span>
                  {MMR_QUICK_SEARCH.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setQuery(loc)}
                      className="rounded-full border border-gold/25 bg-espresso/60 px-3 py-1 transition hover:border-soft-gold hover:text-ivory"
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
              transition={{ duration: 0.8 }}
              className="lg:col-span-5"
            >
              <div className="glass-panel relative h-[410px] overflow-hidden rounded-3xl border border-gold/35 sm:h-[480px]">
                <LuxuryTowersScene />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. FEATURED PROPERTY SHOWCASE (ALTERNATING LIGHT SECTION: WARM IVORY) */}
        <section className="reveal-section bg-ivory py-20 text-espresso lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">
                  Curated Portfolio
                </span>
                <h2 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
                  {featuredProperties.length > 0
                    ? "Featured Mumbai & MMR Residences"
                    : "Architectural Showcase (DEMO)"}
                </h2>
              </div>
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-white px-5 py-2.5 text-xs font-semibold text-espresso transition hover:border-gold hover:bg-espresso hover:text-ivory"
              >
                Explore Live Inventory <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {featuredProperties.length > 0 ? (
              <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            ) : (
              <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {DEMO_SHOWCASE.map((item) => {
                  const isFav = !!demoSaved[item.title];
                  return (
                    <div
                      key={item.title}
                      className="group overflow-hidden rounded-3xl border border-espresso/12 bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                    >
                      <div className="relative h-64 w-full overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/85 via-transparent to-transparent" />
                        <span className="absolute top-3.5 left-3.5 rounded-full bg-amber-900/95 px-3 py-1 text-[10px] font-semibold tracking-wider text-amber-200 uppercase">
                          DEMO — Not Verified
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDemoSaved((p) => ({
                              ...p,
                              [item.title]: !p[item.title],
                            }))
                          }
                          aria-label="Favourite demo property"
                          className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-espresso/75 text-ivory backdrop-blur-md transition hover:scale-110 hover:bg-gold hover:text-espresso active:scale-90"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFav ? "fill-soft-gold text-soft-gold" : ""
                            }`}
                          />
                        </button>
                        <div className="absolute bottom-3.5 left-3.5 rounded-xl border border-gold/40 bg-espresso/80 px-3.5 py-1.5 backdrop-blur-md">
                          <p className="font-serif text-lg font-semibold text-soft-gold">
                            {item.price}
                          </p>
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-espresso">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-mocha/75">
                          <MapPin className="h-4 w-4 text-gold" />
                          {item.locality}
                        </p>
                        <p className="mt-4 border-t border-espresso/10 pt-3.5 text-xs font-medium text-mocha/70">
                          {item.specs}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. PROPERTY CATEGORIES (DARK SECTION: MOCHA) */}
        <section className="reveal-section border-y border-gold/20 bg-mocha py-20 text-ivory lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">
              Database-Driven Categories
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
              Residential, Commercial, Industrial &amp; Land
            </h2>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.title}
                    href={cat.href}
                    className="group glass-panel flex flex-col justify-between rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 hover:border-soft-gold/60"
                  >
                    <div>
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-espresso/75 text-soft-gold transition group-hover:scale-110 group-hover:bg-gold group-hover:text-espresso">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 font-serif text-2xl font-semibold text-ivory">
                        {cat.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-beige">
                        {cat.items}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-soft-gold">
                      Browse {cat.title}{" "}
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. MUMBAI & MMR LOCALITY EXPLORER (LIGHT SECTION: WHITE) */}
        <section className="reveal-section bg-white py-20 text-espresso lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-gold uppercase">
              <Compass className="h-4 w-4" /> Hierarchical Geography
            </div>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
              Explore Mumbai City &amp; MMR Localities
            </h2>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {LOCALITIES.map((loc) => (
                <Link
                  key={loc.name}
                  href={loc.href}
                  className="group flex items-center justify-between rounded-2xl border border-espresso/12 bg-ivory/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-gold hover:bg-ivory hover:shadow-xl"
                >
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-espresso group-hover:text-gold">
                      {loc.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-mocha/75">{loc.sub}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-gold transition group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. SIGNATURE COASTAL PROJECTS (DARK SECTION: ESPRESSO) */}
        <section className="reveal-section border-y border-gold/20 bg-espresso py-20 text-ivory lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">
              Signature Coastal Living
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
              Mumbai Waterfront &amp; Sky-Villa Architecture
            </h2>

            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              <div className="group relative overflow-hidden rounded-3xl border border-gold/25 lg:col-span-7">
                <img
                  src="/images/twilight-twin-towers.jpg"
                  alt="Mumbai twilight skyline twin towers"
                  className="h-[360px] w-full object-cover transition duration-700 group-hover:scale-105 lg:h-[440px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso via-transparent to-transparent" />
                <div className="glass-panel absolute bottom-5 left-5 right-5 rounded-2xl p-5 sm:right-auto sm:max-w-md">
                  <p className="text-xs font-semibold tracking-wider text-soft-gold uppercase">
                    Twilight Waterfront
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-ivory">
                    Sea-Link Panorama Residences
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:col-span-5">
                <div className="group relative overflow-hidden rounded-3xl border border-gold/25">
                  <img
                    src="/images/curved-ocean-balcony.jpg"
                    alt="Sunlit curved oceanfront balcony"
                    className="h-[208px] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="group relative overflow-hidden rounded-3xl border border-gold/25">
                  <img
                    src="/images/coastal-luxury-tower.jpg"
                    alt="Coastal luxury residential tower"
                    className="h-[208px] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. HOME LOAN & URBAN DSA ASSISTANCE (LIGHT SECTION: WARM IVORY) */}
        <section className="reveal-section bg-ivory py-20 text-espresso lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs font-semibold tracking-wider text-gold uppercase">
                <Landmark className="h-3.5 w-3.5" />
                {siteConfig.dsaPartner.name} Partner Finance
              </div>
              <h2 className="mt-4 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
                Home Loan &amp; Property Finance Assistance
              </h2>
              <p className="mt-4 text-base leading-relaxed text-mocha/80">
                Apply for Home Loans, Resale Loans, Under-Construction Loans,
                Balance Transfers, Top-Up Loans, or Loan Against Property with
                transparent 11-stage tracking and role-isolated data privacy.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <MagneticButton href="/home-loan/apply">
                  Apply for Home Loan <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <Link
                  href="/home-loan"
                  className="inline-flex items-center gap-2 rounded-full border border-espresso/25 bg-white px-6 py-3.5 text-sm font-semibold text-espresso transition hover:border-gold"
                >
                  <PhoneCall className="h-4 w-4 text-gold" /> Check Eligibility
                </Link>
              </div>

              <p className="mt-6 rounded-2xl border border-espresso/10 bg-white/80 p-4 text-xs leading-relaxed text-mocha/75">
                {siteConfig.dsaPartner.disclosure}
              </p>
            </div>

            {/* ANIMATED INTERACTIVE EMI PREVIEW CARD */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-gold/35 bg-espresso p-7 text-ivory shadow-2xl sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-soft-gold uppercase">
                    Live EMI Preview
                  </span>
                  <span className="rounded-full bg-mocha px-3 py-1 text-[11px] text-beige">
                    @ 8.75% p.a. illustrative
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="flex justify-between text-xs text-beige">
                      <span>Desired Loan Amount</span>
                      <span className="font-semibold text-ivory">
                        {formatINR(loanAmt)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000000}
                      max={100000000}
                      step={500000}
                      value={loanAmt}
                      onChange={(e) => setLoanAmt(Number(e.target.value))}
                      className="mt-2 w-full accent-gold"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-beige">
                      <span>Tenure</span>
                      <span className="font-semibold text-ivory">
                        {loanTenure} Years
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={1}
                      value={loanTenure}
                      onChange={(e) => setLoanTenure(Number(e.target.value))}
                      className="mt-2 w-full accent-gold"
                    />
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-gold/30 bg-mocha/80 p-5">
                  <p className="text-xs text-beige">Estimated Monthly EMI</p>
                  <p className="mt-1 font-serif text-4xl font-semibold text-soft-gold">
                    ₹{previewEmi.toLocaleString("en-IN")} / mo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8 & 9. CALCULATORS + GUIDES & AI STUDIO (DARK SECTION: MOCHA) */}
        <section className="reveal-section border-y border-gold/20 bg-mocha py-20 text-ivory lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="glass-panel flex flex-col justify-between rounded-3xl p-8">
                <div>
                  <Calculator className="h-8 w-8 text-gold" />
                  <h2 className="mt-5 font-serif text-3xl font-semibold text-ivory">
                    10 Property Financial Calculators
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-beige">
                    EMI, Home Affordability, Rental Yield, Rent vs Buy,
                    Maharashtra Stamp Duty, Registration, Area Converter,
                    Brokerage, Property ROI, and Home Loan Eligibility.
                  </p>
                </div>
                <div className="mt-7">
                  <MagneticButton href="/property-tools">
                    Open All 10 Tools <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </div>
              </div>

              <div className="glass-panel flex flex-col justify-between rounded-3xl p-8">
                <div>
                  <BookOpen className="h-8 w-8 text-gold" />
                  <h2 className="mt-5 font-serif text-3xl font-semibold text-ivory">
                    Mumbai Guides &amp; Seller AI Studio
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-beige">
                    Explore MahaRERA, Stamp Duty &amp; Locality Guides, or craft
                    high-converting listing descriptions using our AI Studio.
                  </p>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <MagneticButton href="/blog">
                    Read Guides <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                  <MagneticButton href="/ai-studio" variant="outline">
                    Open AI Studio
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. TRUST & VERIFICATION FEATURES (LIGHT SECTION: WHITE) */}
        <section className="reveal-section bg-white py-20 text-espresso lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">
                Security &amp; Trust Architecture
              </span>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
                Built on Privacy, Verification &amp; Compliance
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {TRUST_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-espresso/12 bg-ivory/65 p-7 transition hover:-translate-y-1 hover:border-gold"
                  >
                    <Icon className="h-8 w-8 text-gold" />
                    <h3 className="mt-4 font-serif text-2xl font-semibold text-espresso">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-mocha/75">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. PREMIUM CTA BANNER (DARK SECTION: ESPRESSO) */}
        <section className="reveal-section bg-espresso py-20 text-ivory">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
            <h2 className="font-serif text-4xl font-semibold text-ivory sm:text-5xl">
              Ready to List or Discover Your Next{" "}
              <span className="gold-gradient-text">Mumbai Address</span>?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-beige">
              Post verified properties as an owner, agent, or builder—or apply
              for bespoke property finance with Urban DSA.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <MagneticButton href="/list-property">
                Post Your Property <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton href="/properties" variant="outline">
                Browse Properties
              </MagneticButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
