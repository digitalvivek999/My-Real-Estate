import { HomePageClient } from "@/components/home/HomePageClient";
import { createClient } from "@/lib/supabase/server";
import type { PropertyListing } from "@/lib/format";

export default async function HomePage() {
  let featuredProperties: PropertyListing[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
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
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(6);

    featuredProperties = (data ?? []) as unknown as PropertyListing[];
  } catch {
    featuredProperties = [];
  }

  return <HomePageClient featuredProperties={featuredProperties} />;
}
