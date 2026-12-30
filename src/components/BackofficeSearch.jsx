import { SearchIcon } from './Icons.jsx';

/** Filters the table by product name. Shared with the admin Products page. */
export default function SearchBox({ value, onChange, label }) {
  return (
    <div className="backoffice__search">
      <SearchIcon size={18} aria-hidden="true" />
      <label className="visually-hidden" htmlFor="backoffice-search">{label}</label>
      <input id="backoffice-search" type="search" placeholder={`${label}…`} value={value}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
