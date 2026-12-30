import { Link } from 'react-router';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import './NotFound.css';

/** Shown for any URL that doesn't match a page. */
export default function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <section className="container not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">Page not found</h1>
      <p className="not-found__text">Sorry, we couldn’t find the page you were looking for.</p>
      <div className="not-found__actions">
        <Link to="/" className="btn btn--primary">
          Go to Home
        </Link>
        <Link to="/products" className="btn btn--outline">
          Browse products
        </Link>
      </div>
    </section>
  );
}
