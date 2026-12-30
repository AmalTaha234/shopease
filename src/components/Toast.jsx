import './Toast.css';

/**
 * A short message that pops up at the bottom of the screen.
 * role="status" makes screen readers announce it without interrupting.
 */
export default function Toast({ message }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && <div className="toast">{message}</div>}
    </div>
  );
}
