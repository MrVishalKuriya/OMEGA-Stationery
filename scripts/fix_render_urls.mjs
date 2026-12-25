import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

for (const raw of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const l = raw.trim();
  if (!l || l.startsWith('#')) continue;
  const i = l.indexOf('=');
  if (i === -1) continue;
  const k = l.slice(0, i).trim();
  const v = l.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  if (!process.env[k]) process.env[k] = v;
}

const sb = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BUCKET = 'Omega';
const { data: migratedList, error: listErr } = await sb.storage
  .from(BUCKET)
  .list('migrated', { limit: 1000 });
if (listErr) {
  console.error('List migrated error:', listErr.message);
  process.exit(1);
}

const bySuffix = new Map();
for (const obj of migratedList || []) {
  // Format: <12-char-hash>-<basename>
  const dash = obj.name.indexOf('-');
  const orig = dash >= 0 ? obj.name.slice(dash + 1) : obj.name;
  bySuffix.set(orig, `${process.env.VITE_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/migrated/${obj.name}`);
}

const { data: products, error: prodErr } = await sb.from('products').select('id, code, images');
if (prodErr) {
  console.error(prodErr.message);
  process.exit(1);
}

let replaced = 0;
let removed = 0;
for (const prod of products || []) {
  const imgs = Array.isArray(prod.images) ? prod.images : [];
  if (!imgs.some((u) => typeof u === 'string' && u.includes('onrender.com'))) continue;

  const next = [];
  for (const img of imgs) {
    if (typeof img === 'string' && img.includes('onrender.com')) {
      const base = img.split('/').pop();
      const supaUrl = base ? bySuffix.get(base) : undefined;
      if (supaUrl) {
        next.push(supaUrl);
        replaced++;
        console.log(`REPLACED ${prod.code}: ${base} -> Omega/migrated`);
      } else {
        // Keep only if no other images exist; otherwise drop dead Render URL
        if (imgs.length > 1) {
          removed++;
          console.log(`DROPPED duplicate/dead Render URL ${prod.code}: ${base}`);
        } else {
          next.push(img);
          console.log(`KEPT (no match in migrated/) ${prod.code}: ${base}`);
        }
      }
    } else {
      next.push(img);
    }
  }
  const unique = Array.from(new Set(next));
  const { error: updErr } = await sb.from('products').update({ images: unique }).eq('id', prod.id);
  if (updErr) console.error(`Failed update ${prod.code}:`, updErr.message);
}
console.log({ replaced, removed });
