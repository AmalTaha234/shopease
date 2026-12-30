import { describe, expect, it, vi } from 'vitest';
import { getCatalog, getFeaturedProducts, getProductById, getRelatedProducts, toProduct } from './products.js';
import { parseCatalogParams } from '../utils/catalog.js';

// The tests answer from V1's data as if it came from Supabase.
vi.mock('./db.js', async () => (await import('../test/fakeDb.js')).fakeDb);

const catalog = (query) => getCatalog(parseCatalogParams(new URLSearchParams(query)));

describe('getFeaturedProducts', () => {
  it('returns the 6 featured products with their category', async () => {
    const featured = await getFeaturedProducts();
    expect(featured).toHaveLength(6);
    expect(featured.every((p) => p.featured && p.active && p.category?.name)).toBe(true);
  });
});

describe('getCatalog', () => {
  it('returns the first page of 12 out of 22 active products', async () => {
    const result = await catalog('');
    expect(result).toMatchObject({ total: 22, page: 1, pageCount: 2, from: 1, to: 12 });
    expect(result.items).toHaveLength(12);
    expect(result.categoryCounts.all).toBe(22);
  });

  it('returns page 2', async () => {
    const result = await catalog('page=2');
    expect(result.items).toHaveLength(10);
    expect(result).toMatchObject({ from: 13, to: 22 });
  });

  it('search "watch" returns only matching names', async () => {
    const result = await catalog('q=watch');
    expect(result.total).toBe(4);
    expect(result.items.every((p) => p.name.toLowerCase().includes('watch'))).toBe(true);
  });

  it('category counts follow the search', async () => {
    const result = await catalog('q=watch&category=bags');
    expect(result.total).toBe(0);
    expect(result.categoryCounts).toMatchObject({ all: 4, watches: 4, bags: 0 });
  });
});

describe('getProductById', () => {
  it('finds an active product with its category', async () => {
    const product = await getProductById('1');
    expect(product).toMatchObject({ name: 'Classic Handbag', category: { slug: 'bags' } });
  });

  it('returns null for unknown or inactive products', async () => {
    expect(await getProductById('999')).toBeNull();
    expect(await getProductById('abc')).toBeNull();
    expect(await getProductById('16')).toBeNull(); // Kids Headphones (inactive)
  });
});

describe('getRelatedProducts', () => {
  it('returns other active products from the same category', async () => {
    const audio = await getProductById('13');
    const related = await getRelatedProducts(audio);
    expect(related.map((p) => p.name).sort()).toEqual(['Portable Speaker', 'Wireless Earbuds']);
  });
});

describe('toProduct', () => {
  const row = { id: 7, category_id: 2, name: 'Watch', slug: 'watch', description: '', image_url: '/w.svg',
    price_cents: 2499, is_active: true, is_featured: false, created_at: '2026-01-01T00:00:00Z' };

  it('turns cents into dollars and reads the stock', () => {
    expect(toProduct({ ...row, product_stock: { quantity: 5 } })).toMatchObject({ price: 24.99, stock: 5, active: true, featured: false });
  });

  it('reads the stock when Supabase returns it as a list, and treats missing stock as 0', () => {
    expect(toProduct({ ...row, product_stock: [{ quantity: 3 }] }).stock).toBe(3);
    expect(toProduct({ ...row, product_stock: null }).stock).toBe(0);
  });
});
