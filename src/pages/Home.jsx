import { Link } from 'react-router';
import HeroBanner from '../components/HeroBanner.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import { ErrorMessage, Loader } from '../components/StatusMessages.jsx';
import { ArrowRightIcon } from '../components/Icons.jsx';
import { getCategories, getFeaturedProducts } from '../services/products.js';
import { categoryContent } from '../data/categoryContent.js';
import useServiceData from '../hooks/useServiceData.js';
import useAddToCart from '../hooks/useAddToCart.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import './Home.css';

/** Home page (FR-01): brand hero, featured categories, featured products and a promo banner. */
export default function Home() {
  useDocumentTitle(null);
  const categories = useServiceData(getCategories, []);
  const featured = useServiceData(getFeaturedProducts, []);
  const addToCart = useAddToCart();

  return (
    <>
      <HeroBanner
        size="large"
        title="Discover Your"
        highlight="Style"
        subtitle="Trendy fashion and lifestyle accessories for your everyday look."
      >
        <Link to="/products" className="btn btn--accent btn--lg">
          Shop Now <ArrowRightIcon size={20} />
        </Link>
      </HeroBanner>

      <section className="container page-section" aria-labelledby="featured-categories">
        <div className="section-header">
          <h2 id="featured-categories" className="section-title">
            Featured Categories
          </h2>
          <Link to="/products" className="section-link">
            View All <ArrowRightIcon size={16} />
          </Link>
        </div>
        {categories.status === 'error' && <ErrorMessage text="We couldn’t load the categories." />}
        {categories.data ? (
          <ul className="category-grid">
            {categories.data.map((category) => {
              const content = categoryContent[category.slug] ?? {};
              return (
                <li key={category.id}>
                  <CategoryCard category={category} tagline={content.tagline} image={content.image} tone={content.tone} />
                </li>
              );
            })}
          </ul>
        ) : (
          categories.status === 'loading' && <Loader />
        )}
      </section>

      <section className="container page-section" aria-labelledby="featured-products">
        <div className="section-header">
          <h2 id="featured-products" className="section-title">
            Featured Products
          </h2>
          <Link to="/products" className="section-link">
            View All <ArrowRightIcon size={16} />
          </Link>
        </div>
        {featured.status === 'error' && <ErrorMessage text="We couldn’t load the featured products." />}
        {featured.data ? (
          <ProductGrid products={featured.data} onAddToCart={addToCart} className="product-grid--six" />
        ) : (
          featured.status === 'loading' && <Loader />
        )}
      </section>

      <PromoBanner />
    </>
  );
}
