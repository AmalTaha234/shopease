import { Link } from 'react-router';
import QuantityStepper from './QuantityStepper.jsx';
import { AlertIcon, TrashIcon } from './Icons.jsx';
import { formatPrice } from '../utils/format.js';
import './CartItem.css';

/** One row in the cart: product, price, quantity control, line total and remove button. */
export default function CartItem({ line, onQuantityChange, onRemove }) {
  const { product, quantity, issue } = line;

  // Product removed from the store or made inactive: only offer "Remove"
  if (!product) {
    return (
      <li className="cart-item cart-item--unavailable">
        <div className="cart-item__product">
          <div className="cart-item__image cart-item__image--empty" aria-hidden="true">
            <AlertIcon size={28} />
          </div>
          <div>
            <p className="cart-item__name">Product no longer available</p>
            <p className="cart-item__issue">This item was removed from the store. Please remove it to continue.</p>
          </div>
        </div>
        <button type="button" className="cart-item__remove" onClick={() => onRemove(line)} aria-label="Remove unavailable item">
          <TrashIcon size={20} />
        </button>
      </li>
    );
  }

  const url = `/products/${product.id}`;
  const stepperId = `qty-${product.id}`;

  return (
    <li className="cart-item">
      <div className="cart-item__product">
        <Link to={url} className="cart-item__image" tabIndex={-1} aria-hidden="true">
          <img src={product.image_url} alt="" width="400" height="400" />
        </Link>
        <div>
          <Link to={url} className="cart-item__name">
            {product.name}
          </Link>
          <p className="cart-item__category">{product.category?.name}</p>
          {issue === 'out-of-stock' && <p className="cart-item__issue">Out of stock — please remove this item to continue.</p>}
        </div>
      </div>

      <p className="cart-item__price">
        <span className="cart-item__mobile-label">Price: </span>
        {formatPrice(product.price)}
      </p>

      <div className="cart-item__qty">
        <label htmlFor={stepperId} className="visually-hidden">
          Quantity for {product.name}
        </label>
        <QuantityStepper
          id={stepperId}
          value={Math.min(quantity, Math.max(line.maxQuantity, 1))}
          max={line.maxQuantity}
          disabled={issue === 'out-of-stock'}
          onChange={(next) => onQuantityChange(line, next)}
        />
      </div>

      <p className="cart-item__total">
        <span className="cart-item__mobile-label">Subtotal: </span>
        {issue === 'out-of-stock' ? '—' : formatPrice(line.lineTotal)}
      </p>

      <button type="button" className="cart-item__remove" onClick={() => onRemove(line)} aria-label={`Remove ${product.name} from cart`}>
        <TrashIcon size={20} />
      </button>
    </li>
  );
}
