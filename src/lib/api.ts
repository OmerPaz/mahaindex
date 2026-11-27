/** Network + location access. All services are free and need no API key. */
import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { DayForecast, groupByDay } from './uv';

export interface Coords {
  latitude: number;
  longitude: number;
}

export interface Place extends Coords {
  id: number;
  name: string;
  country: string;
  admin1?: string;
}

export interface UVForecast {
  currentUV: number;
  /** Current time at the forecast location. */
  now: { dateStr: string; hour: number };
  days: DayForecast[];
}

export class LocationDeniedError extends Error {}

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json() as Promise<T>;
}

const formatCoords = ({ latitude, longitude }: Coords) =>
  `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;

export const placeLabel = (p: Place) => `${p.name}, ${p.admin1 ?? p.country}`;

// ── UV forecast (Open-Meteo) ──────────────────────────────────────────
interface OpenMeteoResponse {
  current?: { time: string; uv_index: number | null };
  hourly: { time: string[]; uv_index: (number | null)[] };
}

export async function fetchUVForecast({ latitude, longitude }: Coords): Promise<UVForecast> {
  const data = await getJSON<OpenMeteoResponse>(
    'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${latitude}&longitude=${longitude}` +
      '&current=uv_index&hourly=uv_index&forecast_days=7&timezone=auto'
  );
  const days = groupByDay(data.hourly.time, data.hourly.uv_index);
  const [dateStr = days[0]?.dateStr ?? '', clock = '0:0'] = data.current?.time.split('T') ?? [];
  const [h, m] = clock.split(':').map(Number);
  return {
    currentUV: Math.round(data.current?.uv_index ?? 0),
    now: { dateStr, hour: h + (m || 0) / 60 },
    days,
  };
}

// ── City search (Open-Meteo geocoding) ────────────────────────────────
const HEBREW_LETTERS = /[\u0590-\u05FF]/;

/**
 * Search places by name. Open-Meteo only matches names written in the requested
 * language, so a query with Hebrew letters is always searched in Hebrew; otherwise
 * `lang` (the UI language) picks the language results are named in.
 */
export async function searchPlaces(query: string, lang: 'en' | 'he', signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const language = HEBREW_LETTERS.test(q) ? 'he' : lang;
  const data = await getJSON<{ results?: Place[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${language}&format=json`,
    signal
  );
  return data.results ?? [];
}

// ── Reverse geocoding ─────────────────────────────────────────────────
export async function reverseGeocode(coords: Coords): Promise<string> {
  // expo-location's reverse geocoder is native-only.
  if (Platform.OS !== 'web') {
    try {
      const [g] = await Location.reverseGeocodeAsync(coords);
      const name = g?.city || g?.region;
      if (name) return name;
    } catch {
      /* fall back to BigDataCloud */
    }
  }
  try {
    const d = await getJSON<{ city?: string; principalSubdivision?: string }>(
      'https://api.bigdatacloud.net/data/reverse-geocode-client' +
        `?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=en`
    );
    return d.city || d.principalSubdivision || formatCoords(coords);
  } catch {
    return formatCoords(coords);
  }
}

// ── Device location ───────────────────────────────────────────────────
function browserPosition(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      reject,
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 }
    );
  });
}

/** Approximate location from the IP address — used when the browser refuses geolocation. */
async function ipLocation(): Promise<Coords & { name?: string }> {
  const d = await getJSON<{ latitude?: number; longitude?: number; city?: string; region?: string }>(
    'https://ipapi.co/json/'
  );
  if (d.latitude == null || d.longitude == null) throw new Error('IP geolocation failed');
  return { latitude: d.latitude, longitude: d.longitude, name: d.city || d.region };
}

/** Where the user is, plus a display name for that place. */
export async function locateUser(): Promise<{ coords: Coords; name: string }> {
  let coords: Coords;
  let name: string | undefined;

  if (Platform.OS === 'web') {
    try {
      coords = await browserPosition();
    } catch {
      ({ name, ...coords } = await ipLocation());
    }
  } else {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') throw new LocationDeniedError();
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  }

  return { coords, name: name ?? (await reverseGeocode(coords)) };
}
