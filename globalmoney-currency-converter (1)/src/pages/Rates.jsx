import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeading from '../components/common/PageHeading';
import { ReferenceNote } from '../components/common/RateStatus';
import CurrencySelect from '../components/converter/CurrencySelect';
import RateComparison from '../components/dashboard/RateComparison';
import { POPULAR } from '../components/dashboard/PopularRates';
import { useApp } from '../context/AppContext';

const MAX_ROWS = 12;

export default function Rates() {
  const { pair, setPair, favorites } = useApp();
  const navigate = useNavigate();

  // Favorites first, then popular currencies, capped to keep a single request small.
  const quotes = useMemo(
    () => [...new Set([...favorites, ...POPULAR])].filter((c) => c !== pair.from).slice(0, MAX_ROWS),
    [favorites, pair.from],
  );

  return (
    <>
      <PageHeading
        title="Exchange Rates"
        subtitle="Compare the current reference rate with the previous available rate and recent movement."
      >
        <div className="w-full sm:w-64">
          <CurrencySelect label="Base currency" value={pair.from} onChange={(from) => setPair({ from })} align="right" />
        </div>
      </PageHeading>

      <section className="card">
        <RateComparison
          base={pair.from}
          quotes={quotes}
          onSelect={(q) => {
            setPair({ to: q });
            navigate('/charts');
          }}
        />
        <ReferenceNote className="mt-5 border-t border-line/60 pt-4" />
      </section>
    </>
  );
}
