import { CloudOff, Info } from 'lucide-react';
import { CACHE } from '../../services/currencyApi';
import { timeAgo } from '../../utils/formatCurrency';
import { useApp } from '../../context/AppContext';

/**
 * Warns whenever the numbers on screen are *saved* data rather than a fresh fetch.
 * Cached rates are never presented as current.
 */
export default function RateStatus({ meta }) {
  const { locale } = useApp();
  if (!meta || !meta.stale) return null;

  const age = Date.now() - meta.fetchedAt;
  const outdated = age > CACHE.outdatedAfter;
  const reason =
    meta.errorCode === 'offline'
      ? "You're offline"
      : 'The rate service is unavailable';

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-2xl border p-3 text-sm ${
        outdated ? 'border-warn/40 bg-warn/10' : 'border-line bg-elevated/60'
      }`}
    >
      <CloudOff className={`mt-0.5 h-4 w-4 shrink-0 ${outdated ? 'text-warn' : 'text-mute'}`} aria-hidden="true" />
      <p className="text-mute">
        <span className="font-semibold text-ink">{reason}.</span> Showing saved rates from{' '}
        {timeAgo(meta.fetchedAt, locale)}.
        {outdated && <span className="font-semibold text-warn"> These rates may be outdated.</span>}
      </p>
    </div>
  );
}

export function ReferenceNote({ className = '' }) {
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed text-mute ${className}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        Reference rates from central banks and official sources via{' '}
        <a href="https://frankfurter.dev" target="_blank" rel="noreferrer" className="underline decoration-dotted hover:text-ink">
          Frankfurter
        </a>
        , published once or a few times a day. They are not live trading prices.
      </span>
    </p>
  );
}
