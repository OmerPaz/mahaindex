import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { usePlaceSearch } from '@/hooks/use-place-search';
import { Place } from '@/lib/api';
import { useSettings } from '@/providers/settings';

import { AppText, Card, Icon, IconName } from './primitives';

export function SearchPanel({
  onClose,
  onUseMyLocation,
  onSelect,
}: {
  onClose: () => void;
  onUseMyLocation: () => void;
  onSelect: (place: Place) => void;
}) {
  const { t, theme, isRTL, lang } = useSettings();
  const [query, setQuery] = useState('');
  const { results, searching, active } = usePlaceSearch(query, lang);

  return (
    <View style={styles.wrap}>
      <View style={[styles.field, { backgroundColor: theme.surface, borderColor: theme.border, boxShadow: theme.shadow }]}>
        <Icon name="search" color={theme.muted} />
        <TextInput
          style={[styles.input, { color: theme.text, textAlign: isRTL ? 'right' : 'left' }]}
          placeholder={t.searchCity}
          placeholderTextColor={theme.muted}
          value={query}
          onChangeText={setQuery}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => results[0] && onSelect(results[0])}
        />
        {searching ? (
          <ActivityIndicator size="small" color={theme.muted} />
        ) : (
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t.a11y.closeSearch}>
            <Icon name="close" color={theme.muted} />
          </Pressable>
        )}
      </View>

      <Card style={styles.results}>
        <ResultRow icon="myLocation" title={t.useMyLocation} accent onPress={onUseMyLocation} />
        {results.map(place => (
          <ResultRow
            key={place.id}
            icon="city"
            title={place.name}
            subtitle={[place.admin1, place.country].filter(Boolean).join(', ')}
            onPress={() => onSelect(place)}
          />
        ))}
        {active && !searching && results.length === 0 && (
          <AppText muted style={styles.empty}>
            {t.noCities}
          </AppText>
        )}
      </Card>
    </View>
  );
}

function ResultRow({
  icon,
  title,
  subtitle,
  accent = false,
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  accent?: boolean;
  onPress: () => void;
}) {
  const { theme } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? theme.surfaceAlt : 'transparent' }]}>
      <View style={[styles.rowIcon, { backgroundColor: theme.surfaceAlt }]}>
        <Icon name={icon} size={18} color={accent ? theme.text : theme.muted} />
      </View>
      <View style={styles.rowText}>
        <AppText style={styles.rowTitle}>{title}</AppText>
        {!!subtitle && (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingVertical: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 18,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: { flex: 1, fontSize: 16, height: '100%', outlineWidth: 0 },
  results: { padding: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 18 },
  rowIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontWeight: '600' },
  empty: { textAlign: 'center', paddingVertical: 14 },
});
