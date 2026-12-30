import { useState } from 'react';
import SearchBox from '../../components/BackofficeSearch.jsx';
import { EmptyState, ErrorMessage, Loader } from '../../components/StatusMessages.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import useServiceData from '../../hooks/useServiceData.js';
import { getAllProducts, updateProduct } from '../../services/admin.js';
import { formatPrice } from '../../utils/format.js';
import '../Backoffice.css';

/** Admin products (FR-05): change a price, hide or show a product. Hidden products leave the shop at once. */
export default function AdminProducts() {
  useDocumentTitle('Products');
  const { status, data } = useServiceData(() => getAllProducts(), []);

  const [search, setSearch] = useState('');
  const shown = status === 'ready'
    ? data.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    : [];

  return (
    <div className="backoffice">
      <header className="backoffice__head">
        <h1>Products</h1>
        <p>Change a price, or hide a product. A hidden product leaves the shop at once.</p>
      </header>
      {status === 'loading' && <Loader label="Loading products…" />}
      {status === 'error' && <ErrorMessage title="Products could not load" text="Please refresh the page." />}
      {status === 'ready' && data.length === 0 && <EmptyState title="No products yet" />}
      {status === 'ready' && data.length > 0 && (
        <div className="backoffice__card backoffice__table-wrap">
          <SearchBox value={search} onChange={setSearch} label="Search products" />
          <table className="backoffice__table">
            <caption>All products ({data.length}), hidden ones included</caption>
            <thead>
              <tr><th scope="col">Product</th><th scope="col">Stock</th><th scope="col">Price</th><th scope="col">On sale</th></tr>
            </thead>
            <tbody>
              {shown.map((product) => <ProductRow key={product.id} product={product} />)}
            </tbody>
          </table>
          {shown.length === 0 && <p className="backoffice__muted backoffice__none">No product matches “{search}”.</p>}
        </div>
      )}
    </div>
  );
}

function ProductRow({ product }) {
  const [saved, setSaved] = useState(product);
  const [price, setPrice] = useState(product.price.toFixed(2));
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save(changes, done) {
    setSaving(true);
    setMessage(null);
    try {
      const result = await updateProduct(product.id, changes);
      setSaved((s) => ({ ...s, ...result }));
      setPrice(result.price.toFixed(2));
      setMessage({ ok: true, text: done(result) });
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  const priceId = `price-${product.id}`;
  return (
    <tr>
      <td data-label="Product"><strong className="backoffice__name">{product.name}</strong></td>
      <td data-label="Stock"><span className={saved.stock <= 3 ? 'backoffice__count backoffice__count--low' : 'backoffice__count'}>{saved.stock}</span></td>
      <td data-label="Price">
        <form className="backoffice__row-form"
          onSubmit={(e) => { e.preventDefault(); save({ price }, (r) => `Price saved: ${formatPrice(r.price)}.`); }}>
          <label className="visually-hidden" htmlFor={priceId}>Price in dollars for {product.name}</label>
          <span className="backoffice__money">
            <span aria-hidden="true">$</span>
            <input id={priceId} className="backoffice__number" inputMode="decimal" value={price}
              onChange={(e) => setPrice(e.target.value)} />
          </span>
          <button type="submit" className={price !== saved.price.toFixed(2) ? 'btn btn--primary btn--sm' : 'btn btn--ghost btn--sm'} disabled={saving}>
            Save<span className="visually-hidden"> price for {product.name}</span>
          </button>
        </form>
      </td>
      <td data-label="On sale">
        <div className="backoffice__row-form">
        <span className={saved.isActive ? 'backoffice__status backoffice__status--delivered' : 'backoffice__status backoffice__status--cancelled'}>
          {saved.isActive ? 'On sale' : 'Hidden'}
        </span>
        <button type="button" className="btn btn--ghost btn--sm" disabled={saving}
          onClick={() => save({ isActive: !saved.isActive }, (r) => (r.isActive ? 'Back on sale.' : 'Hidden from the shop.'))}>
          {saved.isActive ? 'Hide' : 'Show'}<span className="visually-hidden"> {product.name}</span>
        </button>
        </div>
        {message && (
          <p role="status" className={`backoffice__message${message.ok ? '' : ' backoffice__message--error'}`}>{message.text}</p>
        )}
      </td>
    </tr>
  );
}
