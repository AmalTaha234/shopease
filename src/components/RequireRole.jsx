import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from './StatusMessages.jsx';
import useAuth from '../hooks/useAuth.js';
import { canOpen } from '../services/auth.js';

/**
 * Shows the pages inside it only to the right role ("staff" or "admin").
 * Anyone else goes to the sign-in page. This is for a clear screen, not for security:
 * the database refuses the data anyway (Row Level Security and the database functions).
 */
export default function RequireRole({ role }) {
  const { status, account } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loader label="Checking your account…" />;
  if (!canOpen(account?.role, role)) {
    return <Navigate to="/staff/sign-in" replace state={{ from: location.pathname, needed: role, signedIn: Boolean(account) }} />;
  }
  return <Outlet />;
}
