import './shared.css';

/** Pager dots. `shape="diamond"` (hero) or `"pill"` (product rows). */
export function SliderDots({ count, active = 0, onSelect, shape = 'pill', label = 'slide' }) {
  return (
    <div className={`slider-dots slider-dots--${shape}`}>
      {Array.from({ length: count }, (_, i) =>
        onSelect ? (
          <button
            key={i}
            type="button"
            className={`slider-dots__dot${i === active ? ' is-active' : ''}`}
            aria-label={`Go to ${label} ${i + 1}`}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => onSelect(i)}
          />
        ) : (
          <span key={i} className={`slider-dots__dot${i === active ? ' is-active' : ''}`} aria-hidden="true" />
        ),
      )}
    </div>
  );
}
