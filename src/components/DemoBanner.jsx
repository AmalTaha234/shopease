import { InfoIcon } from './Icons.jsx';
import './DemoBanner.css';

/** Thin strip at the very top of every page that makes clear this is not a real shop. */
export default function DemoBanner() {
  return (
    <div className="demo-banner">
      <div className="container demo-banner__inner">
        <InfoIcon size={16} />
        <p>
          <strong>Educational demo store.</strong> Products are fictional, orders are simulated and no real payments are taken.
        </p>
      </div>
    </div>
  );
}
