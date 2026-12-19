// Pure helpers for parsing amounts and doing the maths.

const MAX_INT_DIGITS = 12;
const MAX_DEC_DIGITS = 8;

/**
 * Clean whatever the user typed into a safe decimal string:
 * digits and a single ".", no signs, no letters, thousands separators removed.
 */
export function sanitizeAmount(raw) {
  let s = String(raw ?? '')
    .replace(/,/g, '')
    .replace(/[^\d.]/g, '');

  const firstDot = s.indexOf('.');
  if (firstDot !== -1) {
    s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, '');
  }

  let [int, dec] = s.split('.');
  int = int.slice(0, MAX_INT_DIGITS).replace(/^0+(?=\d)/, '');
  if (dec !== undefined) dec = dec.slice(0, MAX_DEC_DIGITS);
  return dec !== undefined ? `${int}.${dec}` : int;
}

/** @returns {{ value: number|null, error: null|'empty'|'invalid' }} */
export function parseAmount(str) {
  const s = String(str ?? '').trim();
  if (s === '') return { value: null, error: 'empty' };
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || s === '.') return { value: null, error: 'invalid' };
  return { value: n, error: null };
}

export const convertAmount = (amount, rate) => amount * rate;

/** Percentage change from `previous` to `current`, or null if not computable. */
export function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function isoDate(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function isoDaysAgo(days, from = new Date()) {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() - days);
  return isoDate(d);
}

/**
 * Last point in an ascending `[{date, rate}]` series whose date is on or before
 * `date` (YYYY-MM-DD), or null if the series doesn't reach back that far.
 */
export function pointOnOrBefore(series, date) {
  if (!series?.length || series[0].date > date) return null;
  let found = null;
  for (const p of series) {
    if (p.date <= date) found = p;
    else break;
  }
  return found;
}

/**
 * Movement figures derived only from an actual series:
 * latest, previous available rate, and 7d / 30d changes when the data reaches back.
 */
export function summariseMovement(series) {
  if (!series || series.length === 0) return null;
  const latest = series[series.length - 1];
  const previous = series.length > 1 ? series[series.length - 2] : null;
  const at = (days) => {
    const p = pointOnOrBefore(series, isoDaysAgo(days, new Date(`${latest.date}T00:00:00Z`)));
    return p ? percentChange(latest.rate, p.rate) : null;
  };
  return {
    latest,
    previous,
    changePrev: previous ? percentChange(latest.rate, previous.rate) : null,
    change7d: at(7),
    change30d: at(30),
  };
}
