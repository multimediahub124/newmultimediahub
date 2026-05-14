-- 1. Create the Coupons Table
CREATE TABLE IF NOT EXISTS public.coupons (
    code TEXT PRIMARY KEY,
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    max_uses INTEGER DEFAULT NULL,
    current_uses INTEGER DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 2. Add Coupon Column to Subscriptions with proper ON DELETE behavior
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subscriptions' AND column_name='coupon_code') THEN
        ALTER TABLE public.subscriptions ADD COLUMN coupon_code TEXT;
    END IF;

    -- Update constraint to ensure ON DELETE SET NULL is active
    ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_coupon_code_fkey;
    ALTER TABLE public.subscriptions 
    ADD CONSTRAINT subscriptions_coupon_code_fkey 
    FOREIGN KEY (coupon_code) REFERENCES public.coupons(code) ON DELETE SET NULL;
END $$;

-- 2.1 Schema patch for Missing Column (Profiles Verification)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'NONE';

-- 3. Enable RLS
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for Coupons
DROP POLICY IF EXISTS "Public read active coupons" ON public.coupons;

CREATE POLICY "Public read active coupons" 
ON public.coupons FOR SELECT 
USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

DROP POLICY IF EXISTS "Admins manage coupons" ON public.coupons;

CREATE POLICY "Admins manage coupons" 
ON public.coupons FOR ALL 
USING (
  EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid())
  OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid())
  OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- 5. Seed some initial demo coupons
INSERT INTO public.coupons (code, discount_percentage) VALUES ('WELCOME50', 50) ON CONFLICT DO NOTHING;
INSERT INTO public.coupons (code, discount_amount) VALUES ('FLAT100', 100) ON CONFLICT DO NOTHING;
