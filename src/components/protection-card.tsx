import { StyleSheet, View } from 'react-native';

import { DayForecast, protectionWindow } from '@/lib/uv';
import { useSettings } from '@/providers/settings';
import { UV_COLORS, withAlpha } from '@/theme/colors';

import { AppText, Card, Icon } from './primitives';

/** When to cover up on the selected day. */
export function ProtectionCard({ day }: { day: DayForecast }) {
  const { t } = useSettings();
  const window = protectionWindow(day.hourly);
  const accent = window ? UV_COLORS[day.level].color : UV_COLORS.low.color;

  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: withAlpha(accent, 0.16) }]}>
        <Icon name={window ? 'umbrella' : 'check'} size={26} color={accent} />
      </View>
      <View style={styles.text}>
        <AppText variant="label" muted>
          {window ? t.protectionTitle : t.lowUVTitle}
        </AppText>
        {window && (
          <AppText variant="title" style={styles.range}>
            {t.formatHour(window.start)} – {t.formatHour(window.end)}
          </AppText>
        )}
        <AppText muted>{window ? t.protectionBody : t.lowUVBody}</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconWrap: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 4 },
  range: { fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] },
});
