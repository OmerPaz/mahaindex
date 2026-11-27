import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useSettings } from '@/providers/settings';
import { UV_COLORS } from '@/theme/colors';

import { AppText, IconButton } from './primitives';
import { SunIcon } from './sun-icon';

export function AppBar({ busy, onSearch }: { busy: boolean; onSearch: () => void }) {
  const { t, theme, scheme, toggleScheme, toggleLang } = useSettings();

  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <SunIcon size={30} color={UV_COLORS.high.color} strokeRatio={0.08} />
        <AppText variant="title" style={styles.title}>
          {t.appName}
        </AppText>
        {busy && <ActivityIndicator size="small" color={theme.muted} />}
      </View>

      <View style={styles.actions}>
        <IconButton icon="search" label={t.a11y.search} onPress={onSearch} />
        <IconButton
          icon={scheme === 'dark' ? 'sun' : 'moon'}
          label={scheme === 'dark' ? t.a11y.lightMode : t.a11y.darkMode}
          onPress={toggleScheme}
        />
        <Pressable
          onPress={toggleLang}
          accessibilityRole="button"
          accessibilityLabel={t.a11y.switchLang}
          hitSlop={6}
          style={({ pressed }) => [
            styles.lang,
            { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.6 : 1 },
          ]}>
          <AppText style={styles.langLabel}>{t.langToggleLabel}</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  title: { fontSize: 22, letterSpacing: -0.5 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lang: {
    height: 42,
    minWidth: 42,
    paddingHorizontal: 12,
    borderRadius: 21,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langLabel: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
