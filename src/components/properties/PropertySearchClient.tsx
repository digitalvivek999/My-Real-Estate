"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookmarkPlus,
  Building2,
  Map as MapIcon,
  LayoutGrid,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { PropertyCard } from "@/components/properties/PropertyCard";
import type {
  CategoryItem,
  LocationItem,
  PropertyListing,
} from "@/lib/format";

const PropertyMap = dynamic(
  () => import("@/components/map/PropertyMap").then((m) => m.PropertyMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-gold/20 bg-mocha/40 text-sm text-beige">
        Loading Mumbai &amp; MMR Map...
      </div>
    ),
  }
);

export function PropertySearchClient() {
  const searchParams = useSearchParams();

  const [intent, setIntent] = useState(searchParams.get("intent") || "buy");
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [locationId, setLocationId] = useState(
    searchParams.get("locationId") || ""
  );
  const [categoryId, setCategoryId] = useState("");
  const [bhk, setBhk] = useState("");
  const [furnishing, setFurnishing] = useState("");
  const [listedBy, setListedBy] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [minArea, setMinArea] = useState("");
  const [minParking, setMinParking] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "split" | "map">("split");

  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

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

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (intent) params.set("intent", intent);
      if (q) params.set("q", q);
      if (locationId) params.set("locationId", locationId);
      if (categoryId) params.set("categoryId", categoryId);
      if (bhk) params.set("bhk", bhk);
      if (furnishing) params.set("furnishing", furnishing);
      if (listedBy) params.set("listedBy", listedBy);
      if (maxBudget) params.set("maxBudget", maxBudget);
      if (minArea) params.set("minArea", minArea);
      if (minParking) params.set("minParking", minParking);
      params.set("sort", sort);
      params.set("page", String(page));

      const res = await fetch(`/api/properties?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setApiError(
          data.error ||
            "Database tables not ready yet. Please run the Supabase SQL migrations."
        );
        setProperties([]);
        setTotal(0);
      } else {
        setApiError(null);
        setProperties(data.properties ?? []);
        setTotal(data.total ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, [
    intent,
    q,
    locationId,
    categoryId,
    bhk,
    furnishing,
    listedBy,
    maxBudget,
    minArea,
    minParking,
    sort,
    page,
  ]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  async function handleSaveSearch() {
    setSaveMsg(null);
    const name = q || `${intent.toUpperCase()} in Mumbai/MMR`;
    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        filters: { intent, q, locationId, categoryId, bhk, maxBudget },
      }),
    });
    if (res.status === 401) {
      setSaveMsg("Sign in to save searches.");
      return;
    }
    setSaveMsg(res.ok ? "Search saved!" : "Could not save search.");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* TOP FILTER BAR */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["buy", "rent", "lease", "sell"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setIntent(tab);
                  setPage(1);
                }}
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSearch}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3.5 py-1.5 text-xs text-soft-gold transition hover:bg-gold/15"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save Search
            </button>
            {saveMsg && (
              <span className="text-xs text-soft-gold">{saveMsg}</span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gold" />
            <input
              type="text"
              value={q}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
              onChange={(e) => {
                setQ(e.target.value);
                setShowSuggestions(true);
                setPage(1);
              }}
              placeholder="Location autocomplete, project, or address..."
              className="w-full rounded-xl border border-gold/25 bg-espresso/80 py-2.5 pr-3 pl-9 text-sm text-ivory placeholder:text-beige/60 focus:border-gold focus:outline-none"
            />
            {showSuggestions && q.trim().length > 0 && (
              <div className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-gold/30 bg-mocha p-1 shadow-xl">
                {locations
                  .filter((l) =>
                    l.name.toLowerCase().includes(q.toLowerCase())
                  )
                  .slice(0, 6)
                  .map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onMouseDown={() => {
                        setLocationId(loc.id);
                        setQ(loc.name);
                        setShowSuggestions(false);
                        setPage(1);
                      }}
                      className="block w-full rounded-lg px-3 py-1.5 text-left text-xs text-ivory hover:bg-gold hover:text-espresso"
                    >
                      {loc.name}{" "}
                      <span className="opacity-70">({loc.level})</span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <select
            value={locationId}
            onChange={(e) => {
              setLocationId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">All Mumbai &amp; MMR</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name} ({loc.level})
              </option>
            ))}
          </select>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.group_name} — {cat.name}
              </option>
            ))}
          </select>

          <select
            value={bhk}
            onChange={(e) => {
              setBhk(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">Any BHK</option>
            <option value="1 RK">1 RK</option>
            <option value="1 BHK">1 BHK</option>
            <option value="2 BHK">2 BHK</option>
            <option value="3 BHK">3 BHK</option>
            <option value="4 BHK">4 BHK</option>
            <option value="5+ BHK">5+ BHK</option>
          </select>

          <select
            value={furnishing}
            onChange={(e) => {
              setFurnishing(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">Any Furnishing</option>
            <option value="unfurnished">Unfurnished</option>
            <option value="semi_furnished">Semi-Furnished</option>
            <option value="fully_furnished">Fully Furnished</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-beige">
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold" />
            <span>More:</span>
          </div>

          <input
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max Budget (INR)"
            className="w-40 rounded-lg border border-gold/20 bg-espresso/70 px-3 py-1.5 text-xs text-ivory placeholder:text-beige/60 focus:border-gold focus:outline-none"
          />

          <input
            type="number"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
            placeholder="Min Carpet (sq.ft)"
            className="w-40 rounded-lg border border-gold/20 bg-espresso/70 px-3 py-1.5 text-xs text-ivory placeholder:text-beige/60 focus:border-gold focus:outline-none"
          />

          <select
            value={minParking}
            onChange={(e) => {
              setMinParking(e.target.value);
              setPage(1);
            }}
            aria-label="Minimum parking"
            className="rounded-lg border border-gold/20 bg-espresso/70 px-3 py-1.5 text-xs text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">Any Parking</option>
            <option value="1">1+ Parking</option>
            <option value="2">2+ Parking</option>
          </select>

          <select
            value={listedBy}
            onChange={(e) => setListedBy(e.target.value)}
            className="rounded-lg border border-gold/20 bg-espresso/70 px-3 py-1.5 text-xs text-ivory focus:border-gold focus:outline-none"
          >
            <option value="">Owner / Agent / Builder</option>
            <option value="owner">Owner</option>
            <option value="agent">Agent</option>
            <option value="builder">Builder</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-gold/20 bg-espresso/70 px-3 py-1.5 text-xs text-ivory focus:border-gold focus:outline-none"
          >
            <option value="newest">Newest &amp; Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="ml-auto flex items-center gap-1 rounded-lg border border-gold/25 bg-espresso/80 p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              title="Grid view"
              className={`rounded px-2.5 py-1 transition ${
                viewMode === "grid"
                  ? "bg-gold text-espresso"
                  : "text-ivory/80 hover:text-soft-gold"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              aria-label="Split view"
              title="Split view"
              className={`rounded px-2.5 py-1 transition ${
                viewMode === "split"
                  ? "bg-gold text-espresso font-semibold"
                  : "text-ivory/80 hover:text-soft-gold"
              }`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-label="Map view"
              title="Map view"
              className={`rounded px-2.5 py-1 transition ${
                viewMode === "map"
                  ? "bg-gold text-espresso"
                  : "text-ivory/80 hover:text-soft-gold"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* API ERROR BANNER */}
      {apiError && (
        <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-950/40 px-4 py-3 text-xs text-amber-200">
          <strong>Database Setup Needed:</strong> {apiError}
        </div>
      )}

      {/* RESULTS HEADER */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-beige">
          Showing <span className="font-semibold text-ivory">{total}</span>{" "}
          verified properties
        </p>
        <Link
          href="/list-property"
          className="rounded-full border border-gold/40 px-4 py-1.5 text-xs font-semibold text-soft-gold transition hover:bg-gold hover:text-espresso"
        >
          + List Your Property
        </Link>
      </div>

      {/* RESULTS + MAP */}
      <div
        className={`mt-6 grid gap-6 ${
          viewMode === "split" ? "lg:grid-cols-12" : "grid-cols-1"
        }`}
      >
        {viewMode !== "map" && (
          <div className={viewMode === "split" ? "lg:col-span-7" : ""}>
            {loading ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-sm text-beige">
                Searching Mumbai &amp; MMR database...
              </div>
            ) : properties.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center">
                <Building2 className="mx-auto h-10 w-10 text-gold/70" />
                <h2 className="mt-3 font-serif text-2xl font-semibold text-ivory">
                  No Approved Listings Match Yet
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-beige">
                  AashiyanaX never fabricates listings or prices. Submit a
                  property listing or adjust your Mumbai/MMR filters.
                </p>
                <Link
                  href="/list-property"
                  className="mt-5 inline-flex rounded-full bg-gold px-5 py-2.5 text-xs font-semibold text-espresso transition hover:bg-soft-gold"
                >
                  Submit a Property Listing
                </Link>
              </div>
            ) : (
              <div
                className={`grid gap-5 ${
                  viewMode === "split"
                    ? "grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {properties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}

            {total > 12 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-gold/30 px-3 py-1.5 text-xs text-ivory disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-beige">Page {page}</span>
                <button
                  type="button"
                  disabled={page * 12 >= total}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-gold/30 px-3 py-1.5 text-xs text-ivory disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {viewMode !== "grid" && (
          <div
            className={
              viewMode === "split" ? "lg:col-span-5 lg:sticky lg:top-20 lg:h-fit" : ""
            }
          >
            <PropertyMap
              properties={properties}
              heightClass={viewMode === "map" ? "h-[580px]" : "h-[520px]"}
            />
          </div>
        )}
      </div>
    </div>
  );
}
