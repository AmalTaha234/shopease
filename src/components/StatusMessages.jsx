import { AlertIcon, SearchIcon } from './Icons.jsx';
import './StatusMessages.css';

/** Spinner shown while data is loading. */
export function Loader({ label = 'Loading…' }) {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/**
 * Friendly message when there is nothing to show (e.g. no search results).
 * Use headingLevel={1} when this message IS the whole page, so the page still has a main heading.
 */
export function EmptyState({ title, text, icon: IconComponent = SearchIcon, headingLevel = 2, children }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <IconComponent size={30} />
      </div>
      <Heading className="empty-state__title">{title}</Heading>
      {text && <p className="empty-state__text">{text}</p>}
      {children && <div className="empty-state__actions">{children}</div>}
    </div>
  );
}

/** Error box. role="alert" makes screen readers announce it immediately. */
export function ErrorMessage({ title = 'Something went wrong', text = 'Please try again in a moment.' }) {
  return (
    <div className="error-message" role="alert">
      <AlertIcon size={22} />
      <div>
        <p className="error-message__title">{title}</p>
        <p>{text}</p>
      </div>
    </div>
  );
}
