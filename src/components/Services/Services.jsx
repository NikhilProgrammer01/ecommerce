import { getServices } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { SectionHeading } from '../shared/SectionHeading.jsx';
import { SectionState } from '../shared/SectionState.jsx';
import './Services.css';

/** Section 6 — What Shopex Offer: 4 service cards (Figma 79:1596, 79:1154).
 *  Icons come from the API (`icon`); the Figma icons arrive in the next PR. */
export function Services() {
  const services = useApi(getServices);

  return (
    <section className="section container services" data-testid="services" aria-labelledby="services-heading">
      <SectionHeading id="services-heading">{services.data?.heading ?? 'What Shopex Offer!'}</SectionHeading>
      <SectionState
        loading={services.loading}
        error={services.error}
        onRetry={services.retry}
        label="services"
        minHeight={320}
      >
        <ul className="services__grid">
          {services.data?.services.map(s => (
            <li key={s.id} className="services__card" data-testid="service-card">
              <img className="services__icon" src={s.icon} alt="" width="65" height="65" loading="lazy" />
              <h3 className="services__title">{s.title}</h3>
              <p className="services__text">{s.description}</p>
            </li>
          ))}
        </ul>
      </SectionState>
    </section>
  );
}
