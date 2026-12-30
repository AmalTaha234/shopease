import { Link } from 'react-router';
import { CartIcon } from './Icons.jsx';
import { formatPrice } from '../utils/format.js';
import './ProductCard.css';

/** One product tile: image, category, name, price and an "Add to Cart" button. */
export default function ProductCard({ product, onAddToCart }) {
  const url = `/products/${product.id}`;
  const outOfStock = product.stock <= 0;

  return (
    <article className="product-card">
      {/* The image link is skipped by keyboard/screen readers — the name link below does the same job */}
      <Link to={url} className="product-card__media" tabIndex={-1} aria-hidden="true">
        <img src={product.image_url} alt="" width="400" height="400" loading="lazy" className="product-card__image" />
      </Link>

      <div className="product-card__body">
        {product.category && <p className="product-card__category">{product.category.name}</p>}
        <h3 className="product-card__name">
          <Link to={url}>{product.name}</Link>
        </h3>
        <p className="product-card__price">{formatPrice(product.price)}</p>
        {outOfStock && <p className="product-card__stock">Out of stock</p>}

        <div className="product-card__actions">
          <button
            type="button"
            className="btn btn--primary product-card__btn"
            disabled={outOfStock}
            onClick={() => onAddToCart?.(product, 1)}
            aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
          >
            <CartIcon size={18} />
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
