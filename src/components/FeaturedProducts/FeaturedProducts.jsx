import { getFeaturedProducts } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { ProductCard } from '../shared/ProductCard.jsx';
import { SectionHeading } from '../shared/SectionHeading.jsx';
import { SectionState } from '../shared/SectionState.jsx';
import { SliderDots } from '../shared/SliderDots.jsx';
import './FeaturedProducts.css';

/** Section 4 — Featured Products: 4 cards (Figma 79:1593, 77:548, pager 79:1592). */
export function FeaturedProducts() {
  const featured = useApi(() => getFeaturedProducts(4));

  return (
    <section className="section container featured" data-testid="featured" aria-labelledby="featured-heading">
      <SectionHeading id="featured-heading">Featured Products</SectionHeading>
      <SectionState
        loading={featured.loading}
        error={featured.error}
        onRetry={featured.retry}
        label="featured products"
        minHeight={361}
      >
        <div className="featured__grid">
          {featured.data?.items.map(p => (
            <ProductCard key={p.id} product={p} variant="featured" />
          ))}
        </div>
        {/* Pager from the design. The endpoint has no paging yet, so it is decorative. */}
        <div className="featured__pager">
          <SliderDots count={4} active={0} />
        </div>
      </SectionState>
    </section>
  );
}
