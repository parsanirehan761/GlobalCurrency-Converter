import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Plus, X } from 'lucide-react';
import CurrencyFlag from '../components/common/CurrencyFlag';
import ErrorMessage from '../components/common/ErrorMessage';
import { SkeletonRows } from '../components/common/LoadingSkeleton';
import PageHeading, { EmptyState } from '../components/common/PageHeading';
import RateStatus, { ReferenceNote } from '../components/common/RateStatus';
import AmountInput from '../components/converter/AmountInput';
import CurrencySelect from '../components/converter/CurrencySelect';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import { useRates } from '../hooks/useRates';
import { parseAmount } from '../utils/conversion';
import { formatDate, formatMoney, formatRate } from '../utils/formatCurrency';
import { copyText } from '../utils/share';

export default function MultiCurrency() {
  const { pair, setPair, amount, setAmount, locale, settings, multiTargets, setMultiTargets, currencyByCode, toast } = useApp();
  const { status, rates, data, meta, error, reload } = useRates(pair.from);
  const parsed = parseAmount(useDebounce(amount, 300));
  const fmt = { locale, decimals: settings.decimals };
  const [justAdded, setJustAdded] = useState(null);

  const targets = multiTargets.filter((c) => c !== pair.from);

  const add = (code) => {
    if (multiTargets.includes(code)) return;
    setMultiTargets([...multiTargets, code]);
    setJustAdded(code);
    toast(`${code} added`);
  };
  const remove = (code) => setMultiTargets(multiTargets.filter((c) => c !== code));

  const rows = targets.map((code) => ({
    code,
    rate: rates?.[code] ?? null,
    value: parsed.value != null && rates?.[code] != null ? parsed.value * rates[code] : null,
  }));

  const copyAll = async () => {
    const lines = rows
      .filter((r) => r.value != null)
      .map((r) => `${formatMoney(parsed.value, pair.from, fmt)} = ${formatMoney(r.value, r.code, fmt)}`);
    const ok = await copyText(`${lines.join('\n')}\nReference rates dated ${formatDate(data?.date, locale)} · Frankfurter`);
    toast(ok ? 'All conversions copied' : 'Couldn’t copy', ok ? 'success' : 'error');
  };

  return (
    <>
      <PageHeading title="Multi-Currency" subtitle="Convert one amount into several currencies at once." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="card space-y-5 lg:col-span-5" aria-label="Amount and base currency">
          <AmountInput
            value={amount}
            onChange={setAmount}
            currency={pair.from}
            locale={locale}
            error={amount !== '' && parsed.error === 'invalid' ? 'Enter a valid number.' : null}
          />
          <CurrencySelect label="Convert from" value={pair.from} onChange={(from) => setPair({ from })} />

          <CurrencySelect
            exclude={[...multiTargets, pair.from]}
            onChange={add}
            renderTrigger={(p) => (
              <button type="button" {...p} className="btn-primary w-full">
                <Plus className="h-4 w-4" aria-hidden="true" /> Add currency
              </button>
            )}
          />
          <ReferenceNote />
        </section>

        <section className="card lg:col-span-7" aria-label="Converted amounts">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">
              {parsed.value != null ? formatMoney(parsed.value, pair.from, fmt) : pair.from} →
            </h2>
            <button type="button" onClick={copyAll} disabled={status !== 'ready' || parsed.value == null || rows.length === 0} className="btn-ghost !py-2 text-xs">
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy all
            </button>
          </div>

          {status === 'loading' && <SkeletonRows rows={5} className="h-16" />}
          {status === 'error' && <ErrorMessage error={error} onRetry={reload} />}

          {status === 'ready' && (
            <div className="space-y-3">
              <RateStatus meta={meta} />
              {targets.length === 0 ? (
                <EmptyState icon={Plus} title="No currencies selected" message="Add one or more currencies to see them converted side by side." />
              ) : (
                <ul className="space-y-2">
                  <AnimatePresence initial={false}>
                    {rows.map((r) => (
                      <motion.li
                        key={r.code}
                        layout
                        initial={{ opacity: 0, scale: r.code === justAdded ? 0.96 : 1, y: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.18 }}
                        className="surface flex items-center gap-3 p-3"
                      >
                        <CurrencyFlag code={r.code} />
                        <div className="min-w-0 flex-1">
                          <p className="flex items-baseline gap-2">
                            <span className="font-bold">{r.code}</span>
                            <span className="truncate text-xs text-mute">{currencyByCode[r.code]?.name}</span>
                          </p>
                          <p className="num text-xs text-mute">
                            {r.rate != null ? `1 ${pair.from} = ${formatRate(r.rate, locale)} ${r.code}` : 'Rate unavailable'}
                          </p>
                        </div>
                        <p className="num text-right text-lg font-extrabold text-accent2">
                          {r.value != null ? formatMoney(r.value, r.code, fmt) : '—'}
                        </p>
                        <button
                          type="button"
                          onClick={() => remove(r.code)}
                          aria-label={`Remove ${r.code}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-mute hover:bg-card hover:text-danger"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
              {data?.date && <p className="text-xs text-mute">Reference rates dated {formatDate(data.date, locale)}</p>}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
