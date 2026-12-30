import { Link } from 'react-router';
import { ArrowRightIcon } from './Icons.jsx';
import './PromoBanner.css';

/**
 * Promotional banner on the Home page (visual only).
 * The design's "Up to 30% OFF" text was replaced: discounts are outside the MVP,
 * so the banner promotes new arrivals instead of a sale that doesn't exist.
 */
export default function PromoBanner() {
  return (
    <section className="container page-section" aria-label="New arrivals">
      <div className="promo">
        <div className="promo__content">
          <p className="promo__eyebrow">Just Landed</p>
          <h2 className="promo__title">
            New Season <span className="promo__highlight">Collection</span>
          </h2>
          <p className="promo__text">Fresh fashion & lifestyle accessories, added this month.</p>
          <Link to="/products?sort=newest" className="btn btn--accent promo__btn">
            Shop New Arrivals <ArrowRightIcon size={18} />
          </Link>
        </div>
        <div className="promo__visual" aria-hidden="true">
          <img src="/images/products/canvas-tote-bag.svg" alt="" width="400" height="400" loading="lazy" decoding="async" className="promo__img promo__img--back" />
          <img src="/images/products/trendy-handbag.svg" alt="" width="400" height="400" loading="lazy" decoding="async" className="promo__img promo__img--front" />
        </div>
      </div>
    </section>
  );
}
