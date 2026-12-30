import { Link, useParams } from 'react-router';
import { maskEmail } from '../utils/mask.js';
import CheckoutSteps from '../components/CheckoutSteps.jsx';
import SummaryItems from '../components/SummaryItems.jsx';
import OrderTotals from '../components/OrderTotals.jsx';
import { EmptyState, ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { AlertIcon, ArrowRightIcon, CheckIcon, InfoIcon } from '../components/Icons.jsx';
import useServiceData from '../hooks/useServiceData.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getOrder, getOrderAccess } from '../services/orders.js';
import './Confirmation.css';

/**
 * Order confirmation page (FR-06).
 * The order is only shown to the browser that placed it: it needs the secret token
 * saved at checkout (never in the URL), so guessing a reference shows nothing.
 */
export default function Confirmation() {
  useDocumentTitle('Order confirmation');
  const { reference } = useParams();
  const { status, data: order } = useServiceData(() => getOrder(reference, getOrderAccess(reference)), [reference]);

  if (status === 'loading') return <Loader label="Loading your order…" />;

  if (status === 'error') {
    return (
      <div className="container page-section">
        <ErrorMessage text="We couldn’t load your order summary. Please refresh the page." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container page-section">
        <EmptyState
          icon={AlertIcon}
          headingLevel={1}
          title="Order summary not available"
          text="We can only show an order summary in the browser tab where the order was placed."
        >
          <Link to="/products" className="btn btn--primary">
            Continue Shopping
          </Link>
        </EmptyState>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <CheckoutSteps current={3} />

      <div className="container confirmation">
        <section className="panel confirmation__hero" aria-labelledby="confirmation-heading">
          <div className="confirmation__check" aria-hidden="true">
            <CheckIcon size={36} />
          </div>
          <h1 id="confirmation-heading" className="confirmation__title">
            Thank you, {order.customer.fullName.split(' ')[0]}!
          </h1>
          <p className="confirmation__text">Your order has been placed successfully.</p>

          <div className="confirmation__reference">
            <span>Order reference</span>
            <strong>{order.reference}</strong>
          </div>

          <p className="confirmation__simulated">
            <InfoIcon size={18} /> This is a simulated order for learning purposes — no payment was taken and nothing will be delivered.
          </p>
        </section>

        <section className="panel confirmation__summary" aria-labelledby="confirmation-summary">
          <h2 id="confirmation-summary" className="panel__title panel__title--bar">
            Order Summary
          </h2>
          <SummaryItems items={order.items.map((item) => ({ key: item.productId, ...item }))} />
          <div className="confirmation__totals">
            <OrderTotals subtotal={order.subtotal} shipping={order.shipping} total={order.total} itemCount={itemCount} />
          </div>

          <div className="confirmation__delivery">
            <p className="confirmation__delivery-title">Delivery details (fictional)</p>
            <p>{order.customer.fullName}</p>
            <p>
              {order.customer.address}, {order.customer.city}
            </p>
            <p>{maskEmail(order.customer.email)}</p>
          </div>
        </section>

        <div className="confirmation__actions">
          <Link to="/products" className="btn btn--primary btn--lg">
            Continue Shopping <ArrowRightIcon size={20} />
          </Link>
        </div>
      </div>
    </>
  );
}
