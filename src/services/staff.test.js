import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getStockList, saveStock } from './staff.js';
import { callFunction } from './db.js';

vi.mock('./db.js', async () => {
  const { fakeDb } = await import('../test/fakeDb.js');
  return { ...fakeDb, callFunction: vi.fn() };
});

const dbError = (code) => Object.assign(new Error(code), { code });

beforeEach(() => {
  callFunction.mockReset();
  callFunction.mockResolvedValue({ product_id: 4, quantity: 12 });
});

describe('getStockList', () => {
  it('lists the 22 products on sale by name, with their stock', async () => {
    const list = await getStockList();
    expect(list).toHaveLength(22);
    expect(list.map((p) => p.name)).toEqual([...list.map((p) => p.name)].sort((a, b) => a.localeCompare(b)));
    expect(list.find((p) => p.id === 4).stock).toBe(3);
  });
});

describe('saveStock', () => {
  it('sends the product id and the new number to set_stock', async () => {
    expect(await saveStock('4', ' 12 ')).toBe(12);
    expect(callFunction).toHaveBeenCalledWith('set_stock', { p_product_id: 4, p_quantity: 12 });
  });

  it('turns NOT_ALLOWED into a friendly message', async () => {
    callFunction.mockRejectedValue(dbError('NOT_ALLOWED'));
    await expect(saveStock(4, 5)).rejects.toThrow('Your account cannot do this');
  });

  it('never sends a negative, decimal or empty number', async () => {
    for (const bad of ['-1', '2.5', '', 'ten', '10000']) {
      await expect(saveStock(4, bad)).rejects.toThrow('whole number from 0 to 9999');
    }
    expect(callFunction).not.toHaveBeenCalled();
  });
});
