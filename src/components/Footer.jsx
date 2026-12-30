import { Link } from 'react-router';
import Logo from './Logo.jsx';
import { InfoIcon } from './Icons.jsx';
import './Footer.css';

// Help/About pages are outside the MVP, so they are shown as plain text (no broken links).
const helpTopics = ['FAQs', 'Shipping & Delivery', 'Returns & Refunds', 'Contact Us'];
const aboutTopics = ['About ShopEase', 'Terms & Conditions', 'Privacy Policy'];

/** Site footer: brand, shop links, info topics and the "demo store" notice. */
export default function Footer({ categories = [] }) {
  const year = new Date().getFullYear(); // always the current year

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo />
          <p className="footer__tagline">Your go-to shop for fashion and lifestyle accessories.</p>
        </div>

        <nav aria-label="Shop">
          <h2 className="footer__heading">Shop</h2>
          <ul className="footer__list">
            <li>
              <Link to="/products">All Products</Link>
            </li>
            {categories.slice(0, 4).map((c) => (
              <li key={c.id}>
                <Link to={`/products?category=${c.slug}`}>{c.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/staff/sign-in">Staff sign-in</Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="footer__heading">Help</h2>
          <ul className="footer__list footer__list--plain">
            {helpTopics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer__heading">About</h2>
          <ul className="footer__list footer__list--plain">
            {aboutTopics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="footer__notice">
          <InfoIcon size={22} />
          <p>
            <strong>Demo store.</strong> ShopEase is a fictional learning project. No real payments, orders or
            deliveries take place.
          </p>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>© {year} ShopEase. All rights reserved.</p>
      </div>
    </footer>
  );
}
