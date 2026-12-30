import { describe, expect, it } from 'vitest';
import {
  countByCategory,
  filterProducts,
  getPageNumbers,
  paginate,
  parseCatalogParams,
  sortProducts,
  validatePriceRange,
} from './catalog.js';
import { categories, products } from '../data/mockData.js';

const params = (query) => parseCatalogParams(new URLSearchParams(query));

describe('parseCatalogParams', () => {
  it('uses safe defaults when the URL is empty', () => {
    expect(params('')).toEqual({ q: '', category: null, min: null, max: null, sort: 'newest', page: 1 });
  });

  it('reads valid values', () => {
    expect(params('q=%20bag%20&category=bags&min=10&max=50&sort=price-asc&page=2')).toEqual({
      q: 'bag', category: 'bags', min: 10, max: 50, sort: 'price-asc', page: 2,
    });
  });

  it('ignores invalid values', () => {
    const p = params('min=-5&max=abc&sort=cheapest&page=-3');
    expect(p).toMatchObject({ min: null, max: null, sort: 'newest', page: 1 });
  });

  it('limits very long searches to 80 characters', () => {
    expect(params(`q=${'a'.repeat(200)}`).q).toHaveLength(80);
  });
});

describe('filterProducts', () => {
  it('never returns inactive products', () => {
    const result = filterProducts(products, categories, {});
    expect(result).toHaveLength(22);
    expect(result.every((p) => p.active)).toBe(true);
    expect(filterProducts(products, categories, { q: 'kids' })).toHaveLength(0);
  });

  it('searches by name, ignoring upper/lower case', () => {
    const names = filterProducts(products, categories, { q: 'WATCH' }).map((p) => p.name);
    expect(names.sort()).toEqual(['Leather Watch', 'Minimalist Steel Watch', 'Modern Watch', 'Sport Digital Watch']);
  });

  it('filters by category slug', () => {
    const result = filterProducts(products, categories, { category: 'audio' });
    expect(result.map((p) => p.name).sort()).toEqual(['Portable Speaker', 'Wireless Earbuds', 'Wireless Headphones']);
  });

  it('ignores an unknown category', () => {
    expect(filterProducts(products, categories, { category: 'shoes' })).toHaveLength(22);
  });

  it('filters by price range (inclusive)', () => {
    const result = filterProducts(products, categories, { min: 19.99, max: 29.99 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.price >= 19.99 && p.price <= 29.99)).toBe(true);
    expect(result.some((p) => p.price === 19.99)).toBe(true);
    expect(result.some((p) => p.price === 29.99)).toBe(true);
  });

  it('combines search, category and price', () => {
    const result = filterProducts(products, categories, { q: 'bag', category: 'bags', max: 40 });
    expect(result.map((p) => p.name).sort()).toEqual(['Canvas Tote Bag', 'Mini Crossbody Bag']);
  });

  it('returns nothing when no product matches', () => {
    expect(filterProducts(products, categories, { q: 'spaceship' })).toEqual([]);
  });
});

describe('sortProducts', () => {
  const active = products.filter((p) => p.active);

  it('sorts by price low to high', () => {
    const prices = sortProducts(active, 'price-asc').map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('sorts by price high to low', () => {
    const prices = sortProducts(active, 'price-desc').map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  it('sorts newest first by default', () => {
    const sorted = sortProducts(active);
    expect(sorted[0].name).toBe('Travel Pouch'); // created 2026-11-15
  });

  it('does not change the original list', () => {
    const before = active.map((p) => p.id);
    sortProducts(active, 'price-asc');
    expect(active.map((p) => p.id)).toEqual(before);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 22 }, (_, i) => i + 1);

  it('returns the first 12 items on page 1', () => {
    expect(paginate(items, 1, 12)).toMatchObject({ total: 22, page: 1, pageCount: 2, from: 1, to: 12 });
    expect(paginate(items, 1, 12).items).toHaveLength(12);
  });

  it('returns the remaining items on the last page', () => {
    const last = paginate(items, 2, 12);
    expect(last.items).toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
    expect(last).toMatchObject({ from: 13, to: 22 });
  });

  it('corrects page numbers that are out of range', () => {
    expect(paginate(items, 99, 12).page).toBe(2);
    expect(paginate(items, 0, 12).page).toBe(1);
  });

  it('handles an empty list', () => {
    expect(paginate([], 1, 12)).toMatchObject({ items: [], total: 0, page: 1, pageCount: 1, from: 0, to: 0 });
  });
});

describe('getPageNumbers', () => {
  it('shows every page when there are few', () => {
    expect(getPageNumbers(1, 2)).toEqual([1, 2]);
  });

  it('shortens long lists with …', () => {
    expect(getPageNumbers(1, 16)).toEqual([1, 2, '…', 16]);
    expect(getPageNumbers(8, 16)).toEqual([1, '…', 7, 8, 9, '…', 16]);
    expect(getPageNumbers(16, 16)).toEqual([1, '…', 15, 16]);
  });
});

describe('countByCategory', () => {
  it('counts active products in each category', () => {
    const counts = countByCategory(filterProducts(products, categories, {}), categories);
    expect(counts).toEqual({ all: 22, bags: 4, watches: 4, eyewear: 4, audio: 3, accessories: 4, lifestyle: 3 });
  });
});

describe('validatePriceRange', () => {
  it('accepts empty, single or valid ranges', () => {
    expect(validatePriceRange('', '')).toEqual({ min: null, max: null, error: null });
    expect(validatePriceRange('10', '')).toEqual({ min: 10, max: null, error: null });
    expect(validatePriceRange('10', '50')).toEqual({ min: 10, max: 50, error: null });
  });

  it('rejects negative numbers, text and min > max', () => {
    expect(validatePriceRange('-1', '').error).toMatch(/minimum/i);
    expect(validatePriceRange('', 'abc').error).toMatch(/maximum/i);
    expect(validatePriceRange('60', '20').error).toMatch(/higher/i);
  });
});
