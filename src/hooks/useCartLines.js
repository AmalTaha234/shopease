import { useMemo } from 'react';
import useCart from './useCart.js';
import useServiceData from './useServiceData.js';
import { getProductsByIds } from '../services/products.js';
import { buildCartLines, calculateTotals, hasBlockingIssues } from '../utils/cart.js';

/**
 * The cart combined with CURRENT product data (prices, stock, availability),
 * plus the totals. Used by the Cart and Checkout pages.
 */
export default function useCartLines() {
  const { items } = useCart();
  const idsKey = items.map((item) => item.productId).join(',');
  const products = useServiceData(() => getProductsByIds(items.map((item) => item.productId)), [idsKey]);

  const lines = useMemo(() => buildCartLines(items, products.data ?? []), [items, products.data]);
  const orderable = lines.filter((line) => line.issue === null || line.issue === 'over-limit');
  const totals = calculateTotals(orderable.map((line) => ({ ...line, quantity: Math.min(line.quantity, line.maxQuantity) })));

  return {
    lines,
    totals,
    hasIssues: hasBlockingIssues(lines),
    // "loading" only matters before the first product data has arrived
    status: products.data ? 'ready' : products.status,
  };
}
