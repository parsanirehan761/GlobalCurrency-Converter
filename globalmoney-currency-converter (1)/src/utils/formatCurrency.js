// Formatting helpers. All of them take an explicit `locale` so the
// "Number format" setting applies consistently across the app.

export function resolveLocale(pref) {
  if (pref && pref !== 'auto') return pref;
  if (typeof navigator !== 'undefined' && navigator.language) return navigator.language;
  return 'en-US';
}

/**
 * Money with a currency symbol.
 * decimals: 'auto' (currency default, with extra precision for tiny values) or a number.
 */
export function formatMoney(value, code, { locale = 'en-US', decimals = 'auto' } = {}) {
  if (!Number.isFinite(value)) return '—';
  const opts = { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' };
  if (decimals !== 'auto') {
    opts.minimumFractionDigits = Number(decimals);
    opts.maximumFractionDigits = Number(decimals);
  } else if (value !== 0 && Math.abs(value) < 0.01) {
    opts.minimumFractionDigits = 2;
    opts.maximumFractionDigits = 8;
  }
  try {
    return new Intl.NumberFormat(locale, opts).format(value);
  } catch {
    // Unknown currency code or locale – fall back to a plain number + code.
    return `${formatNumber(value, { locale, maximumFractionDigits: 2 })} ${code}`;
  }
}

/** The narrow symbol for a currency in a locale ("$", "₹", "€"), or the code if unknown. */
export function currencySymbol(code, locale = 'en-US') {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    return parts.find((p) => p.type === 'currency')?.value ?? code;
  } catch {
    return code;
  }
}

export function formatNumber(value, { locale = 'en-US', ...opts } = {}) {
  if (!Number.isFinite(value)) return '—';
  try {
    return new Intl.NumberFormat(locale, opts).format(value);
  } catch {
    return String(value);
  }
}

/** Exchange rates need more precision the smaller they are. */
export function formatRate(rate, locale = 'en-US') {
  if (!Number.isFinite(rate)) return '—';
  const digits = rate >= 100 ? 2 : rate >= 1 ? 4 : rate >= 0.01 ? 6 : 8;
  return formatNumber(rate, { locale, minimumFractionDigits: Math.min(2, digits), maximumFractionDigits: digits });
}

export function formatPercent(value, locale = 'en-US') {
  if (value == null || !Number.isFinite(value)) return '—';
  const s = formatNumber(Math.abs(value), { locale, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${s}%`;
}

/** Format a YYYY-MM-DD string without time-zone drift. */
export function formatDate(iso, locale = 'en-US', opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(d);
  } catch {
    return iso;
  }
}

export function formatDateTime(ts, locale = 'en-US') {
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

export function timeAgo(ts, locale = 'en-US') {
  if (!ts) return '';
  const diff = Math.round((ts - Date.now()) / 1000); // negative = past
  const abs = Math.abs(diff);
  let rtf;
  try {
    rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  } catch {
    rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  }
  if (abs < 45) return rtf.format(0, 'second');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}
