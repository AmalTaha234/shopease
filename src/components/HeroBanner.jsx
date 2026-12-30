import './HeroBanner.css';

const heroImages = [
  { src: '/images/products/polarized-sunglasses.svg', className: 'hero__img--glasses' },
  { src: '/images/products/classic-handbag.svg', className: 'hero__img--bag' },
  { src: '/images/products/leather-watch.svg', className: 'hero__img--watch' },
  { src: '/images/products/wireless-headphones.svg', className: 'hero__img--headphones' },
];

/**
 * The light-blue banner at the top of most pages.
 * Example: <HeroBanner title="Shopping" highlight="Cart" subtitle="…" />
 * `highlight` is shown in orange. Put buttons inside as children.
 */
export default function HeroBanner({ title, highlight, subtitle, size = 'medium', children }) {
  return (
    <section className={`container hero hero--${size}`}>
      <div className="hero__inner">
        <div className="hero__content">
          <h1 className="hero__title">
            {title} {highlight && <span className="hero__highlight">{highlight}</span>}
          </h1>
          {subtitle && <p className="hero__subtitle">{subtitle}</p>}
          {children && <div className="hero__actions">{children}</div>}
        </div>

        {/* Decorative picture: hidden from screen readers */}
        <div className="hero__visual" aria-hidden="true">
          <div className="hero__blob" />
          <div className="hero__stand" />
          {heroImages.map((image) => (
            <img key={image.src} src={image.src} alt="" width="400" height="400" decoding="async" className={`hero__img ${image.className}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
