import { Slot } from 'expo-router';

import { SettingsProvider } from '@/providers/settings';

// Single-screen app: render the route directly, without a navigator or header.
export default function Layout() {
  return (
    <SettingsProvider>
      <Slot />
    </SettingsProvider>
  );
}
