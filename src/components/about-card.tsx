import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useSettings } from '@/providers/settings';

import { AppText, Card, Icon } from './primitives';

const WHO_URL = 'https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index';
const OPEN_METEO_URL = 'https://open-meteo.com/';

export function AboutCard() {
  const { t, theme } = useSettings();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Card>
      <AppText variant="title">{t.aboutTitle}</AppText>
      <View style={styles.list}>
        {t.about.map((item, i) => {
          const isOpen = open === i;
          return (
            <View key={i} style={[styles.item, i > 0 && { borderTopColor: theme.border, borderTopWidth: 1 }]}>
              <Pressable
                onPress={() => setOpen(isOpen ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                style={({ pressed }) => [styles.header, pressed && { opacity: 0.6 }]}>
                <AppText style={styles.itemTitle}>{item.title}</AppText>
                <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
                  <Icon name="chevronDown" color={theme.muted} />
                </View>
              </Pressable>
              {isOpen && (
                <Animated.View entering={FadeIn.duration(220)} style={styles.body}>
                  <AppText muted>{item.body}</AppText>
                  {i === 0 && <ExternalLink label={t.learnMore} url={WHO_URL} />}
                </Animated.View>
              )}
            </View>
          );
        })}
      </View>
      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <ExternalLink label={t.dataCredit} url={OPEN_METEO_URL} subtle />
      </View>
    </Card>
  );
}

function ExternalLink({ label, url, subtle = false }: { label: string; url: string; subtle?: boolean }) {
  const { theme } = useSettings();
  const color = subtle ? theme.muted : theme.text;
  return (
    <Pressable
      onPress={() => Linking.openURL(url)}
      accessibilityRole="link"
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}>
      <AppText variant="caption" color={color} style={!subtle && styles.linkStrong}>
        {label}
      </AppText>
      <Icon name="external" size={14} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 8 },
  item: { paddingVertical: 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 12 },
  itemTitle: { flex: 1, fontWeight: '600' },
  body: { paddingBottom: 12, gap: 10 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  linkStrong: { fontWeight: '600', textDecorationLine: 'underline' },
  footer: { borderTopWidth: 1, marginTop: 4, paddingTop: 14 },
});
