import { useState } from 'react';
import { MinusIcon, PlusIcon } from './Icons.jsx';
import { clampQuantity } from '../utils/stock.js';
import './QuantityStepper.css';

/**
 * −  [ 1 ]  +   quantity control.
 * The value always stays between 1 and `max`. Typed values are corrected when you leave the box.
 */
export default function QuantityStepper({ id, value, max, onChange, disabled = false }) {
  const [draft, setDraft] = useState(null); // what the user is typing, before it is checked

  const commit = (next) => {
    setDraft(null);
    onChange(clampQuantity(next, max));
  };

  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper__btn"
        onClick={() => commit(value - 1)}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
      >
        <MinusIcon size={18} />
      </button>
      <input
        id={id}
        className="stepper__input"
        type="number"
        inputMode="numeric"
        min="1"
        max={max}
        value={draft ?? value}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => draft !== null && commit(draft)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
      <button
        type="button"
        className="stepper__btn"
        onClick={() => commit(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon size={18} />
      </button>
    </div>
  );
}
