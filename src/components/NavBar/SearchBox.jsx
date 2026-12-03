import { useEffect, useId, useRef, useState } from 'react';
import { getSearchSuggestions } from '../../api/endpoints.js';
import { formatPrice } from '../../utils/formatPrice.js';
import searchIcon from '../../assets/search.svg';

const DEBOUNCE_MS = 250;

/** Nav search box with typeahead from GET /search/suggestions. */
export function SearchBox() {
  const listId = useId();
  const boxRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState({ status: 'idle', items: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResult({ status: 'idle', items: [], error: null });
      return undefined;
    }
    let cancelled = false;
    setResult(r => ({ ...r, status: 'loading', error: null }));
    const timer = setTimeout(() => {
      getSearchSuggestions(q)
        .then(data => {
          if (!cancelled) setResult({ status: 'done', items: data.suggestions, error: null });
        })
        .catch(error => {
          console.error('[search]', error);
          if (!cancelled) setResult({ status: 'error', items: [], error });
        });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, attempt]);

  useEffect(() => {
    const onPointerDown = e => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const showPopup = open && query.trim() !== '' && result.status !== 'idle';
  const items = result.items;

  const onKeyDown = e => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive(i => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      setActive(i => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === 'Enter' && showPopup && active >= 0 && items[active]) {
      e.preventDefault();
      window.location.assign(hrefFor(items[active]));
    }
  };

  return (
    <form className="search" role="search" action="/search" method="get" ref={boxRef}>
      <input
        className="search__input"
        type="search"
        name="q"
        role="combobox"
        aria-label="Search"
        aria-expanded={showPopup}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPopup && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={query}
        onChange={e => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <button className="search__button" type="submit" aria-label="Search products">
        <img src={searchIcon} alt="" width="24" height="24" />
      </button>

      <div className="search__popup" hidden={!showPopup}>
        {result.status === 'loading' && <p className="search__note">Searching…</p>}
        {result.status === 'error' && (
          <p className="search__note" role="alert">
            Couldn&apos;t load suggestions.{' '}
            <button type="button" className="search__retry" onClick={() => setAttempt(a => a + 1)}>
              Retry
            </button>
          </p>
        )}
        {result.status === 'done' && items.length === 0 && (
          <p className="search__note" role="status">
            No results
          </p>
        )}
        <ul id={listId} role="listbox" aria-label="Search suggestions" className="search__list">
          {result.status === 'done' &&
            items.map((s, i) => (
              <li
                key={s.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`search__option${i === active ? ' is-active' : ''}`}
              >
                <a href={hrefFor(s)} tabIndex={-1}>
                  {s.thumbnail ? (
                    <img src={s.thumbnail} alt="" width="40" height="40" />
                  ) : (
                    <span className="search__thumb-empty" aria-hidden="true" />
                  )}
                  <span className="search__option-name">{s.name}</span>
                  <span className="search__option-meta">
                    {s.type === 'product' ? formatPrice(s.price) : 'Category'}
                  </span>
                </a>
              </li>
            ))}
        </ul>
      </div>
    </form>
  );
}

function hrefFor(s) {
  return s.url || `/product/${s.id}`;
}
