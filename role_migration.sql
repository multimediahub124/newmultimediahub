-- SQL Migration: Enforce Role Consistency
-- This script ensures that all users have a valid role and adds a constraint to prevent invalid roles.

-- 1. Update any NULL or empty roles to 'ARTIST' (Safe default)
UPDATE public.profiles 
SET role = 'ARTIST' 
WHERE role IS NULL OR role = '';

-- 2. Add a Check Constraint to the profiles table to strictly enforce roles
-- This ensures that only 'ADMIN', 'ARTIST', and 'LABEL' can be assigned.
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS check_valid_role;

ALTER TABLE public.profiles 
ADD CONSTRAINT check_valid_role 
CHECK (role IN ('ADMIN', 'ARTIST', 'LABEL'));

-- 3. (Optional) Example: Promote a specific user to LABEL role
-- UPDATE public.profiles SET role = 'LABEL' WHERE email = 'label@demo.com';

-- 4. (Optional) Example: Promote a specific user to ADMIN role
-- UPDATE public.profiles SET role = 'ADMIN' WHERE email = 'admin@demo.com';
