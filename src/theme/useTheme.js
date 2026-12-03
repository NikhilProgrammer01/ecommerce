import { useCallback, useEffect, useState } from 'react';

// The theme lives on <html data-theme="light|dark">. index.html sets it before the page paints
// (saved choice, else the device setting) so there is no flash; this hook reads and changes it.
export const THEME_STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readSaved() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch (err) {
    console.warn('[theme] Could not read the saved theme; using the device setting.', err);
    return null;
  }
}

function deviceTheme() {
  return typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
}

function apply(theme) {
  document.documentElement.dataset.theme = theme;
}

/** Current theme and a setter that saves the shopper's choice. Returns { theme, setTheme, toggle }. */
export function useTheme() {
  const [theme, setThemeState] = useState(
    () => document.documentElement.dataset.theme || readSaved() || deviceTheme(),
  );

  // Until the shopper picks a theme, follow the device if its setting changes.
  useEffect(() => {
    const media = window.matchMedia?.(DARK_QUERY);
    if (!media) return undefined;
    const onChange = e => {
      if (readSaved()) return;
      const next = e.matches ? 'dark' : 'light';
      apply(next);
      setThemeState(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const setTheme = useCallback(next => {
    apply(next);
    setThemeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (err) {
      // Storage can be blocked (e.g. private mode). The switch still works for this visit.
      console.warn('[theme] Could not save the theme; it will reset on the next visit.', err);
    }
  }, []);

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme]);

  return { theme, setTheme, toggle };
}
