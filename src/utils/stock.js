// Stock rules (approved): a customer can order 1 up to min(stock, 10) of a product.

export const MAX_PER_ORDER = 10;
export const LOW_STOCK_LEVEL = 5;

/** The highest quantity allowed for a product (0 when out of stock). */
export function maxQuantity(stock) {
  return Math.max(0, Math.min(Number(stock) || 0, MAX_PER_ORDER));
}

/** Correct any typed quantity to a whole number between 1 and the allowed maximum. */
export function clampQuantity(value, stock) {
  const max = maxQuantity(stock);
  if (max === 0) return 0;
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, max);
}

/** Text + colour for the availability label on the product page. */
export function getStockStatus(stock) {
  if (stock <= 0) return { label: 'Out of stock', tone: 'danger', available: false };
  if (stock <= LOW_STOCK_LEVEL) return { label: `Only ${stock} left in stock`, tone: 'warning', available: true };
  return { label: 'In stock', tone: 'success', available: true };
}
