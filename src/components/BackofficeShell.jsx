import DemoBanner from './DemoBanner.jsx';
import Logo from './Logo.jsx';
import BackofficeNav from './BackofficeNav.jsx';
import './BackofficeShell.css';

/**
 * The frame around the staff and admin pages: the demo strip, a side menu
 * (a top bar on phones) and the page. The sign-in page has no menu.
 */
export default function BackofficeShell({ withMenu, children }) {
  return (
    <div className="bo-shell">
      <a href="#main" className="skip-link">Skip to main content</a>
      <DemoBanner />
      <div className={withMenu ? 'bo-shell__body' : 'bo-shell__body bo-shell__body--plain'}>
        {withMenu && (
          <aside className="bo-shell__side">
            <div className="bo-shell__brand">
              <Logo />
              <span className="bo-shell__tag">Back office</span>
            </div>
            <BackofficeNav />
          </aside>
        )}
        <main id="main" className="bo-shell__main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
