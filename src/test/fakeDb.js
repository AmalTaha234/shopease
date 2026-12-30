// A stand-in for src/services/db.js in tests: it answers like Supabase, from V1's fixture data.
import { categories, products } from '../data/mockData.js';

export const toRow = (p) => ({
  id: p.id,
  category_id: p.category_id,
  name: p.name,
  slug: p.image_url.split('/').pop().replace('.svg', ''),
  description: p.description,
  image_url: p.image_url,
  price_cents: Math.round(p.price * 100),
  is_active: p.active,
  is_featured: p.featured,
  created_at: p.created_at,
  product_stock: { quantity: p.stock },
});

export const fakeDb = {
  DataError: class DataError extends Error {
    constructor(message, code = null) {
      super(message);
      this.code = code;
    }
  },
  fetchCategories: async () => categories.map((c) => ({ ...c })),
  fetchActiveProducts: async () => products.filter((p) => p.active).map(toRow),
  callFunction: async () => {
    throw new Error('callFunction is not faked here');
  },
};
