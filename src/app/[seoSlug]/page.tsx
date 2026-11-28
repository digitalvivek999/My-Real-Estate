import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { SEO_LANDING_PAGES } from "@/lib/seo/landings";
import { createClient } from "@/lib/supabase/server";
import type { PropertyListing } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}): Promise<Metadata> {
  const { seoSlug } = await params;
  const cfg = SEO_LANDING_PAGES[seoSlug];
  if (!cfg) return {};

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aashiyanax.in";

  return {
    title: cfg.title,
    description: cfg.description,
    alternates: { canonical: `${baseUrl}/${cfg.slug}` },
    openGraph: {
      title: cfg.title,
      description: cfg.description,
      url: `${baseUrl}/${cfg.slug}`,
    },
  };
}

export default async function SeoLandingPage({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}) {
  const { seoSlug } = await params;
  const cfg = SEO_LANDING_PAGES[seoSlug];
  if (!cfg) {
    notFound();
  }

  let listings: PropertyListing[] = [];
  try {
    const supabase = await createClient();
    let q = supabase
      .from("properties")
      .select(
        `
        id, owner_id, listed_by_role, title, slug, description, intent,
        price_inr, rent_inr, deposit_inr, maintenance_inr, price_negotiable,
        bhk, carpet_area_sqft, builtup_area_sqft, furnishing, parking_count,
        floor_number, total_floors, amenities, availability_date, is_available,
        rera_id, verification_status, moderation_status, is_featured, is_demo,
        latitude, longitude, created_at,
        location:locations(id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude),
        category:property_categories(id, group_name, name, slug),
        media:property_media(id, media_type, public_url, caption, sort_order)
        `
      )
      .eq("moderation_status", "approved")
      .limit(9);

    if (cfg.intent) q = q.eq("intent", cfg.intent);
    const { data } = await q;
    listings = (data ?? []) as unknown as PropertyListing[];
  } catch {
    listings = [];
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cfg.heading,
    description: cfg.description,
  };

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <nav className="mb-4 text-xs text-beige">
          <Link href="/" className="hover:text-soft-gold">
            Home
          </Link>{" "}
          / <span className="text-soft-gold">{cfg.heading}</span>
        </nav>

        <div className="glass-panel rounded-3xl p-8">
          <div className="inline-flex items-center gap-1.5 text-xs tracking-wider text-gold uppercase">
            <MapPin className="h-3.5 w-3.5" /> Mumbai &amp; MMR Curated Guide
          </div>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ivory">
            {cfg.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-beige">
            {cfg.intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/properties?intent=${cfg.intent || "buy"}&q=${encodeURIComponent(
                cfg.query || ""
              )}`}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold text-espresso"
            >
              Browse Live Inventory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/home-loan"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 text-xs font-semibold text-soft-gold"
            >
              Check Home Loan Eligibility
            </Link>
          </div>
        </div>

        <section className="mt-10">
          {listings.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-beige">
              No approved listings in this locality yet. Submit a listing or
              explore all Mumbai &amp; MMR properties.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
