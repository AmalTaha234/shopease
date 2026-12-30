import { useState } from 'react';
import { FilterIcon } from './Icons.jsx';
import { validatePriceRange } from '../utils/catalog.js';
import './CatalogFilters.css';

/**
 * The filter panel on the catalog page: category choice and price range.
 * It doesn't filter anything itself — it tells the page what changed, and the page updates the URL.
 */
export default function CatalogFilters({ categories, counts = {}, selectedCategory, min, max, onCategoryChange, onPriceChange }) {
  return (
    <div className="filters">
      <h2 className="filters__header">
        <FilterIcon size={20} /> Filters
      </h2>

      <fieldset className="filters__group">
        <legend className="filters__legend">Categories</legend>
        <label className="filters__option">
          <input
            type="radio"
            name="category"
            checked={!selectedCategory}
            onChange={() => onCategoryChange(null)}
          />
          <span>All Categories</span>
          <span className="filters__count">({counts.all ?? 0})</span>
        </label>
        {categories.map((c) => (
          <label key={c.slug} className="filters__option">
            <input
              type="radio"
              name="category"
              checked={selectedCategory === c.slug}
              onChange={() => onCategoryChange(c.slug)}
            />
            <span>{c.name}</span>
            <span className="filters__count">({counts[c.slug] ?? 0})</span>
          </label>
        ))}
      </fieldset>

      {/* `key` resets the typed values whenever the price in the URL changes (e.g. after "Clear All") */}
      <PriceFilter key={`${min}-${max}`} min={min} max={max} onApply={onPriceChange} />
    </div>
  );
}

function PriceFilter({ min, max, onApply }) {
  const [minText, setMinText] = useState(min ?? '');
  const [maxText, setMaxText] = useState(max ?? '');
  const [error, setError] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const result = validatePriceRange(minText, maxText);
    setError(result.error);
    if (!result.error) onApply(result.min, result.max);
  }

  return (
    <form className="filters__group" onSubmit={handleSubmit} noValidate>
      <fieldset className="filters__fieldset">
        <legend className="filters__legend">Price Range</legend>
        <div className="price-range">
          <label className="price-range__field">
            <span className="price-range__label">Min ($)</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0"
              value={minText}
              onChange={(e) => setMinText(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'price-error' : undefined}
            />
          </label>
          <span className="price-range__dash" aria-hidden="true">
            –
          </span>
          <label className="price-range__field">
            <span className="price-range__label">Max ($)</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="Any"
              value={maxText}
              onChange={(e) => setMaxText(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'price-error' : undefined}
            />
          </label>
        </div>
        {error && (
          <p id="price-error" className="filters__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--outline filters__apply">
          Apply price
        </button>
      </fieldset>
    </form>
  );
}
