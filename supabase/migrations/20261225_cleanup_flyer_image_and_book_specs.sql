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

-- 4. Fix Manila File (OMG-MF-100): remove broken Render 404 URLs and multi-product flyer sheet,
--    and restore accurate Manila Folder specifications (no Counter Book 192P/Hardcover specs).
UPDATE public.products
SET
  images = ARRAY[
    '/omega-products/manila-file-folder-flat.jpeg',
    '/omega-products/manila-file-folder-open.jpeg'
  ]::text[],
  quires_pages = NULL,
  specifications = '[
    {"label":"Category","value":"Manila & Folders"},
    {"label":"SKU","value":"OMG-MF-100"},
    {"label":"Size","value":"Foolscap Document Size"},
    {"label":"Material","value":"250 GSM High-Density Manila Cardstock"},
    {"label":"Packaging","value":"100 Pcs / Bundle (500 Pcs / Box)"}
  ]'::jsonb,
  metadata = (COALESCE(metadata, '{}'::jsonb) - 'quire' - 'pageCount')
WHERE code = 'OMG-MF-100';

-- 5. Fix Attendance Register (OMG-REG-ATT): replace wrong Oxford Math Set image with register cover
UPDATE public.products
SET images = ARRAY['/omega-products/stiff-cover-200p-black.jpeg']::text[]
WHERE code = 'OMG-REG-ATT';

-- 6. Strip remaining multi-product catalog-sheet flyer URLs from public.products.images
UPDATE public.products
SET images = COALESCE(
  ARRAY(
    SELECT img FROM unnest(images) AS img
    WHERE img NOT IN (
      '/omega-products/catalog-sheet-bahasha-manila.jpeg',
      '/omega-products/catalog-sheet-doms-sharpeners.jpeg',
      '/omega-products/catalog-sheet-exercise-100-80-32.jpeg',
      '/omega-products/catalog-sheet-exercise-200-sl-dl-sq.jpeg',
      '/omega-products/catalog-sheet-file-jaradio-compass.jpeg',
      '/omega-products/catalog-sheet-flipchart-ruled-folder.jpeg',
      '/omega-products/catalog-sheet-jaradio-cash.jpeg',
      '/omega-products/catalog-sheet-ruler-roll-chalk.jpeg',
      '/omega-products/catalog-sheet-shorthand-bahasha.jpeg',
      '/omega-products/catalog-sheet-staples-doms.jpeg'
    )
  ),
  ARRAY[]::text[]
)
WHERE EXISTS (
  SELECT 1 FROM unnest(images) AS img
  WHERE img LIKE '/omega-products/catalog-sheet-%'
    AND img NOT IN (
      '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg',
      '/omega-products/catalog-sheet-stiff-cover-200.jpeg'
    )
);
