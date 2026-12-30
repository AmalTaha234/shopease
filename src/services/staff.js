// Staff stock page (FR-07). Stock changes only through the set_stock database function,
// which checks the role and refuses a number below zero.
import { callFunction, fetchActiveProducts } from './db.js';

export class StaffError extends Error {}

const MESSAGES = {
  NOT_ALLOWED: 'Your account cannot do this. Ask the shop admin.',
  INVALID_QUANTITY: 'Enter a whole number from 0 to 9999.',
  PRODUCT_NOT_FOUND: 'This product no longer exists. Refresh the page.',
};
const NETWORK = 'We couldn’t reach the store. The stock was not changed — please try again.';
const MAX_STOCK = 9999;

/** Every product on sale with its stock, by name. */
export async function getStockList() {
  const rows = await fetchActiveProducts();
  return rows
    .map((row) => {
      const stock = Array.isArray(row.product_stock) ? row.product_stock[0] : row.product_stock;
      return { id: row.id, name: row.name, imageUrl: row.image_url, stock: stock?.quantity ?? 0 };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Sets one product's stock. `value` is what staff typed. Returns the saved number. */
export async function saveStock(productId, value) {
  const text = String(value ?? '').trim();
  const quantity = Number(text);
  if (!/^\d+$/.test(text) || quantity > MAX_STOCK) throw new StaffError(MESSAGES.INVALID_QUANTITY);
  try {
    const result = await callFunction('set_stock', { p_product_id: Number(productId), p_quantity: quantity });
    return result.quantity;
  } catch (error) {
    throw new StaffError(MESSAGES[error.code] ?? NETWORK);
  }
}
