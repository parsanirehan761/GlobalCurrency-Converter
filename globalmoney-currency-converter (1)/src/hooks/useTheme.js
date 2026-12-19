import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

const query = () => window.matchMedia('(prefers-color-scheme: dark)');

/**
 * Resolves the theme preference ('system' | 'light' | 'dark') to an actual theme,
 * keeps <html> in sync, and follows OS changes while the preference is 'system'.
 * The preference itself is stored with the rest of the settings (see AppContext).
 */
export function useTheme(preference, setPreference) {
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? query().matches : true,
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = query();
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved = preference === 'light' || preference === 'dark' ? preference : systemDark ? 'dark' : 'light';

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    root.dataset.theme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#101C18' : '#F5F7F4');
  }, [resolved]);

  const toggle = useCallback(
    () => setPreference(resolved === 'dark' ? 'light' : 'dark'),
    [resolved, setPreference],
  );

  return { preference, resolved, toggle, setTheme: setPreference };
}

export default useTheme;
