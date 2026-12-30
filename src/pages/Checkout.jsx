import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import HeroBanner from '../components/HeroBanner.jsx';
import CheckoutSteps from '../components/CheckoutSteps.jsx';
import FormField from '../components/FormField.jsx';
import SummaryItems from '../components/SummaryItems.jsx';
import OrderTotals from '../components/OrderTotals.jsx';
import { EmptyState, ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { AlertIcon, ArrowRightIcon, BagIcon, InfoIcon, MapPinIcon, UserIcon } from '../components/Icons.jsx';
import useCart from '../hooks/useCart.js';
import useCartLines from '../hooks/useCartLines.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { EXAMPLE_CUSTOMER, validateCheckoutForm } from '../utils/checkout.js';
import { CheckoutError, placeOrder, rememberOrderAccess } from '../services/orders.js';
import { createId } from '../utils/id.js';
import './Checkout.css';

const FIELD_ORDER = ['fullName', 'email', 'address', 'city'];

/** Checkout page (FR-05): fictional details, read-only summary and a SIMULATED order. */
export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const { lines, totals, hasIssues, status } = useCartLines();

  const [values, setValues] = useState(EXAMPLE_CUSTOMER);
  const [showErrors, setShowErrors] = useState(false); // errors appear after the first "Place Order"
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const submittingRef = useRef(false); // blocks a second click even before React re-renders
  const requestIdRef = useRef(null); // one id per order attempt → the order service never duplicates it

  // A changed cart is a new order attempt, so it gets a new request id
  const cartKey = items.map((i) => `${i.productId}x${i.quantity}`).join(',');
  useEffect(() => {
    requestIdRef.current = null;
  }, [cartKey]);

  const errors = showErrors ? validateCheckoutForm(values) : {};
  const errorCount = Object.keys(errors).length;

  function handleChange(event) {
    setValues((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submittingRef.current) return; // already sending — ignore repeated clicks

    setShowErrors(true);
    setSubmitError(null);
    const formErrors = validateCheckoutForm(values);
    if (Object.keys(formErrors).length > 0) {
      // Move keyboard focus to the first field that needs fixing
      document.getElementById(FIELD_ORDER.find((name) => formErrors[name]))?.focus();
      return;
    }
    if (hasIssues) {
      setSubmitError('Some items in your cart are no longer available. Please edit your cart.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    requestIdRef.current ??= createId();

    try {
      const { reference, accessToken } = await placeOrder({
        items,
        customer: values,
        requestId: requestIdRef.current,
        simulateFailure,
      });
      rememberOrderAccess(reference, accessToken);
      navigate(`/order/${reference}`, { replace: true });
      clearCart(); // only AFTER the order was placed successfully
    } catch (error) {
      // The cart is NOT cleared, so the customer can simply try again.
      // Only our own friendly messages are shown — never raw technical error text.
      setSubmitError(error instanceof CheckoutError ? error.message : 'Something went wrong. Your cart is safe — please try again.');
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const hero = (
    <HeroBanner
      title="Checkout"
      subtitle="Complete your order and get your favourite fashion and lifestyle accessories from ShopEase."
    />
  );

  if (items.length === 0 && !submitting) {
    return (
      <>
        {hero}
        <div className="container page-section">
          <EmptyState icon={BagIcon} title="Your cart is empty" text="Add some products to your cart before checking out.">
            <Link to="/products" className="btn btn--primary">
              Browse products <ArrowRightIcon size={18} />
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      {hero}
      <CheckoutSteps current={2} />

      <form className="container checkout" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        <div className="checkout__forms">
          {errorCount > 0 && (
            <div className="checkout__error-summary" role="alert">
              <AlertIcon size={20} />
              <p>
                Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} below to place your order.
              </p>
            </div>
          )}

          <p className="checkout__fictional">
            <InfoIcon size={18} />
            <span>
              This is a demo store — please use <strong>made-up details only</strong>. Example details are filled in for you.
            </span>
          </p>

          <fieldset className="panel checkout__section" disabled={submitting}>
            <legend className="visually-hidden">Customer information</legend>
            <div className="checkout__section-head" aria-hidden="true">
              <span className="checkout__section-icon">
                <UserIcon size={22} />
              </span>
              <div>
                <p className="checkout__section-title">Customer Information</p>
                <p className="checkout__section-text">How we’d contact you about your order.</p>
              </div>
            </div>
            <div className="checkout__grid">
              <FormField id="fullName" label="Full Name" required autoComplete="off" maxLength={80} value={values.fullName} onChange={handleChange} error={errors.fullName} />
              <FormField id="email" label="Email Address" type="email" required autoComplete="off" maxLength={120} value={values.email} onChange={handleChange} error={errors.email} />
            </div>
          </fieldset>

          <fieldset className="panel checkout__section" disabled={submitting}>
            <legend className="visually-hidden">Delivery address</legend>
            <div className="checkout__section-head" aria-hidden="true">
              <span className="checkout__section-icon">
                <MapPinIcon size={22} />
              </span>
              <div>
                <p className="checkout__section-title">Delivery Address</p>
                <p className="checkout__section-text">Where should we (pretend to) deliver your order?</p>
              </div>
            </div>
            <div className="checkout__grid">
              <div className="checkout__wide">
                <FormField id="address" label="Address" required autoComplete="off" maxLength={120} value={values.address} onChange={handleChange} error={errors.address} />
              </div>
              <FormField id="city" label="City" required autoComplete="off" maxLength={60} value={values.city} onChange={handleChange} error={errors.city} />
            </div>
          </fieldset>

          <div className="panel checkout__payment">
            <p className="checkout__section-title">Payment</p>
            <p className="checkout__simulated">
              <InfoIcon size={18} /> <span><strong>Simulated order:</strong> no payment details are needed and no money is taken.</span>
            </p>
          </div>

          {/* Developer testing helper — only shown with `npm run dev`, never on the live website */}
          {import.meta.env.DEV && (
            <label className="checkout__test-tool">
              <input type="checkbox" checked={simulateFailure} onChange={(e) => setSimulateFailure(e.target.checked)} disabled={submitting} />
              <span>
                <strong>Testing tool (development only):</strong> simulate a failed checkout (network error)
              </span>
            </label>
          )}
        </div>

        <aside className="panel checkout__summary" aria-labelledby="checkout-summary-heading">
          <div className="checkout__summary-head">
            <h2 id="checkout-summary-heading" className="panel__title panel__title--bar">
              Order Summary
            </h2>
            <Link to="/cart" className="section-link">
              Edit cart
            </Link>
          </div>

          {status === 'loading' && <Loader label="Loading your items…" />}
          {status === 'error' && <ErrorMessage text="We couldn’t load your cart items. Please refresh the page." />}
          {status === 'ready' && (
            <>
              <SummaryItems
                items={lines
                  .filter((line) => line.product)
                  .map((line) => ({
                    key: line.productId,
                    name: line.product.name,
                    imageUrl: line.product.image_url,
                    quantity: line.quantity,
                    unitPrice: line.unitPrice,
                    lineTotal: line.lineTotal,
                  }))}
              />
              <div className="checkout__totals">
                <OrderTotals {...totals} />
              </div>
            </>
          )}

          {submitError && (
            <div className="checkout__submit-error">
              <ErrorMessage title="Your order wasn’t placed" text={submitError} />
            </div>
          )}

          <button type="submit" className="btn btn--accent btn--lg checkout__place" disabled={submitting || status !== 'ready'}>
            {submitting ? (
              <>
                <span className="checkout__spinner" aria-hidden="true" /> Placing order…
              </>
            ) : (
              <>
                <BagIcon size={20} /> Place Order <ArrowRightIcon size={20} />
              </>
            )}
          </button>
          <p className="checkout__note">Orders are simulated for learning purposes only. No real payments, charges or deliveries.</p>
        </aside>
      </form>
    </>
  );
}
