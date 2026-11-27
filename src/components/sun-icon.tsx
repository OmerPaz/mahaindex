import Svg, { Circle, Line } from 'react-native-svg';

/** Outline sun with 8 rays. */
export function SunIcon({ size = 72, color, strokeRatio = 0.045 }: { size?: number; color: string; strokeRatio?: number }) {
  const c = size / 2;
  const r = size * 0.21;
  const inner = size * 0.32;
  const outer = size * 0.46;
  const sw = size * strokeRatio;

  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={sw} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return (
          <Line
            key={i}
            x1={c + Math.cos(a) * inner}
            y1={c + Math.sin(a) * inner}
            x2={c + Math.cos(a) * outer}
            y2={c + Math.sin(a) * outer}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
}
