import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, History, Trash2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatDateTime, formatMoney, timeAgo } from '../../utils/formatCurrency';
import CurrencyFlag from '../common/CurrencyFlag';
import { EmptyState } from '../common/PageHeading';

/** Recent conversions. `limit` trims the list for dashboard use. */
export default function RecentConversions({ limit, full = false }) {
  const { history, clearHistory, removeHistory, setPair, setAmount, locale, settings, toast } = useApp();
  const navigate = useNavigate();
  const items = limit ? history.slice(0, limit) : history;
  const fmt = { locale, decimals: settings.decimals };

  const restore = (h) => {
    setPair({ from: h.from, to: h.to });
    setAmount(String(h.amount));
    toast('Conversion restored');
    if (full) navigate('/converter');
  };

  const header = !full && (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="font-display text-lg font-bold">Recent conversions</h2>
      <div className="flex items-center gap-3">
        {history.length > limit && (
          <Link to="/history" className="text-xs font-semibold text-accent2 hover:underline">View all</Link>
        )}
        {history.length > 0 && (
          <button type="button" onClick={() => { clearHistory(); toast('History cleared'); }} className="inline-flex items-center gap-1 text-xs font-semibold text-mute hover:text-danger">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear
          </button>
        )}
      </div>
    </div>
  );

  const list =
    items.length === 0 ? (
      full ? (
        <EmptyState icon={History} title="No conversions yet" message="Conversions you make are saved here on this device once you stop typing for a moment.">
          <Link to="/converter" className="btn-primary">Start converting</Link>
        </EmptyState>
      ) : (
        <div className="surface flex items-start gap-3 p-4 text-sm text-mute">
          <History className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>Your recent conversions will show up here.</p>
        </div>
      )
    ) : (
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {items.map((h) => (
            <motion.li
              key={h.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.18 }}
              className="surface group relative"
            >
              <button
                type="button"
                onClick={() => restore(h)}
                className="flex w-full items-center gap-3 rounded-2xl p-3 pr-12 text-left"
                aria-label={`Restore ${formatMoney(h.amount, h.from, fmt)} ${h.from} to ${h.to}`}
              >
                <span className="flex -space-x-2">
                  <CurrencyFlag code={h.from} size="sm" />
                  <CurrencyFlag code={h.to} size="sm" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="num flex flex-wrap items-center gap-x-1.5 text-sm font-semibold">
                    {formatMoney(h.amount, h.from, fmt)}
                    <ArrowRight className="h-3.5 w-3.5 text-mute" aria-hidden="true" />
                    <span className="text-accent2">{formatMoney(h.result, h.to, fmt)}</span>
                  </span>
                  <span className="block text-xs text-mute" title={formatDateTime(h.ts, locale)}>
                    {h.from} → {h.to} · {timeAgo(h.ts, locale)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeHistory(h.id)}
                aria-label="Remove this conversion"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-mute hover:bg-card hover:text-danger"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    );

  if (full) return list;
  return (
    <section className="card" aria-label="Recent conversions">
      {header}
      {list}
    </section>
  );
}
