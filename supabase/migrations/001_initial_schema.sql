-- ============================================================================
-- AashiyanaX - Initial PostgreSQL & Supabase RLS Schema (Phase 2)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ENUMS
CREATE TYPE public.app_role AS ENUM (
  'customer',
  'owner',
  'agent',
  'builder',
  'loan_executive',
  'loan_manager',
  'loan_admin',
  'super_admin'
);

CREATE TYPE public.location_level AS ENUM (
  'country',
  'state',
  'region',
  'city',
  'zone',
  'locality',
  'sub_locality'
);

CREATE TYPE public.listing_intent AS ENUM ('buy', 'sell', 'rent', 'lease');

CREATE TYPE public.property_moderation_status AS ENUM (
  'draft',
  'pending_review',
  'approved',
  'rejected',
  'suspended',
  'expired'
);

CREATE TYPE public.loan_application_status AS ENUM (
  'enquiry_submitted',
  'contact_pending',
  'contacted',
  'documents_requested',
  'application_in_progress',
  'submitted_to_lending_partner',
  'under_review',
  'approved',
  'rejected',
  'disbursed',
  'closed'
);

-- 2. PROFILES & RBAC
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  phone TEXT,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_url TEXT,
  city TEXT DEFAULT 'Mumbai',
  rera_number TEXT,
  company_name TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'customer',
  assigned_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- Helper functions for RLS (SECURITY DEFINER avoids recursive RLS checks)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_role(_user_id, 'super_admin');
$$;

CREATE OR REPLACE FUNCTION public.is_loan_team(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('loan_executive', 'loan_manager', 'loan_admin', 'super_admin')
  );
$$;

-- Trigger: auto-create profile + default customer role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. HIERARCHICAL GEOGRAPHY (Mumbai City & MMR separate + All India extensible)
CREATE TABLE public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.locations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  level public.location_level NOT NULL,
  is_mmr BOOLEAN NOT NULL DEFAULT FALSE,
  is_mumbai_city BOOLEAN NOT NULL DEFAULT FALSE,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  seo_title TEXT,
  seo_description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_locations_parent ON public.locations(parent_id);
CREATE INDEX idx_locations_level ON public.locations(level);
CREATE INDEX idx_locations_slug ON public.locations(slug);

-- 4. CONFIGURABLE PROPERTY CATEGORIES
CREATE TABLE public.property_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_name TEXT NOT NULL CHECK (group_name IN ('Residential', 'Commercial', 'Industrial', 'Land')),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROPERTY LISTINGS & MEDIA
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listed_by_role public.app_role NOT NULL DEFAULT 'owner',
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  intent public.listing_intent NOT NULL,
  category_id UUID NOT NULL REFERENCES public.property_categories(id),
  location_id UUID NOT NULL REFERENCES public.locations(id),
  address_line TEXT,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),

  -- Pricing (INR)
  price_inr BIGINT,
  rent_inr BIGINT,
  deposit_inr BIGINT,
  maintenance_inr BIGINT,
  price_negotiable BOOLEAN NOT NULL DEFAULT FALSE,

  -- Specs
  bhk TEXT,
  carpet_area_sqft NUMERIC(10, 2),
  builtup_area_sqft NUMERIC(10, 2),
  furnishing TEXT CHECK (furnishing IN ('unfurnished', 'semi_furnished', 'fully_furnished')),
  parking_count INTEGER NOT NULL DEFAULT 0,
  floor_number INTEGER,
  total_floors INTEGER,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  availability_date DATE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,

  -- Compliance & Moderation
  rera_id TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  moderation_status public.property_moderation_status NOT NULL DEFAULT 'pending_review',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ai_risk_score INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_properties_location ON public.properties(location_id);
CREATE INDEX idx_properties_category ON public.properties(category_id);
CREATE INDEX idx_properties_intent ON public.properties(intent);
CREATE INDEX idx_properties_moderation ON public.properties(moderation_status);

CREATE TABLE public.property_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'walkthrough_3d')),
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.saved_properties (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, property_id)
);

CREATE TABLE public.saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. MASKED CONTACT, ENQUIRIES & FRAUD REPORTS
CREATE TABLE public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  contact_consent BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'replied', 'closed', 'spam')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.contact_reveals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (property_id, requester_id)
);

CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  reported_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. HOME LOAN & FINANCE MODULE (URBAN DSA PARTNER)
CREATE TABLE public.dsa_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_name TEXT NOT NULL DEFAULT 'Urban DSA',
  partner_logo_url TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  disclosure_text TEXT NOT NULL,
  lead_routing_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.lending_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  partner_type TEXT NOT NULL CHECK (partner_type IN ('bank', 'nbfc', 'hfc')),
  logo_url TEXT,
  is_authorized BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verified_source_url TEXT,
  rate_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.loan_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.loan_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Step 1: Personal
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,

  -- Step 2: Employment
  employment_type TEXT NOT NULL CHECK (employment_type IN ('salaried', 'self_employed')),
  monthly_income_inr BIGINT NOT NULL,
  existing_emi_inr BIGINT NOT NULL DEFAULT 0,

  -- Step 3: Property & Loan
  loan_purpose TEXT NOT NULL,
  desired_loan_amount_inr BIGINT NOT NULL,
  estimated_property_value_inr BIGINT NOT NULL,
  property_purchase_status TEXT NOT NULL,
  loan_product_id UUID REFERENCES public.loan_products(id),
  preferred_loan_type TEXT NOT NULL,

  -- Step 4: Consent & Compliance
  consent_contact BOOLEAN NOT NULL DEFAULT FALSE,
  consent_share_lenders BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  consent_recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Workflow & DSA Tracking
  status public.loan_application_status NOT NULL DEFAULT 'enquiry_submitted',
  assigned_to UUID REFERENCES auth.users(id),
  lending_partner_id UUID REFERENCES public.lending_partners(id),
  follow_up_at TIMESTAMPTZ,
  disbursed_amount_inr BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loan_apps_status ON public.loan_applications(status);
CREATE INDEX idx_loan_apps_assigned ON public.loan_applications(assigned_to);
CREATE INDEX idx_loan_apps_customer ON public.loan_applications(customer_id);

CREATE TABLE public.loan_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_application_id UUID NOT NULL REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  previous_status public.loan_application_status,
  new_status public.loan_application_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.loan_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_application_id UUID NOT NULL REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id),
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.loan_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_application_id UUID NOT NULL REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES auth.users(id),
  doc_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. FINANCIAL RATES, BLOG CMS, PAYMENTS & AI LOGS
CREATE TABLE public.financial_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  value_numeric NUMERIC(10, 4) NOT NULL,
  unit TEXT NOT NULL,
  source_name TEXT NOT NULL,
  effective_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  excerpt TEXT,
  content_mdx TEXT NOT NULL,
  meta_title TEXT,
  meta_description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'published')),
  approved_by UUID REFERENCES auth.users(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  razorpay_order_id TEXT UNIQUE,
  razorpay_payment_id TEXT,
  amount_inr INTEGER NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed', 'refunded')),
  is_test_mode BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assistant_type TEXT NOT NULL CHECK (assistant_type IN ('customer', 'seller_agent', 'admin', 'seo_studio')),
  provider TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_reveals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lending_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile; super_admin reads all
-- NOTE: Public listings NEVER expose phone/email from profiles.
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_super_admin(auth.uid()));
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_super_admin(auth.uid()));

-- User roles: user sees own roles; only super_admin modifies roles
CREATE POLICY "user_roles_select_own" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "user_roles_admin_all" ON public.user_roles
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- Public catalog tables (read-only for everyone, write for super_admin)
CREATE POLICY "locations_public_read" ON public.locations FOR SELECT USING (is_active = TRUE OR public.is_super_admin(auth.uid()));
CREATE POLICY "locations_admin_write" ON public.locations FOR ALL USING (public.is_super_admin(auth.uid()));

CREATE POLICY "categories_public_read" ON public.property_categories FOR SELECT USING (is_active = TRUE OR public.is_super_admin(auth.uid()));
CREATE POLICY "categories_admin_write" ON public.property_categories FOR ALL USING (public.is_super_admin(auth.uid()));

-- Properties: public sees approved; owners see their own; super_admin sees all
CREATE POLICY "properties_select" ON public.properties
  FOR SELECT USING (
    moderation_status = 'approved'
    OR auth.uid() = owner_id
    OR public.is_super_admin(auth.uid())
  );
CREATE POLICY "properties_insert_own" ON public.properties
  FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "properties_update_own_or_admin" ON public.properties
  FOR UPDATE USING (auth.uid() = owner_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "properties_delete_own_or_admin" ON public.properties
  FOR DELETE USING (auth.uid() = owner_id OR public.is_super_admin(auth.uid()));

CREATE POLICY "property_media_select" ON public.property_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id
        AND (p.moderation_status = 'approved' OR p.owner_id = auth.uid() OR public.is_super_admin(auth.uid()))
    )
  );
CREATE POLICY "property_media_manage" ON public.property_media
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.is_super_admin(auth.uid()))
    )
  );

-- Saved properties & searches
CREATE POLICY "saved_properties_own" ON public.saved_properties
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "saved_searches_own" ON public.saved_searches
  FOR ALL USING (auth.uid() = user_id);

-- Enquiries & masked contact reveals
CREATE POLICY "enquiries_parties_or_admin" ON public.enquiries
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "enquiries_insert_sender" ON public.enquiries
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "contact_reveals_parties" ON public.contact_reveals
  FOR SELECT USING (auth.uid() = requester_id OR auth.uid() = owner_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "contact_reveals_insert" ON public.contact_reveals
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

-- Reports & Audit logs
CREATE POLICY "reports_insert_auth" ON public.reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "reports_select_own_or_admin" ON public.reports FOR SELECT USING (auth.uid() = reporter_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs FOR SELECT USING (public.is_super_admin(auth.uid()) OR public.is_loan_team(auth.uid()));

-- Loan & Urban DSA: STRICT ISOLATION (Property agents CANNOT see loan applications!)
CREATE POLICY "dsa_settings_public_read" ON public.dsa_settings FOR SELECT USING (TRUE);
CREATE POLICY "dsa_settings_admin_write" ON public.dsa_settings FOR ALL USING (public.has_role(auth.uid(), 'loan_admin') OR public.is_super_admin(auth.uid()));

CREATE POLICY "lending_partners_public_read" ON public.lending_partners FOR SELECT USING (is_active = TRUE AND is_authorized = TRUE);
CREATE POLICY "lending_partners_admin_write" ON public.lending_partners FOR ALL USING (public.has_role(auth.uid(), 'loan_admin') OR public.is_super_admin(auth.uid()));

CREATE POLICY "loan_products_public_read" ON public.loan_products FOR SELECT USING (is_active = TRUE);
CREATE POLICY "loan_products_admin_write" ON public.loan_products FOR ALL USING (public.has_role(auth.uid(), 'loan_admin') OR public.is_super_admin(auth.uid()));

CREATE POLICY "loan_apps_select_customer_or_loan_team" ON public.loan_applications
  FOR SELECT USING (
    auth.uid() = customer_id
    OR public.has_role(auth.uid(), 'loan_admin')
    OR public.has_role(auth.uid(), 'loan_manager')
    OR public.is_super_admin(auth.uid())
    OR (public.has_role(auth.uid(), 'loan_executive') AND assigned_to = auth.uid())
  );
CREATE POLICY "loan_apps_insert_authenticated" ON public.loan_applications
  FOR INSERT WITH CHECK (auth.uid() IS NULL OR auth.uid() = customer_id);
CREATE POLICY "loan_apps_update_loan_team" ON public.loan_applications
  FOR UPDATE USING (
    public.has_role(auth.uid(), 'loan_admin')
    OR public.has_role(auth.uid(), 'loan_manager')
    OR public.is_super_admin(auth.uid())
    OR (public.has_role(auth.uid(), 'loan_executive') AND assigned_to = auth.uid())
  );

CREATE POLICY "loan_history_select" ON public.loan_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.loan_applications la
      WHERE la.id = loan_application_id
        AND (la.customer_id = auth.uid() OR public.is_loan_team(auth.uid()))
    )
  );
CREATE POLICY "loan_notes_loan_team_only" ON public.loan_notes
  FOR ALL USING (public.is_loan_team(auth.uid()));
CREATE POLICY "loan_docs_customer_or_loan_team" ON public.loan_documents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.loan_applications la
      WHERE la.id = loan_application_id
        AND (la.customer_id = auth.uid() OR public.is_loan_team(auth.uid()))
    )
  );

-- Financial rates, Blog, Payments
CREATE POLICY "financial_rates_public_read" ON public.financial_rates FOR SELECT USING (is_active = TRUE);
CREATE POLICY "blog_posts_public_published" ON public.blog_posts FOR SELECT USING (status = 'published' OR public.is_super_admin(auth.uid()));
CREATE POLICY "payment_orders_own" ON public.payment_orders FOR SELECT USING (auth.uid() = user_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "subscriptions_own" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id OR public.is_super_admin(auth.uid()));
CREATE POLICY "ai_usage_admin" ON public.ai_usage_logs FOR SELECT USING (public.is_super_admin(auth.uid()));
