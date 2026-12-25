-- Remove the multi-product flyer image (/omega-products/catalog-sheet-staples-doms.jpeg)
-- and fix erroneous book specs copied onto non-book products (e.g. DOM-SHR-50 sharpeners).

-- 1. Remove flyer sheet from images array on all affected products
UPDATE public.products
SET images = array_remove(images, '/omega-products/catalog-sheet-staples-doms.jpeg')
WHERE '/omega-products/catalog-sheet-staples-doms.jpeg' = ANY(images);

-- 2. Fix DOM-SHR-50 (Pencil Sharpeners Tub) wrongly carrying Counter Book specs
UPDATE public.products
SET
  quires_pages = NULL,
  specifications = '[
    {"label":"Category","value":"School Stationery"},
    {"label":"SKU","value":"DOM-SHR-50"},
    {"label":"Packaging","value":"50 Pcs / Counter Display Tub"},
    {"label":"Blade Material","value":"High-Carbon Steel"},
    {"label":"Colors","value":"Mixed Assorted Neon"}
  ]'::jsonb,
  metadata = (COALESCE(metadata, '{}'::jsonb) - 'quire' - 'pageCount')
WHERE code = 'DOM-SHR-50';

-- 3. Clear accidental "192 Pages" / "2 Quire" metadata on non-book categories
UPDATE public.products
SET
  quires_pages = NULL,
  metadata = (COALESCE(metadata, '{}'::jsonb) - 'quire' - 'pageCount')
WHERE category_id NOT IN ('cat-counter', 'cat-exercise', 'cat-registers')
  AND (
    quires_pages = '192 Pages'
    OR metadata->>'pageCount' = '192 Pages'
    OR metadata->>'quire' = '2 Quire'
  );
