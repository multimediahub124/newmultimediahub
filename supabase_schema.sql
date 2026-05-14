-- ============================================================
-- MultimediaHub - Complete Database Schema (OMR-FREE)
-- ============================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Cleanup (drop in dependency order)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

DROP TABLE IF EXISTS public.system_logs CASCADE;
DROP TABLE IF EXISTS public.plans CASCADE;
DROP TABLE IF EXISTS public.payout_requests CASCADE;
DROP TABLE IF EXISTS public.royalties CASCADE;
DROP TABLE IF EXISTS public.releases CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.system_settings CASCADE;
DROP TABLE IF EXISTS public.admins CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 3. Core Tables

-- Partners Table (Artists and Labels)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    role TEXT DEFAULT 'ARTIST',         -- 'ARTIST' or 'LABEL'
    avatar_url TEXT,
    label_name TEXT,
    balance DECIMAL(10, 2) DEFAULT 0.00,
    phone TEXT,
    country TEXT,
    is_banned BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT FALSE,
    approval_status TEXT DEFAULT 'PENDING',  -- 'PENDING', 'APPROVED', 'REJECTED'
    plan_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Admins Table (Separate from partners)
CREATE TABLE public.admins (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    admin_profile TEXT DEFAULT 'SUPER_ADMIN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Plans Table
CREATE TABLE public.plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'ARTIST',         -- 'ARTIST' or 'LABEL'
    price DECIMAL(10, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'INR',
    billing_cycle TEXT DEFAULT 'YEARLY',
    is_active BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE,
    max_releases_per_month INTEGER,
    max_tracks_per_release INTEGER DEFAULT 25,
    bulk_upload BOOLEAN DEFAULT FALSE,
    scheduled_release BOOLEAN DEFAULT FALSE,
    artist_revenue_share INTEGER DEFAULT 90,
    platform_commission INTEGER DEFAULT 10,
    label_share INTEGER DEFAULT 0,
    withdrawal_threshold DECIMAL DEFAULT 20,
    withdrawal_frequency TEXT DEFAULT 'ANYTIME',
    basic_analytics BOOLEAN DEFAULT TRUE,
    advanced_analytics BOOLEAN DEFAULT FALSE,
    country_breakdown BOOLEAN DEFAULT FALSE,
    platform_breakdown BOOLEAN DEFAULT FALSE,
    realtime_estimate BOOLEAN DEFAULT FALSE,
    download_csv BOOLEAN DEFAULT FALSE,
    revenue_forecast BOOLEAN DEFAULT FALSE,
    distribute_spotify BOOLEAN DEFAULT TRUE,
    distribute_apple_music BOOLEAN DEFAULT FALSE,
    distribute_youtube BOOLEAN DEFAULT TRUE,
    distribute_instagram BOOLEAN DEFAULT FALSE,
    distribute_tiktok BOOLEAN DEFAULT FALSE,
    content_id BOOLEAN DEFAULT FALSE,
    copyright_protection BOOLEAN DEFAULT FALSE,
    priority_support BOOLEAN DEFAULT FALSE,
    custom_branding BOOLEAN DEFAULT FALSE,
    api_access BOOLEAN DEFAULT FALSE,
    webhook_access BOOLEAN DEFAULT FALSE,
    max_artists INTEGER DEFAULT 1,
    team_members INTEGER DEFAULT 1,
    cover_art_ai_validation BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- System Logs Table
CREATE TABLE public.system_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID,
    action TEXT NOT NULL,
    details TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- System Settings Table
CREATE TABLE public.system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscriptions Table
CREATE TABLE public.subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_id TEXT,
    order_id TEXT UNIQUE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status TEXT DEFAULT 'PENDING',
    mobile_number TEXT,
    expiry_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Releases Table
CREATE TABLE public.releases (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    artist_name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING',
    upc TEXT,
    isrc TEXT,
    release_date DATE,
    cover_url TEXT,
    genre TEXT,
    sub_genre TEXT,
    c_line TEXT,
    p_line TEXT,
    written_by TEXT,
    composed_by TEXT,
    produced_by TEXT,
    mixed_and_mastered_by TEXT,
    takedown_reason TEXT,
    tracks JSONB,
    platforms JSONB,
    copyright_year TEXT,
    copyright_holder TEXT,
    signature_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Royalties Table
CREATE TABLE public.royalties (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    release_id UUID REFERENCES public.releases(id) ON DELETE CASCADE,
    amount DECIMAL(10, 4) NOT NULL,
    platform TEXT NOT NULL,
    period_start DATE,
    period_end DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Payout Requests Table
CREATE TABLE public.payout_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    status TEXT DEFAULT 'PENDING',
    method TEXT NOT NULL,
    details JSONB,
    transaction_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CRITICAL: Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  _role TEXT;
BEGIN
  -- Read role passed from the signup form via user metadata
  _role  := COALESCE(NEW.raw_user_meta_data->>'role', 'ARTIST');

  -- Only insert into profiles for non-admin signups
  IF _role IN ('ARTIST', 'LABEL') THEN
    INSERT INTO public.profiles (id, email, full_name, role, phone, country, label_name, plan_id)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
      _role,
      NEW.raw_user_meta_data->>'phone',
      NEW.raw_user_meta_data->>'country',
      NEW.raw_user_meta_data->>'label_name',
      NEW.raw_user_meta_data->>'selected_plan_id'
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Attach the trigger to auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 5. RLS Setup
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.royalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can do anything on profiles" ON public.profiles FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));
CREATE POLICY "Allow trigger to insert profiles" ON public.profiles FOR INSERT WITH CHECK (true);

-- Admins policies
CREATE POLICY "Admins are viewable by all" ON public.admins FOR SELECT USING (true);
CREATE POLICY "Admins can manage own row" ON public.admins FOR ALL USING (auth.uid() = id);

-- Plans policies
CREATE POLICY "Plans viewable by all" ON public.plans FOR SELECT USING (true);
CREATE POLICY "Admins manage plans" ON public.plans FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- System logs policies
CREATE POLICY "Admins read logs" ON public.system_logs FOR SELECT USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));
CREATE POLICY "Authenticated insert logs" ON public.system_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- System settings policies
CREATE POLICY "Public read settings" ON public.system_settings FOR SELECT USING (true);
CREATE POLICY "Admins manage settings" ON public.system_settings FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- Releases policies
CREATE POLICY "Users view own releases" ON public.releases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own releases" ON public.releases FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage releases" ON public.releases FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- Subscriptions policies
CREATE POLICY "Users view own subs" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage subs" ON public.subscriptions FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- Payout policies
CREATE POLICY "Users view own payouts" ON public.payout_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage payouts" ON public.payout_requests FOR ALL USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- 6. Seed Data

-- Default Plans
INSERT INTO public.plans (id, name, description, type, price, billing_cycle, is_active, is_default, artist_revenue_share, basic_analytics, distribute_spotify, distribute_youtube)
VALUES 
  ('plan_artist_free', 'Artist Free', 'Basic distribution for individual artists', 'ARTIST', 0, 'YEARLY', true, true, 80, true, true, true),
  ('plan_artist_pro', 'Artist Pro', 'Professional features for growing artists', 'ARTIST', 999, 'YEARLY', true, false, 90, true, true, true),
  ('plan_label_ultra', 'Label Ultra', 'Enterprise features for record labels', 'LABEL', 4999, 'YEARLY', true, true, 95, true, true, true);

-- System Settings
INSERT INTO public.system_settings (key, value)
VALUES 
  ('agreement_text', 'Default Distribution Agreement Content...'),
  ('payment_upi_id', 'admin@upi'),
  ('payment_qr_url', '')
ON CONFLICT (key) DO NOTHING;

-- Admin User setup
-- Email: multimediahub124@gmail.com | Password: Mazbat@123
DELETE FROM auth.users WHERE email = 'multimediahub124@gmail.com';

DO $$
DECLARE
  admin_uid UUID := uuid_generate_v4();
BEGIN
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_sent_at, is_super_admin
  ) VALUES (
    admin_uid,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'multimediahub124@gmail.com',
    crypt('Mazbat@123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Master Admin","role":"ADMIN"}',
    now(), now(), '', now(), false
  );

  -- Insert directly into admins
  INSERT INTO public.admins (id, email, full_name, admin_profile)
  VALUES (admin_uid, 'multimediahub124@gmail.com', 'Master Admin', 'SUPER_ADMIN');

EXCEPTION
  WHEN unique_violation THEN
    RAISE NOTICE 'Admin user already exists, skipping.';
END $$;
