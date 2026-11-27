import type { UVLevel } from '@/lib/uv';

export type Scheme = 'light' | 'dark';
export const isScheme = (v: string): v is Scheme => v === 'light' || v === 'dark';

export interface Theme {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  shadow: string;
}

export const THEMES: Record<Scheme, Theme> = {
  light: {
    background: '#F5F3EF',
    surface: '#FFFFFF',
    surfaceAlt: '#EFECE6',
    text: '#17161B',
    muted: '#6E6A74',
    border: 'rgba(23, 22, 27, 0.08)',
    shadow: '0px 1px 2px rgba(23, 22, 27, 0.04), 0px 8px 24px rgba(23, 22, 27, 0.06)',
  },
  dark: {
    background: '#0F1014',
    surface: '#191A20',
    surfaceAlt: '#24252C',
    text: '#F3F2F6',
    muted: '#9C99A5',
    border: 'rgba(255, 255, 255, 0.07)',
    shadow: '0px 8px 24px rgba(0, 0, 0, 0.35)',
  },
};

/**
 * WHO UV colours.
 * `color` – accents (chart, badges); `gradient` – hero card; `ink` – text on the gradient.
 */
export const UV_COLORS: Record<UVLevel, { color: string; gradient: [string, string]; ink: string }> = {
  low:      { color: '#2BB673', gradient: ['#3CCB84', '#1A9A60'], ink: '#FFFFFF' },
  moderate: { color: '#F2B705', gradient: ['#FFD54A', '#F2A900'], ink: '#3A2A00' },
  high:     { color: '#F57C1F', gradient: ['#FFA048', '#EE6A12'], ink: '#FFFFFF' },
  veryHigh: { color: '#E5383B', gradient: ['#FF6168', '#D3283A'], ink: '#FFFFFF' },
  extreme:  { color: '#9B4DCA', gradient: ['#B36BF0', '#7A2DBD'], ink: '#FFFFFF' },
};

/** `#RRGGBB` → `#RRGGBBAA` */
export const withAlpha = (hex: string, alpha: number) =>
  hex + Math.round(alpha * 255).toString(16).padStart(2, '0');
