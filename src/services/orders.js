// Order service. V2 saves orders in Supabase through the place_order database function:
//   - prices, totals and stock are worked out by the DATABASE, in one transaction; the browser
//     sends only product ids and quantities, never a price
//   - the same request id never creates a second order (no duplicates)
//   - the confirmation can only be read with the secret access token (get_order)
// The function names and return shapes are the same as V1, so the pages did not change.

import { callFunction } from './db.js';
import { normalizeCustomer, validateCheckoutForm } from '../utils/checkout.js';

/** An error whose message is safe and friendly to show to the customer. */
export class CheckoutError extends Error {}

const MESSAGES = {
  EMPTY_CART: 'Your cart is empty.',
  TOO_MANY_LINES: 'Your cart has too many different products.',
  DUPLICATE_PRODUCT: 'Something went wrong with your cart. Please refresh the page and try again.',
  INVALID_QUANTITY: 'One of the quantities is not valid.',
  PRODUCT_NOT_AVAILABLE: 'One of the products in your cart is no longer available.',
  OUT_OF_STOCK: 'One of the products in your cart is out of stock or has too few left. Please check your cart.',
  INVALID_DETAILS: 'Please check your details and try again.',
  INVALID_REQUEST: 'Something went wrong. Please refresh the page and try again.',
};
const NETWORK = 'We couldn’t reach the store. Your cart is safe — please try again.';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACCESS_KEY = 'shopease:order-access'; // the browser's own record of its order tokens

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Place an order.
 * @param {{ items: {productId, quantity}[], customer: object, requestId: string, simulateFailure?: boolean, delayMs?: number }} input
 * @returns {Promise<{ reference: string, accessToken: string }>}
 */
export async function placeOrder({ items, customer, requestId, simulateFailure = false, delayMs = 0 }) {
  if (delayMs) await wait(delayMs);
  if (simulateFailure) {
    throw new CheckoutError('We couldn’t reach the store (simulated network error). Your cart is safe — please try again.');
  }
  if (!requestId) throw new CheckoutError(MESSAGES.INVALID_REQUEST);
  // Quick checks in the browser give a fast, friendly message. The database checks everything again.
  if (Object.keys(validateCheckoutForm(customer)).length > 0) throw new CheckoutError(MESSAGES.INVALID_DETAILS);
  if (!Array.isArray(items) || items.length === 0) throw new CheckoutError(MESSAGES.EMPTY_CART);

  const details = normalizeCustomer(customer);
  try {
    const result = await callFunction('place_order', {
      p_items: items.map((item) => ({ product_id: Number(item.productId), quantity: item.quantity })),
      p_customer: { full_name: details.fullName, email: details.email, address: details.address, city: details.city },
      p_request_id: requestId,
    });
    return { reference: result.reference, accessToken: result.access_token };
  } catch (error) {
    throw new CheckoutError(MESSAGES[error.code] ?? NETWORK);
  }
}

/**
 * Read an order summary. Works only with the matching access token:
 * a guessed reference on its own reveals nothing.
 */
export async function getOrder(reference, accessToken) {
  if (!reference || !accessToken || !UUID.test(accessToken)) return null;
  const order = await callFunction('get_order', { p_reference: reference, p_access_token: accessToken });
  if (!order) return null;
  const dollars = (cents) => cents / 100;
  return {
    reference: order.reference,
    status: order.status,
    createdAt: order.created_at,
    customer: {
      fullName: order.customer.full_name,
      email: order.customer.email,
      address: order.customer.address,
      city: order.customer.city,
    },
    items: order.items.map((item) => ({
      productId: item.product_id,
      name: item.product_name,
      imageUrl: item.image_url,
      quantity: item.quantity,
      unitPrice: dollars(item.unit_price_cents), // price at the time of the order
      lineTotal: dollars(item.unit_price_cents * item.quantity),
    })),
    subtotal: dollars(order.subtotal_cents),
    shipping: dollars(order.shipping_cents),
    total: dollars(order.total_cents),
  };
}

// The browser remembers the token of each order it placed (sessionStorage, never the URL).
const memory = new Map();
const storage =
  typeof sessionStorage !== 'undefined'
    ? sessionStorage
    : { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };

function readAccess() {
  try {
    return JSON.parse(storage.getItem(ACCESS_KEY)) ?? {};
  } catch {
    return {};
  }
}

/** Remember the token for an order this browser placed. */
export function rememberOrderAccess(reference, accessToken) {
  try {
    storage.setItem(ACCESS_KEY, JSON.stringify({ ...readAccess(), [reference]: accessToken }));
  } catch {
    // The order is already placed; at worst the summary can't be shown again after a refresh.
  }
}

export function getOrderAccess(reference) {
  return readAccess()[reference] ?? null;
}
