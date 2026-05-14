-- Add extra_release_fee to plans table
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS extra_release_fee DECIMAL(10, 2) DEFAULT 0.00;

-- Add payment_details to releases table to store transaction ID, phone number, etc. for extra releases
ALTER TABLE public.releases ADD COLUMN IF NOT EXISTS payment_details JSONB;
