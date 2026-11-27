import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { UV_SCALE_MAX, uvLevel } from '@/lib/uv';
import { useSettings } from '@/providers/settings';
import { UV_COLORS, withAlpha } from '@/theme/colors';

import { AppText, Icon } from './primitives';
import { SunIcon } from './sun-icon';

/** The big, level-coloured "UV right now" card. */
export function UVHero({ uv, placeName, date }: { uv: number; placeName: string; date: Date }) {
  const { t, isRTL } = useSettings();
  const level = uvLevel(uv);
  const { gradient, ink } = UV_COLORS[level];
  const gradientId = `hero${useId().replace(/\W/g, '')}`;

  return (
    <View style={[styles.card, { boxShadow: `0px 16px 40px ${withAlpha(gradient[1], 0.35)}` }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={gradient[0]} />
            <Stop offset="1" stopColor={gradient[1]} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>

      <View style={[styles.decoration, isRTL ? { left: -56 } : { right: -56 }]}>
        <SunIcon size={240} color={withAlpha(ink, 0.18)} strokeRatio={0.03} />
      </View>

      <View style={styles.place}>
        <Icon name="pin" size={16} color={ink} />
        <AppText color={ink} style={styles.placeName} numberOfLines={1}>
          {placeName}
        </AppText>
      </View>
      <AppText variant="caption" color={withAlpha(ink, 0.8)}>
        {t.formatDate(date)}
      </AppText>

      <AppText variant="label" color={withAlpha(ink, 0.8)} style={styles.label}>
        {t.currentUV}
      </AppText>
      <View style={styles.reading}>
        <AppText variant="display" color={ink} accessibilityLabel={`UV ${uv}`}>
          {uv}
        </AppText>
        <View style={styles.levelBox}>
          <AppText variant="title" color={ink} style={styles.levelName}>
            {t.levels[level]}
          </AppText>
          <AppText color={withAlpha(ink, 0.85)}>{t.advice[level]}</AppText>
        </View>
      </View>

      <UVMeter uv={uv} ink={ink} />
    </View>
  );
}

/** 12 segments, filled up to the current UV. */
function UVMeter({ uv, ink }: { uv: number; ink: string }) {
  return (
    <View style={styles.meter} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: UV_SCALE_MAX }, (_, i) => (
        <View key={i} style={[styles.segment, { backgroundColor: withAlpha(ink, i < uv ? 0.95 : 0.22) }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 32, padding: 24, overflow: 'hidden', minHeight: 300 },
  decoration: { position: 'absolute', top: -56, pointerEvents: 'none' },
  place: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  placeName: { fontSize: 17, fontWeight: '700', flexShrink: 1 },
  label: { marginTop: 36 },
  reading: { flexDirection: 'row', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' },
  levelBox: { flex: 1, minWidth: 140, paddingBottom: 16, gap: 2 },
  levelName: { fontSize: 26, lineHeight: 30 },
  meter: { flexDirection: 'row', gap: 4, marginTop: 20 },
  segment: { flex: 1, height: 8, borderRadius: 4 },
});
