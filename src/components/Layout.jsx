import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import DemoBanner from './DemoBanner.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import TrustStrip from './TrustStrip.jsx';
import Toast from './Toast.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import BackofficeShell from './BackofficeShell.jsx';
import { getCategories } from '../services/products.js';
import useCart from '../hooks/useCart.js';

/**
 * The frame around every page: header at the top, footer at the bottom,
 * and the current page in the middle (<Outlet /> is where the page appears).
 */
export default function Layout() {
  const [categories, setCategories] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimer = useRef(null);
  const { pathname } = useLocation();
  const { itemCount } = useCart(); // total units in the cart, for the header badge

  // Load categories once for the navigation and footer.
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([])); // the menu still shows Home and All Products
  }, []);

  // Start each new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Show a message for 3.5 seconds. Pages call this through the useToast() hook.
  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(null), 3500);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Staff and admin pages get their own work frame: a side menu, no shop header or footer.
  if (pathname.startsWith('/staff') || pathname.startsWith('/admin')) {
    return (
      <BackofficeShell withMenu={pathname !== '/staff/sign-in'}>
        <ErrorBoundary key={pathname}>
          <Outlet context={{ showToast }} />
        </ErrorBoundary>
        <Toast message={toastMessage} />
      </BackofficeShell>
    );
  }

  // The trust strip isn't shown on the checkout page (matches the designs).
  const showTrustStrip = !pathname.startsWith('/checkout');

  return (
    <div className="app">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <DemoBanner />
      <Header categories={categories} cartCount={itemCount} />
      <main id="main" className="app__main" tabIndex={-1}>
        {/* key={pathname}: after a crash, moving to another page tries again */}
        <ErrorBoundary key={pathname}>
          <Outlet context={{ showToast }} />
        </ErrorBoundary>
        {showTrustStrip && <TrustStrip />}
      </main>
      <Footer categories={categories} />
      <Toast message={toastMessage} />
    </div>
  );
}
