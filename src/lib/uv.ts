/** Pure UV-index domain logic — no React, no I/O. */

export type UVLevel = 'low' | 'moderate' | 'high' | 'veryHigh' | 'extreme';

export interface HourlyUV {
  hour: number;
  uv: number;
}

export interface DayForecast {
  /** Local date in the forecast location, `YYYY-MM-DD`. */
  dateStr: string;
  /** Noon of that date, for weekday / day-of-month display. */
  date: Date;
  peakUV: number;
  level: UVLevel;
  hourly: HourlyUV[];
}

/** Top of the chart / meter scale. Values above it are clamped. */
export const UV_SCALE_MAX = 12;

/** WHO bands, by their inclusive upper bound (rounded UV). */
export const UV_BANDS: { level: UVLevel; max: number }[] = [
  { level: 'low', max: 2 },
  { level: 'moderate', max: 5 },
  { level: 'high', max: 7 },
  { level: 'veryHigh', max: 10 },
  { level: 'extreme', max: UV_SCALE_MAX },
];

/** WHO recommends sun protection from UV 3 upwards. */
export const PROTECTION_THRESHOLD = 3;

export function uvLevel(uv: number): UVLevel {
  const rounded = Math.round(uv);
  return UV_BANDS.find(b => rounded <= b.max)?.level ?? 'extreme';
}

/** Group Open-Meteo hourly samples into local days. */
export function groupByDay(times: string[], values: (number | null)[]): DayForecast[] {
  const byDate = new Map<string, HourlyUV[]>();
  times.forEach((time, i) => {
    const [dateStr, clock] = time.split('T');
    const hours = byDate.get(dateStr) ?? [];
    hours.push({ hour: parseInt(clock, 10), uv: Math.max(0, values[i] ?? 0) });
    byDate.set(dateStr, hours);
  });

  return Array.from(byDate, ([dateStr, hourly]) => {
    const peakUV = Math.max(0, ...hourly.map(h => h.uv));
    return { dateStr, date: new Date(`${dateStr}T12:00:00`), peakUV, level: uvLevel(peakUV), hourly };
  });
}

/** First and last hour of the day that need protection, or null if none do. */
export function protectionWindow(hourly: HourlyUV[]): { start: number; end: number } | null {
  const hours = hourly.filter(h => Math.round(h.uv) >= PROTECTION_THRESHOLD).map(h => h.hour);
  return hours.length ? { start: Math.min(...hours), end: Math.max(...hours) } : null;
}

/** Linear interpolation of UV at a fractional hour (e.g. 14.5). */
export function uvAt(hourly: HourlyUV[], hour: number): number {
  const before = [...hourly].reverse().find(h => h.hour <= hour);
  const after = hourly.find(h => h.hour >= hour);
  if (!before || !after) return before?.uv ?? after?.uv ?? 0;
  if (after.hour === before.hour) return before.uv;
  const t = (hour - before.hour) / (after.hour - before.hour);
  return before.uv + (after.uv - before.uv) * t;
}
