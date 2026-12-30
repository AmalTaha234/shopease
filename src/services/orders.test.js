import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getOrder, getOrderAccess, placeOrder, rememberOrderAccess } from './orders.js';
import { EXAMPLE_CUSTOMER } from '../utils/checkout.js';
import { callFunction } from './db.js';

// The database itself is tested by supabase/checks/check-db.sql (npm run db:check).
// Here we test what the service sends and how it reads the answers.
vi.mock('./db.js', () => ({
  callFunction: vi.fn(),
  DataError: class DataError extends Error {},
}));

const dbError = (code) => Object.assign(new Error(code), { code });
const TOKEN = '7f1d3c2e-1111-4a2b-9c3d-123456789abc';
const order = (overrides = {}) =>
  placeOrder({
    items: [{ productId: 1, quantity: 2 }, { productId: '9', quantity: 1 }],
    customer: EXAMPLE_CUSTOMER,
    requestId: 'req-1',
    ...overrides,
  });

beforeEach(() => {
  callFunction.mockReset();
  callFunction.mockResolvedValue({ reference: 'SE-7K3F9Q', access_token: TOKEN, total_cents: 11997 });
});

describe('placeOrder', () => {
  it('returns the reference and the secret token', async () => {
    expect(await order()).toEqual({ reference: 'SE-7K3F9Q', accessToken: TOKEN });
  });

  it('sends product ids and quantities only, never a price', async () => {
    await order({ items: [{ productId: 9, quantity: 1, price: 0.01, unitPrice: 0.01 }] });
    const [name, args] = callFunction.mock.calls[0];
    expect(name).toBe('place_order');
    expect(args.p_items).toEqual([{ product_id: 9, quantity: 1 }]);
    expect(JSON.stringify(args)).not.toMatch(/price|total/);
  });

  it('sends the cleaned details and the request id', async () => {
    await order({ customer: { ...EXAMPLE_CUSTOMER, email: '  ALEX@Example.com ' } });
    const [, args] = callFunction.mock.calls[0];
    expect(args.p_customer).toEqual({ full_name: 'Alex Example', email: 'alex@example.com', address: '12 Sample Street', city: 'Demo City' });
    expect(args.p_request_id).toBe('req-1');
  });

  it('turns each database error into a friendly message', async () => {
    for (const [code, text] of [['OUT_OF_STOCK', /out of stock/], ['PRODUCT_NOT_AVAILABLE', /no longer available/],
      ['INVALID_QUANTITY', /quantities/], ['INVALID_DETAILS', /check your details/], ['SOMETHING_ELSE', /couldn’t reach the store/]]) {
      callFunction.mockRejectedValueOnce(dbError(code));
      await expect(order()).rejects.toThrow(text);
    }
  });

  it('stops bad details and an empty cart before calling the database', async () => {
    await expect(order({ customer: { ...EXAMPLE_CUSTOMER, email: 'nope' } })).rejects.toThrow(/check your details/);
    await expect(order({ items: [] })).rejects.toThrow(/empty/);
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('can simulate a network failure', async () => {
    await expect(order({ simulateFailure: true })).rejects.toThrow(/simulated network error/);
  });
});

describe('getOrder', () => {
  const saved = {
    reference: 'SE-7K3F9Q', status: 'placed', created_at: '2026-12-20T10:00:00Z',
    customer: { full_name: 'Alex Example', email: 'alex@example.com', address: '12 Sample Street', city: 'Demo City' },
    subtotal_cents: 11997, shipping_cents: 0, total_cents: 11997,
    items: [{ product_id: 1, product_name: 'Classic Handbag', image_url: '/h.svg', quantity: 2, unit_price_cents: 4999 }],
  };

  it('returns nothing without a valid token, and never asks the database for a bad one', async () => {
    expect(await getOrder('SE-7K3F9Q', null)).toBeNull();
    expect(await getOrder('SE-7K3F9Q', 'wrong-token')).toBeNull();
    expect(callFunction).not.toHaveBeenCalled();
    callFunction.mockResolvedValueOnce(null);
    expect(await getOrder('SE-NOPE00', TOKEN)).toBeNull();
  });

  it('turns cents into dollars and keeps the shape the confirmation page uses', async () => {
    callFunction.mockResolvedValueOnce(saved);
    const result = await getOrder('SE-7K3F9Q', TOKEN);
    expect(result).toMatchObject({ subtotal: 119.97, shipping: 0, total: 119.97, customer: { fullName: 'Alex Example' } });
    expect(result.items[0]).toMatchObject({ name: 'Classic Handbag', unitPrice: 49.99, lineTotal: 99.98, quantity: 2 });
    expect(result).not.toHaveProperty('accessToken');
  });
});

describe('order access', () => {
  it('remembers the token for an order placed in this browser', () => {
    rememberOrderAccess('SE-7K3F9Q', TOKEN);
    expect(getOrderAccess('SE-7K3F9Q')).toBe(TOKEN);
    expect(getOrderAccess('SE-OTHER0')).toBeNull();
  });
});
