import { createContext, PropsWithChildren, use, useCallback, useEffect, useSyncExternalStore } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { isLang, Lang, STRINGS, Strings } from '@/i18n/strings';
import { storage } from '@/lib/storage';
import { isScheme, Scheme, Theme, THEMES } from '@/theme/colors';

interface Settings {
  scheme: Scheme;
  theme: Theme;
  toggleScheme: () => void;
  lang: Lang;
  t: Strings;
  isRTL: boolean;
  toggleLang: () => void;
}

const SettingsContext = createContext<Settings | null>(null);

/**
 * A string preference persisted across visits, or `null` if unset.
 * The server snapshot is always `null`, so statically rendered web HTML matches hydration.
 */
function usePersistedPreference<T extends string>(key: string, isValid: (v: string) => v is T) {
  const raw = useSyncExternalStore(storage.subscribe, () => storage.get(key), () => null);
  const value = raw !== null && isValid(raw) ? raw : null;
  const update = useCallback((next: T | null) => storage.set(key, next), [key]);
  return [value, update] as const;
}

const DEFAULT_LANG: Lang = 'he';
const noopSubscribe = () => () => {};

export function SettingsProvider({ children }: PropsWithChildren) {
  // The static web HTML is rendered without knowing the visitor's system theme, so ignore it
  // until hydration is done — otherwise the pre-rendered markup keeps the wrong colours.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const systemScheme = useColorScheme();
  // No saved scheme → follow the system setting.
  const [savedScheme, setSavedScheme] = usePersistedPreference('mahaindex_scheme', isScheme);
  const [savedLang, setSavedLang] = usePersistedPreference('mahaindex_lang', isLang);

  const scheme: Scheme = savedScheme ?? (hydrated && systemScheme === 'dark' ? 'dark' : 'light');
  const lang: Lang = savedLang ?? DEFAULT_LANG;

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.style.colorScheme = scheme;
      document.body.style.backgroundColor = THEMES[scheme].background;
    }
  }, [lang, scheme]);

  const value: Settings = {
    scheme,
    theme: THEMES[scheme],
    toggleScheme: () => setSavedScheme(scheme === 'dark' ? 'light' : 'dark'),
    lang,
    t: STRINGS[lang],
    isRTL: lang === 'he',
    toggleLang: () => setSavedLang(lang === 'en' ? 'he' : 'en'),
  };

  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export function useSettings(): Settings {
  const ctx = use(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}

/**
 * `dir` attribute for react-native-web (drives text bidi and flex-row order in the browser).
 * Spread onto a View/Text; pair with a `direction` style for native layout.
 */
export function webDir(isRTL: boolean): object {
  return Platform.OS === 'web' ? { dir: isRTL ? 'rtl' : 'ltr' } : {};
}
