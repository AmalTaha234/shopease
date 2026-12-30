const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Format a number as a US-dollar price, e.g. 49.99 → "$49.99". */
export function formatPrice(value) {
  return usd.format(Number(value) || 0);
}
