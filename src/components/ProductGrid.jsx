import ProductCard from './ProductCard.jsx';
import './ProductGrid.css';

/**
 * A responsive grid of product cards. Columns adjust automatically to the screen width.
 * `minCardWidth` sets how narrow a card may get before the grid uses fewer columns.
 */
export default function ProductGrid({ products, onAddToCart, minCardWidth = '200px', className = '' }) {
  return (
    <ul className={`product-grid ${className}`} style={{ '--card-min': minCardWidth }}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  );
}
