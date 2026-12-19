import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLatestRates, getSeries, peekLatestRates } from '../services/currencyApi';

const REFRESH_MS = 30 * 60 * 1000;

/**
 * Latest reference rates for 1 unit of `base`.
 *
 * - Paints instantly from saved data when available, then refreshes in the background.
 * - A request counter guarantees a slow response for an old `base` can never
 *   overwrite the result for the current one (no race conditions).
 * - Re-fetches when the browser comes back online and every 30 minutes.
 *
 * status: 'loading' | 'ready' | 'error'
 * meta:   { source, fetchedAt, stale, errorCode }  (stale = showing saved data after a failed refresh)
 */
export function useRates(base) {
  const [state, setState] = useState(() => init(base));
  const reqId = useRef(0);

  const load = useCallback(
    async (force = false) => {
      if (!base) return;
      const id = ++reqId.current;
      const ctrl = { aborted: false };
      const peek = peekLatestRates(base);
      setState((s) =>
        s.data?.base === base
          ? { ...s, refreshing: true }
          : peek
            ? { status: 'ready', data: peek.data, meta: peek, error: null, refreshing: true }
            : { status: 'loading', data: null, meta: null, error: null, refreshing: false },
      );
      try {
        const res = await getLatestRates(base, { force, signal: ctrl });
        if (id !== reqId.current) return;
        setState({ status: 'ready', data: res.data, meta: res, error: null, refreshing: false });
      } catch (e) {
        if (id !== reqId.current || e.code === 'aborted') return;
        setState({ status: 'error', data: null, meta: null, error: e, refreshing: false });
      }
    },
    [base],
  );

  useEffect(() => {
    load();
    return () => {
      reqId.current += 1; // invalidate any in-flight request for the previous base
    };
  }, [load]);

  useEffect(() => {
    const onOnline = () => load(true);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load(true);
    }, REFRESH_MS);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('online', onOnline);
      clearInterval(timer);
    };
  }, [load]);

  const reload = useCallback(() => load(true), [load]);

  // Never expose data that belongs to a different base than the one requested.
  const current = state.data?.base === base ? state : { ...state, status: state.status === 'error' ? 'error' : 'loading', data: null };

  return {
    status: current.status,
    data: current.data,
    rates: current.data?.rates ?? null,
    date: current.data?.date ?? null,
    meta: current.meta,
    error: current.error,
    refreshing: state.refreshing,
    reload,
  };
}

function init(base) {
  const peek = base ? peekLatestRates(base) : null;
  return peek
    ? { status: 'ready', data: peek.data, meta: peek, error: null, refreshing: false }
    : { status: 'loading', data: null, meta: null, error: null, refreshing: false };
}

/**
 * Historical series for `quotes` against `base` over `days`.
 * Same race-safety guarantees as useRates. data = { QUOTE: [{date, rate}] }
 */
export function useSeries(base, quotes, days) {
  const quotesKey = useMemo(() => [...new Set(quotes)].filter(Boolean).sort().join(','), [quotes]);
  const key = `${base}|${quotesKey}|${days}`;
  const [state, setState] = useState({ key: null, status: 'loading', data: null, meta: null, error: null });
  const reqId = useRef(0);

  const load = useCallback(
    async (force = false) => {
      const id = ++reqId.current;
      const list = quotesKey ? quotesKey.split(',') : [];
      setState((s) => (s.key === key ? { ...s, status: s.data ? 'ready' : 'loading' } : { key, status: 'loading', data: null, meta: null, error: null }));
      try {
        const res = await getSeries(base, list, days, { force, signal: { aborted: false } });
        if (id !== reqId.current) return;
        setState({ key, status: 'ready', data: res.data.series, meta: res, error: null });
      } catch (e) {
        if (id !== reqId.current || e.code === 'aborted') return;
        setState({ key, status: 'error', data: null, meta: null, error: e });
      }
    },
    [base, quotesKey, days, key],
  );

  useEffect(() => {
    load();
    return () => {
      reqId.current += 1;
    };
  }, [load]);

  useEffect(() => {
    const onOnline = () => load(true);
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [load]);

  const mine = state.key === key;
  return {
    status: mine ? state.status : 'loading',
    data: mine ? state.data : null,
    meta: mine ? state.meta : null,
    error: mine ? state.error : null,
    reload: () => load(true),
  };
}

export default useRates;
