import { useState } from 'react';
import SearchBox from '../../components/BackofficeSearch.jsx';
import { EmptyState, ErrorMessage, Loader } from '../../components/StatusMessages.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import useServiceData from '../../hooks/useServiceData.js';
import { getStockList, saveStock } from '../../services/staff.js';
import '../Backoffice.css';

/** Staff stock page (FR-07): one number per product, saved through set_stock. Works on a phone. */
export default function StaffStock() {
  useDocumentTitle('Stock');
  const { status, data } = useServiceData(() => getStockList(), []);

  const [search, setSearch] = useState('');
  const shown = status === 'ready'
    ? data.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    : [];

  return (
    <div className="backoffice">
      <header className="backoffice__head">
        <h1>Stock</h1>
        <p>Count what is on the shelf, type the new number and save. Works on a phone.</p>
      </header>
      {status === 'loading' && <Loader label="Loading stock…" />}
      {status === 'error' && <ErrorMessage title="Stock could not load" text="Please refresh the page." />}
      {status === 'ready' && data.length === 0 && <EmptyState title="No products on sale" />}
      {status === 'ready' && data.length > 0 && (
        <div className="backoffice__card backoffice__table-wrap">
          <SearchBox value={search} onChange={setSearch} label="Search products" />
          <table className="backoffice__table">
            <caption>Products on sale ({data.length})</caption>
            <thead>
              <tr><th scope="col">Product</th><th scope="col">Stock now</th><th scope="col">New stock</th></tr>
            </thead>
            <tbody>
              {shown.map((product) => <StockRow key={product.id} product={product} />)}
            </tbody>
          </table>
          {shown.length === 0 && <p className="backoffice__muted backoffice__none">No product matches “{search}”.</p>}
        </div>
      )}
    </div>
  );
}

function StockRow({ product }) {
  const [stock, setStock] = useState(product.stock);
  const [value, setValue] = useState(String(product.stock));
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const saved = await saveStock(product.id, value);
      setStock(saved);
      setMessage({ ok: true, text: `Saved: ${saved} in stock.` });
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  const inputId = `stock-${product.id}`;
  return (
    <tr>
      <td data-label="Product">
        <span className="backoffice__product">
          {product.imageUrl && <img src={product.imageUrl} alt="" width="40" height="40" />}
          {product.name}
        </span>
      </td>
      <td data-label="Stock now">
        <span className={stock <= 3 ? 'backoffice__count backoffice__count--low' : 'backoffice__count'}>{stock}</span>
      </td>
      <td data-label="New stock">
        <form className="backoffice__row-form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor={inputId}>New stock for {product.name}</label>
          <input id={inputId} className="backoffice__number" type="number" inputMode="numeric" min="0" max="9999"
            step="1" value={value} onChange={(e) => setValue(e.target.value)} />
          <button type="submit" className={value !== String(stock) ? 'btn btn--primary btn--sm' : 'btn btn--ghost btn--sm'} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}<span className="visually-hidden"> stock for {product.name}</span>
          </button>
        </form>
        {message && (
          <p role="status" className={`backoffice__message${message.ok ? '' : ' backoffice__message--error'}`}>{message.text}</p>
        )}
      </td>
    </tr>
  );
}
