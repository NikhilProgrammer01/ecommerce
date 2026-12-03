import { useId, useRef, useState } from 'react';
import { getLatestProducts } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { ProductCard } from '../shared/ProductCard.jsx';
import { SectionHeading } from '../shared/SectionHeading.jsx';
import { SectionState } from '../shared/SectionState.jsx';
import './LatestProducts.css';

// Shown before the first response arrives; the API's `tabs` replace these.
const DEFAULT_TABS = [
  { key: 'new-arrival', label: 'New Arrival' },
  { key: 'best-seller', label: 'Best Seller' },
  { key: 'featured', label: 'Featured' },
  { key: 'special-offer', label: 'Special Offer' },
];

/** Section 5 — Latest Products with tabs (Figma 79:1595, tabs 79:1619, cards 102:12420). */
export function LatestProducts() {
  const [tab, setTab] = useState('new-arrival');
  const latest = useApi(() => getLatestProducts({ tab, limit: 6 }), [tab]);
  // useApi keeps the last response while a new tab loads, so the tabs don't flicker.
  const tabs = latest.data?.tabs ?? DEFAULT_TABS;
  const baseId = useId();
  const tabRefs = useRef([]);

  const onKeyDown = (e, i) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    setTab(tabs[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="section container latest" data-testid="latest" aria-labelledby="latest-heading">
      <SectionHeading id="latest-heading">Latest Products</SectionHeading>

      <div className="latest__tabs" role="tablist" aria-label="Latest products">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={el => (tabRefs.current[i] = el)}
            type="button"
            role="tab"
            id={`${baseId}-tab-${t.key}`}
            aria-selected={t.key === tab}
            aria-controls={`${baseId}-panel`}
            tabIndex={t.key === tab ? 0 : -1}
            className={`latest__tab${t.key === tab ? ' is-active' : ''}`}
            onClick={() => setTab(t.key)}
            onKeyDown={e => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`}>
        <SectionState
          loading={latest.loading}
          error={latest.error}
          onRetry={latest.retry}
          label="latest products"
          minHeight={640}
        >
          <div className="latest__grid">
            {latest.data?.items.map(p => (
              <ProductCard key={p.id} product={p} variant="latest" />
            ))}
          </div>
        </SectionState>
      </div>
    </section>
  );
}
