import { useEffect, useState } from 'react';

import { Place, searchPlaces } from '@/lib/api';

const DEBOUNCE_MS = 350;

/** Debounced city search. Stale requests are aborted, so results always match the latest query. */
export function usePlaceSearch(query: string) {
  const trimmed = query.trim();
  const active = trimmed.length >= 2;
  const [response, setResponse] = useState<{ query: string; results: Place[] }>({ query: '', results: [] });

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(trimmed, controller.signal);
        setResponse({ query: trimmed, results });
      } catch {
        if (!controller.signal.aborted) setResponse({ query: trimmed, results: [] });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, active]);

  return {
    active,
    // Keep showing the previous results while the next ones load.
    results: active ? response.results : [],
    searching: active && response.query !== trimmed,
  };
}
