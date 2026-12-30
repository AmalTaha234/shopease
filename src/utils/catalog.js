// Plain helper functions for the catalog: reading the URL, filtering, sorting and paging.
// They don't depend on React, so they are easy to test (see catalog.test.js).

export const PAGE_SIZE = 12;
export const MAX_SEARCH_LENGTH = 80;
export const DEFAULT_SORT = 'newest';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

/** Turn a price text into a number, or null if empty/invalid/negative. */
function toPrice(text) {
  if (text === null || text === undefined || String(text).trim() === '') return null;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/**
 * Read the catalog settings from the URL, e.g. /products?q=bag&category=bags&min=10&max=50&sort=price-asc&page=2
 * Anything missing or invalid falls back to a safe default.
 */
export function parseCatalogParams(searchParams) {
  const sort = searchParams.get('sort');
  return {
    q: (searchParams.get('q') ?? '').trim().slice(0, MAX_SEARCH_LENGTH),
    category: searchParams.get('category') || null,
    min: toPrice(searchParams.get('min')),
    max: toPrice(searchParams.get('max')),
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : DEFAULT_SORT,
    page: Math.max(1, parseInt(searchParams.get('page'), 10) || 1),
  };
}

/**
 * Keep only active products that match the search text, category and price range.
 * An unknown category slug is ignored (shows all categories).
 */
export function filterProducts(products, categories, { q = '', category = null, min = null, max = null } = {}) {
  const term = q.trim().toLowerCase();
  const categoryId = categories.find((c) => c.slug === category)?.id;

  return products.filter(
    (p) =>
      p.active &&
      (!term || p.name.toLowerCase().includes(term)) &&
      (categoryId === undefined || p.category_id === categoryId) &&
      (min === null || p.price >= min) &&
      (max === null || p.price <= max),
  );
}

/** Return a sorted copy. Ties are sorted by name so the order is always the same. */
export function sortProducts(products, sort = DEFAULT_SORT) {
  const byName = (a, b) => a.name.localeCompare(b.name);
  const list = [...products];
  if (sort === 'price-asc') return list.sort((a, b) => a.price - b.price || byName(a, b));
  if (sort === 'price-desc') return list.sort((a, b) => b.price - a.price || byName(a, b));
  return list.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || byName(a, b));
}

/** Cut a list into pages. Page numbers that are too big or too small are corrected. */
export function paginate(items, page = 1, pageSize = PAGE_SIZE) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: current,
    pageCount,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(start + pageSize, total),
  };
}

/** How many products are in each category, e.g. { all: 22, bags: 4, ... } */
export function countByCategory(products, categories) {
  const counts = { all: products.length };
  for (const c of categories) {
    counts[c.slug] = products.filter((p) => p.category_id === c.id).length;
  }
  return counts;
}

/** Page buttons to show, e.g. current 5 of 16 → [1, '…', 4, 5, 6, '…', 16] */
export function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}

/** Check the min/max price typed into the filter form. Returns { min, max, error }. */
export function validatePriceRange(minText, maxText) {
  const read = (text) => (String(text).trim() === '' ? null : Number(text));
  const min = read(minText);
  const max = read(maxText);

  if (min !== null && (!Number.isFinite(min) || min < 0)) {
    return { min: null, max: null, error: 'Enter a minimum price of 0 or more.' };
  }
  if (max !== null && (!Number.isFinite(max) || max < 0)) {
    return { min: null, max: null, error: 'Enter a maximum price of 0 or more.' };
  }
  if (min !== null && max !== null && min > max) {
    return { min: null, max: null, error: 'The minimum price can’t be higher than the maximum price.' };
  }
  return { min, max, error: null };
}
