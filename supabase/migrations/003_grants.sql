-- Grant schema & table permissions to Supabase API roles (RLS policies still enforce row-level security)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON public.locations, public.property_categories, public.properties, public.property_media, public.dsa_settings, public.lending_partners, public.loan_products, public.financial_rates, public.blog_posts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.saved_properties, public.saved_searches, public.enquiries, public.contact_reveals, public.reports, public.properties, public.property_media, public.loan_applications, public.loan_documents, public.loan_notes, public.payment_orders, public.subscriptions TO authenticated;
GRANT INSERT ON public.loan_applications, public.loan_status_history TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
