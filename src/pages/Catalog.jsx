import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import HeroBanner from '../components/HeroBanner.jsx';
import CatalogFilters from '../components/CatalogFilters.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { CloseIcon, FilterIcon } from '../components/Icons.jsx';
import { getCatalog, getCategories } from '../services/products.js';
import { parseCatalogParams, SORT_OPTIONS, DEFAULT_SORT } from '../utils/catalog.js';
import { formatPrice } from '../utils/format.js';
import useServiceData from '../hooks/useServiceData.js';
import useAddToCart from '../hooks/useAddToCart.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import './Catalog.css';

function priceLabel(min, max) {
  if (min !== null && max !== null) return `${formatPrice(min)} – ${formatPrice(max)}`;
  if (min !== null) return `From ${formatPrice(min)}`;
  return `Up to ${formatPrice(max)}`;
}

/**
 * Catalog page (FR-02). All filter settings live in the URL
 * (e.g. /products?category=bags&sort=price-asc), so they survive a page refresh
 * and can be shared as a link.
 */
export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const params = parseCatalogParams(searchParams);
  const addToCart = useAddToCart();

  const categoriesState = useServiceData(getCategories, []);
  const catalog = useServiceData(() => getCatalog(params), [searchParams.toString()]);

  const categories = categoriesState.data ?? [];
  const activeCategory = categories.find((c) => c.slug === params.category) ?? null;
  const result = catalog.data;
  useDocumentTitle(activeCategory ? activeCategory.name : 'All Products');

  /** Change some URL settings. Changing a filter goes back to page 1. */
  function updateParams(changes, { resetPage = true } = {}) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage) next.delete('page');
    setSearchParams(next);
  }

  function clearAll() {
    const next = new URLSearchParams();
    if (params.sort !== DEFAULT_SORT) next.set('sort', params.sort); // keep the chosen sort order
    setSearchParams(next);
  }

  function goToPage(page) {
    updateParams({ page: page > 1 ? page : null }, { resetPage: false });
    document.getElementById('results')?.scrollIntoView({ block: 'start' });
  }

  // Removable "chips" for every active filter
  const chips = [];
  if (params.q) chips.push({ key: 'q', label: `Search: “${params.q}”`, remove: () => updateParams({ q: null }) });
  if (activeCategory) chips.push({ key: 'category', label: activeCategory.name, remove: () => updateParams({ category: null }) });
  if (params.min !== null || params.max !== null) {
    chips.push({ key: 'price', label: priceLabel(params.min, params.max), remove: () => updateParams({ min: null, max: null }) });
  }

  const heading = activeCategory ? activeCategory.name : params.q ? 'Search Results' : 'All Products';

  return (
    <>
      <HeroBanner
        title={activeCategory ? 'Shop' : 'All'}
        highlight={activeCategory ? activeCategory.name : 'Products'}
        subtitle="Explore our complete collection of fashion and lifestyle accessories, all in one place."
      />

      <div className="container catalog">
        <button
          type="button"
          className="btn btn--outline catalog__filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? <CloseIcon size={18} /> : <FilterIcon size={18} />}
          {filtersOpen ? 'Hide filters' : `Show filters${chips.length ? ` (${chips.length})` : ''}`}
        </button>

        <aside id="catalog-filters" className={`catalog__sidebar ${filtersOpen ? 'is-open' : ''}`} aria-label="Product filters">
          <CatalogFilters
            categories={categories}
            counts={result?.categoryCounts}
            selectedCategory={activeCategory?.slug ?? null}
            min={params.min}
            max={params.max}
            onCategoryChange={(slug) => updateParams({ category: slug })}
            onPriceChange={(min, max) => updateParams({ min, max })}
          />
        </aside>

        <section id="results" className="catalog__results" aria-labelledby="results-heading">
          <div className="catalog__toolbar">
            <h2 id="results-heading" className="section-title">
              {heading}
              {result && <span className="catalog__count">({result.total} {result.total === 1 ? 'item' : 'items'})</span>}
            </h2>

            <div className="sort">
              <label htmlFor="sort" className="sort__label">
                Sort by:
              </label>
              <select
                id="sort"
                className="sort__select"
                value={params.sort}
                onChange={(e) => updateParams({ sort: e.target.value === DEFAULT_SORT ? null : e.target.value })}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="chips">
              {chips.map((chip) => (
                <button key={chip.key} type="button" className="chip" onClick={chip.remove} aria-label={`Remove filter: ${chip.label}`}>
                  {chip.label}
                  <CloseIcon size={14} />
                </button>
              ))}
              <button type="button" className="chips__clear" onClick={clearAll}>
                Clear All
              </button>
            </div>
          )}

          {/* Announces the number of results to screen-reader users after each change */}
          <p className="visually-hidden" role="status">
            {result ? `${result.total} products found` : ''}
          </p>

          <div className="catalog__content">
            {catalog.status === 'error' && <ErrorMessage text="We couldn’t load the products. Please refresh the page." />}
            {!result && catalog.status === 'loading' && <Loader label="Loading products…" />}
            {result && result.total === 0 && (
              <EmptyState
                title="No products found"
                text="We couldn’t find any products that match your search or filters. Try different words or clear the filters."
              >
                <button type="button" className="btn btn--primary" onClick={clearAll}>
                  Clear all filters
                </button>
                <Link to="/" className="btn btn--outline">
                  Back to Home
                </Link>
              </EmptyState>
            )}
            {result && result.total > 0 && (
              <>
                <ProductGrid products={result.items} onAddToCart={addToCart} minCardWidth="200px" />
                <Pagination {...result} onPageChange={goToPage} />
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
