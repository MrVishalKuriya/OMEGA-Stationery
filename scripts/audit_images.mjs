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

const { data, error } = await sb.from('products').select('code, images');
if (error) {
  console.error(error.message);
  process.exit(1);
}

let localCount = 0;
let supaCount = 0;
let otherCount = 0;
const samples = { local: [], other: [] };

for (const r of data || []) {
  for (const img of r.images || []) {
    if (typeof img !== 'string') continue;
    if (img.includes('supabase.co/storage')) supaCount++;
    else if (img.startsWith('/')) {
      localCount++;
      if (samples.local.length < 10) samples.local.push(`${r.code}: ${img}`);
    } else {
      otherCount++;
      if (samples.other.length < 10) samples.other.push(`${r.code}: ${img}`);
    }
  }
}

console.log(JSON.stringify({ totalProducts: data.length, supaCount, localCount, otherCount, samples }, null, 2));
