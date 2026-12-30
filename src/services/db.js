// The only file that calls Supabase. Services use these functions; pages never do.
import { supabase } from '../lib/supabase.js';

/** A data error whose `code` is the database's error name (for example OUT_OF_STOCK). */
export class DataError extends Error {
  constructor(message, code = null) {
    super(message);
    this.code = code;
  }
}

function client() {
  if (!supabase) throw new DataError('ShopEase is not connected to its database. Check .env.local.');
  return supabase;
}

const PRODUCT_FIELDS =
  'id, category_id, name, slug, description, image_url, price_cents, is_active, is_featured, created_at, product_stock(quantity)';

export async function fetchCategories() {
  const { data, error } = await client().from('categories').select('id, name, slug').order('id');
  if (error) throw new DataError(error.message);
  return data;
}

export async function fetchActiveProducts() {
  const { data, error } = await client().from('products').select(PRODUCT_FIELDS).eq('is_active', true).order('id');
  if (error) throw new DataError(error.message);
  return data;
}

/** Calls a database function from the API contracts, for example place_order. */
export async function callFunction(name, args) {
  const { data, error } = await client().rpc(name, args);
  if (error) throw new DataError(error.message, error.message);
  return data;
}

// ---- Sign-in (Supabase Auth). Used by src/services/auth.js only. ----

export async function signInWithPassword(email, password) {
  const { data, error } = await client().auth.signInWithPassword({ email, password });
  if (error) throw new DataError(error.message, 'SIGN_IN_FAILED');
  return data.user;
}

export async function signOutUser() {
  const { error } = await client().auth.signOut();
  if (error) throw new DataError(error.message);
}

/** The signed-in user, or null. Reads the saved session; no network call. */
export async function fetchSessionUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

/** Calls `callback` whenever someone signs in or out. Returns a function that stops listening. */
export function onAuthChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session?.user ?? null));
  return () => data.subscription.unsubscribe();
}

// ---- Staff and admin data. Row Level Security decides what each role gets back. ----

/** Every product, hidden ones too. Only an admin's session gets the hidden ones. */
export async function fetchAllProducts() {
  const { data, error } = await client().from('products').select(PRODUCT_FIELDS).order('id');
  if (error) throw new DataError(error.message);
  return data;
}

/** Changes a product. Returns the changed row, or null if the database allowed no change. */
export async function updateProductRow(id, changes) {
  const { data, error } = await client().from('products').update(changes).eq('id', id).select('id, price_cents, is_active');
  if (error) throw new DataError(error.message, error.code === '23514' ? 'INVALID_PRICE' : null);
  return data[0] ?? null;
}

/** The newest orders with their items. Only an admin's session sees other people's orders. */
export async function fetchOrders(limit = 100) {
  const { data, error } = await client()
    .from('orders')
    .select('id, reference, created_at, customer_name, email, city, status, total_cents, order_items(product_name, quantity)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new DataError(error.message);
  return data;
}
