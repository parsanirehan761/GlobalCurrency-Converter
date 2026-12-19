// Frankfurter API service layer (https://api.frankfurter.dev/v2).
//
// All network access in the app goes through this file. It provides:
//  - typed errors (ApiError.code) so the UI can show friendly messages
//  - in-flight request de-duplication
//  - localStorage caching with TTLs, and graceful fallback to saved data
//    when offline / the API is down (always flagged as `stale: true`)
//
// Frankfurter serves *reference* rates, not live trading quotes.

import { storage, pruneCache } from '../utils/storage';
import { isoDate, isoDaysAgo } from '../utils/conversion';

const BASE_URL = 'https://api.frankfurter.dev/v2';
const REQUEST_TIMEOUT_MS = 15000;

const HOUR = 60 * 60 * 1000;
export const CACHE = {
  currenciesTtl: 7 * 24 * HOUR, // currency list rarely changes
  ratesTtl: 30 * 60 * 1000, // don't refetch latest rates more than every 30 min
  seriesTtl: 3 * HOUR,
  outdatedAfter: 24 * HOUR, // saved data older than this is labelled "outdated"
  expiresAfter: 7 * 24 * HOUR, // saved data older than this is never used
  maxSeriesEntries: 40,
};

export class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code; // 'offline' | 'unavailable' | 'not_found' | 'invalid' | 'aborted' | 'bad_response'
    this.status = status;
  }
}

/* ------------------------------ plumbing ------------------------------ */

const inflight = new Map();
function dedupe(key, fn) {
  if (inflight.has(key)) return inflight.get(key);
  const p = fn().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

async function request(path, params = {}) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('offline', 'You are offline.');
  }
  const url = new URL(BASE_URL + path);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) {
      if (res.status === 404) throw new ApiError('not_found', 'No data found.', 404);
      if (res.status === 422 || res.status === 400) throw new ApiError('invalid', 'Request not accepted.', res.status);
      throw new ApiError('unavailable', 'Service unavailable.', res.status);
    }
    try {
      return await res.json();
    } catch {
      throw new ApiError('bad_response', 'Unexpected response from the rate service.');
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (e && e.name === 'AbortError') throw new ApiError('unavailable', 'The rate service took too long to respond.');
    // fetch() rejects with TypeError for network failures (offline, DNS, CORS...)
    throw new ApiError(navigator.onLine === false ? 'offline' : 'unavailable', 'Network error.');
  } finally {
    clearTimeout(timer);
  }
}

/** Consumers pass an AbortSignal only to *ignore* late results; shared fetches keep going. */
function throwIfAborted(signal) {
  if (signal?.aborted) throw new ApiError('aborted', 'Request cancelled.');
}

const cacheKey = (k) => `cache:${k}`;
const readCache = (k) => storage.get(cacheKey(k));
function writeCache(k, data) {
  const entry = { data, fetchedAt: Date.now() };
  if (!storage.set(cacheKey(k), entry)) {
    // Probably out of quota – free some space and retry once.
    pruneCache('cache:series:', 10);
    storage.set(cacheKey(k), entry);
  }
  return entry;
}
const ageOf = (entry) => Date.now() - entry.fetchedAt;

/**
 * Shared cache-then-network strategy.
 * Returns { data, source: 'network'|'cache', fetchedAt, stale, errorCode }.
 * `stale: true` means the network failed and saved data is being shown instead.
 */
async function cached(key, ttl, fetcher, { force = false, signal } = {}) {
  const entry = readCache(key);
  const usable = entry && ageOf(entry) < CACHE.expiresAfter;

  if (usable && !force && ageOf(entry) < ttl) {
    return { data: entry.data, source: 'cache', fetchedAt: entry.fetchedAt, stale: false, errorCode: null };
  }
  try {
    const data = await dedupe(key, fetcher);
    throwIfAborted(signal);
    const saved = writeCache(key, data);
    return { data, source: 'network', fetchedAt: saved.fetchedAt, stale: false, errorCode: null };
  } catch (e) {
    if (e.code === 'aborted') throw e;
    throwIfAborted(signal);
    if (usable) {
      return { data: entry.data, source: 'cache', fetchedAt: entry.fetchedAt, stale: true, errorCode: e.code };
    }
    throw e;
  }
}

/* ------------------------------- endpoints ------------------------------ */

/** Available (active, non-crypto, non-metal) currencies: [{ code, name, symbol }] */
export function getCurrencies(opts) {
  return cached(
    'currencies',
    CACHE.currenciesTtl,
    async () => {
      const raw = await request('/currencies');
      if (!Array.isArray(raw)) throw new ApiError('bad_response', 'Unexpected currency list.');
      return raw
        .filter((c) => c && c.iso_code && (!c.type || c.type === 'currency'))
        .map((c) => ({ code: c.iso_code, name: c.name || c.iso_code, symbol: c.symbol || '' }))
        .sort((a, b) => a.code.localeCompare(b.code));
    },
    opts,
  );
}

/**
 * Latest reference rates for 1 unit of `base`.
 * data = { base, date, rates: { QUOTE: rate }, dates: { QUOTE: 'YYYY-MM-DD' } }
 */
export function getLatestRates(base, opts) {
  return cached(
    `rates:${base}`,
    CACHE.ratesTtl,
    async () => {
      const raw = await request('/rates', { base });
      if (!Array.isArray(raw) || raw.length === 0) throw new ApiError('not_found', 'No rates returned.');
      const rates = {};
      const dates = {};
      let latest = '';
      for (const r of raw) {
        if (!r || !r.quote || typeof r.rate !== 'number') continue;
        rates[r.quote] = r.rate;
        dates[r.quote] = r.date;
        if (r.date > latest) latest = r.date;
      }
      if (!Object.keys(rates).length) throw new ApiError('not_found', 'No rates returned.');
      return { base, date: latest, rates, dates };
    },
    opts,
  );
}

/** Synchronous read of whatever is saved for `base`, so the UI can paint instantly. */
export function peekLatestRates(base) {
  const entry = readCache(`rates:${base}`);
  if (!entry || ageOf(entry) >= CACHE.expiresAfter) return null;
  return { data: entry.data, source: 'cache', fetchedAt: entry.fetchedAt, stale: false, errorCode: null };
}

/**
 * Daily history for one or more quote currencies over the last `days` days.
 * data = { base, from, to, series: { QUOTE: [{ date, rate }, ...ascending] } }
 */
export function getSeries(base, quotes, days, opts) {
  const list = [...new Set(quotes)].filter((q) => q && q !== base).sort();
  if (list.length === 0) {
    return Promise.reject(new ApiError('invalid', 'Pick two different currencies.'));
  }
  // No date in the key: the TTL handles freshness, and offline fallback keeps working across days.
  const key = `series:${base}:${list.join('-')}:${days}`;
  return cached(
    key,
    CACHE.seriesTtl,
    async () => {
      const from = isoDaysAgo(days);
      const to = isoDate();
      const raw = await request('/rates', { base, quotes: list.join(','), from, to });
      if (!Array.isArray(raw)) throw new ApiError('bad_response', 'Unexpected history response.');
      const series = {};
      for (const r of raw) {
        if (!r || r.quote === base || typeof r.rate !== 'number') continue;
        (series[r.quote] ||= []).push({ date: r.date, rate: r.rate });
      }
      Object.values(series).forEach((arr) => arr.sort((a, b) => (a.date < b.date ? -1 : 1)));
      if (!Object.keys(series).length) throw new ApiError('not_found', 'No history for this period.');
      return { base, from, to, series };
    },
    opts,
  ).then((res) => {
    pruneCache('cache:series:', CACHE.maxSeriesEntries);
    return res;
  });
}

/** Remove every saved API response (currencies, rates, history). */
export function clearApiCache() {
  storage.clearPrefix('cache:');
}

export function cacheStats() {
  const keys = storage.keys('cache:');
  const times = keys.map((k) => storage.get(k)?.fetchedAt).filter(Boolean);
  return { entries: keys.length, newest: times.length ? Math.max(...times) : null };
}
