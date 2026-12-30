import { Component } from 'react';
import { EmptyState } from './StatusMessages.jsx';
import { AlertIcon } from './Icons.jsx';

/**
 * Safety net: if a page crashes because of an unexpected bug, show a friendly
 * message instead of a blank white screen. The header and footer keep working.
 * (React only supports this as a "class component", so it looks a bit different from the others.)
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="container page-section">
        <EmptyState icon={AlertIcon} headingLevel={1} title="Something went wrong" text="Sorry, this page couldn’t be shown. Your cart is safe.">
          <a href="/" className="btn btn--primary">
            Go to Home
          </a>
          <button type="button" className="btn btn--outline" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </EmptyState>
      </div>
    );
  }
}
