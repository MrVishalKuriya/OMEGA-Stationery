import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// Load .env manually without printing any secrets
if (fs.existsSync('.env')) {
  for (const raw of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[k]) process.env[k] = v;
  }
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'Omega';
const DELETE_LOCAL = process.argv.includes('--delete-local');
const DRY_RUN = process.argv.includes('--dry-run');

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const IMG_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
};

const walk = (dir) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (IMG_EXT.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
};

const hashFile = (filePath) =>
  crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

async function main() {
  const files = walk('public');
  console.log(`Found ${files.length} images under public/`);

  // Deduplicate by SHA-256 hash so identical images are uploaded only ONCE
  const hashToRemoteUrl = new Map();
  const localPathToRemoteUrl = new Map();
  let uploaded = 0;
  let deduped = 0;
  let failed = 0;

  for (const filePath of files) {
    const rel = path.relative('public', filePath).replace(/\\/g, '/');
    const localUrl = `/${rel}`;
    const ext = path.extname(filePath).toLowerCase();
    const digest = hashFile(filePath);

    if (hashToRemoteUrl.has(digest)) {
      localPathToRemoteUrl.set(localUrl, hashToRemoteUrl.get(digest));
      deduped++;
      continue;
    }

    const storagePath = `migrated/${digest.slice(0, 12)}-${path.basename(filePath).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    if (DRY_RUN) {
      const fakeUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`;
      hashToRemoteUrl.set(digest, fakeUrl);
      localPathToRemoteUrl.set(localUrl, fakeUrl);
      uploaded++;
      continue;
    }

    const body = fs.readFileSync(filePath);
    const { error } = await supabase.storage.from(BUCKET).upload(storagePath, body, {
      contentType: MIME_BY_EXT[ext] || 'application/octet-stream',
      upsert: true,
    });
    if (error) {
      console.error(`Failed upload ${rel}:`, error.message);
      failed++;
      continue;
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    hashToRemoteUrl.set(digest, data.publicUrl);
    localPathToRemoteUrl.set(localUrl, data.publicUrl);
    uploaded++;
  }

  console.log(
    `Upload summary: uniqueUploaded=${uploaded}, duplicatesSkipped=${deduped}, failed=${failed}`
  );

  if (failed > 0) {
    console.error('Aborting DB update & local deletion because some uploads failed.');
    process.exit(1);
  }

  // Update public.products.images URLs
  if (!DRY_RUN) {
    const { data: products, error: prodErr } = await supabase
      .from('products')
      .select('id, images');
    if (prodErr) {
      console.error('Failed to read products:', prodErr.message);
      process.exit(1);
    }
    let updatedRows = 0;
    for (const prod of products || []) {
      if (!Array.isArray(prod.images) || prod.images.length === 0) continue;
      let changed = false;
      const nextImages = prod.images.map((img) => {
        if (localPathToRemoteUrl.has(img)) {
          changed = true;
          return localPathToRemoteUrl.get(img);
        }
        return img;
      });
      // Deduplicate URLs per product
      const uniqueImages = Array.from(new Set(nextImages));
      if (changed || uniqueImages.length !== prod.images.length) {
        const { error: updErr } = await supabase
          .from('products')
          .update({ images: uniqueImages })
          .eq('id', prod.id);
        if (updErr) console.error(`Failed update product ${prod.id}:`, updErr.message);
        else updatedRows++;
      }
    }
    console.log(`Updated ${updatedRows} product rows in Supabase with deduplicated Storage URLs.`);
  }

  // Delete local public/ images ONLY when --delete-local is explicitly passed
  if (DELETE_LOCAL && !DRY_RUN) {
    for (const filePath of files) {
      fs.unlinkSync(filePath);
    }
    console.log(`Deleted ${files.length} local image files from public/.`);
  } else {
    console.log('Local files preserved. Re-run with --delete-local after verifying live site.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
