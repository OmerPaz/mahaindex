/** Small building blocks shared by every screen section. */
import { SymbolView } from 'expo-symbols';
import type { ComponentProps, PropsWithChildren } from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';

import { useSettings, webDir } from '@/providers/settings';

// ── Text ──────────────────────────────────────────────────────────────
type TextVariant = 'display' | 'title' | 'body' | 'label' | 'caption';

export function AppText({
  variant = 'body',
  muted = false,
  color,
  style,
  ...props
}: TextProps & { variant?: TextVariant; muted?: boolean; color?: string }) {
  const { theme, isRTL } = useSettings();
  return (
    <Text
      {...props}
      {...webDir(isRTL)}
      style={[
        text[variant],
        { color: color ?? (muted ? theme.muted : theme.text), writingDirection: isRTL ? 'rtl' : 'ltr' },
        // On the web, `dir` already aligns text to the start edge.
        Platform.OS !== 'web' && { textAlign: isRTL ? 'right' : 'left' },
        style,
      ]}
    />
  );
}

const text = StyleSheet.create({
  display: { fontSize: 104, lineHeight: 108, fontWeight: '200', letterSpacing: -4, fontVariant: ['tabular-nums'] },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3 },
  body: { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
  caption: { fontSize: 13, lineHeight: 18 },
});

// ── Icon ──────────────────────────────────────────────────────────────
/** One name per platform: SF Symbol on iOS, Material Symbol on Android & web. */
const ICONS = {
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  moon: { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' },
  sun: { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' },
  pin: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  city: { ios: 'building.2', android: 'location_city', web: 'location_city' },
  myLocation: { ios: 'location.fill', android: 'near_me', web: 'near_me' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  umbrella: { ios: 'umbrella.fill', android: 'umbrella', web: 'umbrella' },
  check: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  offline: { ios: 'icloud.slash', android: 'cloud_off', web: 'cloud_off' },
  external: { ios: 'arrow.up.right', android: 'north_east', web: 'north_east' },
} as const satisfies Record<string, ComponentProps<typeof SymbolView>['name']>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const { theme } = useSettings();
  return <SymbolView name={ICONS[name]} size={size} tintColor={color ?? theme.text} />;
}

// ── Card ──────────────────────────────────────────────────────────────
export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { theme } = useSettings();
  return (
    <View
      style={[
        surfaces.card,
        { backgroundColor: theme.surface, borderColor: theme.border, boxShadow: theme.shadow },
        style,
      ]}>
      {children}
    </View>
  );
}

// ── Buttons ───────────────────────────────────────────────────────────
export function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const { theme } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        surfaces.iconButton,
        { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.6 : 1 },
      ]}>
      <Icon name={icon} size={20} />
    </Pressable>
  );
}

export function PillButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { theme } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [surfaces.pill, { backgroundColor: theme.text, opacity: pressed ? 0.75 : 1 }]}>
      <AppText style={surfaces.pillLabel} color={theme.background}>
        {label}
      </AppText>
    </Pressable>
  );
}

const surfaces = StyleSheet.create({
  card: { borderRadius: 28, borderWidth: StyleSheet.hairlineWidth, padding: 20 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999, alignSelf: 'center' },
  pillLabel: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
});
