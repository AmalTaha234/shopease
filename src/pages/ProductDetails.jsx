import { useState } from 'react';
import { Link, useParams } from 'react-router';
import ProductGrid from '../components/ProductGrid.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { EmptyState, ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { AlertIcon, ArrowRightIcon, CartIcon, HomeIcon } from '../components/Icons.jsx';
import { getProductById, getRelatedProducts } from '../services/products.js';
import { formatPrice } from '../utils/format.js';
import { getStockStatus, maxQuantity } from '../utils/stock.js';
import useServiceData from '../hooks/useServiceData.js';
import useAddToCart from '../hooks/useAddToCart.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import './ProductDetails.css';

/** Product details page (FR-03). Loads the product from the id in the URL, e.g. /products/5 */
export default function ProductDetails() {
  const { id } = useParams();
  const { status, data: product } = useServiceData(() => getProductById(id), [id]);

  if (status === 'error') {
    return (
      <div className="container page-section">
        <ErrorMessage text="We couldn’t load this product. Please refresh the page." />
      </div>
    );
  }

  // Show the spinner until the product for THIS id has loaded
  if (status === 'loading' && String(product?.id) !== String(id)) {
    return <Loader label="Loading product…" />;
  }

  if (!product) return <ProductNotFound />;

  // `key` gives each product a fresh quantity (back to 1) when moving between products
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  useDocumentTitle(product.name);
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();
  const related = useServiceData(() => getRelatedProducts(product), [product.id]);

  const stock = getStockStatus(product.stock);
  const max = maxQuantity(product.stock);
  const categoryUrl = `/products?category=${product.category.slug}`;

  return (
    <>
      <nav className="container breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">
              <HomeIcon size={16} /> Home
            </Link>
          </li>
          <li>
            <Link to={categoryUrl}>{product.category.name}</Link>
          </li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <article className="container details">
        <div className="details__media">
          <img src={product.image_url} alt={product.name} width="400" height="400" className="details__image" />
        </div>

        <div className="details__info">
          <Link to={categoryUrl} className="details__category">
            {product.category.name}
          </Link>
          <h1 className="details__name">{product.name}</h1>
          <p className="details__price">{formatPrice(product.price)}</p>
          <p className={`stock stock--${stock.tone}`}>{stock.label}</p>
          <p className="details__description">{product.description}</p>

          <div className="details__buy">
            {stock.available ? (
              <>
                <div className="details__qty">
                  <label htmlFor="quantity" className="details__qty-label">
                    Quantity:
                  </label>
                  <QuantityStepper id="quantity" value={quantity} max={max} onChange={setQuantity} />
                  <span className="details__qty-hint">Max {max} per order</span>
                </div>
                <button type="button" className="btn btn--primary details__add" onClick={() => addToCart(product, quantity)}>
                  <CartIcon size={22} /> Add to Cart
                </button>
              </>
            ) : (
              <>
                <p className="details__unavailable">
                  <AlertIcon size={20} /> This product is currently out of stock and can’t be ordered.
                </p>
                <button type="button" className="btn btn--primary details__add" disabled>
                  <CartIcon size={22} /> Out of Stock
                </button>
              </>
            )}
          </div>
        </div>
      </article>

      {related.data?.length > 0 && (
        <section className="container page-section related" aria-labelledby="related-heading">
          <div className="section-header">
            <h2 id="related-heading" className="section-title">
              Related Products
            </h2>
            <Link to={categoryUrl} className="section-link">
              View All <ArrowRightIcon size={16} />
            </Link>
          </div>
          <ProductGrid products={related.data} onAddToCart={addToCart} minCardWidth="200px" />
        </section>
      )}
    </>
  );
}

function ProductNotFound() {
  useDocumentTitle('Product not found');
  return (
    <div className="container page-section">
      <EmptyState
        icon={AlertIcon}
        headingLevel={1}
        title="Product not available"
        text="This product doesn’t exist or is no longer available in our store."
      >
        <Link to="/products" className="btn btn--primary">
          Browse all products
        </Link>
        <Link to="/" className="btn btn--outline">
          Go to Home
        </Link>
      </EmptyState>
    </div>
  );
}
