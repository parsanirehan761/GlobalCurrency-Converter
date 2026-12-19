import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import CurrencyFlag from '../common/CurrencyFlag';
import ErrorMessage from '../common/ErrorMessage';
import LoadingSkeleton from '../common/LoadingSkeleton';

const PANEL_W = 340;

/**
 * Searchable currency picker.
 *  - Favorites are pinned to the top.
 *  - Keyboard: ↑ ↓ Home End to move, Enter to choose, Esc to close.
 *  - Desktop: popover anchored to the trigger. Phones: bottom sheet.
 *  - Rendered in a portal so blurred/transformed parents can't clip or mis-position it.
 *
 * Use `renderTrigger` to supply your own button (e.g. "Add currency").
 */
export default function CurrencySelect({
  label,
  value,
  onChange,
  exclude = [],
  align = 'left',
  renderTrigger,
  disabled = false,
}) {
  const { currencies, reloadCurrencies, currencyByCode, favorites, toggleFavorite } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const uid = useId();
  const listId = `${uid}-list`;

  const { favs, flat } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const available = currencies.list.filter((c) => !exclude.includes(c.code));
    const match = q
      ? available.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
      : available;
    const byCode = new Map(match.map((c) => [c.code, c]));
    const favList = favorites.map((code) => byCode.get(code)).filter(Boolean);
    const rest = match.filter((c) => !favorites.includes(c.code));
    return { favs: favList, flat: [...favList, ...rest] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies.list, favorites, query, exclude.join(',')]);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    setQuery('');
    if (refocus) setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const openPanel = useCallback(() => {
    if (disabled) return;
    setActive(0);
    setOpen(true);
  }, [disabled]);

  const choose = useCallback(
    (code) => {
      onChange(code);
      close();
    },
    [onChange, close],
  );

  /* Position the popover next to the trigger (desktop) */
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const el = triggerRef.current;
      if (!el) return;
      const wide = window.matchMedia('(min-width: 640px)').matches;
      if (!wide) {
        setPos({ sheet: true });
        return;
      }
      const r = el.getBoundingClientRect();
      const width = Math.min(PANEL_W, window.innerWidth - 16);
      let left = align === 'right' ? r.right - width : r.left;
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
      const below = window.innerHeight - r.bottom - 16;
      if (below < 280 && r.top > below) {
        setPos({ left, width, bottom: window.innerHeight - r.top + 8, maxH: Math.min(440, r.top - 16) });
      } else {
        setPos({ left, width, top: r.bottom + 8, maxH: Math.min(440, below) });
      }
    };
    place();
    const onScroll = (e) => {
      if (e.target === document || e.target === window) close(false);
    };
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, align, close]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30);
  }, [open]);

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted option visible.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(flat.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flat[active]) choose(flat[active].code);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  const triggerProps = {
    ref: triggerRef,
    onClick: () => (open ? close() : openPanel()),
    onKeyDown: (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openPanel();
      }
    },
    'aria-haspopup': 'listbox',
    'aria-expanded': open,
    disabled,
  };

  const selected = currencyByCode[value];
  const labelId = `${uid}-label`;

  const renderRow = (c, idx) => {
    const isFav = favorites.includes(c.code);
    const isActive = idx === active;
    const isSelected = c.code === value;
    return (
      <li key={c.code} role="presentation" className="flex items-center gap-1 px-2">
        <div
          id={`${uid}-opt-${c.code}`}
          role="option"
          aria-selected={isSelected}
          data-idx={idx}
          tabIndex={-1}
          onMouseEnter={() => setActive(idx)}
          onClick={() => choose(c.code)}
          className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 transition-colors ${
            isActive ? 'bg-accent/10' : ''
          }`}
        >
          <CurrencyFlag code={c.code} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-tight">{c.code}</span>
            <span className="block truncate text-xs text-mute">{c.name}</span>
          </span>
          {isSelected && <Check className="h-4 w-4 shrink-0 text-accent2" aria-hidden="true" />}
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(c.code)}
          aria-pressed={isFav}
          aria-label={isFav ? `Remove ${c.code} from favorites` : `Add ${c.code} to favorites`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-mute transition-colors hover:bg-elevated hover:text-warn"
        >
          <Star className={`h-4 w-4 ${isFav ? 'fill-warn text-warn' : ''}`} aria-hidden="true" />
        </button>
      </li>
    );
  };

  return (
    <div className="min-w-0">
      {label && (
        <span id={labelId} className="label mb-2 block">
          {label}
        </span>
      )}

      {renderTrigger ? (
        renderTrigger({ ...triggerProps, open })
      ) : (
        <button
          type="button"
          {...triggerProps}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : `Select currency, current ${value}`}
          className="surface flex w-full items-center gap-3 px-3.5 py-3 text-left hover:border-accent2/50 focus-visible:border-accent2"
        >
          <CurrencyFlag code={value} />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold leading-tight">{value}</span>
            <span className="block truncate text-xs text-mute">{selected?.name ?? 'Currency'}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-mute transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}

      {createPortal(
        <AnimatePresence>
          {open && pos && (
            <div className="fixed inset-0 z-[80]" onMouseDown={() => close()}>
              <motion.div
                className="absolute inset-0 bg-black/50 backdrop-blur-[2px] sm:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                role="dialog"
                aria-label={label ? `${label} currency` : 'Choose currency'}
                onMouseDown={(e) => e.stopPropagation()}
                initial={pos.sheet ? { y: '100%' } : { opacity: 0, y: -6, scale: 0.97 }}
                animate={pos.sheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                exit={pos.sheet ? { y: '100%' } : { opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                style={
                  pos.sheet
                    ? undefined
                    : { left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH }
                }
                className={`flex flex-col overflow-hidden border border-line bg-card text-ink shadow-soft ${
                  pos.sheet
                    ? 'absolute inset-x-0 bottom-0 max-h-[78dvh] rounded-t-3xl pb-[env(safe-area-inset-bottom)]'
                    : 'absolute rounded-2xl'
                }`}
              >
                <div className="border-b border-line p-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
                    <input
                      ref={inputRef}
                      type="text"
                      role="combobox"
                      aria-expanded="true"
                      aria-controls={listId}
                      aria-activedescendant={flat[active] ? `${uid}-opt-${flat[active].code}` : undefined}
                      aria-label="Search currencies by code or name"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={onKeyDown}
                      placeholder="Search code or name…"
                      className="field !pl-9"
                    />
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2" ref={listRef}>
                  {currencies.status === 'loading' && currencies.list.length === 0 && (
                    <div className="space-y-2 p-3">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <LoadingSkeleton key={i} className="h-12 w-full" />
                      ))}
                    </div>
                  )}

                  {currencies.status === 'error' && currencies.list.length === 0 && (
                    <div className="p-3">
                      <ErrorMessage error={currencies.error} context="the currency list" onRetry={() => reloadCurrencies(true)} compact />
                    </div>
                  )}

                  {currencies.list.length > 0 && flat.length === 0 && (
                    <p className="px-4 py-8 text-center text-sm text-mute">No currency matches “{query}”.</p>
                  )}

                  {favs.length > 0 && (
                    <>
                      <p className="label px-4 pb-1 pt-2">Favorites</p>
                      <ul id={listId} role="listbox" aria-label="Currencies">
                        {favs.map((c, i) => renderRow(c, i))}
                        {flat.length > favs.length && (
                          <li role="presentation" className="label px-4 pb-1 pt-4">
                            All currencies
                          </li>
                        )}
                        {flat.slice(favs.length).map((c, i) => renderRow(c, favs.length + i))}
                      </ul>
                    </>
                  )}

                  {favs.length === 0 && flat.length > 0 && (
                    <ul id={listId} role="listbox" aria-label="Currencies">
                      {flat.map((c, i) => renderRow(c, i))}
                    </ul>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
