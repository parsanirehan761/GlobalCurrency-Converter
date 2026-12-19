import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRightLeft, LineChart, Plus, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CurrencyFlag from '../components/common/CurrencyFlag';
import PageHeading, { EmptyState } from '../components/common/PageHeading';
import RateStatus from '../components/common/RateStatus';
import CurrencySelect from '../components/converter/CurrencySelect';
import { useApp } from '../context/AppContext';
import { useRates } from '../hooks/useRates';
import { formatRate } from '../utils/formatCurrency';

export default function Favorites() {
  const { favorites, toggleFavorite, pair, setPair, currencyByCode, locale, toast } = useApp();
  const { rates, meta, status } = useRates(pair.from);
  const navigate = useNavigate();

  const addTrigger = (p) => (
    <button type="button" {...p} className="btn-primary">
      <Plus className="h-4 w-4" aria-hidden="true" /> Add favorite
    </button>
  );

  return (
    <>
      <PageHeading title="Favorites" subtitle="Pin the currencies you use most. They also appear at the top of every currency picker.">
        <CurrencySelect
          exclude={favorites}
          onChange={(code) => {
            toggleFavorite(code);
            toast(`${code} added to favorites`);
          }}
          renderTrigger={addTrigger}
          align="right"
        />
      </PageHeading>

      <RateStatus meta={meta} />

      {favorites.length === 0 ? (
        <EmptyState icon={Star} title="No favorites yet" message="Add a currency here, or tap the star next to any currency in a dropdown." />
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {favorites.map((code) => {
              const rate = rates?.[code];
              return (
                <motion.li
                  key={code}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18 }}
                  className="card card-hover !p-5"
                >
                  <div className="flex items-start gap-3">
                    <CurrencyFlag code={code} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl font-extrabold leading-tight">{code}</p>
                      <p className="truncate text-xs text-mute">{currencyByCode[code]?.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(code)}
                      aria-label={`Remove ${code} from favorites`}
                      className="icon-btn !h-9 !w-9 text-warn"
                    >
                      <Star className="h-4 w-4 fill-warn" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="num mt-4 text-sm text-mute">
                    {code === pair.from
                      ? 'This is your current source currency.'
                      : status === 'ready' && rate != null
                        ? <>1 {pair.from} = <span className="font-bold text-ink">{formatRate(rate, locale)}</span> {code}</>
                        : status === 'loading'
                          ? 'Loading rate…'
                          : 'Rate unavailable'}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-2 text-xs"
                      onClick={() => {
                        setPair({ to: code });
                        navigate('/converter');
                      }}
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" /> Convert to
                    </button>
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-2 text-xs"
                      onClick={() => {
                        setPair({ from: code });
                        navigate('/converter');
                      }}
                    >
                      Convert from
                    </button>
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-2 text-xs"
                      onClick={() => {
                        setPair({ to: code });
                        navigate('/charts');
                      }}
                    >
                      <LineChart className="h-3.5 w-3.5" aria-hidden="true" /> Chart
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}
