import { formatPrice } from '../../utils/formatPrice.js';
import cartIcon from '../../assets/card-cart.svg';
import iconCircle from '../../assets/card-icon-circle.svg';
import featuredHeart from '../../assets/card-heart.svg';
import featuredZoom from '../../assets/card-zoom.svg';
import latestHeart from '../../assets/latest-heart.svg';
import latestZoom from '../../assets/latest-zoom.svg';
import saleBadge from '../../assets/sale-badge.svg';
import './ProductCard.css';

// Cart / wishlist / quick-view icons are shown as in Figma but have no action yet:
// their APIs aren't in this PR, so they're decorative (aria-hidden) instead of buttons that do nothing.
function CardIcons({ heart, zoom }) {
  return (
    <div className="product-card__icons" aria-hidden="true">
      <span className="product-card__icon product-card__icon--cart">
        <img src={iconCircle} alt="" className="product-card__icon-circle" />
        <img src={cartIcon} alt="" className="product-card__icon-cart" />
      </span>
      <img src={heart} alt="" className="product-card__icon product-card__icon--heart" />
      <img src={zoom} alt="" className="product-card__icon product-card__icon--zoom" />
    </div>
  );
}

/** Product card. `variant="featured"` (Featured Products) or `"latest"` (Latest Products). */
export function ProductCard({ product, variant = 'featured' }) {
  const { name, code, image, price, originalPrice, currency, colors = [], badge, url } = product;

  if (variant === 'latest') {
    return (
      <article className="product-card product-card--latest" data-testid="product-card">
        <div className="product-card__media">
          {badge === 'SALE' && (
            <span className="product-card__sale">
              <img src={saleBadge} alt="" />
              <span>Sale</span>
            </span>
          )}
          <img className="product-card__image" src={image} alt={name} loading="lazy" />
          <CardIcons heart={latestHeart} zoom={latestZoom} />
        </div>
        <div className="product-card__row">
          <a href={url} className="product-card__name" data-testid="product-name">
            {name}
          </a>
          <span className="product-card__prices">
            <span className="product-card__price">{formatPrice(price, currency)}</span>
            {originalPrice != null && (
              <s className="product-card__old-price">
                <span className="visually-hidden">Was </span>
                {formatPrice(originalPrice, currency)}
              </s>
            )}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="product-card product-card--featured" data-testid="product-card">
      <div className="product-card__media">
        <CardIcons heart={featuredHeart} zoom={featuredZoom} />
        <img className="product-card__image" src={image} alt={name} loading="lazy" />
        <a href={url} className="product-card__details" tabIndex={-1}>
          View Details
        </a>
      </div>
      <div className="product-card__body">
        <a href={url} className="product-card__name" data-testid="product-name">
          {name}
        </a>
        {colors.length > 0 && (
          <span className="product-card__swatches" aria-label={`${colors.length} colours`}>
            {colors.map(c => (
              <span key={c} className="product-card__swatch" style={{ background: c }} />
            ))}
          </span>
        )}
        {code && <span className="product-card__code">Code - {code}</span>}
        <span className="product-card__price">{formatPrice(price, currency)}</span>
      </div>
    </article>
  );
}
