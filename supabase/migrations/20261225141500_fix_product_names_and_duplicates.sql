-- Fix swapped product names, rename variants, and remove duplicate SKUs
BEGIN;

-- 1. Rename OXF-MTH-01 to Oxford Compass Mathematical Instruments Geometry Set & remove duplicate OMG-MS-OXF
UPDATE public.products
SET name_en = 'Oxford Compass Mathematical Instruments Geometry Set'
WHERE code = 'OXF-MTH-01';

DELETE FROM public.products
WHERE code = 'OMG-MS-OXF';

-- 2. Keep OMG-RLD-400 as main wholesale ruled paper & remove duplicate OMG-RP-500
DELETE FROM public.products
WHERE code = 'OMG-RP-500';

-- 3. Keep OMG-EX-32 & rename OMG-EX-32DL as a distinct Double Line variant
UPDATE public.products
SET name_en = 'Exercise Book 32 Pages (Double Line - DL)',
    quires_pages = '32 Pages'
WHERE code = 'OMG-EX-32DL';

-- 4. Fix swapped names for OMG-REG-ATT and OMG-PVC-SPR
UPDATE public.products
SET name_en = 'Attendance Register'
WHERE code = 'OMG-REG-ATT';

UPDATE public.products
SET name_en = 'PVC Spring File'
WHERE code = 'OMG-PVC-SPR';

COMMIT;
