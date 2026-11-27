import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { DayForecast } from '@/lib/uv';
import { useSettings, webDir } from '@/providers/settings';
import { UV_COLORS } from '@/theme/colors';

import { AppText, Card } from './primitives';
import { UVChart } from './uv-chart';

/** Week strip + hourly chart for the selected day. */
export function ForecastCard({
  days,
  selected,
  onSelect,
  now,
}: {
  days: DayForecast[];
  selected: number;
  onSelect: (index: number) => void;
  now: { dateStr: string; hour: number };
}) {
  const { t } = useSettings();
  const [chartWidth, setChartWidth] = useState(0);
  const day = days[selected];

  return (
    <Card>
      <AppText variant="title">{t.dailyForecast}</AppText>

      <View style={styles.week}>
        {days.map((d, i) => (
          <DayPill key={d.dateStr} day={d} selected={i === selected} onPress={() => onSelect(i)} />
        ))}
      </View>

      {/* Charts read left-to-right in both languages. */}
      <View
        {...webDir(false)}
        style={styles.chart}
        onLayout={e => setChartWidth(Math.floor(e.nativeEvent.layout.width))}>
        {chartWidth > 0 && (
          <UVChart
            hourly={day.hourly}
            width={chartWidth}
            nowHour={day.dateStr === now.dateStr ? now.hour : undefined}
          />
        )}
      </View>
    </Card>
  );
}

function DayPill({ day, selected, onPress }: { day: DayForecast; selected: boolean; onPress: () => void }) {
  const { t, theme } = useSettings();
  const { color, ink } = UV_COLORS[day.level];
  const fg = selected ? theme.background : theme.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: selected ? theme.text : pressed ? theme.surfaceAlt : 'transparent' },
      ]}>
      <AppText variant="caption" color={selected ? theme.background : theme.muted} style={styles.center}>
        {t.dayLetters[day.date.getDay()]}
      </AppText>
      <AppText color={fg} style={[styles.center, styles.dayNum]}>
        {day.date.getDate()}
      </AppText>
      <View style={[styles.badge, { backgroundColor: color }]}>
        <AppText color={ink} style={[styles.center, styles.badgeText]}>
          {Math.round(day.peakUV)}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: 4, marginTop: 16, marginBottom: 8 },
  pill: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 20, minWidth: 40 },
  center: { textAlign: 'center' },
  dayNum: { fontSize: 17, fontWeight: '700' },
  badge: { minWidth: 26, height: 20, borderRadius: 10, paddingHorizontal: 5, justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  chart: { width: '100%', marginTop: 8, ...(Platform.OS !== 'web' && { direction: 'ltr' as const }) },
});
