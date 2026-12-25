-- === 20261014_omega_initial_schema.sql ===
-- ==============================================================================
-- OMEGA WRITING NOTEBOOKS & STATIONERY - SUPABASE SCHEMA & RLS MIGRATION
-- Database Schema for Products, Categories, Enquiries, Settings, and Auth RBAC
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_sw TEXT NOT NULL,
    image TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    slug VARCHAR(150) NOT NULL UNIQUE,
    category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    name_en TEXT NOT NULL,
    name_sw TEXT,
    description_en TEXT,
    description_sw TEXT,
    size VARCHAR(50),
    quires_pages VARCHAR(100),
    paper_type VARCHAR(100),
    binding VARCHAR(100),
    quality_note TEXT,
    wholesale_price_tzs NUMERIC NOT NULL CHECK (wholesale_price_tzs >= 0),
    retail_price_tzs NUMERIC CHECK (retail_price_tzs >= 0),
    stock_status VARCHAR(50) NOT NULL DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'low', 'out')),
    stock_quantity INTEGER NOT NULL DEFAULT 100 CHECK (stock_quantity >= 0),
    min_order_qty INTEGER NOT NULL DEFAULT 1 CHECK (min_order_qty >= 1),
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_new BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT true,
    images TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for high performance catalogue filtering
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON public.products(is_published);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);

-- 4. Customer Enquiries & WhatsApp Orders Table
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_location TEXT NOT NULL,
    delivery_needed BOOLEAN NOT NULL DEFAULT true,
    notes TEXT,
    items JSONB NOT NULL,
    total_tzs NUMERIC NOT NULL CHECK (total_tzs >= 0),
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'dispatched', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created ON public.enquiries(created_at DESC);

-- 5. Site Settings Table (Editable via Admin Dashboard)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    whatsapp_number VARCHAR(50) NOT NULL DEFAULT '+255715268391',
    phone_numbers TEXT[] NOT NULL DEFAULT ARRAY['+255715268391', '+255624265480', '+255699032777'],
    email TEXT DEFAULT 'indigoprinter06423@gmail.com',
    address TEXT DEFAULT 'P.O. Box 10424 Dar es Salaam, Tanzania',
    google_maps_url TEXT,
    tagline_en TEXT NOT NULL DEFAULT 'Quality for Every Page.',
    tagline_sw TEXT NOT NULL DEFAULT 'Ubora kwa Kila Ukurasa.',
    hero_title_en TEXT DEFAULT 'Tanzania''s Standard for Premium Writing Notebooks',
    hero_title_sw TEXT DEFAULT 'Kiwango cha Tanzania kwa Madaftari Bora ya Uandishi',
    think_positive_en TEXT DEFAULT 'Writing by hand sharpens intellect, organizes visions, and brings clarity to future leaders.',
    think_positive_sw TEXT DEFAULT 'Kuandika kwa mkono kunanoa fikra, kunapanga maono, na kuleta uwazi kwa viongozi wa kesho.',
    about_text_en TEXT DEFAULT 'OMEGA is dedicated to manufacturing high-durability school exercise books, counter books, and corporate ledgers with thread-sewn bindings and bleed-proof paper.',
    about_text_sw TEXT DEFAULT 'OMEGA inazalisha madaftari imara ya shule, counter books, na madaftari ya kiofisi yenye majalada magumu na karatasi zisizopenyeza wino.',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Admin User Profiles Table
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'editor')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper Function: Check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- CATEGORIES POLICIES
-- Anyone can view categories
CREATE POLICY "Public categories read" ON public.categories
    FOR SELECT USING (true);

-- Only admins can manage categories
CREATE POLICY "Admins category write" ON public.categories
    FOR ALL USING (public.is_admin());

-- PRODUCTS POLICIES
-- Anyone can view published products
CREATE POLICY "Public products read" ON public.products
    FOR SELECT USING (is_published = true OR public.is_admin());

-- Only admins can insert, update, or delete products
CREATE POLICY "Admins products manage" ON public.products
    FOR ALL USING (public.is_admin());

-- ENQUIRIES POLICIES
-- Any customer can insert their WhatsApp enquiry log
CREATE POLICY "Public enquiry submit" ON public.enquiries
    FOR INSERT WITH CHECK (true);

-- Only admins can view and manage enquiries
CREATE POLICY "Admins enquiry read" ON public.enquiries
    FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins enquiry update" ON public.enquiries
    FOR UPDATE USING (public.is_admin());

-- SITE SETTINGS POLICIES
-- Anyone can read active site settings
CREATE POLICY "Public settings read" ON public.site_settings
    FOR SELECT USING (true);

-- Only admins can update settings
CREATE POLICY "Admins settings update" ON public.site_settings
    FOR UPDATE USING (public.is_admin());

-- ADMIN USERS POLICIES
-- Only logged-in admins can view admin profiles
CREATE POLICY "Admin users read" ON public.admin_users
    FOR SELECT USING (public.is_admin());

-- ==============================================================================
-- INITIAL SEED DATA (OFFICIAL PPTX CATALOGUE & CATEGORIES)
-- ==============================================================================

INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES
    ('cat-counter', 'counter-books', 'Counter Books', 'Madaftari ya Kaunta', '/omega-products/counter-book-q3-catalog.jpeg', 1),
    ('cat-exercise', 'exercise-books', 'Exercise Books', 'Madaftari ya Shule', '/omega-products/exercise-book-100p-catalog.jpeg', 2),
    ('cat-bahasha', 'bahasha-envelopes', 'Bahasha & Envelopes', 'Bahasha za Khaki', '/omega-products/bahasha-a4-catalog.png', 3),
    ('cat-ruled', 'ruled-paper', 'Ruled Paper', 'Karatasi Zenye Mistari', '/omega-products/ruled-paper-catalog.jpeg', 4),
    ('cat-manila', 'manila-folders', 'Manila & Folders', 'Majalada na Folda za Manila', '/omega-products/manila-catalog.png', 5),
    ('cat-flipchart', 'flipcharts', 'Flipcharts', 'Karatasi za Flipchart', '/omega-products/flipchart-catalog.jpeg', 6),
    ('cat-stationery', 'school-stationery', 'School & Office Stationery', 'Vifaa vya Shule na Ofisi', '/omega-products/oxford-compass-catalog.jpeg', 7)
ON CONFLICT (id) DO NOTHING;

-- Initial Settings
INSERT INTO public.site_settings (id, whatsapp_number, phone_numbers, email, address, tagline_en, tagline_sw)
VALUES (
    'default',
    '+255715268391',
    ARRAY['+255715268391', '+255624265480', '+255699032777'],
    'indigoprinter06423@gmail.com',
    'P.O. Box 10424 Dar es Salaam, Tanzania',
    'Quality for Every Page.',
    'Ubora kwa Kila Ukurasa.'
)
ON CONFLICT (id) DO UPDATE SET updated_at = NOW();


-- === 20261130135200_add_admin_vishal.sql ===
-- ==============================================================================
-- ADD ADMIN USER: vishalpravinbhai6@gmail.com & ENHANCE USERS RLS
-- ==============================================================================

INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  'usr-vishal-admin',
  'vishalpravinbhai6@gmail.com',
  'Vishal Pravinbhai',
  '+255 624 265 480',
  'ADMIN',
  'wholesale',
  'OMEGA Indigo Printer HQ',
  '100-200-300',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'ADMIN',
  name = 'Vishal Pravinbhai',
  updated_at = NOW();

-- Enable public insert & update for registered / OAuth users
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public insert users' AND tablename = 'users') THEN
        CREATE POLICY "Public insert users" ON public.users FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public update users' AND tablename = 'users') THEN
        CREATE POLICY "Public update users" ON public.users FOR UPDATE USING (true);
    END IF;
END $$;


-- === 20261130143500_grant_postgrest_api_permissions.sql ===
-- ==============================================================================
-- Grant API and PostgREST permissions for public schema tables
-- Auto-generates and exposes endpoints in Supabase Data API (PostgREST)
-- ==============================================================================

-- 1. Ensure PostgREST roles can access public schema
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Grant table and sequence permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

-- 3. Set default privileges for any future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- 4. Reload PostgREST schema cache so endpoints appear immediately in Data API
NOTIFY pgrst, 'reload schema';


-- === 20261130154500_main_admin_protection.sql ===
-- ==============================================================================
-- MAIN ADMIN PROTECTION & MULTI-ADMIN MANAGEMENT
-- 1. Sets vishalpravinbhai6@gmail.com as MAIN_ADMIN
-- 2. Prevents any other admin or API call from deleting or demoting the Main Admin
-- ==============================================================================

-- 1. Promote/Set vishalpravinbhai6@gmail.com as MAIN_ADMIN
UPDATE public.users
SET role = 'MAIN_ADMIN',
    updated_at = NOW()
WHERE LOWER(email) = 'vishalpravinbhai6@gmail.com';

-- 2. Trigger function to protect Main Admin from deletion or demotion
CREATE OR REPLACE FUNCTION public.protect_main_admin()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF LOWER(OLD.email) = 'vishalpravinbhai6@gmail.com' OR UPPER(OLD.role) = 'MAIN_ADMIN' THEN
            RAISE EXCEPTION 'Main Admin (vishalpravinbhai6@gmail.com) cannot be removed.';
        END IF;
        RETURN OLD;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        IF LOWER(OLD.email) = 'vishalpravinbhai6@gmail.com' OR UPPER(OLD.role) = 'MAIN_ADMIN' THEN
            IF LOWER(NEW.email) <> LOWER(OLD.email) OR UPPER(NEW.role) <> 'MAIN_ADMIN' THEN
                RAISE EXCEPTION 'Main Admin role and email are protected and cannot be changed or demoted.';
            END IF;
        END IF;
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_main_admin ON public.users;
CREATE TRIGGER trg_protect_main_admin
    BEFORE UPDATE OR DELETE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_main_admin();


-- === 20261130_sync_all_mongo_data.sql ===
-- ==============================================================================
-- OMEGA STATIONERY - MIGRATION & FULL DATA SYNC FROM MONGODB
-- ==============================================================================

-- 1. Enhance products table with extra MongoDB metadata columns if not present
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS barcode TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS rating NUMERIC;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS review_count INTEGER;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS packaging TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS dispatch_time TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS specifications JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS color_options JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- 2. Upsert All Categories
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-counter', 'counter-books', 'Counter Books', 'Madaftari ya Kaunta', '/omega-products/counter-book-q3-catalog.jpeg', 1)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-exercise', 'exercise-books', 'Exercise Books', 'Madaftari ya Shule', '/omega-products/exercise-book-100p-catalog.jpeg', 2)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-bahasha', 'bahasha-envelopes', 'Bahasha & Envelopes', 'Bahasha za Khaki', '/omega-products/bahasha-a4-catalog.png', 3)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-ruled', 'ruled-paper', 'Ruled Paper', 'Karatasi Zenye Mistari', '/omega-products/ruled-paper-catalog.jpeg', 4)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-manila', 'manila-folders', 'Manila & Folders', 'Majalada na Folda za Manila', '/omega-products/manila-catalog.png', 5)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-flipchart', 'flipcharts', 'Flipcharts', 'Karatasi za Flipchart', '/omega-products/flipchart-catalog.jpeg', 6)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-stationery', 'school-stationery', 'School & Office Stationery', 'Vifaa vya Shule na Ofisi', '/omega-products/oxford-compass-catalog.jpeg', 7)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-files', 'files-folders', 'Files & Folders', 'Mafaili na Folda', '/omega-products/manila-catalog.png', 8)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-office', 'office-supplies', 'Office Supplies', 'Vifaa vya Ofisi', '/omega-products/counter-book-q3-catalog.jpeg', 9)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-packaging', 'packaging-cartons', 'Packaging & Cartons', 'Vifungashio na Katoni', '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg', 10)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES ('cat-registers', 'registers', 'Registers', 'Rejesta na Madaftari', '/omega-products/counter-book-q4-384p.jpeg', 11)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;

-- 3. Upsert Products from MongoDB (43 products)
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-CB-Q3', 'prod-omega-cb-q3', 'cat-counter',
  'Counter Book Q3 (288 Pages)', 'OMEGA Daftari la Kaunta Q3 (Kurasa 288)',
  'The national standard 3-Quire archival accounting register with 288 numbered pages. Deep feint ruling with left margin. Stiff rigid cover with protective gloss lamination built to endure years of high-volume office, hospital, or school use.', 'Quire-3, Pages-288 | Imara | Nadhifu | Rahisi kutumia',
  'A4', '288 Pages',
  '70 GSM Bleed-Proof', 'Reinforced Thread-Sewn Hardcover',
  57000, 57000,
  'in_stock', 620, 10,
  true, true, true, ARRAY['/products/omega-hardcover-counter-book-q3-288-pages-1200.webp', '/omega-products/counter-book-q3-288p.jpeg', '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg']::text[],
  '6164005349244', 5, 412,
  '36 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Counter Books","_id":"6afa992cc20b90a58f27922a"},{"label":"SKU","value":"OMG-CB-Q3","_id":"6afa992cc20b90a58f27922b"},{"label":"Packaging","value":"36 Pcs / Box","_id":"6afa992cc20b90a58f27922c"},{"label":"Ruling","value":"Feint Ruled with Left Red Margin","_id":"6afa992cc20b90a58f27922d"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa992cc20b90a58f27922e"},{"label":"Binding","value":"Reinforced Thread-Sewn Hardcover","_id":"6afa992cc20b90a58f27922f"}]'::jsonb, '[{"name":"Classic Black & Red","hex":"#1c1917","_id":"6ad70aea76b381509a5e7da2"},{"name":"Burgundy Wine","hex":"#4a121c","_id":"6ad70aea76b381509a5e7da3"}]'::jsonb, '{"mongo_id":"6ad13255c52aa41d5a5c95da","badge":"Institutional Pick","subtitle":"288 Pages · 3Quire · Record & Account Grade","freeDelivery":true,"quire":"Q3","pageCount":"288 Pages","categoryOriginal":"Counter Books","discountPrice":53000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-CB-Q4', 'prod-omega-cb-q4', 'cat-counter',
  'Counter Book Q4 (384 Pages)', 'OMEGA Daftari la Kaunta Q4 (Kurasa 384)',
  'Massive 384-page archival ledger. Stiff cover survives rigorous daily audit use. Features heavy-duty thread binding and reinforced spine.', 'Quire-4, Pages-384 | Imara | Nadhifu | Rahisi kutumia',
  'A4', '384 Pages',
  '70 GSM Archival Bleed-Proof', 'Heavy Thread-Sewn Cloth Spine',
  60000, 60000,
  'in_stock', 310, 5,
  true, false, true, ARRAY['/products/omega-hardcover-counter-book-q4-384-pages-1200.webp', '/omega-products/counter-book-q4-384p.jpeg', '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg']::text[],
  '6164004790962', 4.95, 198,
  '24 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Counter Books","_id":"6afa9934c20b90a58f279239"},{"label":"SKU","value":"OMG-CB-Q4","_id":"6afa9934c20b90a58f27923a"},{"label":"Packaging","value":"24 Pcs / Box","_id":"6afa9934c20b90a58f27923b"},{"label":"Ruling","value":"Feint Ruled with Left Margin","_id":"6afa9934c20b90a58f27923c"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9934c20b90a58f27923d"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9934c20b90a58f27923e"}]'::jsonb, '[{"name":"Classic Black & Red","hex":"#1c1917","_id":"6ad70aea76b381509a5e7daa"}]'::jsonb, '{"mongo_id":"6ad13255c52aa41d5a5c95db","badge":"Heavy Duty","subtitle":"384 Pages · 4Quire · Maximum Capacity","freeDelivery":true,"quire":"Q4","pageCount":"384 Pages","categoryOriginal":"Counter Books","discountPrice":60000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-200-PUR', 'prod-omega-ex-200p-purple', 'cat-exercise',
  'Exercise Book 200 Pages (Single Line)', 'Daftari la Mazoezi la Wanafunzi OMEGA (Kurasa 200)',
  'Long-lasting 200-page exercise book for secondary school and college students across Tanzania. Vibrant purple laminated cover with official student index table.', '200 Pages Single Line (SL) Purple Edition',
  'A5 Standard', '200 Pages',
  '60 GSM Smooth White', 'Heavy-Duty Saddle Stapled',
  68000, 68000,
  'in_stock', 1200, 20,
  true, true, true, ARRAY['/products/omega-student-exercise-book-200-pages-single-line-1200.webp']::text[],
  '6164009461607', 4.85, 520,
  '120 Pcs / Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9a3cc20b90a58f279302"},{"label":"SKU","value":"OMG-EX-200-PUR","_id":"6afa9a3cc20b90a58f279303"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9a3cc20b90a58f279304"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a3cc20b90a58f279305"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a3cc20b90a58f279306"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a3cc20b90a58f279307"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13255c52aa41d5a5c95dc","badge":null,"subtitle":null,"freeDelivery":true,"quire":"N/A","pageCount":"200 Pages","categoryOriginal":"Exercise Books","discountPrice":33000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-BHS-A4-50', 'prod-omega-bahasha-a4-pack', 'cat-bahasha',
  'Bahasha Envelopes A4 (Pack of 50)', 'Bahasha Nzito za OMEGA A4 (Pakiti ya 50)',
  'Heavyweight brown kraft envelopes for official company transcripts, tenders, bank vouchers, and court documents. Resists tearing and moisture.', 'Bahasha nzito za khaki zisizopasuka kwa nyaraka rasmi za kiofisi na zabuni.',
  'A4 Document Size (229 x 324 mm)', '192 Pages',
  '120 GSM Pure Kraft Paper', 'Heavy Moisture-Activated Gummed Flap',
  14500, 18500,
  'in_stock', 750, 10,
  true, true, true, ARRAY['/omega-products/bahasha-a4-catalog.png']::text[],
  '6164009150693', 4.9, 260,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Bahasha & Envelopes","_id":"6afa9ad7c20b90a58f279386"},{"label":"SKU","value":"OMG-BHS-A4-50","_id":"6afa9ad7c20b90a58f279387"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9ad7c20b90a58f279388"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9ad7c20b90a58f279389"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9ad7c20b90a58f27938a"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9ad7c20b90a58f27938b"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13257c52aa41d5a5c95e0","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Bahasha & Envelopes","discountPrice":16500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-BHS-A3-25', 'prod-omega-bahasha-a3', 'cat-bahasha',
  'Bahasha Envelopes A3 (Pack of 25)', 'Bahasha Kubwa za OMEGA A3 (Pakiti ya 25)',
  'Spacious A3 architectural and engineering drawing envelopes. Perfect for blueprints, posters, and unfolded contracts.', 'Heavy Kraft Bahasha Size A3 · Document Protection',
  'A3 Oversize (324 x 458 mm)', '80 Pages',
  '140 GSM Extra-Heavy Kraft', 'Peel-and-Seal Self-Adhesive Strip',
  52000, 52000,
  'in_stock', 420, 10,
  false, false, true, ARRAY['https://omega-stationery-backend.onrender.com/uploads/omega_1000276953_1794808258894.png', '/omega-products/bahasha-a3-envelope.jpeg', '/omega-products/catalog-sheet-shorthand-bahasha.jpeg']::text[],
  '6164009696498', 4.85, 88,
  '500 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Bahasha & Envelopes","_id":"6afa99cac20b90a58f279299"},{"label":"SKU","value":"OMG-BHS-A3-25","_id":"6afa99cac20b90a58f27929a"},{"label":"Packaging","value":"500 Pcs / Box","_id":"6afa99cac20b90a58f27929b"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa99cac20b90a58f27929c"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa99cac20b90a58f27929d"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa99cac20b90a58f27929e"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13257c52aa41d5a5c95e1","badge":"Archive Safe","subtitle":"Size A3 · Heavy Kraft Paper · Peel & Seal","freeDelivery":true,"quire":"N/A","pageCount":"80 Pages","categoryOriginal":"Bahasha & Envelopes","discountPrice":24000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-BHS-A5-50', 'prod-omega-bahasha-a5', 'cat-bahasha',
  'Bahasha Envelopes A5 (Pack of 50)', 'Bahasha za Saizi ya Kati OMEGA A5 (Pakiti ya 50)',
  'Versatile envelope for financial receipts, certificates, passports, and official correspondence.', 'Bahasha za kiofisi za ukubwa wa kati kwa risiti na barua.',
  'A5 (162 x 229 mm)', '192 Pages',
  '110 GSM Golden Kraft', 'Gummed Flap',
  10500, 13500,
  'in_stock', 640, 15,
  false, false, true, ARRAY['/omega-products/bahasha-a5-catalog.jpeg', '/omega-products/bahasha-a4-box.jpeg', '/omega-products/catalog-sheet-bahasha-manila.jpeg']::text[],
  '6164000343551', 4.75, 110,
  '500 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Bahasha & Envelopes","_id":"6afa9a6fc20b90a58f27932c"},{"label":"SKU","value":"OMG-BHS-A5-50","_id":"6afa9a6fc20b90a58f27932d"},{"label":"Packaging","value":"500 Pcs / Box","_id":"6afa9a6fc20b90a58f27932e"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a6fc20b90a58f27932f"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a6fc20b90a58f279330"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a6fc20b90a58f279331"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13257c52aa41d5a5c95e2","badge":"Standard Mailer","subtitle":"Size A5 · Compact Letter & Certificate Grade","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Bahasha & Envelopes","discountPrice":12000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-BHS-A6-100', 'prod-omega-bahasha-a6', 'cat-bahasha',
  'Bahasha Envelopes A6 (Pack of 100)', 'Bahasha Ndogo za Mfukoni OMEGA A6 (Pakiti ya 100)',
  'Compact envelopes suitable for wage payment slips, utility bills, business gift vouchers, and small notes.', 'Bahasha ndogo za mishahara, risiti na vipeperushi.',
  'A6 / DL Pocket Size', '192 Pages',
  '90 GSM Kraft', 'Moisture-Activated Flap',
  8000, 11000,
  'in_stock', 890, 20,
  false, false, true, ARRAY['https://omega-stationery-backend.onrender.com/uploads/omega_1000289244_1794808935808.png', '/omega-products/bahasha-a6-catalog.jpeg', '/omega-products/bahasha-a6-box.jpeg', '/omega-products/catalog-sheet-bahasha-manila.jpeg']::text[],
  '6164008273751', 4.7, 75,
  '5000 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Bahasha & Envelopes","_id":"6afa9c6fc20b90a58f2794d2"},{"label":"SKU","value":"OMG-BHS-A6-100","_id":"6afa9c6fc20b90a58f2794d3"},{"label":"Packaging","value":"5000 Pcs / Box","_id":"6afa9c6fc20b90a58f2794d4"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9c6fc20b90a58f2794d5"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9c6fc20b90a58f2794d6"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9c6fc20b90a58f2794d7"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13257c52aa41d5a5c95e3","badge":"Bulk 5000 Pcs","subtitle":"Size A6 · Boxed Wholesale Bundle · OMEGA Printed","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Bahasha & Envelopes","discountPrice":9500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-REG-ATT', 'prod-omega-school-reg', 'cat-registers',
  'Oxford Mathematical Set', 'Rejesta ya Mahudhurio ya Wanafunzi OMEGA (Jalada Gumu)',
  'Standardized attendance ledger with pre-printed 31-day columns, term totals, summary analytics and student biodata sections.', 'Rejesta rasmi ya mahudhurio ya shule kwa muhula na mwaka mzima.',
  'Folio Standard (215 x 330 mm)', '192 Pages',
  '80 GSM Ledger Bond', 'Thread-Sewn Heavy Stiff Cover',
  31000, 38000,
  'in_stock', 520, 10,
  true, true, true, ARRAY['/omega-products/printer-jaradio-catalog.jpeg']::text[],
  '6164007280002', 4.95, 215,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Registers","_id":"6afa9d35c20b90a58f279565"},{"label":"SKU","value":"OMG-REG-ATT","_id":"6afa9d35c20b90a58f279566"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9d35c20b90a58f279567"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9d35c20b90a58f279568"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9d35c20b90a58f279569"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9d35c20b90a58f27956a"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e4","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Registers","discountPrice":35000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-REG-VIS', 'prod-omega-visitors-reg', 'cat-registers',
  'OMEGA Security & Gate Visitors Register (Executive Foil)', 'Kitabu cha Wageni Getini OMEGA (Jalada la Dhahabu)',
  'Professional entrance logbook recording date, time in/out, visitor name, vehicle plate number, person visited, and signature.', 'Kitabu cha wageni kwa ajili ya ofisi, mageti na hoteli.',
  'Landscape A4 Format', '192 Pages',
  '75 GSM Ledger', 'Foil-Stamped Padded Stiff Board',
  26000, 32000,
  'in_stock', 410, 10,
  false, false, true, ARRAY['/omega-products/printer-jaradio-isolated.jpeg']::text[],
  '6164005066028', 4.88, 140,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Format","value":"Columns for Date, Time, Name, ID, Signature","_id":"6ad7135f1dbe0a71e070c73a"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e5","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Registers","discountPrice":29000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-RP-500', 'prod-omega-exam-paper', 'cat-ruled',
  'Ruled Paper (400 Sheets / 16 Pkt)', 'Karatasi za Mitihani za OMEGA (Rimi ya Karatasi 500)',
  'Precision ruled paper with red left margin, pre-punched binder holes, and header for candidate number, subject, and date.', 'Ruled Examination Paper · 400 Sheets, 16 Pkt',
  'A4 Single Sheets (210 x 297 mm)', '192 Pages',
  '70 GSM Pure White Bond', 'Shrink-Wrapped Ream',
  70000, 70000,
  'in_stock', 950, 10,
  true, true, true, ARRAY['/uploads/omega_1000296910_1794557618923.png']::text[],
  '6164008724512', 4.9, 430,
  '400 Sheets / 16 Pkt', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Ruled Paper","_id":"6afa993fc20b90a58f27924a"},{"label":"SKU","value":"OMG-RP-500","_id":"6afa993fc20b90a58f27924b"},{"label":"Packaging","value":"400 Sheets / 16 Pkt","_id":"6afa993fc20b90a58f27924c"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa993fc20b90a58f27924d"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa993fc20b90a58f27924e"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa993fc20b90a58f27924f"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e6","badge":null,"subtitle":"Ruled Paper · 400 Sheets in 16 Packets","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Ruled Paper","discountPrice":25500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-GP-100', 'prod-omega-graph-paper', 'cat-ruled',
  'Graph Paper (Pad of 100 Sheets)', 'Karatasi za Grafu za OMEGA (Pedi ya Karatasi 100)',
  '1mm, 5mm, and 10mm high-accuracy grid lines for physics, chemistry, engineering diagrams, and geography cartography.', 'Karatasi za grafu zenye mistari sahihi ya vipimo vya milimita.',
  'A4', '192 Pages',
  '80 GSM Cartographic Green/Blue Grid', 'Glued Top Pad',
  11000, 14000,
  'in_stock', 620, 20,
  false, false, true, ARRAY['https://omega-stationery-backend.onrender.com/uploads/omega_1000302898_1794809206573.png', '/omega-products/ruled-paper-pack.jpeg']::text[],
  '6164005854670', 4.8, 160,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Ruled Paper","_id":"6afa9d7cc20b90a58f27959a"},{"label":"SKU","value":"OMG-GP-100","_id":"6afa9d7cc20b90a58f27959b"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9d7cc20b90a58f27959c"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9d7cc20b90a58f27959d"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9d7cc20b90a58f27959e"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9d7cc20b90a58f27959f"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e7","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Ruled Paper","discountPrice":12500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-FC-50', 'prod-omega-flipchart', 'cat-flipchart',
  'Flipchart Paper (Stack of 50 Sheets)', 'Karatasi za Flipchart za OMEGA (Pakiti ya 50)',
  'Heavy-weight giant easel pad paper for conference rooms, training seminars, workshops, and classroom lectures.', 'Karatasi za mikutano na mafunzo kwenye stendi za easel.',
  'Standard Easel Size (650 x 1000 mm)', '192 Pages',
  '70 GSM Heavy Easel Paper', 'Perforated Top Header with Universal Clamp Slots',
  28500, 35000,
  'in_stock', 380, 5,
  false, false, true, ARRAY['/omega-products/flipchart-catalog.jpeg', '/omega-products/flipchart-bundle-stack.jpeg', '/omega-products/flipchart-stack-large.jpeg', '/omega-products/catalog-sheet-flipchart-ruled-folder.jpeg']::text[],
  '6164005722894', 4.85, 92,
  '50 Sheets / Pad', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Flipcharts","_id":"6afa9d44c20b90a58f279573"},{"label":"SKU","value":"OMG-FC-50","_id":"6afa9d44c20b90a58f279574"},{"label":"Packaging","value":"50 Sheets / Pad","_id":"6afa9d44c20b90a58f279575"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9d44c20b90a58f279576"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9d44c20b90a58f279577"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9d44c20b90a58f279578"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e8","badge":"Conference Grade","subtitle":"Plain White Presentation Sheets · Pre-Perforated","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Flipcharts","discountPrice":32000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-MF-100', 'prod-omega-manila-folder', 'cat-manila',
  'Manila File (Bundle of 100)', 'Mafaili ya Manila ya OMEGA (Mfungo wa 100)',
  'Classic buff-yellow high-density manila cardstock folders with pre-punched fastener slots. Long shelf life in tropical climate.', 'Mafaili ya manila yenye unene thabiti yanayodumu kwenye unyevu.',
  'Foolscap Document Size', '192 Pages',
  '250 GSM High-Density Manila Cardstock', 'Creased Center Spine with Pre-Punched Fastener Slots',
  20000, 25000,
  'in_stock', 840, 10,
  false, true, true, ARRAY['/uploads/omega_manila_file_folders__bundle_of_1793135313970.png', 'https://omega-stationery-backend.onrender.com/uploads/omega_manila_file_folders__bundle_of_1793135313970.png', '/omega-products/manila-file-folder-flat.jpeg', '/omega-products/manila-file-folder-open.jpeg', '/omega-products/catalog-sheet-flipchart-ruled-folder.jpeg']::text[],
  '6164004610581', 4.9, 280,
  '500 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Manila & Folders","_id":"6afa9cc3c20b90a58f279513"},{"label":"SKU","value":"OMG-MF-100","_id":"6afa9cc3c20b90a58f279514"},{"label":"Packaging","value":"500 Pcs / Box","_id":"6afa9cc3c20b90a58f279515"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9cc3c20b90a58f279516"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9cc3c20b90a58f279517"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9cc3c20b90a58f279518"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13258c52aa41d5a5c95e9","badge":"Archive Standard","subtitle":"High GSM Kraft Manila · Printed Minutes & Ref Index","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Manila & Folders","discountPrice":22500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-MS-OXF', 'prod-omega-math-set', 'cat-stationery',
  'P.V.C. Spring File', 'Vifaa vya Jiometria vya Oxford (Math Set)',
  'Classic embossed tin box containing die-cast metal compass, divider, 15cm ruler, 180° protractor, set squares, sharpener, and eraser.', 'Seti kamili ya kijiometria katika sanduku la bati kwa masomo ya hisabati.',
  'Tin Case Dimensions: 180 x 80 mm', '192 Pages',
  'N/A (Precision Die-Cast Metal & Clear Acrylic)', 'Heavy Embossed Metal Protective Tin',
  7200, 9500,
  'in_stock', 1100, 24,
  true, true, true, ARRAY['/uploads/omega_1000318251_1795096256007.png', '/omega-products/oxford-compass-catalog.jpeg']::text[],
  '6164007337539', 4.95, 460,
  '10 Sets / Outer Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"School Stationery","_id":"6afefec879417c1beb0927fe"},{"label":"SKU","value":"OMG-MS-OXF","_id":"6afefec879417c1beb0927ff"},{"label":"Packaging","value":"10 Sets / Outer Box","_id":"6afefec879417c1beb092800"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afefec879417c1beb092801"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afefec879417c1beb092802"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afefec879417c1beb092803"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13259c52aa41d5a5c95eb","badge":null,"subtitle":"Oxford Compass · Official Steel Mathematical Set","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"School Stationery","discountPrice":8500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-SN-160', 'prod-omega-shorthand', 'cat-registers',
  'OMEGA Wire-Bound Shorthand Steno Notebook (160 Pages)', 'Daftari la Shorthand la OMEGA (Kurasa 160)',
  'Top-spiral notebook with center-line ruling for reporters, secretaries, meeting minutes, and field research.', 'Daftari la spiral la kurekodi maelezo haraka kwenye mikutano.',
  '150 x 225 mm Steno Standard', '192 Pages',
  '65 GSM High-Speed Writing Paper', 'Twin-Wire Top Spiral Bound with Rigid Cardboard Backing',
  6200, 8500,
  'in_stock', 470, 15,
  false, false, true, ARRAY['/omega-products/shorthand-notebook-catalog.jpeg', '/omega-products/omega-shorthand-notebook.jpeg', '/omega-products/catalog-sheet-shorthand-bahasha.jpeg']::text[],
  '6164003821858', 4.75, 65,
  '192 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Binding","value":"Twin-wire top spiral","_id":"6ad713601dbe0a71e070c74f"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13259c52aa41d5a5c95ec","badge":"Steno Special","subtitle":"70 Sheets · Top Wire Bound · Fast Steno Writing","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Registers","discountPrice":7500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-PCV-100', 'prod-omega-petty-cash', 'cat-office',
  'Petty Cash Vouchers (Pad of 100)', 'Voucher za Petty Cash OMEGA (Kitabu cha 100)',
  'Sequential duplicate vouchers for office expense tracking and bookkeeping audit.', 'Voucher za malipo madogo ya kiofisi zenye namba za mpangilio.',
  '130 x 185 mm', '192 Pages',
  '60 GSM Duplicate Bond', 'Glue Top Pad with Perforated Tear-Out',
  4200, 6000,
  'in_stock', 830, 20,
  false, false, true, ARRAY['/uploads/omega_accounting_petty_cash_vouchers_1792587582257.png', 'https://omega-stationery-backend.onrender.com/uploads/omega_accounting_petty_cash_vouchers_1792587582257.png', '/omega-products/omega-petty-cash-voucher.jpeg', '/omega-products/catalog-sheet-jaradio-cash.jpeg']::text[],
  '6164004331707', 4.8, 95,
  '10 Pads / Pack', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Office Supplies","_id":"6afefe5379417c1beb0927ae"},{"label":"SKU","value":"OMG-PCV-100","_id":"6afefe5379417c1beb0927af"},{"label":"Packaging","value":"10 Pads / Pack","_id":"6afefe5379417c1beb0927b0"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afefe5379417c1beb0927b1"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afefe5379417c1beb0927b2"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afefe5379417c1beb0927b3"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13259c52aa41d5a5c95ed","badge":"Audit Ready","subtitle":"Standard Accounting Voucher · Audit Ready Sheets","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Office Supplies","discountPrice":5000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-CTN-25', 'prod-omega-carton-box', 'cat-packaging',
  'OMEGA Branded Corrugated Shipping Cartons (Bundle of 25)', 'Maboksi ya Kusafirishia ya OMEGA (Mfungo wa 25)',
  'Double-wall 5-ply corrugated cardboard boxes for parcel shipment to upcountry regions across Tanzania.', 'Maboksi magumu ya kusafirishia vifaa vya shule mikoani kote.',
  '420 x 300 x 280 mm Master Box', '192 Pages',
  'Heavy 5-Ply Double-Wall Corrugated Flute', 'Stitched & Glued Flaps with Printed Fragile Icons',
  35000, 45000,
  'in_stock', 320, 5,
  false, false, true, ARRAY['/omega-products/omega-carton-box-branded.jpeg', '/omega-products/omega-carton-box-plain.jpeg']::text[],
  '6164007594765', 4.9, 78,
  'Heavy-Duty 5-Ply', 'Same-Day Dispatch',
  '[{"label":"Bundle","value":"25 Heavyweight Master Cartons","_id":"6ad713611dbe0a71e070c755"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad13259c52aa41d5a5c95ee","badge":"Packaging Solution","subtitle":"Corrugated 5-Ply Board · Official OMEGA Logo & Security Tape","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Packaging & Cartons","discountPrice":40000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-200SL', 'prod-omega-ex-200sl', 'cat-exercise',
  'Exercise Book 200 Pages (Single Line - SL)', NULL,
  'Top-tier student exercise book with 200 crisp, high-opacity single line pages. Printed by Indigo Printer with national curriculum standards, vivid purple-pink cover, and smooth paper that prevents ink bleeding.', '200 Pages Single Line (SL) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  47600, 68000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/exercise-book-200p-sl-catalog.jpeg', '/omega-products/exercise-book-200p-purple.jpeg', '/omega-products/catalog-sheet-exercise-200-sl-dl-sq.jpeg']::text[],
  '6164007669104', 5, 520,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9af1c20b90a58f2793a2"},{"label":"SKU","value":"OMG-EX-200SL","_id":"6afa9af1c20b90a58f2793a3"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9af1c20b90a58f2793a4"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9af1c20b90a58f2793a5"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9af1c20b90a58f2793a6"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9af1c20b90a58f2793a7"}]'::jsonb, '[{"name":"Indigo Purple & Pink","hex":"#7c3aed","_id":"6ad70aea76b381509a5e7db0"},{"name":"Ruby Red","hex":"#dc2626","_id":"6ad70aea76b381509a5e7db1"}]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebb8","badge":"School Standard","subtitle":"200 Pages · Single Line · Indigo Precision Print","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":65000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-200DL', 'prod-omega-ex-200dl', 'cat-exercise',
  'Exercise Book 200 Pages (Double Line - DL)', NULL,
  'Specially designed for penmanship mastery and early handwriting development. Features 200 double-line ruled pages that guide letter proportions and neat cursive writing.', '200 Pages Double Line (DL) · Indigo Printed Limited',
  NULL, '200 Pages',
  NULL, NULL,
  50400, 72000,
  'in_stock', 100, 48,
  true, false, true, ARRAY['/omega-products/exercise-book-200p-dl-catalog.jpeg', '/omega-products/exercise-book-200p-whitered.jpeg', '/omega-products/catalog-sheet-exercise-200-sl-dl-sq.jpeg']::text[],
  '6164007179986', 4.8, 215,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9bb9c20b90a58f27944f"},{"label":"SKU","value":"OMG-EX-200DL","_id":"6afa9bb9c20b90a58f279450"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9bb9c20b90a58f279451"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9bb9c20b90a58f279452"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9bb9c20b90a58f279453"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9bb9c20b90a58f279454"}]'::jsonb, '[{"name":"Crimson White","hex":"#b91c1c","_id":"6ad70aea76b381509a5e7db7"}]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebb9","badge":"Penmanship Pick","subtitle":"200 Pages · Double Line · Penmanship Grade","freeDelivery":true,"quire":"N/A","pageCount":"200 Pages","categoryOriginal":"Exercise Books","discountPrice":68000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-200SQ', 'prod-omega-ex-200sq', 'cat-exercise',
  'Exercise Book 200 Pages (Square / Mathematics - SQ)', NULL,
  'Dedicated mathematics and science exercise book with 200 precision square grid pages. Ideal for geometry sketches, equations, tabular data, and calculations.', '200 Pages Mathematics / Square (SQ) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  50400, 72000,
  'in_stock', 100, 48,
  false, true, true, ARRAY['/omega-products/exercise-book-200p-sq-catalog.jpeg', '/omega-products/catalog-sheet-exercise-200-sl-dl-sq.jpeg']::text[],
  '6164002075801', 4.9, 310,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9cb0c20b90a58f279500"},{"label":"SKU","value":"OMG-EX-200SQ","_id":"6afa9cb0c20b90a58f279501"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9cb0c20b90a58f279502"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9cb0c20b90a58f279503"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9cb0c20b90a58f279504"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9cb0c20b90a58f279505"}]'::jsonb, '[{"name":"Royal Blue","hex":"#1d4ed8","_id":"6ad70aea76b381509a5e7dbd"}]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebba","badge":"Math Standard","subtitle":"200 Pages · Square Grid · Mathematics & Sciences","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":68000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-STF-200', 'prod-omega-stiff-200', 'cat-exercise',
  'Stiff Cover (200 Pages)', NULL,
  'Premium stiff cover exercise book featuring modern black-and-red geometric poly-faceted artwork, reinforced perimeter binding, and 200 smooth pages. Combines the elegance of a hardcover with notebook flexibility.', '200 Pages Stiff Cover (SL, DL, SQ) · Imara na Rahisi Kutumia',
  NULL, '192 Pages',
  NULL, NULL,
  52500, 75000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['https://omega-stationery-backend.onrender.com/uploads/omega_1000324321_1795687967319.webp', '/omega-products/stiff-cover-200-catalog.jpeg', '/omega-products/stiff-cover-200p-black.jpeg', '/omega-products/catalog-sheet-stiff-cover-200.jpeg']::text[],
  '6164009707101', 4.9, 460,
  '96 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6b0806283bff527d954d85e1"},{"label":"SKU","value":"OMG-STF-200","_id":"6b0806283bff527d954d85e2"},{"label":"Packaging","value":"96 Pcs / Box","_id":"6b0806283bff527d954d85e3"},{"label":"Ruling","value":"Single Line Ruled","_id":"6b0806283bff527d954d85e4"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6b0806283bff527d954d85e5"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6b0806283bff527d954d85e6"}]'::jsonb, '[{"name":"Geometric Carbon Black","hex":"#18181b","_id":"6ad70aea76b381509a5e7dc3"},{"name":"Ruby Border Accent","hex":"#991b1b","_id":"6ad70aea76b381509a5e7dc4"}]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebbb","badge":"Premium Edition","subtitle":"200 Pages · Rigid Stiff Cover · Premium Geometric Finish","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":70000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-100SL', 'prod-omega-ex-100sl', 'cat-exercise',
  'Exercise Book 100 Pages (Single Line - SL)', NULL,
  'High-grade 100-page student exercise book with crisp single-line feint ruling and left red margin. Engineered by Indigo Printer with bleed-proof 70 GSM paper for primary and secondary classroom notes.', '100 Pages Single Line (SL) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  31500, 45000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/exercise-book-100p-catalog.jpeg', '/omega-products/exercise-book-100p-pink.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164001853738', 4.8, 290,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9bb0c20b90a58f279443"},{"label":"SKU","value":"OMG-EX-100SL","_id":"6afa9bb0c20b90a58f279444"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9bb0c20b90a58f279445"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9bb0c20b90a58f279446"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9bb0c20b90a58f279447"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9bb0c20b90a58f279448"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebbc","badge":"Popular","subtitle":"100 Pages · Single Line · Indigo Precision Print","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":41000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-100DL', 'prod-omega-ex-100dl', 'cat-exercise',
  'Exercise Book 100 Pages (Double Line - DL)', NULL,
  'Double-line 100-page exercise book for penmanship training, neat handwriting practice, and early literacy development.', '100 Pages Double Line (DL) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  31500, 45000,
  'in_stock', 100, 48,
  false, false, true, ARRAY['/uploads/omega_exercise_book_100_pages__doubl_1792587726371.png', 'https://omega-stationery-backend.onrender.com/uploads/omega_exercise_book_100_pages__doubl_1792587726371.png', '/omega-products/exercise-book-100p-catalog.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164008507160', 4.8, 165,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9a7bc20b90a58f279338"},{"label":"SKU","value":"OMG-EX-100DL","_id":"6afa9a7bc20b90a58f279339"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9a7bc20b90a58f27933a"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a7bc20b90a58f27933b"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a7bc20b90a58f27933c"},{"label":"Binding","value":"Saddle-Stitched Center Spine","_id":"6afa9a7bc20b90a58f27933d"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebbd","badge":"Handwriting","subtitle":"100 Pages · Double Line · Penmanship Grade","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":41000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-100SQ', 'prod-omega-ex-100sq', 'cat-exercise',
  'Exercise Book 100 Pages (Square / Mathematics - SQ)', NULL,
  'Dedicated mathematics and science exercise book with 100 precision square grid pages. Ideal for geometry sketches, equations, tabular data, and calculations.', '100 Pages Square Grid / Maths (SQ) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  31500, 45000,
  'in_stock', 100, 48,
  false, false, true, ARRAY['/omega-products/exercise-book-100p-catalog.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164005938080', 4.8, 195,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9bc4c20b90a58f27945c"},{"label":"SKU","value":"OMG-EX-100SQ","_id":"6afa9bc4c20b90a58f27945d"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9bc4c20b90a58f27945e"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9bc4c20b90a58f27945f"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9bc4c20b90a58f279460"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9bc4c20b90a58f279461"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebbe","badge":"Math Grid","subtitle":"100 Pages · Square Grid · Mathematics & Sciences","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":41000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-100PL', 'prod-omega-ex-100plain', 'cat-exercise',
  'Exercise Book 100 Pages (Plain Unruled)', NULL,
  '100 clean plain unruled pages designed for biology diagrams, technical sketching, geography map work, and creative brainstorming.', '100 Pages Plain / Blank (Unruled) · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  31500, 45000,
  'in_stock', 100, 48,
  true, false, true, ARRAY['/omega-products/exercise-book-100p-pink.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164006494950', 4.7, 180,
  '120 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9ca4c20b90a58f2794f4"},{"label":"SKU","value":"OMG-EX-100PL","_id":"6afa9ca4c20b90a58f2794f5"},{"label":"Packaging","value":"120 Pcs / Box","_id":"6afa9ca4c20b90a58f2794f6"},{"label":"Ruling","value":"Unruled / Blank Sketch Pages","_id":"6afa9ca4c20b90a58f2794f7"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9ca4c20b90a58f2794f8"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9ca4c20b90a58f2794f9"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebbf","badge":"Creative Choice","subtitle":"100 Pages · Plain Unruled · Diagram & Sketch","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":41000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-80Y', 'prod-omega-ex-80', 'cat-exercise',
  '80 Pages (Canary Yellow)', NULL,
  'Vibrant canary yellow exercise book with 80 smooth ruled pages. Lightweight, durable, and cost-effective for semester units, homework, and weekly revision.', '80 Pages Canary Yellow · Imara | Nadhifu | Rahisi kutumia',
  NULL, '192 Pages',
  NULL, NULL,
  32200, 46000,
  'in_stock', 100, 48,
  true, false, true, ARRAY['/omega-products/exercise-book-80p-catalog.jpeg', '/omega-products/exercise-book-80p-yellow.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164005188515', 4.8, 240,
  '100 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9be6c20b90a58f279474"},{"label":"SKU","value":"OMG-EX-80Y","_id":"6afa9be6c20b90a58f279475"},{"label":"Packaging","value":"100 Pcs / Box","_id":"6afa9be6c20b90a58f279476"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9be6c20b90a58f279477"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9be6c20b90a58f279478"},{"label":"Binding","value":"Saddle-Stitched Center Spine","_id":"6afa9be6c20b90a58f279479"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc0","badge":"Canary Edition","subtitle":"80 Pages · Canary Yellow Cover · Compact & Sturdy","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":42000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-32DL', 'prod-omega-ex-32dl', 'cat-exercise',
  'Exercise Book 32 Pages', NULL,
  'Classic 32-page kraft brown exercise book featuring the iconic African Elephant emblem and the heritage motto "Knowledge Builds a Better Future".', '32 Pages Single Line Kraft · Knowledge Builds a Better Future',
  NULL, '192 Pages',
  NULL, NULL,
  24500, 35000,
  'in_stock', 100, 48,
  false, false, true, ARRAY['/omega-products/exercise-book-32p-catalog.jpeg', '/omega-products/exercise-book-32p-kraft.jpeg', '/omega-products/catalog-sheet-exercise-100-80-32.jpeg']::text[],
  '6164005611488', 4.7, 190,
  '300 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9b98c20b90a58f27942f"},{"label":"SKU","value":"OMG-EX-32DL","_id":"6afa9b98c20b90a58f279430"},{"label":"Packaging","value":"300 Pcs / Box","_id":"6afa9b98c20b90a58f279431"},{"label":"Ruling","value":"Single Line","_id":"6afa9b98c20b90a58f279432"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b98c20b90a58f279433"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b98c20b90a58f279434"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc1","badge":"Classic Kraft","subtitle":"32 Pages · Single Line · Kraft Heritage Cover","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Exercise Books","discountPrice":32000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-BAH-A4', 'prod-omega-bahasha-a4', 'cat-bahasha',
  'Bahasha Envelopes A4', NULL,
  'Premium heavyweight kraft envelopes in standard A4 format with tamper-evident peel-and-seal adhesive strip and printed OMEGA security emblem. Keeps contracts, certificates, and student papers perfectly protected.', 'Heavy Kraft Bahasha Size A4 · Document Mailers',
  NULL, '192 Pages',
  NULL, NULL,
  19600, 28000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/bahasha-a4-catalog.png', '/omega-products/bahasha-a4-envelope.jpeg', '/omega-products/bahasha-a4-box.jpeg', '/omega-products/catalog-sheet-shorthand-bahasha.jpeg']::text[],
  '6164000739217', 4.9, 390,
  '500 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Bahasha & Envelopes","_id":"6afa9aabc20b90a58f279360"},{"label":"SKU","value":"OMG-BAH-A4","_id":"6afa9aabc20b90a58f279361"},{"label":"Packaging","value":"500 Pcs / Box","_id":"6afa9aabc20b90a58f279362"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9aabc20b90a58f279363"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9aabc20b90a58f279364"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9aabc20b90a58f279365"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc2","badge":"Office Essential","subtitle":"Size A4 · Self-Adhesive Security Seal · Heavy Kraft","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Bahasha & Envelopes","discountPrice":25000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-PVC-SPR', 'prod-omega-pvc-spring-file', 'cat-files',
  'Folder file', NULL,
  'The premier filing choice for your office — durable, clean, and elegant! Heavy-gauge PVC spring file featuring durable internal spring clip mechanism, twin punch eyelets, client indexing box, and distinctive OMEGA Executive branding.', 'Plastic File P.V.C · Faili bora kwa ofisi yako',
  NULL, '192 Pages',
  NULL, NULL,
  189000, 270000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/plastic-file-pvc-catalog.jpeg', '/omega-products/omega-pvc-spring-file.jpeg', '/omega-products/catalog-sheet-file-jaradio-compass.jpeg']::text[],
  '6164001550354', 5, 340,
  '50 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Files & Folders","_id":"6afa9b44c20b90a58f2793e4"},{"label":"SKU","value":"OMG-PVC-SPR","_id":"6afa9b44c20b90a58f2793e5"},{"label":"Packaging","value":"50 Pcs / Box","_id":"6afa9b44c20b90a58f2793e6"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9b44c20b90a58f2793e7"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b44c20b90a58f2793e8"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b44c20b90a58f2793e9"}]'::jsonb, '[{"name":"Executive Orange","hex":"#ea580c","_id":"6ad70aea76b381509a5e7dfa"}]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc3","badge":"Executive Line","subtitle":"Heavy Gauge PVC · Twin Clip Spring Mechanism","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Files & Folders","discountPrice":250000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-JAR-ORG', 'prod-omega-jaradio-cover', 'cat-files',
  'Orange Jaradio Heavy Book Cover (Roll)', 'Jalada Nzito la OMEGA Orange Jaradio (Roli)',
  'Tough water-repellent vinyl book cover roll in striking orange. Shields school notebooks and office ledgers from moisture, dirt, and heavy backpack wear throughout the academic year.', 'Roli ya jalada nzito la plastiki ya rangi ya chungwa isiyopenya maji. Hukinga madaftari ya shule na majalada ya ofisi dhidi ya unyevu, vumbi na mikwaruzo mwaka mzima wa masomo.',
  NULL, '192 Pages',
  NULL, NULL,
  195000, 230000,
  'in_stock', 100, 5,
  false, false, true, ARRAY['/omega-products/orange-jaradio-roll.jpeg', '/omega-products/catalog-sheet-jaradio-cash.jpeg']::text[],
  '6164005015408', 4.8, 160,
  'Continuous Roll', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Files & Folders","_id":"6afa9ae6c20b90a58f279396"},{"label":"SKU","value":"OMG-JAR-ORG","_id":"6afa9ae6c20b90a58f279397"},{"label":"Packaging","value":"Continuous Roll","_id":"6afa9ae6c20b90a58f279398"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9ae6c20b90a58f279399"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9ae6c20b90a58f27939a"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9ae6c20b90a58f27939b"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc4","badge":"Waterproof Shield","subtitle":"Protective Roll · Water-Resistant Vinyl Shield","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Files & Folders","discountPrice":210000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-JAR-PRN', 'prod-omega-jaradio-printer', 'cat-files',
  'Printer Jaradio Notebook', NULL,
  'Indigo-printed kraft brown book jacket featuring a detailed world map, complete 1× to 10× multiplication reference table, and a dedicated student identification frame.', 'Printer Jaradio Cover with Map · Indigo Printed Limited',
  NULL, '192 Pages',
  NULL, NULL,
  42000, 60000,
  'in_stock', 100, 48,
  true, false, true, ARRAY['/omega-products/printer-jaradio-cover.jpeg', '/omega-products/catalog-sheet-file-jaradio-compass.jpeg']::text[],
  '6164005856377', 4.9, 220,
  '100 Pcs / Pack', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Files & Folders","_id":"6afa9b6bc20b90a58f279409"},{"label":"SKU","value":"OMG-JAR-PRN","_id":"6afa9b6bc20b90a58f27940a"},{"label":"Packaging","value":"100 Pcs / Pack","_id":"6afa9b6bc20b90a58f27940b"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9b6bc20b90a58f27940c"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b6bc20b90a58f27940d"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b6bc20b90a58f27940e"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc5","badge":"World Map Edition","subtitle":"Indigo Printed · World Map & Tables Included","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Files & Folders","discountPrice":55000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OXF-MTH-01', 'prod-omega-oxford-math-set', 'cat-stationery',
  'P.V.C. Spring File', NULL,
  'Classic embossed Oxford metal tin geometry box containing all precision mathematical instruments: brass screw compass, divider, 180° protractor, 45° and 60° set squares, 15cm ruler, wooden drafting pencil, eraser, and mini sharpener. NECTA & Cambridge exam approved.', 'Oxford Compass Mathematical Instruments',
  NULL, '192 Pages',
  NULL, NULL,
  180000, 180000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/oxford-compass-catalog.jpeg', '/omega-products/oxford-mathematical-set.jpeg', '/omega-products/catalog-sheet-file-jaradio-compass.jpeg']::text[],
  '6164002469303', 5, 512,
  '10 Sets / Outer', 'Same-Day Dispatch',
  '[{"label":"Category","value":"School Stationery","_id":"6afa9b54c20b90a58f2793f5"},{"label":"SKU","value":"OXF-MTH-01","_id":"6afa9b54c20b90a58f2793f6"},{"label":"Packaging","value":"10 Sets / Outer","_id":"6afa9b54c20b90a58f2793f7"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9b54c20b90a58f2793f8"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b54c20b90a58f2793f9"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b54c20b90a58f2793fa"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc6","badge":"Exam Approved","subtitle":"Complete Tin Box · Compass, Dividers, Protractor & Rulers","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"School Stationery","discountPrice":165000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-RUL-30', 'prod-omega-school-ruler', 'cat-stationery',
  'Ruler (30cm Clear Acrylic)', NULL,
  'Crystal-clear 30cm (12 inch) acrylic school ruler with sharp millimeter gradations, non-smear beveled drawing edge, and hanging aperture. Shatter-resistant for classroom longevity.', NULL,
  NULL, '192 Pages',
  NULL, NULL,
  84000, 120000,
  'in_stock', 100, 48,
  false, false, true, ARRAY['/omega-products/omega-school-ruler.jpeg', '/omega-products/catalog-sheet-ruler-roll-chalk.jpeg']::text[],
  '6164006782095', 4.8, 310,
  '50 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"School Stationery","_id":"6afa9b1fc20b90a58f2793cb"},{"label":"SKU","value":"OMG-RUL-30","_id":"6afa9b1fc20b90a58f2793cc"},{"label":"Packaging","value":"50 Pcs / Box","_id":"6afa9b1fc20b90a58f2793cd"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9b1fc20b90a58f2793ce"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b1fc20b90a58f2793cf"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b1fc20b90a58f2793d0"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc7","badge":"Classroom Pack","subtitle":"30cm / 12 Inch · Dual Scale · Shatter Resistant","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"School Stationery","discountPrice":110000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'DOM-SHR-50', 'prod-omega-doms-sharpeners', 'cat-stationery',
  'DOM''S Stopper Pencil Sharpeners (Counter Tub of 50 Pcs)', NULL,
  'Clear counter display tub with 50 precision DOMS Stopper pencil sharpeners. Fitted with high-carbon steel contoured blades that sharpen smooth points without pencil lead breakage.', 'Dom''s Stopper Sharpeners Tub',
  NULL, '192 Pages',
  NULL, NULL,
  266000, 380000,
  'in_stock', 100, 48,
  true, false, true, ARRAY['/omega-products/catalog-sheet-doms-sharpeners.jpeg', '/omega-products/catalog-sheet-staples-doms.jpeg']::text[],
  '6164009266714', 4.9, 180,
  '50 Pcs / Tub', 'Same-Day Dispatch',
  '[{"label":"Category","value":"School Stationery","_id":"6afa9a8dc20b90a58f27934a"},{"label":"SKU","value":"DOM-SHR-50","_id":"6afa9a8dc20b90a58f27934b"},{"label":"Packaging","value":"50 Pcs / Tub","_id":"6afa9a8dc20b90a58f27934c"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a8dc20b90a58f27934d"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a8dc20b90a58f27934e"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a8dc20b90a58f27934f"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc8","badge":"Bulk Tub","subtitle":"Tub of 50 · High Carbon Steel Blades · Mixed Neon Colors","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"School Stationery","discountPrice":350000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'DOM-CHK-10', 'prod-omega-doms-chalk', 'cat-stationery',
  'DOM''S White Chalk (Box 10 of 10 Pcs)', NULL,
  'Dermatologically tested dustless white chalk for chalkboard city writing. Smooth, dense calcium carbonate formulation leaves crisp high-contrast marks without powdery airborne residue.', 'White Chalk (1 Ctn, 10 Box, 10 Pct, 10 Pc)',
  NULL, '192 Pages',
  NULL, NULL,
  133000, 190000,
  'in_stock', 100, 48,
  false, false, true, ARRAY['/omega-products/catalog-sheet-ruler-roll-chalk.jpeg']::text[],
  '6164006282434', 4.7, 140,
  '10 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"School Stationery","_id":"6afa9b81c20b90a58f27941b"},{"label":"SKU","value":"DOM-CHK-10","_id":"6afa9b81c20b90a58f27941c"},{"label":"Packaging","value":"10 Pcs / Box","_id":"6afa9b81c20b90a58f27941d"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9b81c20b90a58f27941e"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9b81c20b90a58f27941f"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b81c20b90a58f279420"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebc9","badge":"Dustless Formula","subtitle":"Non-Toxic · Pure White Dustless Formula · Board Safe","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"School Stationery","discountPrice":175000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-TRA-10', 'prod-omega-tra-rolls', 'cat-office',
  'T.R.A. Receipt Paper Rolls (Pack of 10 Rolls)', NULL,
  'Certified high-sensitivity thermal paper rolls for Electronic Fiscal Devices (EFD), POS card terminals, and cash registers. Produces dark, enduring printouts that comply with Tanzania Revenue Authority (TRA) audit guidelines.', 'T.R.A Thermal Rolls (10 Pkt, 100 Pc)',
  NULL, '192 Pages',
  NULL, NULL,
  94500, 135000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/tra-rolls-pack.jpeg', '/omega-products/catalog-sheet-ruler-roll-chalk.jpeg']::text[],
  '6164000664496', 5, 420,
  '10 Rolls / Pack', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Office Supplies","_id":"6afa9d16c20b90a58f27954c"},{"label":"SKU","value":"OMG-TRA-10","_id":"6afa9d16c20b90a58f27954d"},{"label":"Packaging","value":"10 Rolls / Pack","_id":"6afa9d16c20b90a58f27954e"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9d16c20b90a58f27954f"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9d16c20b90a58f279550"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9d16c20b90a58f279551"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebca","badge":"TRA Certified","subtitle":"BPA-Free Thermal Grade · Certified for TRA EFD Machines","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Office Supplies","discountPrice":125000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'KNG-STP-20', 'prod-omega-staples-kangaro', 'cat-office',
  'Kangaro Blue Staples 24/6 (Case of 20 Boxes)', NULL,
  'Original Kangaro 24/6-1M precision wire staples in bulk trade master carton of 20 boxes. Chisel point tips provide effortless paper penetration up to 30 sheets without jamming.', NULL,
  NULL, NULL,
  NULL, NULL,
  220000, 220000,
  'in_stock', 100, 1,
  false, false, true, ARRAY['/omega-products/catalog-sheet-staples-doms.jpeg']::text[],
  NULL, 4.9, 220,
  '20 Boxes / Master Pack', 'Same-Day Dispatch',
  '[{"label":"Pack Size","value":"20 Boxes × 1,000 Staples (20,000 Total)","_id":"6ad70aea76b381509a5e7e1b"},{"label":"Wire Gauge","value":"24/6 Standard Desk Staple","_id":"6ad70aea76b381509a5e7e1c"},{"label":"Coating","value":"Rust-Resistant Zinc Plating","_id":"6ad70aea76b381509a5e7e1d"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebcb","badge":"Trade Master","subtitle":"20 Boxes × 1,000 Pcs · Rust-Resistant Zinc Plated","freeDelivery":true,"quire":null,"pageCount":null,"categoryOriginal":"Office Supplies","discountPrice":204000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'GHL-STP-369', 'prod-omega-staples-greathall', 'cat-office',
  'Great Hall Red Staples Model 369 (24/6 Heavy Duty)', NULL,
  'Great Hall Model 369 high-tensile steel staples. Engineered for everyday filing, legal folios, and student booklet stapling.', NULL,
  NULL, NULL,
  NULL, NULL,
  110000, 110000,
  'in_stock', 100, 1,
  false, false, true, ARRAY['/omega-products/catalog-sheet-staples-doms.jpeg']::text[],
  NULL, 4.8, 160,
  '10 Boxes / Pack', 'Same-Day Dispatch',
  '[{"label":"Model","value":"369 (24/6 1000 × 10)","_id":"6ad70aea76b381509a5e7e1e"},{"label":"Material","value":"Hardened Steel","_id":"6ad70aea76b381509a5e7e1f"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebcc","badge":"Heavy Penetration","subtitle":"Model 369 · 1000 × 10 · High Penetration","freeDelivery":true,"quire":null,"pageCount":null,"categoryOriginal":"Office Supplies","discountPrice":100000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-RLD-400', 'prod-omega-ruled-paper', 'cat-ruled',
  'Ruled Paper (400 Sheets / 16 Pkt)', NULL,
  'Ideal for schools, administrative offices, commercial records, revision exercises, and organized bookkeeping. High-volume master bundle of 400 single-line ruled exam sheets organized across 16 individually wrapped student packets.', 'Ruled Exam Writing Paper · 400 Sheets, 16 Pkt',
  NULL, '192 Pages',
  NULL, NULL,
  49000, 70000,
  'in_stock', 100, 48,
  true, true, true, ARRAY['/omega-products/ruled-paper-catalog.jpeg', '/omega-products/ruled-paper-pack.jpeg', '/omega-products/ruled-paper-ream-tall.jpeg', '/omega-products/catalog-sheet-flipchart-ruled-folder.jpeg']::text[],
  '6164006120989', 4.9, 380,
  '400 Sheets / 16 Pkt', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Ruled Paper","_id":"6afa9b0ac20b90a58f2793b8"},{"label":"SKU","value":"OMG-RLD-400","_id":"6afa9b0ac20b90a58f2793b9"},{"label":"Packaging","value":"400 Sheets / 16 Pkt","_id":"6afa9b0ac20b90a58f2793ba"},{"label":"Ruling","value":"Feint Ruled with Standard Examination Margin","_id":"6afa9b0ac20b90a58f2793bb"},{"label":"Paper Quality","value":"Bright White Precision Writing Paper","_id":"6afa9b0ac20b90a58f2793bc"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9b0ac20b90a58f2793bd"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad6471f5d01c6a7959eebcd","badge":"Exam Standard","subtitle":"400 Sheets · 16 Packets · Double Margin Single Line","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Ruled Paper","discountPrice":66000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-CB-Q2', 'prod-omega-cb-q2', 'cat-counter',
  'Counter Book Q2 (192 Pages)', 'OMEGA Daftari la Kaunta Q2 (Kurasa 192)',
  'Heavyweight OMEGA 2-Quire counter book with 192 numbered pages. Bound in scratch-resistant stiff hardboard with reinforced cloth spine and indexed header label. Perfect for daily office registry, accounting ledger, and academic note-taking.', 'Daftari la kaunta la OMEGA Quire 2 lenye kurasa 192 zilizopangwa kwa ustadi. Jalada gumu lisilopinda kwa matumizi ya biashara na elimu.',
  'A4', '192 Pages',
  '70 GSM Bleed-Proof', 'Thread-Sewn Hardboard with Reinforced Spine',
  48000, 56000,
  'in_stock', 450, 10,
  true, true, true, ARRAY['/omega-products/counter-book-q2-catalog.jpeg', '/omega-products/counter-book-q2-192p.jpeg', '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg']::text[],
  '6164009399474', 4.9, 384,
  '48 Pcs / Box', 'Same-Day Dispatch',
  '[{"label":"Category","value":"Counter Books","_id":"6afa9a33c20b90a58f2792f4"},{"label":"SKU","value":"OMG-CB-Q2","_id":"6afa9a33c20b90a58f2792f5"},{"label":"Packaging","value":"48 Pcs / Box","_id":"6afa9a33c20b90a58f2792f6"},{"label":"Ruling","value":"Feint Ruled with Left Red Margin","_id":"6afa9a33c20b90a58f2792f7"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a33c20b90a58f2792f8"},{"label":"Binding","value":"Thread-Sewn Hardboard with Reinforced Spine","_id":"6afa9a33c20b90a58f2792f9"}]'::jsonb, '[{"name":"Classic Black & Red","hex":"#1c1917","_id":"6ad70aea76b381509a5e7d9a"},{"name":"Royal Navy Blue","hex":"#1e3a8a","_id":"6ad70aea76b381509a5e7d9b"}]'::jsonb, '{"mongo_id":"6ad668fb5d01c6a7959eecc4","badge":"Bestseller","subtitle":"192 Pages · 2Quire · Stiff Hardcover","freeDelivery":true,"quire":"2 Quire","pageCount":"192 Pages","categoryOriginal":"Counter Books","discountPrice":52000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-100', 'prod-omega-ex-100p', 'cat-exercise',
  'Exercise Book 100 Pages', 'Daftari la Mazoezi la OMEGA (Kurasa 100)',
  'Standard 100-page notebook available in Single Line, Double Line and Square Grid for mathematics and English composition.', 'Daftari la kurasa 100 kwa shule za msingi na sekondari.',
  'A5 Standard', '100 Pages',
  '60 GSM Smooth White', 'Saddle Stapled',
  19500, 24000,
  'in_stock', 1800, 20,
  false, true, true, ARRAY['/omega-products/exercise-book-100p-catalog.jpeg']::text[],
  '6164000849190', 4.8, 310,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9a28c20b90a58f2792e8"},{"label":"SKU","value":"OMG-EX-100","_id":"6afa9a28c20b90a58f2792e9"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9a28c20b90a58f2792ea"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a28c20b90a58f2792eb"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a28c20b90a58f2792ec"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a28c20b90a58f2792ed"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad7135e5d01c6a7959eefe3","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"100 Pages","categoryOriginal":"Exercise Books","discountPrice":22000}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-80', 'prod-omega-ex-80p', 'cat-exercise',
  'Exercise Book 80 Pages', 'Daftari la Wanafunzi OMEGA Kurasa 80',
  'Everyday school exercise book with printed multiplication tables and metric conversion charts on rear cover.', 'Daftari la kawaida la masomo ya kila siku lenye ratiba na majedwali.',
  'A5', '80 Pages',
  '55 GSM High-Opacity', 'Stapled',
  14500, 18000,
  'in_stock', 2400, 25,
  false, false, true, ARRAY['/omega-products/exercise-book-80p-catalog.jpeg']::text[],
  '6164009145972', 4.7, 190,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9a1bc20b90a58f2792da"},{"label":"SKU","value":"OMG-EX-80","_id":"6afa9a1bc20b90a58f2792db"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9a1bc20b90a58f2792dc"},{"label":"Ruling","value":"Single Line Ruled","_id":"6afa9a1bc20b90a58f2792dd"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a1bc20b90a58f2792de"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a1bc20b90a58f2792df"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad7135e5d01c6a7959eefe4","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"80 Pages","categoryOriginal":"Exercise Books","discountPrice":16500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  'OMG-EX-32', 'prod-omega-ex-32p', 'cat-exercise',
  'Exercise Book 32 Pages', 'Daftari la Chekechea / Awali OMEGA (Kurasa 32)',
  'Slim lightweight exercise book for kindergarten and early primary grades. Easy for small children to handle.', 'Daftari la kurasa 32 kwa wanafunzi wa awali na shule za chekechea.',
  'A5', '32 Pages',
  '60 GSM High-Tear Strength', 'Dual Stapled',
  9000, 12000,
  'in_stock', 3000, 30,
  false, false, true, ARRAY['/omega-products/exercise-book-32p-catalog.jpeg']::text[],
  '6164001293176', 4.65, 95,
  '48 Pcs / Strapped Box', 'Same-Day Factory Dispatch',
  '[{"label":"Category","value":"Exercise Books","_id":"6afa9a0cc20b90a58f2792ca"},{"label":"SKU","value":"OMG-EX-32","_id":"6afa9a0cc20b90a58f2792cb"},{"label":"Packaging","value":"48 Pcs / Strapped Box","_id":"6afa9a0cc20b90a58f2792cc"},{"label":"Ruling","value":"Large Ruled or Square","_id":"6afa9a0cc20b90a58f2792cd"},{"label":"Paper Quality","value":"70 GSM Bleed-Proof Woodfree Paper","_id":"6afa9a0cc20b90a58f2792ce"},{"label":"Binding","value":"Hardcover Smyth-Sewn Thread Bound","_id":"6afa9a0cc20b90a58f2792cf"}]'::jsonb, '[]'::jsonb, '{"mongo_id":"6ad7135e5d01c6a7959eefe5","badge":null,"subtitle":null,"freeDelivery":true,"quire":"2 Quire","pageCount":"32 Pages","categoryOriginal":"Exercise Books","discountPrice":10500}'::jsonb
)
ON CONFLICT (code) DO UPDATE SET
  slug = EXCLUDED.slug,
  category_id = EXCLUDED.category_id,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  description_en = EXCLUDED.description_en,
  description_sw = EXCLUDED.description_sw,
  size = EXCLUDED.size,
  quires_pages = EXCLUDED.quires_pages,
  paper_type = EXCLUDED.paper_type,
  binding = EXCLUDED.binding,
  wholesale_price_tzs = EXCLUDED.wholesale_price_tzs,
  retail_price_tzs = EXCLUDED.retail_price_tzs,
  stock_status = EXCLUDED.stock_status,
  stock_quantity = EXCLUDED.stock_quantity,
  min_order_qty = EXCLUDED.min_order_qty,
  is_featured = EXCLUDED.is_featured,
  is_new = EXCLUDED.is_new,
  is_published = EXCLUDED.is_published,
  images = EXCLUDED.images,
  barcode = EXCLUDED.barcode,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  packaging = EXCLUDED.packaging,
  dispatch_time = EXCLUDED.dispatch_time,
  specifications = EXCLUDED.specifications,
  color_options = EXCLUDED.color_options,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();

-- 4. Upsert Store Config / Site Settings
INSERT INTO public.site_settings (
  id, whatsapp_number, phone_numbers, email, address, tagline_en, tagline_sw
) VALUES (
  'default',
  '255746268391',
  ARRAY['+255 746 268 391', '+255 624 265 480', '+255 689 032 777']::text[],
  'indigoprinter06423@gmail.com',
  'Soweto SIDO Viwandani (Mbeya), Tanzania',
  'Quality for Every Page',
  'Ubora kwa Kila Ukurasa'
)
ON CONFLICT (id) DO UPDATE SET
  whatsapp_number = EXCLUDED.whatsapp_number,
  phone_numbers = EXCLUDED.phone_numbers,
  email = EXCLUDED.email,
  address = EXCLUDED.address,
  tagline_en = EXCLUDED.tagline_en,
  tagline_sw = EXCLUDED.tagline_sw,
  updated_at = NOW();

-- 5. Orders Table for Historical Orders
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_reference TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    delivery_address TEXT,
    fulfillment_type TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC NOT NULL DEFAULT 0,
    delivery_fee NUMERIC NOT NULL DEFAULT 0,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public insert orders' AND tablename = 'orders') THEN
        CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read orders' AND tablename = 'orders') THEN
        CREATE POLICY "Public read orders" ON public.orders FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins manage orders' AND tablename = 'orders') THEN
        CREATE POLICY "Admins manage orders" ON public.orders FOR ALL USING (public.is_admin());
    END IF;
END $$;
INSERT INTO public.orders (
  id, order_reference, customer_name, phone_number,
  delivery_address, fulfillment_type, items, subtotal,
  delivery_fee, total_amount, notes, status, created_at, updated_at
) VALUES (
  '6ad647797f1a16dcc5a2fde5', 'OMG-897226', 'Test Procurement Officer',
  '+255746268391', 'Soweto SIDO Industrial Area',
  'Direct WhatsApp Delivery', '[{"productId":"prod-omega-cb-q2","name":"OMEGA Hardcover Counter Book Q2 (192 Pages)","quantity":10,"unitPrice":52000,"lineTotal":520000,"_id":"6ad647797f1a16dcc5a2fde6"}]'::jsonb,
  520000, 0, 520000,
  'Automated data fetching verification order', 'Pending Confirmation',
  '2026-10-19T16:38:17.226Z',
  '2026-10-19T16:38:17.226Z'
)
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  total_amount = EXCLUDED.total_amount,
  updated_at = NOW();

-- 6. Users Table for Customers & Staff
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'CUSTOMER',
    account_type TEXT DEFAULT 'retail',
    company TEXT,
    tin_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read users' AND tablename = 'users') THEN
        CREATE POLICY "Public read users" ON public.users FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins manage users' AND tablename = 'users') THEN
        CREATE POLICY "Admins manage users" ON public.users FOR ALL USING (public.is_admin());
    END IF;
END $$;
INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  'usr-mussa-juma', 'mussa.juma@omega.co.tz', 'Mussa Juma',
  '+255 715 268 391', 'CUSTOMER', 'wholesale',
  'Juma Stationery Wholesalers Ltd', '109-876-543',
  '2026-10-15T20:06:49.466Z',
  '2026-10-31T00:33:56.026Z'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  account_type = EXCLUDED.account_type,
  company = EXCLUDED.company,
  tin_number = EXCLUDED.tin_number,
  updated_at = NOW();
INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  'usr-omega-admin', 'admin@omega.co.tz', 'OMEGA Admin',
  '+255 624 265 480', 'ADMIN', 'school',
  'OMEGA Indigo Printer HQ', '100-200-300',
  '2026-10-15T20:06:49.702Z',
  '2026-10-31T00:33:56.170Z'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  account_type = EXCLUDED.account_type,
  company = EXCLUDED.company,
  tin_number = EXCLUDED.tin_number,
  updated_at = NOW();
INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  'usr-dar-academy', 'purchasing@daracademy.sc.tz', 'Dar Academy Purchasing',
  '+255 699 032 777', 'CUSTOMER', 'school',
  'Dar es Salaam International Academy', '210-340-560',
  '2026-10-15T20:06:49.912Z',
  '2026-10-31T00:33:56.314Z'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  account_type = EXCLUDED.account_type,
  company = EXCLUDED.company,
  tin_number = EXCLUDED.tin_number,
  updated_at = NOW();


-- === 20261219164500_enable_realtime_websockets.sql ===
-- ==============================================================================
-- Enable Supabase Realtime WebSockets (postgres_changes) for live storefront sync
-- ==============================================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'site_settings'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'enquiries'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.enquiries;
    END IF;
END $$;


-- === 20261219172500_web_content_cms.sql ===
-- ==============================================================================
-- VISUAL WEB CONTENT CMS TABLE (public.web_content)
-- Stores live text edits made by Admins via the on-page Pencil Editor
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.web_content (
    key TEXT PRIMARY KEY,
    default_text TEXT NOT NULL,
    custom_text TEXT NOT NULL,
    page_path TEXT DEFAULT '/',
    updated_by TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.web_content ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read web_content' AND tablename = 'web_content') THEN
        CREATE POLICY "Public read web_content" ON public.web_content FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin write web_content' AND tablename = 'web_content') THEN
        CREATE POLICY "Admin write web_content" ON public.web_content FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

GRANT ALL ON TABLE public.web_content TO anon, authenticated, service_role;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'web_content'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.web_content;
    END IF;
END $$;

NOTIFY pgrst, 'reload schema';


-- === 20261225141500_fix_product_names_and_duplicates.sql ===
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
