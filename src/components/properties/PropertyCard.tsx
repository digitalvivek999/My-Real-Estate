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
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const primaryImage = property.media?.find((m) => m.media_type === "image");
  const isRental = property.intent === "rent" || property.intent === "lease";
  const priceDisplay = isRental
    ? `${formatINR(property.rent_inr)} / mo`
    : formatINR(property.price_inr);

  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5, ry: px * 5 });
  }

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
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="group glass-panel flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_24px_50px_-14px_rgba(198,161,91,0.28)]"
    >
      <div className="relative h-56 w-full overflow-hidden bg-mocha">
        {primaryImage ? (
          <img
            src={primaryImage.public_url}
            alt={property.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-mocha to-espresso text-gold/50">
            <Building2 className="h-10 w-10" />
            <span className="mt-2 text-[11px] tracking-widest uppercase">
              {property.category?.name || "AashiyanaX"}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/85 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-gold/30 bg-espresso/80 px-3 py-1 text-[10px] font-semibold tracking-wider text-soft-gold uppercase backdrop-blur-md">
            {property.intent}
          </span>
          {property.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-[10px] font-semibold tracking-wider text-espresso uppercase shadow-lg">
              <Sparkles className="h-3 w-3" /> Featured
            </span>
          )}
          {property.is_demo && (
            <span className="rounded-full bg-amber-900/90 px-3 py-1 text-[10px] font-semibold text-amber-200 uppercase">
              DEMO
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSave}
          aria-label="Save property"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-espresso/75 text-ivory backdrop-blur-md transition duration-200 hover:scale-110 hover:bg-gold hover:text-espresso active:scale-90"
        >
          <Heart
            className={`h-4 w-4 transition-transform duration-200 ${
              saved ? "scale-110 fill-gold text-gold" : ""
            }`}
          />
        </button>

        <div className="absolute bottom-3 left-3 rounded-xl border border-gold/30 bg-espresso/75 px-3.5 py-1.5 backdrop-blur-md">
          <p className="font-serif text-xl font-semibold text-soft-gold">
            {priceDisplay}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-ivory transition group-hover:text-soft-gold">
            {property.title}
          </h3>
          {property.verification_status === "verified" && !property.is_demo && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
              <BadgeCheck className="h-3 w-3" /> Verified
            </span>
          )}
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-beige">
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
