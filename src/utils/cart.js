// Cart rules as plain functions (easy to test — see cart.test.js).
// The cart itself only stores { productId, quantity }. Prices always come from product data.
import { maxQuantity } from './stock.js';

export const SHIPPING_FEE = 4.99;
export const FREE_SHIPPING_THRESHOLD = 75;
export const MAX_CART_LINES = 20;

// Money is added up in whole cents to avoid rounding errors like 0.1 + 0.2 = 0.30000000000000004
const toCents = (amount) => Math.round(Number(amount) * 100);
const fromCents = (cents) => cents / 100;

/** Price × quantity, e.g. lineTotal(19.99, 2) → 39.98 */
export function lineTotal(unitPrice, quantity) {
  return fromCents(toCents(unitPrice) * quantity);
}

/** Approved shipping rule: $4.99, free from $75. An empty cart has no shipping. */
export function calculateShipping(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

/** Totals for lines shaped like { unitPrice, quantity }. */
export function calculateTotals(lines) {
  const subtotalCents = lines.reduce((sum, line) => sum + toCents(line.unitPrice) * line.quantity, 0);
  const subtotal = fromCents(subtotalCents);
  const shipping = calculateShipping(subtotal);
  return {
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    shipping,
    total: fromCents(subtotalCents + toCents(shipping)),
  };
}

/** Total number of units in the cart (used for the header badge). */
export function countItems(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Add a product to the cart. Adding the same product again merges the quantities,
 * never going above min(stock, 10).
 * Returns { items, status, quantityAdded, max } where status is
 * 'added' | 'limited' (only part was added) | 'max-reached' | 'unavailable' | 'cart-full'.
 */
export function addItem(items, product, quantity = 1) {
  const max = maxQuantity(product?.stock);
  if (!product || !product.active || max === 0) {
    return { items, status: 'unavailable', quantityAdded: 0, max };
  }

  const existing = items.find((item) => item.productId === product.id);
  const current = existing?.quantity ?? 0;
  if (!existing && items.length >= MAX_CART_LINES) {
    return { items, status: 'cart-full', quantityAdded: 0, max };
  }
  if (current >= max) {
    return { items, status: 'max-reached', quantityAdded: 0, max };
  }

  const wanted = Math.max(1, Math.floor(Number(quantity)) || 1);
  const next = Math.min(current + wanted, max);
  const quantityAdded = next - current;

  const updated = existing
    ? items.map((item) => (item.productId === product.id ? { ...item, quantity: next } : item))
    : [...items, { productId: product.id, quantity: next }];

  return { items: updated, status: quantityAdded < wanted ? 'limited' : 'added', quantityAdded, max };
}

/** Change one item's quantity, kept between 1 and min(stock, 10). */
export function updateItemQuantity(items, productId, quantity, stock) {
  const max = maxQuantity(stock);
  if (max === 0) return items;
  const next = Math.min(Math.max(1, Math.floor(Number(quantity)) || 1), max);
  return items.map((item) => (item.productId === productId ? { ...item, quantity: next } : item));
}

export function removeItem(items, productId) {
  return items.filter((item) => item.productId !== productId);
}

/**
 * Clean up cart data read from the browser (it could be old, broken or edited by hand).
 * Keeps only valid { productId, quantity } entries and merges duplicates.
 */
export function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  const merged = new Map();
  for (const entry of raw) {
    const productId = Number(entry?.productId);
    const quantity = Math.floor(Number(entry?.quantity));
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isFinite(quantity) || quantity < 1) continue;
    merged.set(productId, Math.min((merged.get(productId) ?? 0) + quantity, 10));
  }
  return [...merged.entries()].slice(0, MAX_CART_LINES).map(([productId, quantity]) => ({ productId, quantity }));
}

/**
 * Combine cart items with current product data.
 * Each line gets an `issue`: null | 'unavailable' (removed/inactive) | 'out-of-stock' | 'over-limit'.
 */
export function buildCartLines(items, products) {
  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId) ?? null;
    if (!product || !product.active) {
      return { ...item, product: null, unitPrice: 0, lineTotal: 0, maxQuantity: 0, issue: 'unavailable' };
    }
    const max = maxQuantity(product.stock);
    const issue = max === 0 ? 'out-of-stock' : item.quantity > max ? 'over-limit' : null;
    return {
      ...item,
      product,
      unitPrice: product.price,
      lineTotal: lineTotal(product.price, item.quantity),
      maxQuantity: max,
      issue,
    };
  });
}

/** True if any line can't be ordered as it is. */
export function hasBlockingIssues(lines) {
  return lines.some((line) => line.issue !== null);
}
