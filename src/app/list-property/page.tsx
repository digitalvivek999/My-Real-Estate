"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import type { CategoryItem, LocationItem } from "@/lib/format";

const AMENITY_OPTIONS = [
  "24x7 Security",
  "Lift",
  "Power Backup",
  "Gymnasium",
  "Swimming Pool",
  "Clubhouse",
  "Covered Parking",
  "Vastu Compliant",
  "Sea View",
  "Metro Proximity",
];

export default function ListPropertyPage() {
  const router = useRouter();
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [intent, setIntent] = useState<"buy" | "sell" | "rent" | "lease">("sell");
  const [listedByRole, setListedByRole] = useState<"owner" | "agent" | "builder">("owner");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [priceInr, setPriceInr] = useState("");
  const [rentInr, setRentInr] = useState("");
  const [depositInr, setDepositInr] = useState("");
  const [maintenanceInr, setMaintenanceInr] = useState("");
  const [bhk, setBhk] = useState("2 BHK");
  const [carpetArea, setCarpetArea] = useState("");
  const [builtupArea, setBuiltupArea] = useState("");
  const [furnishing, setFurnishing] = useState<
    "unfurnished" | "semi_furnished" | "fully_furnished"
  >("semi_furnished");
  const [parkingCount, setParkingCount] = useState("1");
  const [reraId, setReraId] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [mediaUrls, setMediaUrls] = useState<
    { media_type: "image" | "video" | "walkthrough_3d"; public_url: string }[]
  >([{ media_type: "image", public_url: "" }]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/locations")
      .then((r) => r.json())
      .then((d) => setLocations(d.locations ?? []))
      .catch(() => {});
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {});
  }, []);

  function toggleAmenity(item: string) {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const validMedia = mediaUrls.filter((m) => m.public_url.trim().length > 0);
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          intent,
          listed_by_role: listedByRole,
          category_id: categoryId,
          location_id: locationId,
          address_line: addressLine || undefined,
          price_inr: priceInr ? Number(priceInr) : null,
          rent_inr: rentInr ? Number(rentInr) : null,
          deposit_inr: depositInr ? Number(depositInr) : null,
          maintenance_inr: maintenanceInr ? Number(maintenanceInr) : null,
          bhk: bhk || null,
          carpet_area_sqft: carpetArea ? Number(carpetArea) : null,
          builtup_area_sqft: builtupArea ? Number(builtupArea) : null,
          furnishing,
          parking_count: Number(parkingCount || 0),
          rera_id: reraId || null,
          amenities,
          media_urls: validMedia,
        }),
      });

      const data = await res.json();
      if (res.status === 401) {
        router.push("/login?redirect=/list-property");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Failed to submit property listing.");
        return;
      }
      setCreatedSlug(data.property.slug);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
            <Building2 className="h-3.5 w-3.5" /> Property Listing Engine
          </div>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory">
            List Your Property on AashiyanaX
          </h1>
          <p className="mt-2 text-sm text-beige">
            Submit verified residential, commercial, industrial, or land
            listings across Mumbai City &amp; MMR.
          </p>
        </div>

        {createdSlug ? (
          <div className="glass-panel rounded-2xl p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
              Listing Submitted for Moderation
            </h2>
            <p className="mt-2 text-sm text-beige">
              Your property has been saved with status{" "}
              <span className="text-soft-gold">pending_review</span>. Once
              approved, it will appear in Mumbai &amp; MMR search results.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="glass-panel space-y-6 rounded-2xl p-6 sm:p-8"
          >
            {error && (
              <div className="rounded-xl border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Listing Intent
                </label>
                <select
                  value={intent}
                  onChange={(e) =>
                    setIntent(e.target.value as "buy" | "sell" | "rent" | "lease")
                  }
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="sell">Sell</option>
                  <option value="rent">Rent</option>
                  <option value="lease">Lease</option>
                  <option value="buy">Buy Requirement</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Listed By
                </label>
                <select
                  value={listedByRole}
                  onChange={(e) =>
                    setListedByRole(
                      e.target.value as "owner" | "agent" | "builder"
                    )
                  }
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="owner">Owner</option>
                  <option value="agent">Agent / Broker</option>
                  <option value="builder">Builder / Developer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-beige">
                Property Title
              </label>
              <input
                type="text"
                required
                minLength={8}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sea-Facing 3 BHK Residence in Worli"
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Category
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.group_name} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Mumbai / MMR Location
                </label>
                <select
                  required
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="">Select Locality</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.level})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-beige">
                Street / Project Address
              </label>
              <input
                type="text"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="Building / Wing / Landmark (exact phone numbers not allowed)"
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Sale Price (INR)
                </label>
                <input
                  type="number"
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  placeholder="e.g. 25000000"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Monthly Rent (INR)
                </label>
                <input
                  type="number"
                  value={rentInr}
                  onChange={(e) => setRentInr(e.target.value)}
                  placeholder="e.g. 65000"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Deposit (INR)
                </label>
                <input
                  type="number"
                  value={depositInr}
                  onChange={(e) => setDepositInr(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Maintenance / mo
                </label>
                <input
                  type="number"
                  value={maintenanceInr}
                  onChange={(e) => setMaintenanceInr(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs text-beige">BHK</label>
                <input
                  type="text"
                  value={bhk}
                  onChange={(e) => setBhk(e.target.value)}
                  placeholder="e.g. 3 BHK"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Carpet Area (sq.ft)
                </label>
                <input
                  type="number"
                  value={carpetArea}
                  onChange={(e) => setCarpetArea(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Built-up Area (sq.ft)
                </label>
                <input
                  type="number"
                  value={builtupArea}
                  onChange={(e) => setBuiltupArea(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Parking Spots
                </label>
                <input
                  type="number"
                  value={parkingCount}
                  onChange={(e) => setParkingCount(e.target.value)}
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  Furnishing
                </label>
                <select
                  value={furnishing}
                  onChange={(e) =>
                    setFurnishing(
                      e.target.value as
                        | "unfurnished"
                        | "semi_furnished"
                        | "fully_furnished"
                    )
                  }
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi_furnished">Semi-Furnished</option>
                  <option value="fully_furnished">Fully Furnished</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-beige">
                  MahaRERA Registration ID (where applicable)
                </label>
                <input
                  type="text"
                  value={reraId}
                  onChange={(e) => setReraId(e.target.value)}
                  placeholder="e.g. P51900000000"
                  className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs text-beige">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      amenities.includes(item)
                        ? "border-gold bg-gold text-espresso font-medium"
                        : "border-gold/25 bg-espresso/60 text-beige"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-beige">
                Description
              </label>
              <textarea
                required
                minLength={20}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe floor plan, natural light, connectivity, society highlights..."
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs text-beige">
                  Photos, Video Walkthroughs &amp; 3D Tour URLs
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMediaUrls((prev) => [
                      ...prev,
                      { media_type: "image", public_url: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs text-soft-gold"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Media
                </button>
              </div>
              <div className="space-y-2">
                {mediaUrls.map((m, idx) => (
                  <div key={idx} className="flex gap-2">
                    <select
                      value={m.media_type}
                      onChange={(e) => {
                        const val = e.target.value as
                          | "image"
                          | "video"
                          | "walkthrough_3d";
                        setMediaUrls((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, media_type: val } : item
                          )
                        );
                      }}
                      className="rounded-xl border border-gold/25 bg-espresso/80 px-2.5 py-2 text-xs text-ivory"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                      <option value="walkthrough_3d">3D Tour</option>
                    </select>
                    <input
                      type="url"
                      value={m.public_url}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMediaUrls((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, public_url: val } : item
                          )
                        );
                      }}
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2 text-xs text-ivory"
                    />
                    {mediaUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMediaUrls((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-xl border border-gold/20 px-2.5 text-beige hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gold py-3 text-sm font-semibold text-espresso transition hover:bg-soft-gold disabled:opacity-50"
            >
              {submitting ? "Submitting Listing..." : "Submit Property Listing"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
