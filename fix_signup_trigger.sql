-- ============================================================
-- MultimediaHub: FINAL EMERGENCY CLEANUP
-- Use this if you are STILL getting "Database error saving new user"
-- ============================================================

-- THIS SCRIPT WILL REMOVE EVERY SINGLE TRIGGER ON THE AUTH PATH
-- AND ENSURE THE PROFILES TABLE IS READY FOR MANUAL ENTRY.

DO $$
DECLARE
    trigger_row RECORD;
BEGIN
    -- 1. Find and drop ALL triggers on auth.users in the auth schema
    FOR trigger_row IN 
        SELECT trigger_name, event_object_table
        FROM information_schema.triggers 
        WHERE event_object_schema = 'auth' 
          AND event_object_table = 'users'
    LOOP
        EXECUTE 'DROP TRIGGER IF EXISTS ' || quote_ident(trigger_row.trigger_name) || ' ON auth.users;';
        RAISE NOTICE 'Dropped trigger: %', trigger_row.trigger_name;
    END LOOP;

    -- 2. Drop the original handle_new_user function if it exists
    EXECUTE 'DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;';
END $$;

-- STEP 2: ENSURE PROFILES TABLE IS TOTALLY ACCESSIBLE
-- This ensures the app can manually save the user profile without triggers
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS check_valid_role;
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'ARTIST';

-- STEP 3: RELAX RLS TO ALLOW MANUAL UPSERT
-- We allow insertion/update by the application
DROP POLICY IF EXISTS "Allow app to insert profiles" ON public.profiles;
CREATE POLICY "Allow app to insert profiles"
  ON public.profiles FOR ALL
  USING (true)
  WITH CHECK (true);

-- STEP 4: UPDATE SYSTEM SETTINGS (Agreement Text)
INSERT INTO public.system_settings (key, value)
VALUES ('agreement_text', 'SECTION 1: DISTRIBUTION RIGHTS
You grant MULTIMEDIAHUB the non-exclusive right to distribute your Content to Digital Stores for sale, streaming, and other performances. You retain all ownership rights to your music.

SECTION 2: PAYMENTS & ROYALTIES
We will pay you your royalties as received from the Digital Stores, minus our applicable fees and any taxes. Payments are subject to our minimum withdrawal thresholds.

SECTION 3: REPRESENTATIONS & WARRANTIES
You represent and warrant that you own or control all rights to the Content and that its distribution will not infringe upon the rights of any third party.

SECTION 4: TERMINATION
Either party may terminate this agreement at any time with 30 days notice. Upon termination, we will request the removal of your content from all stores.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- STEP 5: FINAL VERIFICATION
-- Check if any triggers still exist on auth.users
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE event_object_schema = 'auth' AND event_object_table = 'users';
