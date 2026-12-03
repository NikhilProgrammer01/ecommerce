import './shared.css';

/**
 * Loading placeholder or error message with Retry for a section.
 * Renders children only when the data has loaded.
 */
export function SectionState({ loading, error, onRetry, label, minHeight = 200, children }) {
  if (error) {
    return (
      <div className="section-state section-state--error" role="alert" style={{ minHeight }}>
        <p>Couldn&apos;t load {label}. {error.message}</p>
        <button type="button" className="section-state__retry" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }
  if (loading) {
    return (
      <div className="section-state section-state--loading" aria-busy="true" style={{ minHeight }}>
        <span className="visually-hidden">Loading {label}…</span>
      </div>
    );
  }
  return children;
}
