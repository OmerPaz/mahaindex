/**
 * Tiny observable key-value store for user preferences.
 * Persists to localStorage on web; on native it lives in memory for the session.
 */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function backend(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null; // e.g. storage disabled by privacy settings
  }
}

export const storage = {
  get(key: string): string | null {
    try {
      const store = backend();
      return store ? store.getItem(key) : (memory.get(key) ?? null);
    } catch {
      return memory.get(key) ?? null;
    }
  },

  set(key: string, value: string | null) {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
    try {
      if (value === null) backend()?.removeItem(key);
      else backend()?.setItem(key, value);
    } catch {
      /* quota / privacy errors: the in-memory copy still works */
    }
    listeners.forEach(notify => notify());
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
