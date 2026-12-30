import { describe, expect, it } from 'vitest';
import {
  addItem,
  buildCartLines,
  calculateShipping,
  calculateTotals,
  countItems,
  hasBlockingIssues,
  lineTotal,
  removeItem,
  sanitizeCart,
  updateItemQuantity,
} from './cart.js';

const bag = { id: 1, name: 'Bag', price: 49.99, stock: 25, active: true };
const lowStock = { id: 4, name: 'Mini', price: 34.99, stock: 3, active: true };
const soldOut = { id: 12, name: 'Glasses', price: 17.99, stock: 0, active: true };
const hidden = { id: 16, name: 'Kids', price: 15.99, stock: 10, active: false };

describe('addItem', () => {
  it('adds a new product', () => {
    const r = addItem([], bag, 2);
    expect(r.items).toEqual([{ productId: 1, quantity: 2 }]);
    expect(r).toMatchObject({ status: 'added', quantityAdded: 2 });
  });

  it('merges quantities when the same product is added again', () => {
    const first = addItem([], bag, 2).items;
    const r = addItem(first, bag, 3);
    expect(r.items).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it('never goes above 10 per product', () => {
    const r = addItem([{ productId: 1, quantity: 8 }], bag, 5);
    expect(r.items[0].quantity).toBe(10);
    expect(r).toMatchObject({ status: 'limited', quantityAdded: 2 });
    expect(addItem(r.items, bag, 1).status).toBe('max-reached');
  });

  it('never goes above the stock', () => {
    const r = addItem([], lowStock, 5);
    expect(r.items[0].quantity).toBe(3);
    expect(r.status).toBe('limited');
  });

  it('refuses out-of-stock and inactive products', () => {
    expect(addItem([], soldOut, 1)).toMatchObject({ status: 'unavailable', items: [] });
    expect(addItem([], hidden, 1)).toMatchObject({ status: 'unavailable', items: [] });
  });

  it('treats invalid quantities as 1', () => {
    expect(addItem([], bag, 'abc').items[0].quantity).toBe(1);
    expect(addItem([], bag, -3).items[0].quantity).toBe(1);
  });
});

describe('updateItemQuantity and removeItem', () => {
  const items = [{ productId: 1, quantity: 2 }, { productId: 4, quantity: 1 }];

  it('changes a quantity within 1..min(stock, 10)', () => {
    expect(updateItemQuantity(items, 1, 6, 25)[0].quantity).toBe(6);
    expect(updateItemQuantity(items, 1, 50, 25)[0].quantity).toBe(10);
    expect(updateItemQuantity(items, 4, 9, 3)[1].quantity).toBe(3);
    expect(updateItemQuantity(items, 1, 0, 25)[0].quantity).toBe(1);
  });

  it('removes an item', () => {
    expect(removeItem(items, 1)).toEqual([{ productId: 4, quantity: 1 }]);
  });

  it('counts the total number of units', () => {
    expect(countItems(items)).toBe(3);
    expect(countItems([])).toBe(0);
  });
});

describe('money', () => {
  it('calculates line totals without rounding errors', () => {
    expect(lineTotal(19.99, 2)).toBe(39.98);
    expect(lineTotal(0.1, 3)).toBe(0.3);
  });

  it('charges $4.99 shipping below $75 and free shipping from $75', () => {
    expect(calculateShipping(0)).toBe(0);
    expect(calculateShipping(74.99)).toBe(4.99);
    expect(calculateShipping(75)).toBe(0);
    expect(calculateShipping(120)).toBe(0);
  });

  it('calculates subtotal, shipping and total', () => {
    const lines = [
      { unitPrice: 49.99, quantity: 1 },
      { unitPrice: 19.99, quantity: 1 },
    ];
    expect(calculateTotals(lines)).toEqual({ itemCount: 2, subtotal: 69.98, shipping: 4.99, total: 74.97 });

    const big = [{ unitPrice: 39.99, quantity: 2 }];
    expect(calculateTotals(big)).toEqual({ itemCount: 2, subtotal: 79.98, shipping: 0, total: 79.98 });
  });

  it('gives zero totals for an empty cart', () => {
    expect(calculateTotals([])).toEqual({ itemCount: 0, subtotal: 0, shipping: 0, total: 0 });
  });
});

describe('sanitizeCart', () => {
  it('keeps valid items and merges duplicates', () => {
    expect(sanitizeCart([{ productId: 1, quantity: 2 }, { productId: 1, quantity: 3 }])).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it('drops broken entries and caps quantities at 10', () => {
    const raw = [null, { productId: 'x', quantity: 1 }, { productId: 2, quantity: 0 }, { productId: 3, quantity: 99 }, 'junk'];
    expect(sanitizeCart(raw)).toEqual([{ productId: 3, quantity: 10 }]);
  });

  it('returns an empty cart for non-array data', () => {
    expect(sanitizeCart(null)).toEqual([]);
    expect(sanitizeCart({ productId: 1 })).toEqual([]);
  });
});

describe('buildCartLines', () => {
  it('uses current product prices and flags problems', () => {
    const items = [
      { productId: 1, quantity: 2 },
      { productId: 4, quantity: 5 },
      { productId: 12, quantity: 1 },
      { productId: 99, quantity: 1 },
    ];
    const lines = buildCartLines(items, [bag, lowStock, soldOut]);
    expect(lines.map((l) => l.issue)).toEqual([null, 'over-limit', 'out-of-stock', 'unavailable']);
    expect(lines[0]).toMatchObject({ unitPrice: 49.99, lineTotal: 99.98, maxQuantity: 10 });
    expect(hasBlockingIssues(lines)).toBe(true);
    expect(hasBlockingIssues(lines.slice(0, 1))).toBe(false);
  });
});
