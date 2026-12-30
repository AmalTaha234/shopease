import { useState } from 'react';
import { Link } from 'react-router';
import { AlertIcon, BoxIcon, CartIcon, TruckIcon } from '../../components/Icons.jsx';
import { EmptyState, ErrorMessage, Loader } from '../../components/StatusMessages.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import useServiceData from '../../hooks/useServiceData.js';
import { changeOrderStatus, getDashboard, getOrders, NEXT_STEPS } from '../../services/admin.js';
import { formatPrice } from '../../utils/format.js';
import '../Backoffice.css';

const STEP_LABELS = { packed: 'Mark packed', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel order' };
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/** Admin dashboard (new) and orders (FR-06, FR-10). */
export default function AdminDashboard() {
  useDocumentTitle('Admin dashboard');
  const [version, setVersion] = useState(0); // reload both after a status change
  const dashboard = useServiceData(() => getDashboard(), [version]);
  const orders = useServiceData(() => getOrders(), [version]);
  const reload = () => setVersion((v) => v + 1);

  return (
    <div className="backoffice">
      <header className="backoffice__head">
        <h1>Dashboard</h1>
        <p>Today's orders, what needs packing and shipping, and what is running low.</p>
      </header>

      {dashboard.status === 'loading' && <Loader label="Loading the dashboard…" />}
      {dashboard.status === 'error' && <ErrorMessage title="The dashboard could not load" text={dashboard.error.message} />}
      {dashboard.status === 'ready' && <Summary data={dashboard.data} />}

      {orders.status === 'loading' && <Loader label="Loading orders…" />}
      {orders.status === 'error' && <ErrorMessage title="Orders could not load" text="Please refresh the page." />}
      {orders.status === 'ready' && orders.data.length === 0 && <EmptyState title="No orders yet" />}
      {orders.status === 'ready' && orders.data.length > 0 && (
        <div className="backoffice__card backoffice__table-wrap">
          <table className="backoffice__table">
            <caption>Orders, newest first</caption>
            <thead>
              <tr>
                <th scope="col">Order</th><th scope="col">Date</th><th scope="col">Customer</th>
                <th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col">Next step</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => <OrderRow key={order.id} order={order} onChanged={reload} />)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Summary({ data }) {
  const count = (status) => data.ordersByStatus[status] ?? 0;
  const stats = [
    { label: 'Orders today', value: data.ordersToday, icon: CartIcon },
    { label: 'To pack', value: count('placed'), icon: BoxIcon, waiting: count('placed') > 0 },
    { label: 'To ship', value: count('packed'), icon: TruckIcon, waiting: count('packed') > 0 },
    { label: 'Revenue (not cancelled)', value: formatPrice(data.revenue), icon: null },
  ];
  return (
    <>
      <ul className="backoffice__stats" aria-label="Shop summary">
        {stats.map(({ label, value, icon: Icon, waiting }) => (
          <li key={label} className={waiting ? 'backoffice__stat backoffice__stat--waiting' : 'backoffice__stat'}>
            <span className="backoffice__stat-icon" aria-hidden="true">{Icon ? <Icon size={20} /> : '$'}</span>
            <span className="backoffice__stat-value">{value}</span>
            <span className="backoffice__stat-label">{label}</span>
          </li>
        ))}
      </ul>
      <section className="backoffice__card backoffice__panel" aria-labelledby="low-stock-title">
        <div className="backoffice__card-head">
          <h2 id="low-stock-title"><AlertIcon size={18} /> Low stock (3 or fewer)</h2>
          <Link to="/staff/stock" className="backoffice__link">Update stock</Link>
        </div>
        {data.lowStock.length === 0 ? (
          <p className="backoffice__muted">Nothing is running low.</p>
        ) : (
          <ul className="backoffice__low-list">
            {data.lowStock.map((p) => (
              <li key={p.id}>
                <span className="backoffice__count backoffice__count--low">{p.quantity} left</span>
                <span>{p.name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function OrderRow({ order, onChanged }) {
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const steps = NEXT_STEPS[order.status] ?? [];

  async function move(status) {
    if (status === 'cancelled' && !window.confirm(`Cancel order ${order.reference}? Its stock goes back on sale.`)) return;
    setSaving(true);
    setMessage(null);
    try {
      await changeOrderStatus(order.id, status);
      onChanged();
    } catch (error) {
      setMessage(error.message);
      setSaving(false);
    }
  }

  return (
    <tr>
      <td data-label="Order"><strong>{order.reference}</strong></td>
      <td data-label="Date">{dateFormat.format(new Date(order.createdAt))}</td>
      <td data-label="Customer">{order.customerName}<span className="backoffice__sub">{order.city}</span></td>
      <td data-label="Items">{order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</td>
      <td data-label="Total" className="backoffice__num">{formatPrice(order.total)}</td>
      <td data-label="Status">
        <span className={`backoffice__status backoffice__status--${order.status}`}>{order.status}</span>
      </td>
      <td data-label="Next step">
        <div className="backoffice__row-form">
          {steps.length === 0 && <span className="backoffice__muted">None</span>}
          {steps.map((step) => (
            <button key={step} type="button" disabled={saving}
              className={step === 'cancelled' ? 'btn btn--ghost btn--sm' : 'btn btn--primary btn--sm'} onClick={() => move(step)}>
              {STEP_LABELS[step]}<span className="visually-hidden"> for {order.reference}</span>
            </button>
          ))}
        </div>
        {message && <p role="status" className="backoffice__message backoffice__message--error">{message}</p>}
      </td>
    </tr>
  );
}
