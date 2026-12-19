import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { clearApiCache, getCurrencies } from '../services/currencyApi';
import { storage } from '../utils/storage';
import { resolveLocale } from '../utils/formatCurrency';
import { sanitizeAmount } from '../utils/conversion';
import { useTheme } from '../hooks/useTheme';

const DEFAULT_SETTINGS = {
  theme: 'system', // follows the OS on first visit
  defaultBase: 'USD',
  defaultTarget: 'INR',
  locale: 'auto',
  decimals: 'auto',
};
const DEFAULT_MULTI = ['INR', 'EUR', 'GBP', 'AED', 'JPY', 'CAD'];
const HISTORY_LIMIT = 30;

const AppContext = createContext(null);

export function AppProvider({ children }) {
  /* ------------------------------ settings ------------------------------ */
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...storage.get('settings', {}) }));
  useEffect(() => {
    storage.set('settings', settings);
  }, [settings]);
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);
  const setThemePref = useCallback((theme) => updateSettings({ theme }), [updateSettings]);
  const theme = useTheme(settings.theme, setThemePref);
  const locale = useMemo(() => resolveLocale(settings.locale), [settings.locale]);

  /* ----------------------- active pair + amount ------------------------- */
  const [pair, setPairState] = useState(() => {
    const saved = storage.get('pair');
    return saved?.from && saved?.to ? saved : { from: settings.defaultBase, to: settings.defaultTarget };
  });
  useEffect(() => {
    storage.set('pair', pair);
  }, [pair]);
  const setPair = useCallback((patch) => setPairState((p) => ({ ...p, ...patch })), []);
  const swapPair = useCallback(() => setPairState((p) => ({ from: p.to, to: p.from })), []);

  const [amount, setAmountState] = useState(() => storage.get('amount', '100'));
  useEffect(() => {
    storage.set('amount', amount);
  }, [amount]);
  const setAmount = useCallback((v) => setAmountState(sanitizeAmount(v)), []);

  /* ------------------------------ favorites ----------------------------- */
  const [favorites, setFavorites] = useState(() => storage.get('favorites', []));
  useEffect(() => {
    storage.set('favorites', favorites);
  }, [favorites]);
  const toggleFavorite = useCallback(
    (code) => setFavorites((f) => (f.includes(code) ? f.filter((c) => c !== code) : [...f, code])),
    [],
  );

  /* ------------------------------- history ------------------------------ */
  const [history, setHistory] = useState(() => storage.get('history', []));
  useEffect(() => {
    storage.set('history', history);
  }, [history]);
  const addHistory = useCallback((entry) => {
    setHistory((h) => {
      const top = h[0];
      if (top && top.amount === entry.amount && top.from === entry.from && top.to === entry.to) return h;
      return [{ ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ts: Date.now() }, ...h].slice(0, HISTORY_LIMIT);
    });
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const removeHistory = useCallback((id) => setHistory((h) => h.filter((x) => x.id !== id)), []);

  /* ------------------------ multi-currency targets ---------------------- */
  const [multiTargets, setMultiTargets] = useState(() => storage.get('multi', DEFAULT_MULTI));
  useEffect(() => {
    storage.set('multi', multiTargets);
  }, [multiTargets]);

  /* ----------------------------- currency list -------------------------- */
  const [currencyState, setCurrencyState] = useState({ status: 'loading', list: [], error: null, meta: null });
  const loadCurrencies = useCallback(async (force = false) => {
    setCurrencyState((s) => ({ ...s, status: s.list.length ? 'ready' : 'loading', error: null }));
    try {
      const res = await getCurrencies({ force });
      setCurrencyState({ status: 'ready', list: res.data, error: null, meta: res });
    } catch (e) {
      setCurrencyState({ status: 'error', list: [], error: e, meta: null });
    }
  }, []);
  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);
  const currencyByCode = useMemo(() => Object.fromEntries(currencyState.list.map((c) => [c.code, c])), [currencyState.list]);

  /* ------------------------------ online state -------------------------- */
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const on = () => {
      setOnline(true);
      loadCurrencies(true);
    };
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [loadCurrencies]);

  /* -------------------------------- toasts ------------------------------ */
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const toast = useCallback((message, tone = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  /* ---------------------------- maintenance ----------------------------- */
  const clearCachedData = useCallback(() => {
    clearApiCache();
    loadCurrencies(true);
  }, [loadCurrencies]);

  const resetDefaults = useCallback(
    (patch) => {
      updateSettings(patch);
      const base = patch.defaultBase;
      const target = patch.defaultTarget;
      if (base || target) setPairState((p) => ({ from: base ?? p.from, to: target ?? p.to }));
    },
    [updateSettings],
  );

  const value = useMemo(
    () => ({
      settings, updateSettings, resetDefaults, theme, locale,
      pair, setPair, swapPair, amount, setAmount,
      favorites, toggleFavorite,
      history, addHistory, clearHistory, removeHistory,
      multiTargets, setMultiTargets,
      currencies: currencyState, currencyByCode, reloadCurrencies: loadCurrencies,
      online, toasts, toast, clearCachedData,
    }),
    [
      settings, updateSettings, resetDefaults, theme, locale, pair, setPair, swapPair, amount, setAmount,
      favorites, toggleFavorite, history, addHistory, clearHistory, removeHistory, multiTargets,
      currencyState, currencyByCode, loadCurrencies, online, toasts, toast, clearCachedData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
