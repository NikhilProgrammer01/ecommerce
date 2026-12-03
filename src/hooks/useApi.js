import { useCallback, useEffect, useState } from 'react';

/**
 * Load data with an API function. Returns { data, error, loading, retry }.
 * `deps` re-run the call (e.g. a tab key). Failures are logged and returned, never hidden.
 */
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState(s => ({ ...s, error: null, loading: true }));
    fn()
      .then(data => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch(error => {
        console.error('[api]', error);
        if (!cancelled) setState({ data: null, error, loading: false });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const retry = useCallback(() => setAttempt(a => a + 1), []);
  return { ...state, retry };
}
