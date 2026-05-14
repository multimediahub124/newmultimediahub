-- ============================================================
-- MultimediaHub: Fix Plan Save & Load Issues
-- Run this ENTIRE script in Supabase SQL Editor
-- ============================================================

-- STEP 1: Add missing columns (safe - won't break existing data)
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS max_total_releases INTEGER;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT FALSE;

-- STEP 2: Remove trial_days if it still exists
ALTER TABLE public.plans DROP COLUMN IF EXISTS trial_days;

-- STEP 3: Fix RLS on plans table
DROP POLICY IF EXISTS "Plans viewable by all" ON public.plans;
DROP POLICY IF EXISTS "Admins manage plans" ON public.plans;
DROP POLICY IF EXISTS "Admins can insert plans" ON public.plans;
DROP POLICY IF EXISTS "Admins can update plans" ON public.plans;
DROP POLICY IF EXISTS "Admins can delete plans" ON public.plans;

-- Allow EVERYONE (including unauthenticated signup page) to read plans
CREATE POLICY "Plans viewable by all"
  ON public.plans FOR SELECT
  USING (true);

-- Admin write policies
CREATE POLICY "Admins can insert plans"
  ON public.plans FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

CREATE POLICY "Admins can update plans"
  ON public.plans FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

CREATE POLICY "Admins can delete plans"
  ON public.plans FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- STEP 4: Verify admin exists (must return your row)
SELECT id, email, full_name FROM public.admins;

-- STEP 5: Verify new columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'plans' 
AND column_name IN ('is_popular', 'max_total_releases', 'trial_days')
ORDER BY column_name;

-- STEP 6: Force all existing plans to is_active = true so signup can see them
UPDATE public.plans SET is_active = true;

-- STEP 7: Show all plans and their current values (check this output!)
SELECT id, name, type, price, is_active, artist_revenue_share FROM public.plans ORDER BY price;

-- ============================================================
-- STEP 8: Only run if Step 7 returns NO ROWS (plans table empty)
-- This inserts default plans — skip if you already have plans above
-- ============================================================
-- INSERT INTO public.plans (
--   id, name, description, type, price, billing_cycle, is_active, is_default,
--   max_releases_per_month, max_tracks_per_release, bulk_upload, scheduled_release,
--   artist_revenue_share, platform_commission, withdrawal_threshold, withdrawal_frequency,
--   basic_analytics, distribute_spotify, distribute_apple_music, distribute_youtube,
--   distribute_instagram, distribute_tiktok, cover_art_ai_validation,
--   is_popular, max_total_releases
-- )
-- VALUES
--   ('plan_artist_free', 'Artist Free', 'For artists starting out.', 'ARTIST', 0, 'YEARLY', true, true, 1, 1, false, false, 80, 20, 50, 'QUARTERLY', true, true, true, true, false, false, true, false, 5),
--   ('plan_artist_pro', 'Artist Pro', 'For growing artists.', 'ARTIST', 1699, 'MONTHLY', true, false, 10, 25, true, true, 90, 10, 20, 'MONTHLY', true, true, true, true, true, true, true, true, NULL),
--   ('plan_label_starter', 'Label Starter', 'For record labels.', 'LABEL', 3999, 'MONTHLY', true, false, 50, 50, true, true, 80, 10, 100, 'MONTHLY', true, true, true, true, true, true, true, false, NULL)
-- ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- If Step 4 returns EMPTY (no admin rows), fix admin:
-- ============================================================
-- INSERT INTO public.admins (id, email, full_name, admin_profile)
-- SELECT id, email, 'Master Admin', 'SUPER_ADMIN'
-- FROM auth.users
-- WHERE email = 'multimediahub124@gmail.com'
-- ON CONFLICT (id) DO NOTHING;
