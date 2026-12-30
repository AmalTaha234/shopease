// Writes the catalog seed migration from V1's product data, keeping the same ids
// so every V1 link (for example /products/4) still works in V2.
// Run: node scripts/generate-seed.mjs > supabase/migrations/0002_catalog.sql (then add the security part above it)
import { categories, products } from '../src/data/mockData.js';

const q = (text) => `'${String(text).replace(/'/g, "''")}'`;
const lines = [];
lines.push('insert into public.categories (id, name, slug) overriding system value values');
lines.push(categories.map((c) => `  (${c.id}, ${q(c.name)}, ${q(c.slug)})`).join(',\n') + ';');
lines.push('');
lines.push('insert into public.products (id, category_id, name, slug, description, image_url, price_cents, is_active, is_featured, created_at) overriding system value values');
lines.push(products.map((p) => {
  const slug = p.image_url.split('/').pop().replace('.svg', '');
  return `  (${p.id}, ${p.category_id}, ${q(p.name)}, ${q(slug)}, ${q(p.description)}, ${q(p.image_url)}, ${Math.round(p.price * 100)}, ${p.active}, ${p.featured}, ${q(p.created_at)})`;
}).join(',\n') + ';');
lines.push('');
lines.push('insert into public.product_stock (product_id, quantity) values');
lines.push(products.map((p) => `  (${p.id}, ${p.stock})`).join(',\n') + ';');
lines.push('');
lines.push("-- New rows continue after the highest seeded id.");
lines.push("select setval(pg_get_serial_sequence('public.categories', 'id'), (select max(id) from public.categories));");
lines.push("select setval(pg_get_serial_sequence('public.products', 'id'), (select max(id) from public.products));");
console.log(lines.join('\n'));
