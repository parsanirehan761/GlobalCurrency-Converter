// Safe, namespaced localStorage helpers. Every key is prefixed with "gm:".
// Cached API responses live under "gm:cache:" so they can be cleared separately
// from user data (settings, favorites, history).

const PREFIX = 'gm:';

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

export const storage = {
  get(key, fallback = null) {
    if (!hasStorage()) return fallback;
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    if (!hasStorage()) return false;
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      // Quota exceeded or storage blocked – the app keeps working without it.
      return false;
    }
  },

  remove(key) {
    if (!hasStorage()) return;
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  },

  /** All keys (without the app prefix) that start with `prefix`. */
  keys(prefix = '') {
    if (!hasStorage()) return [];
    const out = [];
    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(PREFIX + prefix)) out.push(k.slice(PREFIX.length));
      }
    } catch {
      /* ignore */
    }
    return out;
  },

  clearPrefix(prefix) {
    this.keys(prefix).forEach((k) => this.remove(k));
  },
};

/** Keep at most `max` cache entries under `prefix`, dropping the oldest. */
export function pruneCache(prefix, max) {
  const keys = storage.keys(prefix);
  if (keys.length <= max) return;
  const entries = keys
    .map((k) => ({ k, t: storage.get(k)?.fetchedAt ?? 0 }))
    .sort((a, b) => a.t - b.t);
  entries.slice(0, keys.length - max).forEach(({ k }) => storage.remove(k));
}
