import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useRates } from '../../hooks/useRates';
import { parseAmount } from '../../utils/conversion';
import { formatMoney } from '../../utils/formatCurrency';
import RateStatus from '../common/RateStatus';
import AmountInput from './AmountInput';
import ConversionResult from './ConversionResult';
import CurrencySelect from './CurrencySelect';
import SwapButton from './SwapButton';

/**
 * The main converter. Rates are fetched per *source* currency only, so typing an
 * amount never triggers a network request – it is simply debounced (300 ms)
 * before the maths and the result animation run.
 */
export default function CurrencyConverter({ compact = false }) {
  const { pair, setPair, swapPair, amount, setAmount, locale, settings, addHistory } = useApp();
  const { status, data, meta, error, refreshing, reload } = useRates(pair.from);

  const debounced = useDebounce(amount, 300);
  const parsed = parseAmount(debounced);
  const sameCurrency = pair.from === pair.to;
  const rate = sameCurrency ? 1 : data?.rates?.[pair.to] ?? null;
  const rateDate = sameCurrency ? data?.date : data?.dates?.[pair.to] ?? data?.date;
  const result = parsed.value != null && rate != null ? parsed.value * rate : null;

  // Show the "empty" hint immediately but only validate non-empty input after debounce.
  const liveEmpty = amount === '';
  const amountError = liveEmpty ? 'empty' : parsed.error;

  // Save to "Recent conversions" once the user has settled on a value.
  useEffect(() => {
    if (result == null || sameCurrency || !parsed.value) return undefined;
    const t = setTimeout(
      () => addHistory({ amount: parsed.value, from: pair.from, to: pair.to, result, rate, rateDate }),
      1500,
    );
    return () => clearTimeout(t);
  }, [result, parsed.value, pair.from, pair.to, rate, rateDate, sameCurrency, addHistory]);

  const preview =
    parsed.value != null && parsed.value >= 1000
      ? formatMoney(parsed.value, pair.from, { locale, decimals: settings.decimals })
      : '';

  return (
    <section className="card" aria-label="Currency converter">
      <div className="space-y-5">
        <AmountInput
          value={amount}
          onChange={setAmount}
          currency={pair.from}
          locale={locale}
          error={amount !== '' && parsed.error === 'invalid' ? 'Enter a valid number.' : null}
          preview={preview}
        />

        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
          <CurrencySelect label="From" value={pair.from} onChange={(from) => setPair({ from })} />
          <div className="flex justify-center md:pb-0.5">
            <SwapButton onSwap={swapPair} />
          </div>
          <CurrencySelect label="To" value={pair.to} onChange={(to) => setPair({ to })} align="right" />
        </div>

        <RateStatus meta={meta} />

        <ConversionResult
          amount={parsed.value}
          amountError={amountError}
          from={pair.from}
          to={pair.to}
          rate={rate}
          rateDate={rateDate}
          status={status}
          error={error}
          meta={meta}
          refreshing={refreshing}
          onRetry={reload}
          compact={compact}
        />
      </div>
    </section>
  );
}
