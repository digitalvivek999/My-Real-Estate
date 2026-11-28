"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  Building2,
  Heart,
  MapPin,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { formatINR, type PropertyListing } from "@/lib/format";

interface PropertyCardProps {
  property: PropertyListing;
  initialSaved?: boolean;
}

export function PropertyCard({
  property,
  initialSaved = false,
}: PropertyCardProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);

  const primaryImage = property.media?.find((m) => m.media_type === "image");
  const isRental = property.intent === "rent" || property.intent === "lease";
  const priceDisplay = isRental
    ? `${formatINR(property.rent_inr)} / mo`
    : formatINR(property.price_inr);

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/saved-properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ property_id: property.id }),
      });
      if (res.ok) {
        const data = (await res.json()) as { saved: boolean };
        setSaved(data.saved);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Link
      href={`/properties/${property.slug}`}
      className="group glass-panel flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-gold/50"
    >
      <div className="relative h-52 w-full overflow-hidden bg-mocha">
        {primaryImage ? (
          <img
            src={primaryImage.public_url}
            alt={property.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-mocha to-espresso text-gold/50">
            <Building2 className="h-10 w-10" />
            <span className="mt-2 text-[11px] tracking-widest uppercase">
              {property.category?.name || "AashiyanaX"}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-espresso/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-soft-gold uppercase backdrop-blur-md">
            {property.intent}
          </span>
          {property.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold tracking-wider text-espresso uppercase">
              <Sparkles className="h-3 w-3" /> Featured
            </span>
          )}
          {property.is_demo && (
            <span className="rounded-full bg-amber-900/90 px-2.5 py-1 text-[10px] font-semibold text-amber-200 uppercase">
              DEMO
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSave}
          aria-label="Save property"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-espresso/80 text-ivory backdrop-blur-md transition hover:bg-gold hover:text-espresso"
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-gold text-gold" : ""}`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-serif text-2xl font-semibold text-soft-gold">
            {priceDisplay}
          </p>
          {property.verification_status === "verified" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
              <BadgeCheck className="h-3 w-3" /> Verified
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-ivory group-hover:text-soft-gold">
          {property.title}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-xs text-beige">
          <MapPin className="h-3.5 w-3.5 text-gold" />
          {property.location?.name || "Mumbai & MMR"}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gold/15 pt-3 text-xs text-beige">
          {property.bhk && <span>{property.bhk}</span>}
          {property.carpet_area_sqft && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3 w-3 text-gold" />
              {property.carpet_area_sqft} sq.ft
            </span>
          )}
          <span className="ml-auto capitalize text-gold/90">
            By {property.listed_by_role}
          </span>
        </div>
      </div>
    </Link>
  );
}
