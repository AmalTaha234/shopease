import { Link } from 'react-router';
import { ChevronRightIcon } from './Icons.jsx';
import './CategoryCard.css';

/** A coloured tile linking to one category in the catalog. `tone` is "warm" (orange) or "cool" (blue). */
export default function CategoryCard({ category, tagline, image, tone = 'cool' }) {
  return (
    <Link to={`/products?category=${category.slug}`} className={`category-card category-card--${tone}`}>
      <img src={image} alt="" width="400" height="400" loading="lazy" decoding="async" className="category-card__image" />
      <span className="category-card__text">
        <span className="category-card__name">{category.name}</span>
        <span className="category-card__tagline">{tagline}</span>
      </span>
      <span className="category-card__arrow" aria-hidden="true">
        <ChevronRightIcon size={16} />
      </span>
    </Link>
  );
}
