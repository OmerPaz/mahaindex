import { useId } from 'react';
import { Platform } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { HourlyUV, UV_BANDS, UV_SCALE_MAX, uvAt, uvLevel } from '@/lib/uv';
import { useSettings } from '@/providers/settings';
import { UV_COLORS } from '@/theme/colors';

const HEIGHT = 210;
const PAD = { left: 70, right: 14, top: 26, bottom: 26 };
const X_TICKS = [0, 6, 12, 18];
/** SVG text doesn't inherit the page font in browsers (it falls back to a serif). */
const FONT = Platform.OS === 'web' ? 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' : undefined;

/** Catmull-Rom spline through the points, as cubic Béziers. */
function splinePath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    // Clamp control points so the curve never dips below zero UV.
    const c1y = Math.min(p1.y + (p2.y - p0.y) / 6, HEIGHT - PAD.bottom);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = Math.min(p2.y - (p3.y - p1.y) / 6, HEIGHT - PAD.bottom);
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Hourly UV curve for one day, coloured by WHO band. `nowHour` adds a "now" marker. */
export function UVChart({ hourly, width, nowHour }: { hourly: HourlyUV[]; width: number; nowHour?: number }) {
  const { t, theme } = useSettings();
  const ids = useId().replace(/\W/g, '');
  const fillId = `fill${ids}`;
  const strokeId = `stroke${ids}`;

  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const bottom = PAD.top + plotH;
  const toX = (h: number) => PAD.left + (h / 23) * plotW;
  const toY = (uv: number) => bottom - (Math.min(uv, UV_SCALE_MAX) / UV_SCALE_MAX) * plotH;
  /** Gradient offset for a UV value, measured from the top of the plot. */
  const offset = (uv: number) => 1 - uv / UV_SCALE_MAX;

  const curve = splinePath(hourly.map(h => ({ x: toX(h.hour), y: toY(h.uv) })));
  const area = curve && `${curve} L ${toX(hourly.at(-1)!.hour)} ${bottom} L ${toX(hourly[0].hour)} ${bottom} Z`;

  const peak = hourly.reduce<HourlyUV | null>((best, h) => (!best || h.uv > best.uv ? h : best), null);
  const peakUV = peak ? Math.round(peak.uv) : 0;
  const nowUV = nowHour === undefined ? null : uvAt(hourly, nowHour);

  // Colour stops at the top of each band, from the top of the scale down.
  const stops = [
    ...[...UV_BANDS].reverse().map(b => ({ offset: offset(b.max), color: UV_COLORS[b.level].color })),
    { offset: 1, color: UV_COLORS.low.color },
  ];

  return (
    <Svg width={width} height={HEIGHT}>
      <Defs>
        <LinearGradient id={fillId} x1="0" y1={PAD.top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          {stops.map(s => (
            <Stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={0.02 + 0.33 * (1 - s.offset)} />
          ))}
        </LinearGradient>
        <LinearGradient id={strokeId} x1="0" y1={PAD.top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          {stops.map(s => (
            <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
          ))}
        </LinearGradient>
      </Defs>

      {/* Band thresholds */}
      {UV_BANDS.map(b => (
        <G key={b.level}>
          <Line x1={PAD.left} y1={toY(b.max)} x2={width - PAD.right} y2={toY(b.max)} stroke={theme.border} strokeWidth={1} />
          <Circle cx={8} cy={toY(b.max) - 0.5} r={3} fill={UV_COLORS[b.level].color} />
          <SvgText fontFamily={FONT} x={16} y={toY(b.max) + 3.5} fontSize={10} fontWeight="500" fill={theme.muted}>
            {t.levels[b.level]}
          </SvgText>
        </G>
      ))}
      <Line x1={PAD.left} y1={bottom} x2={width - PAD.right} y2={bottom} stroke={theme.border} strokeWidth={1} />

      {/* Curve */}
      {!!area && <Path d={area} fill={`url(#${fillId})`} />}
      {!!curve && <Path d={curve} fill="none" stroke={`url(#${strokeId})`} strokeWidth={3} strokeLinecap="round" />}

      {/* Now marker */}
      {nowHour !== undefined && nowUV !== null && (
        <G>
          <Line
            x1={toX(nowHour)}
            y1={PAD.top}
            x2={toX(nowHour)}
            y2={bottom}
            stroke={theme.muted}
            strokeWidth={1}
            strokeDasharray="3,4"
          />
          <Circle cx={toX(nowHour)} cy={toY(nowUV)} r={6} fill={theme.surface} stroke={theme.text} strokeWidth={2.5} />
        </G>
      )}

      {/* Peak */}
      {peak && peakUV > 0 && (
        <G>
          <Circle
            cx={toX(peak.hour)}
            cy={toY(peak.uv)}
            r={5}
            fill={UV_COLORS[uvLevel(peak.uv)].color}
            stroke={theme.surface}
            strokeWidth={2}
          />
          <SvgText
            fontFamily={FONT}
            x={toX(peak.hour)}
            y={toY(peak.uv) - 11}
            fontSize={13}
            fontWeight="700"
            fill={theme.text}
            textAnchor="middle">
            {peakUV}
          </SvgText>
        </G>
      )}

      {/* Hours */}
      {X_TICKS.map(h => (
        <SvgText fontFamily={FONT} key={h} x={toX(h)} y={bottom + 18} fontSize={10} fill={theme.muted} textAnchor="middle">
          {t.formatHour(h)}
        </SvgText>
      ))}
    </Svg>
  );
}
