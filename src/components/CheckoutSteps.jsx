import { Link } from 'react-router';
import { CheckIcon } from './Icons.jsx';
import './CheckoutSteps.css';

const steps = [
  { label: 'Cart', to: '/cart' },
  { label: 'Checkout', to: null },
  { label: 'Confirmation', to: null },
];

/** Progress indicator: ✓ Cart —— ② Checkout —— ③ Confirmation. `current` is 1, 2 or 3. */
export default function CheckoutSteps({ current }) {
  return (
    <nav className="container steps-nav" aria-label="Checkout progress">
      <ol className="steps">
        {steps.map((step, index) => {
          const number = index + 1;
          const state = number < current ? 'done' : number === current ? 'current' : 'upcoming';
          const content = (
            <>
              <span className="steps__circle" aria-hidden="true">
                {state === 'done' ? <CheckIcon size={18} /> : number}
              </span>
              <span className="steps__label">
                {step.label}
                <span className="visually-hidden">{state === 'done' ? ' (completed)' : state === 'current' ? ' (current step)' : ''}</span>
              </span>
            </>
          );
          return (
            <li key={step.label} className={`steps__item steps__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              {state === 'done' && step.to && current < 3 ? (
                <Link to={step.to} className="steps__link">
                  {content}
                </Link>
              ) : (
                <span className="steps__link">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
