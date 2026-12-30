import { describe, expect, it } from 'vitest';
import { clampQuantity, getStockStatus, maxQuantity } from './stock.js';

describe('maxQuantity', () => {
  it('is the stock, but never more than 10', () => {
    expect(maxQuantity(3)).toBe(3);
    expect(maxQuantity(10)).toBe(10);
    expect(maxQuantity(50)).toBe(10);
  });

  it('is 0 when out of stock', () => {
    expect(maxQuantity(0)).toBe(0);
  });
});

describe('clampQuantity', () => {
  it('keeps valid quantities', () => {
    expect(clampQuantity(2, 20)).toBe(2);
  });

  it('corrects too-small, empty or invalid values to 1', () => {
    expect(clampQuantity(0, 20)).toBe(1);
    expect(clampQuantity(-4, 20)).toBe(1);
    expect(clampQuantity('', 20)).toBe(1);
    expect(clampQuantity('abc', 20)).toBe(1);
  });

  it('corrects too-large values to min(stock, 10)', () => {
    expect(clampQuantity(25, 20)).toBe(10);
    expect(clampQuantity(5, 3)).toBe(3);
  });

  it('removes decimals', () => {
    expect(clampQuantity(2.7, 20)).toBe(2);
  });

  it('returns 0 for out-of-stock products', () => {
    expect(clampQuantity(1, 0)).toBe(0);
  });
});

describe('getStockStatus', () => {
  it('describes availability', () => {
    expect(getStockStatus(0)).toMatchObject({ label: 'Out of stock', available: false });
    expect(getStockStatus(3)).toMatchObject({ label: 'Only 3 left in stock', tone: 'warning', available: true });
    expect(getStockStatus(25)).toMatchObject({ label: 'In stock', tone: 'success', available: true });
  });
});
