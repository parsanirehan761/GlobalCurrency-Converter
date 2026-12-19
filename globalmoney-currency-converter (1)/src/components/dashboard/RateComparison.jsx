import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMovement } from '../../hooks/useMovement';
import { formatDate, formatPercent, formatRate } from '../../utils/formatCurrency';
import Sparkline from '../charts/Sparkline';
import CurrencyFlag from '../common/CurrencyFlag';
import ErrorMessage from '../common/ErrorMessage';
import { SkeletonRows } from '../common/LoadingSkeleton';
import RateStatus from '../common/RateStatus';

function Change({ value, locale }) {
  if (value == null) return <span className="text-mute">—</span>;
  const up = value >= 0;
  return (
    <span className={`num inline-flex items-center gap-0.5 font-semibold ${up ? 'text-success' : 'text-danger'}`}>
      {up ? <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />}
      {formatPercent(value, locale)}
    </span>
  );
}

/**
 * Comparison table. Every figure comes from the actual time series:
 * current reference rate, previous available rate, % change and 7d/30d movement.
 * Anything the data can't support is shown as "—".
 */
export default function RateComparison({ base, quotes, onSelect }) {
  const { locale, currencyByCode } = useApp();
  const { status, rows, meta, error, reload } = useMovement(base, quotes);

  if (status === 'loading') return <SkeletonRows rows={Math.min(quotes.length, 6)} className="h-14" />;
  if (status === 'error') return <ErrorMessage error={error} context="exchange rates" onRetry={reload} />;

  const list = quotes.filter((q) => rows?.[q]);
  if (list.length === 0) {
    return <ErrorMessage title="No comparison data" message="The rate service has no recent history for these currencies." onRetry={reload} />;
  }

  return (
    <div className="space-y-3">
      <RateStatus meta={meta} />
      <div className="overflow-hidden rounded-2xl border border-line/70">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Exchange rates for 1 {base} with previous available rate and recent change</caption>
          <thead className="bg-elevated/60 text-xs uppercase tracking-wider text-mute">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Currency</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold sm:px-4">Rate</th>
              <th scope="col" className="hidden px-4 py-3 text-right font-semibold md:table-cell">Previous</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold sm:px-4">Change</th>
              <th scope="col" className="hidden px-4 py-3 text-right font-semibold lg:table-cell">7D</th>
              <th scope="col" className="hidden px-4 py-3 text-right font-semibold lg:table-cell">30D</th>
              <th scope="col" className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {list.map((q) => {
              const r = rows[q];
              return (
                <tr key={q} className="transition-colors hover:bg-accent/5">
                  <td className="px-3 py-3 sm:px-4">
                    <button
                      type="button"
                      onClick={() => onSelect?.(q)}
                      className="flex items-center gap-3 text-left"
                      aria-label={`View ${base} to ${q} chart`}
                    >
                      <CurrencyFlag code={q} size="sm" />
                      <span className="min-w-0">
                        <span className="block font-bold leading-tight">{q}</span>
                        <span className="hidden max-w-[11rem] truncate text-xs text-mute sm:block">{currencyByCode[q]?.name}</span>
                      </span>
                    </button>
                  </td>
                  <td className="num px-3 py-3 text-right font-semibold sm:px-4">
                    {formatRate(r.latest.rate, locale)}
                    <span className="block text-[11px] font-normal text-mute">{formatDate(r.latest.date, locale, { day: 'numeric', month: 'short' })}</span>
                  </td>
                  <td className="num hidden px-4 py-3 text-right text-mute md:table-cell">
                    {r.previous ? (
                      <>
                        {formatRate(r.previous.rate, locale)}
                        <span className="block text-[11px]">{formatDate(r.previous.date, locale, { day: 'numeric', month: 'short' })}</span>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-3 py-3 text-right sm:px-4"><Change value={r.changePrev} locale={locale} /></td>
                  <td className="hidden px-4 py-3 text-right lg:table-cell"><Change value={r.change7d} locale={locale} /></td>
                  <td className="hidden px-4 py-3 text-right lg:table-cell"><Change value={r.change30d} locale={locale} /></td>
                  <td className="hidden px-4 py-3 sm:table-cell"><div className="flex justify-end"><Sparkline points={r.series.slice(-30)} /></div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-mute">
        “Change” compares the latest reference rate with the previous available one. Reference rates are published on business days, so weekends and holidays are skipped.
      </p>
    </div>
  );
}
