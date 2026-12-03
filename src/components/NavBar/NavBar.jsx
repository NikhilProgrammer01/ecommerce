import { useEffect, useId, useState } from 'react';
import { getNavigationMenu } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import chevronPink from '../../assets/chevron-down-pink.svg';
import { SearchBox } from './SearchBox.jsx';
import './NavBar.css';

/** Section 2 — navigation bar: logo, menu, search (Figma 79:1399). */
export function NavBar() {
  const nav = useApi(getNavigationMenu);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = e => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="navbar" data-testid="navbar">
      <div className="container navbar__inner">
        <a href="/" className="navbar__logo">
          {nav.data?.logo.text ?? 'Hekto'}
        </a>

        <button
          type="button"
          className="navbar__toggle"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen(o => !o)}
        >
          <span className="navbar__toggle-bar" />
          <span className="navbar__toggle-bar" />
          <span className="navbar__toggle-bar" />
        </button>

        <nav id={menuId} className={`navbar__menu${menuOpen ? ' is-open' : ''}`} aria-label="Main">
          {nav.error && (
            <p className="navbar__error" role="alert">
              Couldn&apos;t load the menu.{' '}
              <button type="button" onClick={nav.retry}>
                Retry
              </button>
            </p>
          )}
          {nav.data && (
            <ul className="navbar__list">
              {nav.data.menu.map(item => {
                const current = item.url === path;
                return (
                  <li key={item.label}>
                    <a
                      href={item.url}
                      className={`navbar__link${current ? ' is-current' : ''}`}
                      aria-current={current ? 'page' : undefined}
                    >
                      {item.label}
                      {item.children?.length > 0 && (
                        <img src={chevronPink} alt="" width="12" height="7" className="navbar__chevron" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        <div className="navbar__search">
          <SearchBox />
        </div>
      </div>
    </header>
  );
}
