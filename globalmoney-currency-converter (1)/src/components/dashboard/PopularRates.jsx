import { useApp } from '../../context/AppContext';
import { useRates } from '../../hooks/useRates';
import { formatDate, formatRate } from '../../utils/formatCurrency';
import CurrencyFlag from '../common/CurrencyFlag';
import ErrorMessage from '../common/ErrorMessage';
import { SkeletonRows } from '../common/LoadingSkeleton';
import RateStatus from '../common/RateStatus';

export const POPULAR = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AED', 'CAD', 'AUD', 'CHF', 'SGD'];

/** Popular rates for 1 unit of the current source currency (re-uses the converter's cached request). */
export default function PopularRates({ limit = 6 }) {
  const { pair, setPair, locale, currencyByCode } = useApp();
  const { status, rates, data, meta, error, reload } = useRates(pair.from);
  const list = POPULAR.filter((c) => c !== pair.from && rates?.[c] != null).slice(0, limit);

  return (
    <section className="card" aria-labelledby="popular-heading">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 id="popular-heading" className="font-display text-lg font-bold">Popular rates</h2>
        <p className="text-xs text-mute">1 {pair.from} =</p>
      </div>
      {status === 'loading' && <SkeletonRows rows={Math.min(limit, 4)} className="h-12" />}
      {status === 'error' && <ErrorMessage error={error} onRetry={reload} compact />}
      {status === 'ready' && (
        <>
          <RateStatus meta={meta} />
          <ul className="divide-y divide-line/60">
            {list.map((code) => (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => setPair({ to: code })}
                  className="flex w-full items-center gap-3 rounded-xl px-1 py-2.5 text-left transition-colors hover:bg-accent/5"
                  aria-label={`Set target currency to ${code}`}
                >
                  <CurrencyFlag code={code} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-tight">{code}</span>
                    <span className="block truncate text-xs text-mute">{currencyByCode[code]?.name}</span>
                  </span>
                  <span className="num text-sm font-semibold">{formatRate(rates[code], locale)}</span>
                </button>
              </li>
            ))}
          </ul>
          {data?.date && <p className="mt-3 text-xs text-mute">Reference rates dated {formatDate(data.date, locale)}</p>}
        </>
      )}
    </section>
  );
}
