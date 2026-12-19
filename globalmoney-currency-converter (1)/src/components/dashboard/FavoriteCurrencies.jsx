import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useRates } from '../../hooks/useRates';
import { formatRate } from '../../utils/formatCurrency';
import CurrencyFlag from '../common/CurrencyFlag';
import LoadingSkeleton from '../common/LoadingSkeleton';

/** Favorite currencies as quick cards: tap one to make it the "To" currency. */
export default function FavoriteCurrencies({ limit = 4 }) {
  const { favorites, pair, setPair, currencyByCode, locale, toggleFavorite, toast } = useApp();
  const { rates, status } = useRates(pair.from);
  const shown = favorites.filter((c) => c !== pair.from).slice(0, limit);

  return (
    <section className="card" aria-labelledby="fav-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="fav-heading" className="font-display text-lg font-bold">Favorites</h2>
        <Link to="/favorites" className="text-xs font-semibold text-accent2 hover:underline">Manage</Link>
      </div>

      {shown.length === 0 ? (
        <div className="surface flex items-start gap-3 p-4 text-sm text-mute">
          <Star className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
          <p>
            Star a currency in any dropdown to pin it here for one-tap conversions.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {shown.map((code) => (
            <motion.li key={code} whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="surface relative">
              <button
                type="button"
                onClick={() => {
                  setPair({ to: code });
                  toast(`Converting to ${code}`);
                }}
                className="flex w-full items-center gap-3 rounded-2xl p-3 pr-11 text-left"
                aria-label={`Convert ${pair.from} to ${code}`}
              >
                <CurrencyFlag code={code} />
                <span className="min-w-0">
                  <span className="block font-bold leading-tight">{code}</span>
                  {status === 'ready' && rates?.[code] != null ? (
                    <span className="num block truncate text-xs text-mute">
                      1 {pair.from} = {formatRate(rates[code], locale)}
                    </span>
                  ) : status === 'loading' ? (
                    <LoadingSkeleton className="mt-1 h-3 w-20" />
                  ) : (
                    <span className="block truncate text-xs text-mute">{currencyByCode[code]?.name ?? 'Rate unavailable'}</span>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(code)}
                aria-label={`Remove ${code} from favorites`}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-warn hover:bg-card"
              >
                <Star className="h-4 w-4 fill-warn" aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
