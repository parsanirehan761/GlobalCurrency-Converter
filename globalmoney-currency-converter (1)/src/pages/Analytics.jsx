import PageHeading from '../components/common/PageHeading';
import { ReferenceNote } from '../components/common/RateStatus';
import LazyHistoricalChart from '../components/charts/LazyHistoricalChart';
import CurrencySelect from '../components/converter/CurrencySelect';
import SwapButton from '../components/converter/SwapButton';
import { useApp } from '../context/AppContext';

export default function Analytics() {
  const { pair, setPair, swapPair } = useApp();
  return (
    <>
      <PageHeading title="Historical Charts" subtitle="Daily reference rates over 7 days, 30 days, 90 days or a year." />

      <section className="card mb-5" aria-label="Choose currency pair">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
          <CurrencySelect label="From" value={pair.from} onChange={(from) => setPair({ from })} />
          <div className="flex justify-center">
            <SwapButton onSwap={swapPair} />
          </div>
          <CurrencySelect label="To" value={pair.to} onChange={(to) => setPair({ to })} align="right" />
        </div>
      </section>

      <section className="card" aria-label="Rate history chart">
        <LazyHistoricalChart base={pair.from} quote={pair.to} height={360} />
        <ReferenceNote className="mt-5 border-t border-line/60 pt-4" />
      </section>
    </>
  );
}
