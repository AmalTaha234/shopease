import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import Logo from './Logo.jsx';
import { CartIcon, CloseIcon, HomeIcon, MenuIcon, SearchIcon } from './Icons.jsx';
import './Header.css';

/**
 * Site header: logo, search box, cart icon with item count, and the main navigation.
 * On small screens the navigation collapses behind a "Menu" button.
 */
export default function Header({ categories = [], cartCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Work out which nav link matches the current page (fixes the design's "Home always active" issue).
  const onProductsPage = location.pathname.startsWith('/products');
  const activeCategory = onProductsPage ? searchParams.get('category') : null;

  const navItems = [
    { label: 'Home', to: '/', active: location.pathname === '/', icon: true },
    { label: 'All Products', to: '/products', active: onProductsPage && !activeCategory },
    ...categories.map((c) => ({
      label: c.name,
      to: `/products?category=${c.slug}`,
      active: activeCategory === c.slug,
    })),
  ];

  const closeMenu = () => setMenuOpen(false);
  const urlQuery = onProductsPage ? searchParams.get('q') ?? '' : '';

  return (
    <header className="header">
      <div className="container header__top">
        <button
          type="button"
          className="icon-btn header__menu-btn"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
          <span className="visually-hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>

        <div className="header__logo">
          <Logo />
        </div>

        {/* `key` resets the search box whenever the search in the URL changes */}
        <SearchForm key={urlQuery} initialQuery={urlQuery} onSearch={closeMenu} />

        <div className="header__actions">
          <Link to="/cart" className="icon-btn" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}>
            <CartIcon size={26} />
            <span className="header__badge" aria-hidden="true">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      <nav id="main-nav" className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label="Main">
        <ul className="container nav__list">
          {navItems.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className="nav__link"
                aria-current={item.active ? 'page' : undefined}
                onClick={closeMenu}
              >
                {item.icon && <HomeIcon size={18} />}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** Search box. Submitting goes to the catalog with ?q=…. */
function SearchForm({ initialQuery, onSearch }) {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
    onSearch();
  }

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <label htmlFor="site-search" className="visually-hidden">
        Search products
      </label>
      <SearchIcon className="search__icon" size={20} />
      <input
        id="site-search"
        className="search__input"
        type="search"
        placeholder="Search products…"
        value={query}
        maxLength={80}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit" className="search__btn">
        <SearchIcon size={20} />
        <span className="visually-hidden">Search</span>
      </button>
    </form>
  );
}
