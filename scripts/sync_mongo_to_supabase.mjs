import { MongoClient } from 'mongodb';
import { writeFileSync } from 'fs';
import { execSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';

const MONGO_URI =
  'mongodb+srv://indigoprinteromega07_db_user:OMEGA%407016@omega.ccgcbcy.mongodb.net/omega_stationery?compressors=zlib&retryWrites=true&w=majority';

const SUPABASE_URL = 'https://mfqvkqixkpjtddmgjwdu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_6Fj-N1JQCsnrPKdRJoJrZw_p0Rd0W8X';

function sqlEscape(val) {
  if (val === null || val === undefined) return 'NULL';
  if (val instanceof Date) return `'${val.toISOString()}'::timestamptz`;
  if (typeof val === 'number') return isNaN(val) ? '0' : val.toString();
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
  if (Array.isArray(val) || typeof val === 'object') {
    return `'${JSON.stringify(val).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlArrayEscape(arr) {
  if (!arr || !Array.isArray(arr) || arr.length === 0) return "ARRAY[]::text[]";
  const items = arr.map(item => `'${String(item).replace(/'/g, "''")}'`);
  return `ARRAY[${items.join(', ')}]::text[]`;
}

function getCategoryId(categoryName) {
  const norm = (categoryName || '').toLowerCase().trim();
  if (norm.includes('counter')) return 'cat-counter';
  if (norm.includes('exercise')) return 'cat-exercise';
  if (norm.includes('bahasha') || norm.includes('envelope')) return 'cat-bahasha';
  if (norm.includes('ruled') || norm.includes('paper')) return 'cat-ruled';
  if (norm.includes('manila')) return 'cat-manila';
  if (norm.includes('flipchart')) return 'cat-flipchart';
  if (norm.includes('file') || norm.includes('folder')) return 'cat-files';
  if (norm.includes('office')) return 'cat-office';
  if (norm.includes('packaging') || norm.includes('carton')) return 'cat-packaging';
  if (norm.includes('register')) return 'cat-registers';
  if (norm.includes('stationery') || norm.includes('school')) return 'cat-stationery';
  return 'cat-stationery';
}

function normalizeStockStatus(status) {
  const s = String(status || '').toLowerCase().trim();
  if (s.includes('low')) return 'low';
  if (s.includes('out') || s.includes('unavailable')) return 'out';
  return 'in_stock';
}

async function main() {
  console.log('Connecting to MongoDB...');
  const mongoClient = new MongoClient(MONGO_URI);
  await mongoClient.connect();
  const db = mongoClient.db('omega_stationery');

  const products = await db.collection('products').find().toArray();
  const orders = await db.collection('orders').find().toArray();
  const users = await db.collection('users').find().toArray();
  const storeConfig = await db.collection('store_config').findOne();

  console.log(`Fetched from MongoDB:
- Products: ${products.length}
- Orders: ${orders.length}
- Users: ${users.length}
- Store Config: ${storeConfig ? 'Yes' : 'No'}`);

  await mongoClient.close();

  // Categories map to ensure all exist
  const categories = [
    { id: 'cat-counter', slug: 'counter-books', name_en: 'Counter Books', name_sw: 'Madaftari ya Kaunta', image: '/omega-products/counter-book-q3-catalog.jpeg', display_order: 1 },
    { id: 'cat-exercise', slug: 'exercise-books', name_en: 'Exercise Books', name_sw: 'Madaftari ya Shule', image: '/omega-products/exercise-book-100p-catalog.jpeg', display_order: 2 },
    { id: 'cat-bahasha', slug: 'bahasha-envelopes', name_en: 'Bahasha & Envelopes', name_sw: 'Bahasha za Khaki', image: '/omega-products/bahasha-a4-catalog.png', display_order: 3 },
    { id: 'cat-ruled', slug: 'ruled-paper', name_en: 'Ruled Paper', name_sw: 'Karatasi Zenye Mistari', image: '/omega-products/ruled-paper-catalog.jpeg', display_order: 4 },
    { id: 'cat-manila', slug: 'manila-folders', name_en: 'Manila & Folders', name_sw: 'Majalada na Folda za Manila', image: '/omega-products/manila-catalog.png', display_order: 5 },
    { id: 'cat-flipchart', slug: 'flipcharts', name_en: 'Flipcharts', name_sw: 'Karatasi za Flipchart', image: '/omega-products/flipchart-catalog.jpeg', display_order: 6 },
    { id: 'cat-stationery', slug: 'school-stationery', name_en: 'School & Office Stationery', name_sw: 'Vifaa vya Shule na Ofisi', image: '/omega-products/oxford-compass-catalog.jpeg', display_order: 7 },
    { id: 'cat-files', slug: 'files-folders', name_en: 'Files & Folders', name_sw: 'Mafaili na Folda', image: '/omega-products/manila-catalog.png', display_order: 8 },
    { id: 'cat-office', slug: 'office-supplies', name_en: 'Office Supplies', name_sw: 'Vifaa vya Ofisi', image: '/omega-products/counter-book-q3-catalog.jpeg', display_order: 9 },
    { id: 'cat-packaging', slug: 'packaging-cartons', name_en: 'Packaging & Cartons', name_sw: 'Vifungashio na Katoni', image: '/omega-products/catalog-sheet-counter-q2-q3-q4.jpeg', display_order: 10 },
    { id: 'cat-registers', slug: 'registers', name_en: 'Registers', name_sw: 'Rejesta na Madaftari', image: '/omega-products/counter-book-q4-384p.jpeg', display_order: 11 }
  ];

  let sql = `-- ==============================================================================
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
`;

  for (const cat of categories) {
    sql += `INSERT INTO public.categories (id, slug, name_en, name_sw, image, display_order)
VALUES (${sqlEscape(cat.id)}, ${sqlEscape(cat.slug)}, ${sqlEscape(cat.name_en)}, ${sqlEscape(cat.name_sw)}, ${sqlEscape(cat.image)}, ${cat.display_order})
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_sw = EXCLUDED.name_sw,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;\n`;
  }

  sql += `\n-- 3. Upsert Products from MongoDB (${products.length} products)\n`;

  for (const p of products) {
    const code = p.sku || p.id || `OMG-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const slug = p.id || code.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const categoryId = getCategoryId(p.category);
    const images = [];
    if (p.image) images.push(p.image);
    if (Array.isArray(p.gallery)) {
      for (const g of p.gallery) {
        if (g && !images.includes(g)) images.push(g);
      }
    }

    const wholesalePrice = p.wholesalePrice || p.price || 0;
    const retailPrice = p.price || wholesalePrice;
    const stockStatus = normalizeStockStatus(p.stockStatus);
    const stockQuantity = typeof p.stockQuantity === 'number' ? p.stockQuantity : 100;
    const minOrderQty = typeof p.wholesaleMinQty === 'number' ? p.wholesaleMinQty : 1;
    const isFeatured = Boolean(p.featured);
    const isNew = Boolean(p.bestSeller);
    const isPublished = true;
    const barcode = p.barcode || null;
    const rating = typeof p.rating === 'number' ? p.rating : null;
    const reviewCount = typeof p.reviewCount === 'number' ? p.reviewCount : null;
    const packaging = p.packaging || null;
    const dispatchTime = p.dispatchTime || null;
    const specifications = p.specifications || [];
    const colorOptions = p.colorOptions || [];

    // Store entire raw MongoDB doc in metadata
    const metadata = {
      mongo_id: p._id ? String(p._id) : null,
      badge: p.badge || null,
      subtitle: p.subtitle || null,
      freeDelivery: Boolean(p.freeDelivery),
      quire: p.quire || null,
      pageCount: p.pageCount || null,
      categoryOriginal: p.category || null,
      discountPrice: p.discountPrice || null
    };

    sql += `INSERT INTO public.products (
  code, slug, category_id, name_en, name_sw,
  description_en, description_sw, size, quires_pages,
  paper_type, binding, wholesale_price_tzs, retail_price_tzs,
  stock_status, stock_quantity, min_order_qty, is_featured,
  is_new, is_published, images, barcode, rating, review_count,
  packaging, dispatch_time, specifications, color_options, metadata
) VALUES (
  ${sqlEscape(code)}, ${sqlEscape(slug)}, ${sqlEscape(categoryId)},
  ${sqlEscape(p.name)}, ${sqlEscape(p.nameSw || null)},
  ${sqlEscape(p.description)}, ${sqlEscape(p.descriptionSw || null)},
  ${sqlEscape(p.size || null)}, ${sqlEscape(p.pageCount || p.quire || null)},
  ${sqlEscape(p.paperType || null)}, ${sqlEscape(p.binding || null)},
  ${wholesalePrice}, ${retailPrice},
  ${sqlEscape(stockStatus)}, ${stockQuantity}, ${minOrderQty},
  ${isFeatured}, ${isNew}, ${isPublished}, ${sqlArrayEscape(images)},
  ${sqlEscape(barcode)}, ${sqlEscape(rating)}, ${sqlEscape(reviewCount)},
  ${sqlEscape(packaging)}, ${sqlEscape(dispatchTime)},
  ${sqlEscape(specifications)}, ${sqlEscape(colorOptions)}, ${sqlEscape(metadata)}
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
  updated_at = NOW();\n`;
  }

  // 4. Store Config / Site Settings
  if (storeConfig) {
    sql += `\n-- 4. Upsert Store Config / Site Settings
INSERT INTO public.site_settings (
  id, whatsapp_number, phone_numbers, email, address, tagline_en, tagline_sw
) VALUES (
  'default',
  ${sqlEscape(storeConfig.whatsappNumber || '+255746268391')},
  ${sqlArrayEscape(storeConfig.phoneNumbers || ['+255 746 268 391', '+255 624 265 480', '+255 689 032 777'])},
  ${sqlEscape(storeConfig.emailAddress || 'indigoprinter06423@gmail.com')},
  ${sqlEscape(storeConfig.shopAddress || 'Soweto SIDO Viwandani (Mbeya), Tanzania')},
  ${sqlEscape(storeConfig.tagline || 'Quality for Every Page')},
  ${sqlEscape(storeConfig.taglineSw || 'Ubora kwa Kila Ukurasa')}
)
ON CONFLICT (id) DO UPDATE SET
  whatsapp_number = EXCLUDED.whatsapp_number,
  phone_numbers = EXCLUDED.phone_numbers,
  email = EXCLUDED.email,
  address = EXCLUDED.address,
  tagline_en = EXCLUDED.tagline_en,
  tagline_sw = EXCLUDED.tagline_sw,
  updated_at = NOW();\n`;
  }

  // 5. Orders Table and Sync
  sql += `\n-- 5. Orders Table for Historical Orders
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
`;

  for (const ord of orders) {
    const id = ord._id ? String(ord._id) : `ord-${Math.random().toString(36).slice(2, 9)}`;
    const ref = ord.orderReference || `OMG-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = ord.createdAt instanceof Date ? ord.createdAt.toISOString() : ord.createdAt;
    const updatedAt = ord.updatedAt instanceof Date ? ord.updatedAt.toISOString() : ord.updatedAt;
    sql += `INSERT INTO public.orders (
  id, order_reference, customer_name, phone_number,
  delivery_address, fulfillment_type, items, subtotal,
  delivery_fee, total_amount, notes, status, created_at, updated_at
) VALUES (
  ${sqlEscape(id)}, ${sqlEscape(ref)}, ${sqlEscape(ord.customerName)},
  ${sqlEscape(ord.phoneNumber)}, ${sqlEscape(ord.deliveryAddress)},
  ${sqlEscape(ord.fulfillmentType)}, ${sqlEscape(ord.items)},
  ${ord.subtotal || 0}, ${ord.deliveryFee || 0}, ${ord.totalAmount || 0},
  ${sqlEscape(ord.notes)}, ${sqlEscape(ord.status)},
  ${sqlEscape(createdAt)},
  ${sqlEscape(updatedAt)}
)
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  total_amount = EXCLUDED.total_amount,
  updated_at = NOW();\n`;
  }

  // 6. Users Table and Sync
  sql += `\n-- 6. Users Table for Customers & Staff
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
`;

  for (const u of users) {
    const id = u.id || (u._id ? String(u._id) : `usr-${Math.random().toString(36).slice(2, 9)}`);
    const createdAt = u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt;
    const updatedAt = u.updatedAt instanceof Date ? u.updatedAt.toISOString() : u.updatedAt;
    sql += `INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  ${sqlEscape(id)}, ${sqlEscape(u.email)}, ${sqlEscape(u.name)},
  ${sqlEscape(u.phone)}, ${sqlEscape(u.role)}, ${sqlEscape(u.accountType)},
  ${sqlEscape(u.company)}, ${sqlEscape(u.tinNumber)},
  ${sqlEscape(createdAt)},
  ${sqlEscape(updatedAt)}
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  account_type = EXCLUDED.account_type,
  company = EXCLUDED.company,
  tin_number = EXCLUDED.tin_number,
  updated_at = NOW();\n`;
  }

  const migrationFilePath = 'supabase/migrations/20261130_sync_all_mongo_data.sql';
  writeFileSync(migrationFilePath, sql);
  console.log(`Generated migration SQL at: ${migrationFilePath} (${sql.length} bytes)`);
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
