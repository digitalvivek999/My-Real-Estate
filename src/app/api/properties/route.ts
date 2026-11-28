import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/format";

const createPropertySchema = z.object({
  title: z.string().min(8, "Title must be at least 8 characters").max(160),
  description: z.string().min(20, "Description must be at least 20 characters"),
  intent: z.enum(["buy", "sell", "rent", "lease"]),
  category_id: z.string().uuid(),
  location_id: z.string().uuid(),
  listed_by_role: z.enum(["owner", "agent", "builder"]).default("owner"),
  address_line: z.string().max(240).optional(),
  price_inr: z.number().int().positive().nullable().optional(),
  rent_inr: z.number().int().positive().nullable().optional(),
  deposit_inr: z.number().int().nonnegative().nullable().optional(),
  maintenance_inr: z.number().int().nonnegative().nullable().optional(),
  price_negotiable: z.boolean().optional().default(false),
  bhk: z.string().max(32).nullable().optional(),
  carpet_area_sqft: z.number().positive().nullable().optional(),
  builtup_area_sqft: z.number().positive().nullable().optional(),
  furnishing: z
    .enum(["unfurnished", "semi_furnished", "fully_furnished"])
    .nullable()
    .optional(),
  parking_count: z.number().int().min(0).max(20).optional().default(0),
  floor_number: z.number().int().min(-5).max(150).nullable().optional(),
  total_floors: z.number().int().min(1).max(150).nullable().optional(),
  amenities: z.array(z.string()).optional().default([]),
  availability_date: z.string().nullable().optional(),
  rera_id: z.string().max(80).nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  media_urls: z
    .array(
      z.object({
        media_type: z.enum(["image", "video", "walkthrough_3d"]).default("image"),
        public_url: z.string().url(),
        storage_path: z.string().optional(),
        caption: z.string().optional(),
      })
    )
    .optional()
    .default([]),
});

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q")?.trim() || "";
    const intent = searchParams.get("intent")?.trim() || "";
    const locationId = searchParams.get("locationId")?.trim() || "";
    const categoryId = searchParams.get("categoryId")?.trim() || "";
    const bhk = searchParams.get("bhk")?.trim() || "";
    const furnishing = searchParams.get("furnishing")?.trim() || "";
    const listedBy = searchParams.get("listedBy")?.trim() || "";
    const minBudget = Number(searchParams.get("minBudget") || 0);
    const maxBudget = Number(searchParams.get("maxBudget") || 0);
    const minArea = Number(searchParams.get("minArea") || 0);
    const minParking = Number(searchParams.get("minParking") || 0);
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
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
        `,
        { count: "exact" }
      )
      .eq("moderation_status", "approved");

    if (intent && ["buy", "sell", "rent", "lease"].includes(intent)) {
      query = query.eq("intent", intent);
    }
    if (locationId) {
      query = query.eq("location_id", locationId);
    }
    if (categoryId) {
      query = query.eq("category_id", categoryId);
    }
    if (bhk) {
      query = query.ilike("bhk", `%${bhk}%`);
    }
    if (furnishing) {
      query = query.eq("furnishing", furnishing);
    }
    if (listedBy) {
      query = query.eq("listed_by_role", listedBy);
    }
    if (q) {
      query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,address_line.ilike.%${q}%`);
    }
    if (minBudget > 0) {
      if (intent === "rent" || intent === "lease") {
        query = query.gte("rent_inr", minBudget);
      } else {
        query = query.gte("price_inr", minBudget);
      }
    }
    if (maxBudget > 0) {
      if (intent === "rent" || intent === "lease") {
        query = query.lte("rent_inr", maxBudget);
      } else {
        query = query.lte("price_inr", maxBudget);
      }
    }
    if (minArea > 0) {
      query = query.gte("carpet_area_sqft", minArea);
    }
    if (minParking > 0) {
      query = query.gte("parking_count", minParking);
    }

    if (sort === "price_asc") {
      query = query.order("price_inr", { ascending: true, nullsFirst: false });
    } else if (sort === "price_desc") {
      query = query.order("price_inr", { ascending: false, nullsFirst: false });
    } else {
      query = query
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
    }

    const { data, error, count } = await query.range(from, to);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      properties: data ?? [],
      total: count ?? 0,
      page,
      limit,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to submit a property listing." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createPropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const slug = `${slugify(input.title)}-${uniqueSuffix}`;

    const { data: created, error: insertError } = await supabase
      .from("properties")
      .insert({
        owner_id: user.id,
        listed_by_role: input.listed_by_role,
        title: input.title,
        slug,
        description: input.description,
        intent: input.intent,
        category_id: input.category_id,
        location_id: input.location_id,
        address_line: input.address_line ?? null,
        price_inr: input.price_inr ?? null,
        rent_inr: input.rent_inr ?? null,
        deposit_inr: input.deposit_inr ?? null,
        maintenance_inr: input.maintenance_inr ?? null,
        price_negotiable: input.price_negotiable,
        bhk: input.bhk ?? null,
        carpet_area_sqft: input.carpet_area_sqft ?? null,
        builtup_area_sqft: input.builtup_area_sqft ?? null,
        furnishing: input.furnishing ?? null,
        parking_count: input.parking_count,
        floor_number: input.floor_number ?? null,
        total_floors: input.total_floors ?? null,
        amenities: input.amenities,
        availability_date: input.availability_date ?? null,
        rera_id: input.rera_id ?? null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        moderation_status: "pending_review",
      })
      .select("id, slug, moderation_status")
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to create property" },
        { status: 500 }
      );
    }

    if (input.media_urls.length > 0) {
      const mediaRows = input.media_urls.map((m, idx) => ({
        property_id: created.id,
        media_type: m.media_type,
        storage_path: m.storage_path || m.public_url,
        public_url: m.public_url,
        caption: m.caption ?? null,
        sort_order: idx,
      }));
      await supabase.from("property_media").insert(mediaRows);
    }

    return NextResponse.json({ property: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit listing" },
      { status: 500 }
    );
  }
}
