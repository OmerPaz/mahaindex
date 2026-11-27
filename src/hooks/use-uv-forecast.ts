import { useCallback, useEffect, useRef, useState } from 'react';

import type { ErrorKey } from '@/i18n/strings';
import {
  Coords,
  fetchUVForecast,
  LocationDeniedError,
  locateUser,
  Place,
  placeLabel,
  UVForecast,
} from '@/lib/api';

export type ForecastSource = { kind: 'device' } | { kind: 'place'; place: Place };

export interface ForecastData extends UVForecast {
  placeName: string;
}

export type ForecastState =
  | { status: 'loading'; data: ForecastData | null }
  | { status: 'ready'; data: ForecastData }
  | { status: 'error'; data: ForecastData | null; error: ErrorKey };

/** Loads the UV forecast for the user's location or a chosen place. Starts with the user's location. */
export function useUVForecast() {
  const [state, setState] = useState<ForecastState>({ status: 'loading', data: null });
  const lastSource = useRef<ForecastSource>({ kind: 'device' });
  const latestRequest = useRef(0);

  const load = useCallback(async (source: ForecastSource) => {
    const request = ++latestRequest.current;
    lastSource.current = source;
    setState(prev => ({ status: 'loading', data: prev.data }));

    try {
      let coords: Coords;
      let placeName: string;
      if (source.kind === 'device') {
        ({ coords, name: placeName } = await locateUser());
      } else {
        coords = source.place;
        placeName = placeLabel(source.place);
      }
      const forecast = await fetchUVForecast(coords);
      // Ignore responses that were superseded by a newer request.
      if (request === latestRequest.current) {
        setState({ status: 'ready', data: { ...forecast, placeName } });
      }
    } catch (e) {
      if (request === latestRequest.current) {
        setState(prev => ({
          status: 'error',
          data: prev.data,
          error: e instanceof LocationDeniedError ? 'locationDenied' : 'fetchFailed',
        }));
      }
    }
  }, []);

  useEffect(() => {
    load({ kind: 'device' });
  }, [load]);

  return {
    state,
    locateMe: useCallback(() => load({ kind: 'device' }), [load]),
    selectPlace: useCallback((place: Place) => load({ kind: 'place', place }), [load]),
    retry: useCallback(() => load(lastSource.current), [load]),
  };
}
