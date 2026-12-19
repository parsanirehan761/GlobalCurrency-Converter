import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSeries } from '../../hooks/useRates';
import { percentChange } from '../../utils/conversion';
import { formatDate, formatNumber, formatPercent, formatRate } from '../../utils/formatCurrency';
import { ChartSkeleton } from '../common/LoadingSkeleton';
import ErrorMessage from '../common/ErrorMessage';
import RateStatus from '../common/RateStatus';

export const PERIODS = [
  { label: '7D', days: 7, name: '7 days' },
  { label: '30D', days: 30, name: '30 days' },
  { label: '90D', days: 90, name: '90 days' },
  { label: '1Y', days: 365, name: '1 year' },
];

function ChartTooltip({ active, payload, base, quote, locale }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-soft">
      <p className="font-semibold text-mute">{formatDate(p.date, locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
      <p className="num mt-0.5 text-sm font-bold text-ink">
        1 {base} = {formatRate(p.rate, locale)} {quote}
      </p>
    </div>
  );
}

/** Interactive historical chart built from real Frankfurter time-series data. */
export default function HistoricalChart({ base, quote, height = 280, defaultDays = 30, showStats = true }) {
  const { locale, theme } = useApp();
  const [days, setDays] = useState(defaultDays);
  const same = base === quote;
  const { status, data, meta, error, reload } = useSeries(base, same ? [] : [quote], days);

  const dark = theme.resolved === 'dark';
  const stroke = dark ? '#9FE870' : '#16834A';
  const grid = dark ? '#304438' : '#E3E9E2';
  const tick = dark ? '#A3B5A8' : '#66756D';

  const points = data?.[quote] ?? [];
  const first = points[0];
  const last = points[points.length - 1];
  const change = first && last ? percentChange(last.rate, first.rate) : null;
  const rates = points.map((p) => p.rate);
  const high = rates.length ? Math.max(...rates) : null;
  const low = rates.length ? Math.min(...rates) : null;
  const up = change != null && change >= 0;
  const periodName = PERIODS.find((p) => p.days === days)?.name;

  const xFormat = (d) =>
    formatDate(d, locale, days > 120 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });

  let body;
  if (same) {
    body = (
      <p className="flex items-center justify-center rounded-2xl border border-dashed border-line px-4 text-center text-sm text-mute" style={{ height }}>
        Choose two different currencies to see a rate history.
      </p>
    );
  } else if (status === 'loading') {
    body = <ChartSkeleton height={height} />;
  } else if (status === 'error') {
    body = <ErrorMessage error={error} context="historical rates" onRetry={reload} />;
  } else if (points.length < 2) {
    body = (
      <p className="flex items-center justify-center rounded-2xl border border-dashed border-line px-4 text-center text-sm text-mute" style={{ height }}>
        Not enough historical data for {base} → {quote} over the last {periodName}.
      </p>
    );
  } else {
    body = (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ height }} role="img" aria-label={`${base} to ${quote} exchange rate over the last ${periodName}, from ${formatRate(first.rate, locale)} to ${formatRate(last.rate, locale)}`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gmFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={grid} strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="date" tickFormatter={xFormat} tick={{ fill: tick, fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={36} tickMargin={8} />
            <YAxis
              domain={[low - ((high - low) * 0.18 || high * 0.01 || 1), high + ((high - low) * 0.18 || high * 0.01 || 1)]}
              tickFormatter={(v) => formatNumber(v, { locale, maximumFractionDigits: v >= 100 ? 1 : 4 })}
              tick={{ fill: tick, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={52}
              tickCount={5}
            />
            <Tooltip content={<ChartTooltip base={base} quote={quote} locale={locale} />} cursor={{ stroke, strokeOpacity: 0.4, strokeDasharray: '4 4' }} />
            <Area
              type="monotone"
              dataKey="rate"
              stroke={stroke}
              strokeWidth={2.5}
              fill="url(#gmFill)"
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: dark ? '#101C18' : '#fff', fill: stroke }}
              isAnimationActive
              animationDuration={800}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold">
            {base} <span className="text-mute">→</span> {quote}
          </p>
          {change != null && (
            <p className={`num mt-0.5 inline-flex items-center gap-1 text-sm font-semibold ${up ? 'text-success' : 'text-danger'}`}>
              {up ? <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> : <ArrowDownRight className="h-4 w-4" aria-hidden="true" />}
              {formatPercent(change, locale)}
              <span className="font-normal text-mute">over {periodName}</span>
            </p>
          )}
        </div>

        <div role="tablist" aria-label="Chart period" className="relative inline-flex rounded-xl border border-line bg-elevated/50 p-1">
          {PERIODS.map((p) => (
            <button
              key={p.days}
              role="tab"
              type="button"
              aria-selected={days === p.days}
              onClick={() => setDays(p.days)}
              className={`relative min-w-[3rem] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${days === p.days ? 'text-onaccent' : 'text-mute hover:text-ink'}`}
            >
              {days === p.days && (
                <motion.span layoutId={`period-${base}-${quote}`} className="absolute inset-0 rounded-lg bg-accent" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
              )}
              <span className="relative">{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <RateStatus meta={meta} />
      <div className={meta?.stale ? 'mt-3' : ''}>{body}</div>

      {showStats && status === 'ready' && points.length >= 2 && !same && (
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Latest', formatRate(last.rate, locale), formatDate(last.date, locale)],
            ['Period start', formatRate(first.rate, locale), formatDate(first.date, locale)],
            ['High', formatRate(high, locale), null],
            ['Low', formatRate(low, locale), null],
          ].map(([k, v, sub]) => (
            <div key={k} className="surface px-3.5 py-3">
              <dt className="label">{k}</dt>
              <dd className="num mt-1 text-base font-bold">{v}</dd>
              {sub && <dd className="mt-0.5 text-[11px] text-mute">{sub}</dd>}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
