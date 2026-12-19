import PageHeading from '../components/common/PageHeading';
import LazyHistoricalChart from '../components/charts/LazyHistoricalChart';
import CurrencyConverter from '../components/converter/CurrencyConverter';
import RecentConversions from '../components/dashboard/RecentConversions';
import { useApp } from '../context/AppContext';

export default function Converter() {
  const { pair } = useApp();
  return (
    <>
      <PageHeading title="Converter" subtitle="Type an amount and the result updates automatically." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <CurrencyConverter />
          <section className="card" aria-label="Rate history">
            <LazyHistoricalChart base={pair.from} quote={pair.to} height={240} showStats={false} />
          </section>
        </div>
        <div className="lg:col-span-5">
          <RecentConversions limit={8} />
        </div>
      </div>
    </>
  );
}
