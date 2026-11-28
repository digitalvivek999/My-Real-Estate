import { HomePageClient } from "@/components/home/HomePageClient";
import { createClient } from "@/lib/supabase/server";
import type { PropertyListing } from "@/lib/format";

export interface VerifiedProfessional {
  id: string;
  full_name: string;
  company_name: string | null;
  city: string | null;
  rera_number: string | null;
}

export interface PublishedGuide {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
}

export default async function HomePage() {
  let featuredProperties: PropertyListing[] = [];
  let verifiedProfessionals: VerifiedProfessional[] = [];
  let publishedGuides: PublishedGuide[] = [];

  try {
    const supabase = await createClient();
    const [{ data: props }, { data: pros }, { data: guides }] =
      await Promise.all([
        supabase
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
          .limit(12),
        supabase
          .from("profiles")
          .select("id, full_name, company_name, city, rera_number")
          .eq("verification_status", "verified")
          .limit(6),
        supabase
          .from("blog_posts")
          .select("id, title, slug, category, excerpt")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(3),
      ]);

    featuredProperties = (props ?? []) as unknown as PropertyListing[];
    verifiedProfessionals = (pros ?? []) as VerifiedProfessional[];
    publishedGuides = (guides ?? []) as PublishedGuide[];
  } catch {
    featuredProperties = [];
    verifiedProfessionals = [];
    publishedGuides = [];
  }

  return (
    <HomePageClient
      featuredProperties={featuredProperties}
      verifiedProfessionals={verifiedProfessionals}
      publishedGuides={publishedGuides}
    />
  );
}
