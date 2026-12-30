// The services layer is the ONLY place that loads data.
// V2 reads the catalog from Supabase (through db.js). The function names and return shapes
// are the same as V1, so no page had to change. Prices arrive in cents and leave in dollars.
// Customers only ever see ACTIVE products (Row Level Security also enforces this).

import { fetchActiveProducts, fetchCategories } from './db.js';
import { countByCategory, filterProducts, paginate, sortProducts, PAGE_SIZE } from '../utils/catalog.js';

/** A database row (cents, is_active, product_stock) as the app's product (dollars, active, stock). */
export function toProduct(row) {
  const stockRow = Array.isArray(row.product_stock) ? row.product_stock[0] : row.product_stock;
  return {
    id: row.id,
    category_id: row.category_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image_url: row.image_url,
    price: row.price_cents / 100,
    stock: stockRow?.quantity ?? 0,
    active: row.is_active,
    featured: row.is_featured,
    created_at: row.created_at,
  };
}

async function load() {
  const [categories, rows] = await Promise.all([fetchCategories(), fetchActiveProducts()]);
  const products = rows.map(toProduct);
  const withCategory = (product) => {
    const category = categories.find((c) => c.id === product.category_id);
    return { ...product, category: category ? { ...category } : null };
  };
  return { categories, products, withCategory };
}

/** All product categories, in display order. */
export async function getCategories() {
  return fetchCategories();
}

/** Products marked as "featured" for the Home page. */
export async function getFeaturedProducts() {
  const { products, withCategory } = await load();
  return products.filter((p) => p.featured).map(withCategory);
}

/**
 * One page of catalog results.
 * @param {{q, category, min, max, sort, page}} params — usually from parseCatalogParams()
 * @returns {{items, total, page, pageCount, from, to, categoryCounts}}
 */
export async function getCatalog(params) {
  const { categories, products, withCategory } = await load();
  const filtered = filterProducts(products, categories, params);
  const result = paginate(sortProducts(filtered, params.sort), params.page, PAGE_SIZE);
  // Category counts respect the search and price filters, but not the category itself.
  const categoryCounts = countByCategory(filterProducts(products, categories, { ...params, category: null }), categories);
  return { ...result, items: result.items.map(withCategory), categoryCounts };
}

/** A single active product, or null if it doesn't exist or is inactive. */
export async function getProductById(id) {
  const { products, withCategory } = await load();
  const product = products.find((p) => String(p.id) === String(id));
  return product ? withCategory(product) : null;
}

/** Active products for a list of ids (used to check the cart). Missing/inactive ids are left out. */
export async function getProductsByIds(ids) {
  const wanted = new Set(ids.map(Number));
  const { products, withCategory } = await load();
  return products.filter((p) => wanted.has(p.id)).map(withCategory);
}

/** Other active products from the same category (newest first). */
export async function getRelatedProducts(product, limit = 4) {
  const { products, withCategory } = await load();
  const related = products.filter((p) => p.category_id === product.category_id && p.id !== product.id);
  return sortProducts(related, 'newest').slice(0, limit).map(withCategory);
}
