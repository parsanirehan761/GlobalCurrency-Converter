import { useApp } from '../../context/AppContext';
import LazyHistoricalChart from '../charts/LazyHistoricalChart';
import CurrencyConverter from '../converter/CurrencyConverter';
import FavoriteCurrencies from './FavoriteCurrencies';
import MarketOverview from './MarketOverview';
import PopularRates from './PopularRates';
import RecentConversions from './RecentConversions';

export default function Overview() {
  const { pair } = useApp();
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <CurrencyConverter compact />
      </div>
      <div className="space-y-5 lg:col-span-5">
        <FavoriteCurrencies />
        <PopularRates />
      </div>

      <section className="card lg:col-span-7" aria-label="Historical rate chart">
        <LazyHistoricalChart base={pair.from} quote={pair.to} height={260} showStats={false} />
      </section>
      <div className="lg:col-span-5">
        <RecentConversions limit={5} />
      </div>

      <div className="lg:col-span-12">
        <MarketOverview />
      </div>
    </div>
  );
}
