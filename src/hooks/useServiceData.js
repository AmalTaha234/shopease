import { useEffect, useState } from 'react';

/**
 * Loads data from a service function and tracks its status.
 * Example: const { status, data } = useServiceData(() => getProductById(id), [id]);
 * status is 'loading', 'ready' or 'error'. It reloads whenever a value in `deps` changes.
 */
export default function useServiceData(load, deps) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  useEffect(() => {
    let cancelled = false; // ignore answers that arrive after the page has moved on
    setState((previous) => ({ ...previous, status: 'loading' }));

    load()
      .then((data) => !cancelled && setState({ status: 'ready', data, error: null }))
      .catch((error) => !cancelled && setState({ status: 'error', data: null, error }));

    return () => {
      cancelled = true;
    };
    // `deps` is chosen by the caller (like a normal useEffect dependency list).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
