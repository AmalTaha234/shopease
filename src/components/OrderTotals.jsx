import { formatPrice } from '../utils/format.js';
import { FREE_SHIPPING_THRESHOLD } from '../utils/cart.js';
import './OrderTotals.css';

/** Subtotal / Shipping / Total rows, used on the cart, checkout and confirmation pages. */
export default function OrderTotals({ subtotal, shipping, total, itemCount, showFreeShippingHint = false }) {
  const missing = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="totals">
      <dl className="totals__list">
        <div className="totals__row">
          <dt>
            Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="totals__row">
          <dt>Shipping</dt>
          <dd className={shipping === 0 && subtotal > 0 ? 'totals__free' : undefined}>
            {shipping === 0 && subtotal > 0 ? 'Free' : formatPrice(shipping)}
          </dd>
        </div>
        <div className="totals__row totals__row--total">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {showFreeShippingHint && subtotal > 0 && (
        <p className="totals__hint">
          {missing > 0
            ? `Add ${formatPrice(missing)} more to get free shipping.`
            : 'You’ve unlocked free shipping!'}
        </p>
      )}
    </div>
  );
}
