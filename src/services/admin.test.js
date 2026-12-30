import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NEXT_STEPS, changeOrderStatus, getDashboard, getOrders, updateProduct } from './admin.js';
import { callFunction, fetchOrders, updateProductRow } from './db.js';

vi.mock('./db.js', () => ({
  callFunction: vi.fn(),
  fetchAllProducts: vi.fn(),
  fetchOrders: vi.fn(),
  updateProductRow: vi.fn(),
}));

const dbError = (code) => Object.assign(new Error(code), { code });

beforeEach(() => vi.resetAllMocks());

describe('getDashboard', () => {
  it('turns cents into dollars and keeps the low-stock list', async () => {
    callFunction.mockResolvedValue({
      orders_by_status: { placed: 2, packed: 1 }, orders_today: 3, revenue_cents: 15497,
      low_stock: [{ product_id: 4, name: 'Mini Crossbody', quantity: 3 }],
    });
    expect(await getDashboard()).toEqual({
      ordersByStatus: { placed: 2, packed: 1 }, ordersToday: 3, revenue: 154.97,
      lowStock: [{ id: 4, name: 'Mini Crossbody', quantity: 3 }],
    });
    expect(callFunction).toHaveBeenCalledWith('admin_dashboard', {});
  });

  it('tells staff they cannot open it', async () => {
    callFunction.mockRejectedValue(dbError('NOT_ALLOWED'));
    await expect(getDashboard()).rejects.toThrow('Your account cannot do this');
  });
});

describe('orders', () => {
  it('lists orders with dollars, items and the next allowed steps', async () => {
    fetchOrders.mockResolvedValue([{ id: 'o1', reference: 'SE-7K3F9Q', created_at: '2026-12-24T10:00:00Z', customer_name: 'Hana Adel',
      email: 'hana@example.com', city: 'Cairo', status: 'packed', total_cents: 11997,
      order_items: [{ product_name: 'Classic Handbag', quantity: 2 }] }]);
    const [order] = await getOrders();
    expect(order).toMatchObject({ reference: 'SE-7K3F9Q', total: 119.97, status: 'packed', nextSteps: ['shipped', 'cancelled'] });
    expect(order.items).toEqual([{ name: 'Classic Handbag', quantity: 2 }]);
  });

  it('matches the database: a delivered or cancelled order has no next step', () => {
    expect(NEXT_STEPS.delivered).toEqual([]);
    expect(NEXT_STEPS.cancelled).toEqual([]);
  });

  it('names a refused status change in words', async () => {
    callFunction.mockRejectedValue(dbError('INVALID_STATUS_CHANGE'));
    await expect(changeOrderStatus('o1', 'delivered')).rejects.toThrow('cannot move to that status');
    expect(callFunction).toHaveBeenCalledWith('update_order_status', { p_order_id: 'o1', p_status: 'delivered' });
  });
});

describe('updateProduct', () => {
  it('saves the price in cents', async () => {
    updateProductRow.mockResolvedValue({ id: 2, price_cents: 5500, is_active: true });
    expect(await updateProduct('2', { price: '55' })).toEqual({ id: 2, price: 55, isActive: true });
    expect(updateProductRow).toHaveBeenCalledWith(2, { price_cents: 5500 });
  });

  it('hides a product', async () => {
    updateProductRow.mockResolvedValue({ id: 3, price_cents: 2999, is_active: false });
    await updateProduct(3, { isActive: false });
    expect(updateProductRow).toHaveBeenCalledWith(3, { is_active: false });
  });

  it('treats "no row changed" as not allowed (Row Level Security)', async () => {
    updateProductRow.mockResolvedValue(null);
    await expect(updateProduct(3, { isActive: false })).rejects.toThrow('Your account cannot do this');
  });

  it('never sends a bad price', async () => {
    for (const bad of ['0', '-5', '12.345', 'abc', '20000']) {
      await expect(updateProduct(2, { price: bad })).rejects.toThrow('Enter a price');
    }
    expect(updateProductRow).not.toHaveBeenCalled();
  });
});
