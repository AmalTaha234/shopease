// Checks that the fictional data follows the project's rules,
// so later milestones can rely on it.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { categories, products } from './mockData.js';
import { getCategories } from '../services/products.js';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));
const seedFile = fileURLToPath(new URL('../../supabase/migrations/0002_catalog.sql', import.meta.url));

vi.mock('../services/db.js', async () => (await import('../test/fakeDb.js')).fakeDb);

describe('mock categories', () => {
  it('has the 6 approved categories in order', () => {
    expect(categories.map((c) => c.name)).toEqual(['Bags', 'Watches', 'Eyewear', 'Audio', 'Accessories', 'Lifestyle']);
  });

  it('uses unique ids and slugs', () => {
    expect(new Set(categories.map((c) => c.id)).size).toBe(categories.length);
    expect(new Set(categories.map((c) => c.slug)).size).toBe(categories.length);
  });
});

describe('mock products', () => {
  const dbFields = ['id', 'category_id', 'name', 'description', 'image_url', 'price', 'stock', 'active', 'featured', 'created_at'];

  it('has exactly 24 products with unique ids and names', () => {
    expect(products).toHaveLength(24);
    expect(new Set(products.map((p) => p.id)).size).toBe(24);
    expect(new Set(products.map((p) => p.name)).size).toBe(24);
  });

  it('uses exactly database-style field names', () => {
    for (const p of products) {
      expect(Object.keys(p).sort()).toEqual([...dbFields].sort());
    }
  });

  it('has valid prices, stock and categories', () => {
    const categoryIds = new Set(categories.map((c) => c.id));
    for (const p of products) {
      expect(categoryIds.has(p.category_id)).toBe(true);
      expect(p.price).toBeGreaterThan(0);
      expect(String(p.price)).toMatch(/^\d+(\.\d{1,2})?$/); // max 2 decimals
      expect(Number.isInteger(p.stock)).toBe(true);
      expect(p.stock).toBeGreaterThanOrEqual(0);
      expect(Number.isNaN(Date.parse(p.created_at))).toBe(false);
    }
  });

  it('has an image file for every product', () => {
    for (const p of products) {
      expect(existsSync(publicDir + p.image_url), p.image_url).toBe(true);
    }
  });

  it('has 6 featured products, all active and in stock', () => {
    const featured = products.filter((p) => p.featured);
    expect(featured).toHaveLength(6);
    expect(featured.every((p) => p.active && p.stock > 0)).toBe(true);
  });

  it('includes test cases: inactive and out-of-stock products', () => {
    expect(products.filter((p) => !p.active).length).toBeGreaterThanOrEqual(1);
    expect(products.filter((p) => p.active && p.stock === 0).length).toBeGreaterThanOrEqual(1);
  });

  it('has at least one active product in every category', () => {
    for (const c of categories) {
      expect(products.some((p) => p.category_id === c.id && p.active)).toBe(true);
    }
  });
});

describe('services: getCategories', () => {
  it('returns copies of all categories', async () => {
    const result = await getCategories();
    expect(result).toEqual(categories);
    result[0].name = 'Changed';
    expect(categories[0].name).toBe('Bags'); // shared data is not affected
  });
});

describe('the catalog seed', () => {
  it('matches this data: every product with its id, price in cents and stock', () => {
    const seed = readFileSync(seedFile, 'utf8');
    for (const p of products) {
      expect(seed).toContain(`(${p.id}, ${p.category_id}, '${p.name.replace(/'/g, "''")}'`);
      expect(seed).toContain(`, ${Math.round(p.price * 100)}, ${p.active}, ${p.featured},`);
      expect(seed).toContain(`(${p.id}, ${p.stock})`);
    }
  });
});
