import { describe, expect, it } from 'vitest';
import { formatPrice } from './format.js';

describe('formatPrice', () => {
  it('formats prices as US dollars with 2 decimals', () => {
    expect(formatPrice(49.99)).toBe('$49.99');
    expect(formatPrice(5)).toBe('$5.00');
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });

  it('shows $0.00 for missing or invalid values', () => {
    expect(formatPrice(0)).toBe('$0.00');
    expect(formatPrice(undefined)).toBe('$0.00');
    expect(formatPrice('abc')).toBe('$0.00');
  });
});
