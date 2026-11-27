import { useEffect, useState } from 'react';

import type { Lang } from '@/i18n/strings';
import { Place, searchPlaces } from '@/lib/api';

const DEBOUNCE_MS = 350;

/** Debounced city search. Stale requests are aborted, so results always match the latest query. */
export function usePlaceSearch(query: string, lang: Lang) {
  const trimmed = query.trim();
  const active = trimmed.length >= 2;
  const key = `${lang}:${trimmed}`;
  const [response, setResponse] = useState<{ key: string; results: Place[] }>({ key: '', results: [] });

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(trimmed, lang, controller.signal);
        setResponse({ key, results });
      } catch {
        if (!controller.signal.aborted) setResponse({ key, results: [] });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, lang, key, active]);

  return {
    active,
    // Keep showing the previous results while the next ones load.
    results: active ? response.results : [],
    searching: active && response.key !== key,
  };
}
