export function formatINR(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "Price on Request";
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export interface LocationItem {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  level: string;
  is_mmr: boolean;
  is_mumbai_city: boolean;
  latitude: number | null;
  longitude: number | null;
}

export interface CategoryItem {
  id: string;
  group_name: string;
  name: string;
  slug: string;
}

export interface PropertyMediaItem {
  id: string;
  media_type: "image" | "video" | "walkthrough_3d";
  public_url: string;
  caption: string | null;
  sort_order: number;
}

export interface PropertyListing {
  id: string;
  owner_id: string;
  listed_by_role: string;
  title: string;
  slug: string;
  description: string;
  intent: "buy" | "sell" | "rent" | "lease";
  price_inr: number | null;
  rent_inr: number | null;
  deposit_inr: number | null;
  maintenance_inr: number | null;
  price_negotiable: boolean;
  bhk: string | null;
  carpet_area_sqft: number | null;
  builtup_area_sqft: number | null;
  furnishing: string | null;
  parking_count: number;
  floor_number: number | null;
  total_floors: number | null;
  amenities: string[];
  availability_date: string | null;
  is_available: boolean;
  rera_id: string | null;
  verification_status: string;
  moderation_status: string;
  is_featured: boolean;
  is_demo: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  location?: LocationItem | null;
  category?: CategoryItem | null;
  media?: PropertyMediaItem[];
}
