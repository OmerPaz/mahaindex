import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { ErrorKey } from '@/i18n/strings';
import { useSettings } from '@/providers/settings';
import { UV_COLORS } from '@/theme/colors';

import { AppText, Icon, PillButton } from './primitives';
import { SunIcon } from './sun-icon';

export function LoadingView() {
  const { t } = useSettings();
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.set(withRepeat(withTiming(360, { duration: 6000, easing: Easing.linear }), -1));
    return () => cancelAnimation(rotation);
  }, [rotation]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  return (
    <View style={styles.center}>
      <Animated.View style={spin}>
        <SunIcon size={88} color={UV_COLORS.high.color} strokeRatio={0.05} />
      </Animated.View>
      <AppText muted style={styles.message}>
        {t.findingSun}
      </AppText>
    </View>
  );
}

export function ErrorView({ error, onRetry }: { error: ErrorKey; onRetry: () => void }) {
  const { t, theme } = useSettings();
  return (
    <View style={styles.center}>
      <View style={[styles.errorIcon, { backgroundColor: theme.surfaceAlt }]}>
        <Icon name="offline" size={36} color={theme.muted} />
      </View>
      <AppText muted style={styles.message}>
        {t.errors[error]}
      </AppText>
      <PillButton label={t.tryAgain} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 20, paddingVertical: 96, paddingHorizontal: 24 },
  message: { textAlign: 'center' },
  errorIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
});
