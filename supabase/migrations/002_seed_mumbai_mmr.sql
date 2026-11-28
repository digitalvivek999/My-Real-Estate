-- ============================================================================
-- AashiyanaX - Seed Data: Mumbai City & MMR Hierarchy, Categories & Loan Products
-- ============================================================================

-- 1. HIERARCHICAL LOCATIONS (Mumbai City & MMR separated, extensible for India)
INSERT INTO public.locations (id, parent_id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude, sort_order)
VALUES
  ('10000000-0000-0000-0000-000000000001', NULL, 'India', 'india', 'country', FALSE, FALSE, 20.5937, 78.9629, 1),
  ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Maharashtra', 'maharashtra', 'state', FALSE, FALSE, 19.7515, 75.7139, 1),
  ('10000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'Mumbai Metropolitan Region (MMR)', 'mmr', 'region', TRUE, FALSE, 19.0760, 72.8777, 1)
ON CONFLICT (slug) DO NOTHING;

-- Cities / Major Regions under MMR (Mumbai City represented separately from MMR suburban/satellite cities)
INSERT INTO public.locations (id, parent_id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude, sort_order)
VALUES
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 'Mumbai City', 'mumbai-city', 'city', TRUE, TRUE, 18.9388, 72.8354, 1),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'Mumbai Suburban', 'mumbai-suburban', 'city', TRUE, FALSE, 19.1136, 72.8697, 2),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Navi Mumbai', 'navi-mumbai', 'city', TRUE, FALSE, 19.0330, 73.0297, 3),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003', 'Thane', 'thane', 'city', TRUE, FALSE, 19.2183, 72.9781, 4),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'Mira-Bhayandar', 'mira-bhayandar', 'city', TRUE, FALSE, 19.2952, 72.8544, 5)
ON CONFLICT (slug) DO NOTHING;

-- Zones
INSERT INTO public.locations (id, parent_id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude, sort_order)
VALUES
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'South Mumbai', 'south-mumbai', 'zone', TRUE, TRUE, 18.9220, 72.8347, 1),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'Western Suburbs', 'western-suburbs', 'zone', TRUE, FALSE, 19.1363, 72.8277, 2),
  ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', 'Eastern & Central Suburbs', 'eastern-central-suburbs', 'zone', TRUE, FALSE, 19.1176, 72.9060, 3)
ON CONFLICT (slug) DO NOTHING;

-- Key Localities
INSERT INTO public.locations (parent_id, name, slug, level, is_mmr, is_mumbai_city, latitude, longitude, sort_order)
VALUES
  ('30000000-0000-0000-0000-000000000001', 'Worli', 'worli', 'locality', TRUE, TRUE, 19.0176, 72.8162, 1),
  ('30000000-0000-0000-0000-000000000001', 'Lower Parel', 'lower-parel', 'locality', TRUE, TRUE, 18.9982, 72.8300, 2),
  ('30000000-0000-0000-0000-000000000001', 'Malabar Hill', 'malabar-hill', 'locality', TRUE, TRUE, 18.9548, 72.7985, 3),
  ('30000000-0000-0000-0000-000000000001', 'Colaba', 'colaba', 'locality', TRUE, TRUE, 18.9067, 72.8147, 4),
  ('30000000-0000-0000-0000-000000000002', 'Bandra West', 'bandra-west', 'locality', TRUE, FALSE, 19.0596, 72.8295, 1),
  ('30000000-0000-0000-0000-000000000002', 'Juhu', 'juhu', 'locality', TRUE, FALSE, 19.1075, 72.8263, 2),
  ('30000000-0000-0000-0000-000000000002', 'Andheri West', 'andheri-west', 'locality', TRUE, FALSE, 19.1363, 72.8277, 3),
  ('30000000-0000-0000-0000-000000000002', 'Goregaon', 'goregaon', 'locality', TRUE, FALSE, 19.1663, 72.8526, 4),
  ('30000000-0000-0000-0000-000000000002', 'Borivali', 'borivali', 'locality', TRUE, FALSE, 19.2307, 72.8567, 5),
  ('30000000-0000-0000-0000-000000000003', 'Powai', 'powai', 'locality', TRUE, FALSE, 19.1176, 72.9060, 1),
  ('30000000-0000-0000-0000-000000000003', 'Chembur', 'chembur', 'locality', TRUE, FALSE, 19.0522, 72.9005, 2),
  ('30000000-0000-0000-0000-000000000003', 'Mulund', 'mulund', 'locality', TRUE, FALSE, 19.1726, 72.9425, 3),
  ('20000000-0000-0000-0000-000000000003', 'Vashi', 'vashi', 'locality', TRUE, FALSE, 19.0771, 72.9986, 1),
  ('20000000-0000-0000-0000-000000000003', 'Kharghar', 'kharghar', 'locality', TRUE, FALSE, 19.0473, 73.0699, 2),
  ('20000000-0000-0000-0000-000000000004', 'Ghodbunder Road', 'ghodbunder-road', 'locality', TRUE, FALSE, 19.2608, 72.9675, 1),
  ('20000000-0000-0000-0000-000000000004', 'Hiranandani Estate', 'hiranandani-estate-thane', 'locality', TRUE, FALSE, 19.2528, 72.9813, 2),
  ('20000000-0000-0000-0000-000000000005', 'Mira Road East', 'mira-road-east', 'locality', TRUE, FALSE, 19.2813, 72.8744, 1)
ON CONFLICT (slug) DO NOTHING;

-- 2. PROPERTY CATEGORIES
INSERT INTO public.property_categories (group_name, name, slug, sort_order) VALUES
  ('Residential', '1 RK', '1-rk', 1),
  ('Residential', '1 BHK', '1-bhk', 2),
  ('Residential', '2 BHK', '2-bhk', 3),
  ('Residential', '3 BHK', '3-bhk', 4),
  ('Residential', '4 BHK', '4-bhk', 5),
  ('Residential', '5+ BHK', '5-plus-bhk', 6),
  ('Residential', 'Single Room', 'single-room', 7),
  ('Residential', 'Room with Kitchen', 'room-with-kitchen', 8),
  ('Residential', 'Studio', 'studio', 9),
  ('Residential', 'Duplex', 'duplex', 10),
  ('Residential', 'Simplex', 'simplex', 11),
  ('Residential', 'Independent House', 'independent-house', 12),
  ('Residential', 'Villa', 'villa', 13),
  ('Residential', 'Builder Floor', 'builder-floor', 14),
  ('Residential', 'PG', 'pg', 15),
  ('Residential', 'Hostel', 'hostel', 16),
  ('Residential', 'Shared Accommodation', 'shared-accommodation', 17),
  ('Commercial', 'Office', 'office', 18),
  ('Commercial', 'Shop', 'shop', 19),
  ('Commercial', 'Showroom', 'showroom', 20),
  ('Commercial', 'Warehouse', 'warehouse', 21),
  ('Commercial', 'Retail', 'retail', 22),
  ('Commercial', 'Co-working', 'co-working', 23),
  ('Industrial', 'Factory', 'factory', 24),
  ('Industrial', 'Industrial Shed', 'industrial-shed', 25),
  ('Industrial', 'Industrial Land', 'industrial-land', 26),
  ('Land', 'Residential Plot', 'residential-plot', 27),
  ('Land', 'Commercial Plot', 'commercial-plot', 28),
  ('Land', 'Agricultural Land', 'agricultural-land', 29),
  ('Land', 'Farmhouse', 'farmhouse', 30)
ON CONFLICT (slug) DO NOTHING;

-- 3. LOAN PRODUCTS & URBAN DSA DEFAULT SETTINGS
INSERT INTO public.loan_products (name, slug, description, sort_order) VALUES
  ('Home Loan', 'home-loan', 'Purchase a ready-to-move residential flat, villa, or independent house across Mumbai & MMR.', 1),
  ('Resale Property Home Loan', 'resale-property-home-loan', 'Tailored financing for verified resale residential properties.', 2),
  ('Under-Construction Property Home Loan', 'under-construction-home-loan', 'Tranche-linked financing for RERA-registered under-construction projects.', 3),
  ('Home Loan Balance Transfer', 'home-loan-balance-transfer', 'Transfer an existing home loan to an authorized lending partner.', 4),
  ('Top-Up Loan', 'top-up-loan', 'Additional funding over an existing home loan for renovation or personal needs.', 5),
  ('Loan Against Property', 'loan-against-property', 'Unlock capital against residential or commercial property.', 6),
  ('Commercial Property Loan', 'commercial-property-loan', 'Finance offices, retail shops, showrooms, or warehouses.', 7)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.dsa_settings (partner_name, disclosure_text)
SELECT
  'Urban DSA',
  'AashiyanaX facilitates property finance enquiries in association with Urban DSA. Submitting an enquiry does not guarantee loan approval. Final eligibility, interest rates, and sanction terms are determined solely by the authorized bank or NBFC.'
WHERE NOT EXISTS (SELECT 1 FROM public.dsa_settings);
