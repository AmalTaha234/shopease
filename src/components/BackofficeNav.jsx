import { NavLink, useNavigate } from 'react-router';
import useAuth from '../hooks/useAuth.js';
import { BagIcon, BoxIcon, HomeIcon } from './Icons.jsx';
import './BackofficeNav.css';

/** The menu on staff and admin pages: what this role may open, and Sign out. */
export default function BackofficeNav() {
  const { account, signOut } = useAuth();
  const navigate = useNavigate();
  const isAdmin = account?.role === 'admin';

  async function handleSignOut() {
    await signOut();
    navigate('/staff/sign-in');
  }

  return (
    <nav className="backoffice-nav" aria-label="Shop management">
      <ul className="backoffice-nav__links">
        {isAdmin && (
          <li><NavLink to="/admin" end><HomeIcon size={18} />Dashboard and orders</NavLink></li>
        )}
        <li><NavLink to="/staff/stock"><BoxIcon size={18} />Stock</NavLink></li>
        {isAdmin && (
          <li><NavLink to="/admin/products"><BagIcon size={18} />Products</NavLink></li>
        )}
      </ul>
      <div className="backoffice-nav__account">
        <span className="backoffice-nav__avatar" aria-hidden="true">{account?.email?.[0]?.toUpperCase()}</span>
        <span className="backoffice-nav__who">
          <span className="backoffice-nav__email">{account?.email}</span>
          <span className="backoffice-nav__role">{account?.role}</span>
        </span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={handleSignOut}>Sign out</button>
      </div>
    </nav>
  );
}
