-- SMMA India — Supabase Hardening, Indexes & Contact Messages Migration
-- Applied to project: qjrfsfvtowczzticfyyx (ap-south-1)

-- 1. Covering indexes for all foreign keys + hot directory query path
CREATE INDEX IF NOT EXISTS idx_agencies_city_id ON public.agencies (city_id);
CREATE INDEX IF NOT EXISTS idx_agencies_state_id ON public.agencies (state_id);
CREATE INDEX IF NOT EXISTS idx_agencies_status_city_rank ON public.agencies (status, city_id, rank_score DESC);
CREATE INDEX IF NOT EXISTS idx_agency_industries_industry_id ON public.agency_industries (industry_id);
CREATE INDEX IF NOT EXISTS idx_agency_services_service_id ON public.agency_services (service_id);
CREATE INDEX IF NOT EXISTS idx_cities_state_id ON public.cities (state_id);
CREATE INDEX IF NOT EXISTS idx_leads_agency_id ON public.leads (agency_id);
CREATE INDEX IF NOT EXISTS idx_reviews_agency_id ON public.reviews (agency_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status_agency ON public.reviews (status, agency_id);

-- 2. Safer default status on reviews
ALTER TABLE public.reviews ALTER COLUMN status SET DEFAULT 'pending';

-- 3. Protect reviewer_email from anonymous public reads (DPDP Act 2023 compliance)
REVOKE SELECT ON public.reviews FROM anon;
GRANT SELECT (id, agency_id, reviewer_name, rating, comment, is_verified, status, created_at)
  ON public.reviews TO anon;

-- 4. Allow public agency submissions (draft only, created in last 5 min) to attach services & industries
DROP POLICY IF EXISTS "Public insert services for draft agencies" ON public.agency_services;
CREATE POLICY "Public insert services for draft agencies"
  ON public.agency_services FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies a
      WHERE a.id = agency_id
        AND a.status = 'draft'
        AND a.created_at > now() - interval '5 minutes'
    )
  );

DROP POLICY IF EXISTS "Public insert industries for draft agencies" ON public.agency_industries;
CREATE POLICY "Public insert industries for draft agencies"
  ON public.agency_industries FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies a
      WHERE a.id = agency_id
        AND a.status = 'draft'
        AND a.created_at > now() - interval '5 minutes'
    )
  );

-- 5. Tighten leads insert policy
DROP POLICY IF EXISTS "Public insert leads" ON public.leads;
CREATE POLICY "Public insert leads"
  ON public.leads FOR INSERT TO public
  WITH CHECK (
    length(trim(client_name)) >= 2
    AND length(trim(client_name)) <= 120
    AND length(trim(phone)) >= 7
    AND length(trim(phone)) <= 32
    AND EXISTS (
      SELECT 1 FROM public.agencies a
      WHERE a.id = agency_id AND a.status = 'published'
    )
  );

-- 6. Tighten reviews insert policy
DROP POLICY IF EXISTS "Public insert pending reviews" ON public.reviews;
CREATE POLICY "Public insert pending reviews"
  ON public.reviews FOR INSERT TO public
  WITH CHECK (
    status = 'pending'
    AND is_verified = false
    AND rating >= 1 AND rating <= 5
    AND length(trim(reviewer_name)) >= 2
    AND length(trim(reviewer_name)) <= 100
    AND length(trim(reviewer_email)) >= 5
    AND length(trim(comment)) >= 10
    AND length(trim(comment)) <= 2000
    AND EXISTS (
      SELECT 1 FROM public.agencies a
      WHERE a.id = agency_id AND a.status = 'published'
    )
  );

-- 7. Tighten agencies draft insert policy
DROP POLICY IF EXISTS "Public insert draft agencies" ON public.agencies;
CREATE POLICY "Public insert draft agencies"
  ON public.agencies FOR INSERT TO public
  WITH CHECK (
    status = 'draft'
    AND is_verified = false
    AND is_featured = false
    AND length(trim(name)) >= 2
    AND length(trim(name)) <= 140
  );

-- 8. Contact messages table for Contact Us form
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL CHECK (length(trim(sender_name)) BETWEEN 2 AND 120),
  sender_email text NOT NULL CHECK (length(trim(sender_email)) BETWEEN 5 AND 160),
  subject text NOT NULL DEFAULT 'General Inquiry' CHECK (length(trim(subject)) BETWEEN 2 AND 160),
  message text NOT NULL CHECK (length(trim(message)) BETWEEN 10 AND 3000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert contact messages" ON public.contact_messages;
CREATE POLICY "Public insert contact messages"
  ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(trim(sender_name)) >= 2
    AND length(trim(sender_email)) >= 5
    AND length(trim(message)) >= 10
  );

REVOKE SELECT ON public.contact_messages FROM anon, authenticated;
