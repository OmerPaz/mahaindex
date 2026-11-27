import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AboutCard } from '@/components/about-card';
import { AppBar } from '@/components/app-bar';
import { ForecastCard } from '@/components/forecast-card';
import { ProtectionCard } from '@/components/protection-card';
import { SearchPanel } from '@/components/search-panel';
import { ErrorView, LoadingView } from '@/components/status-view';
import { UVHero } from '@/components/uv-hero';
import { ForecastData, useUVForecast } from '@/hooks/use-uv-forecast';
import { Place } from '@/lib/api';
import { useSettings, webDir } from '@/providers/settings';

export default function HomeScreen() {
  const { theme, scheme, isRTL } = useSettings();
  const insets = useSafeAreaInsets();
  const { state, locateMe, selectPlace, retry } = useUVForecast();
  const [searchOpen, setSearchOpen] = useState(false);

  const goToMyLocation = () => {
    setSearchOpen(false);
    locateMe();
  };
  const choosePlace = (place: Place) => {
    setSearchOpen(false);
    selectPlace(place);
  };

  let content;
  if (state.status === 'error') content = <ErrorView error={state.error} onRetry={retry} />;
  else if (!state.data) content = <LoadingView />;
  else content = <Forecast data={state.data} refreshing={state.status === 'loading'} />;

  return (
    <View {...webDir(isRTL)} style={[
        styles.page,
        { backgroundColor: theme.background },
        // Web uses the `dir` attribute instead; react-native-web rejects this style.
        Platform.OS !== 'web' && { direction: isRTL ? 'rtl' : 'ltr' },
      ]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.column}>
          {searchOpen ? (
            <SearchPanel
              onClose={() => setSearchOpen(false)}
              onUseMyLocation={goToMyLocation}
              onSelect={choosePlace}
            />
          ) : (
            <AppBar busy={state.status === 'loading' && !!state.data} onSearch={() => setSearchOpen(true)} />
          )}
          {content}
        </View>
      </ScrollView>
    </View>
  );
}

function Forecast({ data, refreshing }: { data: ForecastData; refreshing: boolean }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // Keep the chosen date when switching places; fall back to today.
  const selected = Math.max(0, data.days.findIndex(d => d.dateStr === selectedDate));
  const today = data.days.find(d => d.dateStr === data.now.dateStr) ?? data.days[0];
  if (!today) return null;

  return (
    <View style={[styles.sections, refreshing && styles.refreshing]}>
      <UVHero uv={data.currentUV} placeName={data.placeName} date={today.date} />
      <ForecastCard
        days={data.days}
        selected={selected}
        onSelect={i => setSelectedDate(data.days[i].dateStr)}
        now={data.now}
      />
      <ProtectionCard day={data.days[selected]} />
      <AboutCard />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 16 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 },
  sections: { gap: 16 },
  refreshing: { opacity: 0.55 },
});
