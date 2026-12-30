import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';
import { getPageNumbers } from '../utils/catalog.js';
import './Pagination.css';

/** "Showing 1–12 of 22 products" plus  ‹ 1 2 › page buttons. */
export default function Pagination({ page, pageCount, from, to, total, onPageChange }) {
  return (
    <div className="pagination">
      <p className="pagination__summary">
        Showing {from}–{to} of {total} products
      </p>

      {pageCount > 1 && (
        <nav aria-label="Pages">
          <ul className="pagination__list">
            <li>
              <button
                type="button"
                className="pagination__btn"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeftIcon size={18} />
              </button>
            </li>
            {getPageNumbers(page, pageCount).map((n, index) =>
              n === '…' ? (
                <li key={`gap-${index}`} className="pagination__gap" aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={n}>
                  <button
                    type="button"
                    className="pagination__btn"
                    onClick={() => onPageChange(n)}
                    aria-current={n === page ? 'page' : undefined}
                    aria-label={`Page ${n}`}
                  >
                    {n}
                  </button>
                </li>
              ),
            )}
            <li>
              <button
                type="button"
                className="pagination__btn"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= pageCount}
                aria-label="Next page"
              >
                <ChevronRightIcon size={18} />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
