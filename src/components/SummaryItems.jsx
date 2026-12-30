import { formatPrice } from '../utils/format.js';
import './SummaryItems.css';

/**
 * Read-only list of ordered items (image, name, quantity × price, line total).
 * Items look like { key, name, imageUrl, quantity, unitPrice, lineTotal }.
 */
export default function SummaryItems({ items }) {
  return (
    <ul className="summary-items">
      {items.map((item) => (
        <li key={item.key} className="summary-items__row">
          <div className="summary-items__image">
            <img src={item.imageUrl} alt="" width="400" height="400" decoding="async" />
          </div>
          <div className="summary-items__info">
            <p className="summary-items__name">{item.name}</p>
            <p className="summary-items__qty">
              {item.quantity} × {formatPrice(item.unitPrice)}
            </p>
          </div>
          <p className="summary-items__total">{formatPrice(item.lineTotal)}</p>
        </li>
      ))}
    </ul>
  );
}
