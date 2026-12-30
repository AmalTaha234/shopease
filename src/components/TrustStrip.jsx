import { BoxIcon, ShieldIcon, TruckIcon } from './Icons.jsx';
import './TrustStrip.css';

// Wording reflects that ShopEase is a demo store (no real deliveries or payments).
const items = [
  { Icon: TruckIcon, title: 'Fast Delivery', text: 'Free shipping on orders of $75 or more.' },
  { Icon: ShieldIcon, title: 'Secure Checkout', text: 'Simulated checkout — no real payment needed.' },
  { Icon: BoxIcon, title: 'Easy Returns', text: 'A friendly 7-day returns promise (demo store).' },
];

/** The three "trust" messages shown above the footer. */
export default function TrustStrip() {
  return (
    <section className="container" aria-label="Why shop with us">
      <ul className="trust">
        {items.map((item) => (
          <li key={item.title} className="trust__item">
            <item.Icon size={32} className="trust__icon" />
            <div>
              <p className="trust__title">{item.title}</p>
              <p className="trust__text">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
