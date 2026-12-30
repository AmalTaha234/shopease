import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import HeroBanner from '../components/HeroBanner.jsx';
import CartItem from '../components/CartItem.jsx';
import OrderTotals from '../components/OrderTotals.jsx';
import { EmptyState, ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, BagIcon, LockIcon } from '../components/Icons.jsx';
import useCart from '../hooks/useCart.js';
import useCartLines from '../hooks/useCartLines.js';
import useToast from '../hooks/useToast.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import './Cart.css';

/** Shopping cart page (FR-04). */
export default function Cart() {
  useDocumentTitle('Shopping Cart');
  const navigate = useNavigate();
  const { items, itemCount, updateQuantity, removeFromCart } = useCart();
  const { lines, totals, hasIssues, status } = useCartLines();
  const { showToast } = useToast();

  // If stock went down since the item was added, reduce the quantity automatically.
  useEffect(() => {
    const tooMany = lines.filter((line) => line.issue === 'over-limit');
    tooMany.forEach((line) => updateQuantity(line.productId, line.maxQuantity, line.product.stock));
    if (tooMany.length > 0) showToast('Some quantities were reduced to match the available stock.');
  }, [lines, updateQuantity, showToast]);

  function handleRemove(line) {
    removeFromCart(line.productId);
    showToast(line.product ? `${line.product.name} was removed from your cart.` : 'The unavailable item was removed.');
  }

  const hero = <HeroBanner title="Shopping" highlight="Cart" subtitle="Review your items and proceed to checkout." />;

  if (items.length === 0) {
    return (
      <>
        {hero}
        <div className="container page-section">
          <EmptyState icon={BagIcon} title="Your cart is empty" text="Looks like you haven’t added anything yet. Let’s find something you’ll love!">
            <Link to="/products" className="btn btn--primary">
              Start Shopping <ArrowRightIcon size={18} />
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      {hero}
      <div className="container cart-page">
        <section aria-labelledby="cart-heading">
          <h2 id="cart-heading" className="section-title">
            Your Cart <span className="cart-page__count">({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
          </h2>

          {status === 'error' && <ErrorMessage text="We couldn’t load your cart items. Please refresh the page." />}
          {status === 'loading' && <Loader label="Loading your cart…" />}
          {status === 'ready' && (
            <div className="cart-table">
              <div className="cart-table__head" aria-hidden="true">
                <span>Product</span>
                <span>Price</span>
                <span>Quantity</span>
                <span>Subtotal</span>
                <span />
              </div>
              <ul className="cart-table__list">
                {lines.map((line) => (
                  <CartItem
                    key={line.productId}
                    line={line}
                    onQuantityChange={(l, quantity) => updateQuantity(l.productId, quantity, l.product.stock)}
                    onRemove={handleRemove}
                  />
                ))}
              </ul>
            </div>
          )}

          <Link to="/products" className="btn btn--outline cart-page__continue">
            <ArrowLeftIcon size={18} /> Continue Shopping
          </Link>
        </section>

        <aside className="panel cart-summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="panel__title panel__title--bar">
            Order Summary
          </h2>
          <OrderTotals {...totals} showFreeShippingHint />

          {hasIssues && status === 'ready' && (
            <p className="cart-summary__warning" role="alert">
              <AlertIcon size={18} /> Please remove unavailable items before checking out.
            </p>
          )}

          <button
            type="button"
            className="btn btn--accent btn--lg cart-summary__checkout"
            disabled={hasIssues || status !== 'ready'}
            onClick={() => navigate('/checkout')}
          >
            <LockIcon size={20} /> Proceed to Checkout <ArrowRightIcon size={20} />
          </button>
          <p className="cart-summary__note">Simulated checkout — no real payment is taken.</p>
        </aside>
      </div>
    </>
  );
}
