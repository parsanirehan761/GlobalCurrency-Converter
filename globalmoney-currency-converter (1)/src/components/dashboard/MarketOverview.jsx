import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import RateComparison from './RateComparison';
import { POPULAR } from './PopularRates';

/** "Currency market overview": the current source currency vs the majors, from real history. */
export default function MarketOverview({ limit = 6 }) {
  const { pair, setPair } = useApp();
  const navigate = useNavigate();
  const quotes = POPULAR.filter((c) => c !== pair.from).slice(0, limit);

  return (
    <section className="card" aria-labelledby="market-heading">
      <div className="mb-4">
        <h2 id="market-heading" className="font-display text-lg font-bold">Market overview</h2>
        <p className="text-sm text-mute">How 1 {pair.from} has moved against major currencies. Select a row for its chart.</p>
      </div>
      <RateComparison
        base={pair.from}
        quotes={quotes}
        onSelect={(q) => {
          setPair({ to: q });
          navigate('/charts');
        }}
      />
    </section>
  );
}
