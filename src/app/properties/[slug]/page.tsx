import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Car,
  Landmark,
  MapPin,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { EnquiryBox } from "@/components/properties/EnquiryBox";
import { createClient } from "@/lib/supabase/server";
import { formatINR, type PropertyListing } from "@/lib/format";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: property } = await supabase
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
    .eq("slug", slug)
    .maybeSingle();

  if (!property) {
    notFound();
  }

  const prop = property as unknown as PropertyListing;
  const isRental = prop.intent === "rent" || prop.intent === "lease";
  const priceDisplay = isRental
    ? `${formatINR(prop.rent_inr)} / month`
    : formatINR(prop.price_inr);
  const images = (prop.media ?? []).filter((m) => m.media_type === "image");

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-xs text-beige hover:text-soft-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Properties
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* GALLERY */}
            <div className="glass-panel overflow-hidden rounded-3xl">
              {images.length > 0 ? (
                <img
                  src={images[0].public_url}
                  alt={prop.title}
                  className="h-[360px] w-full object-cover sm:h-[440px]"
                />
              ) : (
                <div className="flex h-[340px] flex-col items-center justify-center bg-mocha text-gold/50">
                  <Building2 className="h-12 w-12" />
                  <span className="mt-2 text-xs tracking-widest uppercase">
                    {prop.category?.name || "AashiyanaX Listing"}
                  </span>
                </div>
              )}
            </div>

            {/* HEADER & SPECS */}
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-semibold text-espresso uppercase">
                  {prop.intent}
                </span>
                {prop.verification_status === "verified" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-950/50 px-3 py-1 text-[11px] text-emerald-300">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Property
                  </span>
                )}
                {prop.rera_id && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-[11px] text-soft-gold">
                    <ShieldCheck className="h-3.5 w-3.5" /> RERA: {prop.rera_id}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
                {prop.title}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-beige">
                <MapPin className="h-4 w-4 text-gold" />
                {prop.location?.name || "Mumbai & MMR"}
              </p>

              <p className="mt-4 font-serif text-3xl font-semibold text-soft-gold">
                {priceDisplay}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-gold/15 py-5 text-sm sm:grid-cols-4">
                <div>
                  <span className="block text-xs text-beige">Configuration</span>
                  <span className="font-semibold text-ivory">
                    {prop.bhk || prop.category?.name || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-beige">Carpet Area</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ivory">
                    <Maximize2 className="h-3.5 w-3.5 text-gold" />
                    {prop.carpet_area_sqft ? `${prop.carpet_area_sqft} sq.ft` : "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-beige">Furnishing</span>
                  <span className="font-semibold capitalize text-ivory">
                    {prop.furnishing?.replace("_", " ") || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-beige">Parking</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ivory">
                    <Car className="h-3.5 w-3.5 text-gold" />
                    {prop.parking_count}
                  </span>
                </div>
              </div>

              <h2 className="mt-6 font-serif text-2xl font-semibold text-ivory">
                About this Property
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-beige">
                {prop.description}
              </p>

              {Array.isArray(prop.amenities) && prop.amenities.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold tracking-wider text-gold uppercase">
                    Amenities
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {prop.amenities.map((am) => (
                      <span
                        key={am}
                        className="rounded-full border border-gold/25 bg-espresso/60 px-3 py-1 text-xs text-ivory"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR: MASKED CONTACT & HOME LOAN */}
          <div className="space-y-6 lg:col-span-4">
            <EnquiryBox
              propertyId={prop.id}
              ownerId={prop.owner_id}
              listedByRole={prop.listed_by_role}
            />

            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-center gap-2 text-xs tracking-wider text-soft-gold uppercase">
                <Landmark className="h-4 w-4" /> Home Loan Assistance
              </div>
              <p className="mt-2 text-xs leading-relaxed text-beige">
                Explore home loan options for this property in partnership with{" "}
                <strong className="text-ivory">Urban DSA</strong>. Final
                sanction rests with authorized banks &amp; NBFCs.
              </p>
              <Link
                href="/home-loan"
                className="mt-4 inline-flex w-full justify-center rounded-xl border border-gold/40 py-2.5 text-xs font-semibold text-soft-gold transition hover:bg-gold hover:text-espresso"
              >
                Check Eligibility &amp; Apply
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
