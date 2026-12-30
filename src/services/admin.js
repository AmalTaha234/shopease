// Admin area: dashboard (new in migration 0004), orders (FR-06, FR-10) and products (FR-05).
// Row Level Security and the database functions decide who may do what; this file turns
// cents into dollars and database error names into friendly sentences.
import { callFunction, fetchAllProducts, fetchOrders, updateProductRow } from './db.js';

export class AdminError extends Error {}

const MESSAGES = {
  NOT_ALLOWED: 'Your account cannot do this. Ask the shop admin.',
  ORDER_NOT_FOUND: 'This order no longer exists. Refresh the page.',
  INVALID_STATUS_CHANGE: 'This order cannot move to that status. Refresh to see its latest status.',
  INVALID_PRICE: 'Enter a price above $0.',
};
const NETWORK = 'We couldn’t reach the store. Nothing was changed — please try again.';
const friendly = (error) => new AdminError(MESSAGES[error.code] ?? NETWORK);
const dollars = (cents) => cents / 100;

/** The next steps update_order_status allows, the same rules as the database. */
export const NEXT_STEPS = {
  placed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export async function getDashboard() {
  try {
    const data = await callFunction('admin_dashboard', {});
    return {
      ordersByStatus: data.orders_by_status,
      ordersToday: data.orders_today,
      revenue: dollars(data.revenue_cents),
      lowStock: data.low_stock.map((p) => ({ id: p.product_id, name: p.name, quantity: p.quantity })),
    };
  } catch (error) {
    throw friendly(error);
  }
}

export async function getOrders() {
  const rows = await fetchOrders();
  return rows.map((row) => ({
    id: row.id,
    reference: row.reference,
    createdAt: row.created_at,
    customerName: row.customer_name,
    email: row.email,
    city: row.city,
    status: row.status,
    total: dollars(row.total_cents),
    items: (row.order_items ?? []).map((i) => ({ name: i.product_name, quantity: i.quantity })),
    nextSteps: NEXT_STEPS[row.status] ?? [],
  }));
}

export async function changeOrderStatus(orderId, status) {
  try {
    const result = await callFunction('update_order_status', { p_order_id: orderId, p_status: status });
    return result.status;
  } catch (error) {
    throw friendly(error);
  }
}

export async function getAllProducts() {
  const rows = await fetchAllProducts();
  return rows.map((row) => {
    const stock = Array.isArray(row.product_stock) ? row.product_stock[0] : row.product_stock;
    return { id: row.id, name: row.name, price: dollars(row.price_cents), isActive: row.is_active, stock: stock?.quantity ?? 0 };
  });
}

/**
 * Changes a product's price (in dollars, as typed) and whether it is on sale.
 * Returns { id, price, isActive } as saved.
 */
export async function updateProduct(id, { price, isActive }) {
  const changes = {};
  if (price !== undefined) {
    const text = String(price).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) <= 0 || Number(text) > 10000) {
      throw new AdminError('Enter a price from $0.01 to $10,000, like 49.99.');
    }
    changes.price_cents = Math.round(Number(text) * 100);
  }
  if (isActive !== undefined) changes.is_active = Boolean(isActive);
  if (Object.keys(changes).length === 0) throw new AdminError('Nothing to change.');

  let row;
  try {
    row = await updateProductRow(Number(id), changes);
  } catch (error) {
    throw friendly(error);
  }
  // Row Level Security answers "no rows" instead of an error when a role may not change products.
  if (!row) throw new AdminError(MESSAGES.NOT_ALLOWED);
  return { id: row.id, price: dollars(row.price_cents), isActive: row.is_active };
}
