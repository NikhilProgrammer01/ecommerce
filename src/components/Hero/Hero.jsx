import { useState } from 'react';
import { getHeroBanners } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { SectionState } from '../shared/SectionState.jsx';
import { SliderDots } from '../shared/SliderDots.jsx';
import circles from '../../assets/hero-circles.svg';
import badgeShape from '../../assets/hero-badge.svg';
import lamp from '../../assets/hero-lamp.png';
import dot from '../../assets/hero-dot.svg';
import './Hero.css';

function Badge({ text }) {
  const [first, ...rest] = text.split(' ');
  return (
    <span className="hero__badge">
      <img src={badgeShape} alt="" />
      <span className="hero__badge-text">
        {first}
        {rest.length > 0 && (
          <>
            <br />
            {rest.join(' ')}
          </>
        )}
      </span>
    </span>
  );
}

/** Section 3 — hero / promotional slider (Figma 64:676). */
export function Hero() {
  const hero = useApi(getHeroBanners);
  const [index, setIndex] = useState(0);
  const slides = [...(hero.data?.slides ?? [])].sort((a, b) => a.order - b.order);
  const slide = slides[Math.min(index, slides.length - 1)];

  return (
    <section
      className="hero"
      data-testid="hero"
      aria-roledescription="carousel"
      aria-label="Promotions"
      style={slide ? { backgroundColor: slide.backgroundColor } : undefined}
    >
      <img className="hero__lamp" src={lamp} alt="" aria-hidden="true" />
      <img className="hero__dot" src={dot} alt="" aria-hidden="true" />
      <SectionState loading={hero.loading} error={hero.error} onRetry={hero.retry} label="promotions" minHeight={480}>
        {slide && (
          <>
            <div
              className="hero__inner"
              key={slide.id}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
            >
              <div className="hero__text">
                <p className="hero__eyebrow">{slide.eyebrow}</p>
                <h1 className="hero__title">{slide.title}</h1>
                <p className="hero__description">{slide.description}</p>
                <a className="hero__cta" href={slide.cta.url}>
                  {slide.cta.label}
                </a>
              </div>
              <div className="hero__media">
                <img className="hero__circles" src={circles} alt="" />
                <img className="hero__image" src={slide.image} alt="" />
                {slide.badge?.visible && slide.badge.text && <Badge text={slide.badge.text} />}
              </div>
            </div>
            {slides.length > 1 && (
              <div className="hero__dots">
                <SliderDots shape="diamond" label="slide" count={slides.length} active={index} onSelect={setIndex} />
              </div>
            )}
          </>
        )}
      </SectionState>
    </section>
  );
}
