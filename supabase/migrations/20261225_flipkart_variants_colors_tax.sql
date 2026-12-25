-- Backward-compatible migration for Flipkart-style Product Variants, Color Media,
-- Custom Key-Value Specifications, and TRA VAT fields on public.products.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS variant_group TEXT,
  ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS colors JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS specifications JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tax_rate INTEGER DEFAULT 18,
  ADD COLUMN IF NOT EXISTS tax_inclusive BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS hsn_code TEXT;

-- Ensure categories table exists for dynamic category creation in Admin Studio
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_sw TEXT NOT NULL,
  image TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
