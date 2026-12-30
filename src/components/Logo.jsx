import { Link } from 'react-router';
import './Logo.css';

/** The ShopEase logo: shopping-bag mark + two-colour wordmark. Links to the Home page. */
export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="ShopEase home">
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M11 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="var(--color-accent)" strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M6 11h20l-1.6 16.2A2 2 0 0 1 22.4 29H9.6a2 2 0 0 1-2-1.8z"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo__text" aria-hidden="true">
        <span className="logo__shop">Shop</span>
        <span className="logo__ease">Ease</span>
      </span>
    </Link>
  );
}
