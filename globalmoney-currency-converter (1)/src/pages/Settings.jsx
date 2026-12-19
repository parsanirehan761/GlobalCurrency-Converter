import { useState } from 'react';
import { Database, Monitor, Moon, Sun, Trash2, X } from 'lucide-react';
import CurrencyFlag from '../components/common/CurrencyFlag';
import PageHeading from '../components/common/PageHeading';
import CurrencySelect from '../components/converter/CurrencySelect';
import { useApp } from '../context/AppContext';
import { CACHE, cacheStats } from '../services/currencyApi';
import { formatMoney, formatNumber, timeAgo } from '../utils/formatCurrency';

const THEMES = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];
const LOCALES = [
  { id: 'auto', label: 'Automatic (browser)' },
  { id: 'en-US', label: '1,234,567.89 (US)' },
  { id: 'en-IN', label: '12,34,567.89 (India)' },
  { id: 'en-GB', label: '1,234,567.89 (UK)' },
  { id: 'de-DE', label: '1.234.567,89 (Germany)' },
  { id: 'fr-FR', label: '1 234 567,89 (France)' },
];
const DECIMALS = [
  { id: 'auto', label: 'Auto' },
  { id: '2', label: '2' },
  { id: '4', label: '4' },
  { id: '6', label: '6' },
];

function Section({ title, description, children }) {
  return (
    <section className="card">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-mute">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-elevated/50 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
            value === o.id ? 'bg-accent text-onaccent' : 'text-mute hover:text-ink'
          }`}
        >
          {o.icon && <o.icon className="h-4 w-4" aria-hidden="true" />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Settings() {
  const {
    settings, updateSettings, resetDefaults, theme, locale,
    favorites, toggleFavorite, history, clearHistory, clearCachedData, toast,
  } = useApp();
  const [confirm, setConfirm] = useState(null); // 'history' | 'cache' | null
  const [stats, setStats] = useState(cacheStats);
  const fmt = { locale, decimals: settings.decimals };

  const confirmOr = (kind, run, message) => {
    if (confirm !== kind) {
      setConfirm(kind);
      setTimeout(() => setConfirm((c) => (c === kind ? null : c)), 4000);
      return;
    }
    run();
    setConfirm(null);
    toast(message);
  };

  return (
    <>
      <PageHeading title="Settings" subtitle="Everything is stored locally on this device. There are no accounts." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Section title="Appearance" description="Follows your system by default. Pick a theme to override it.">
          <Segmented label="Theme" options={THEMES} value={settings.theme} onChange={theme.setTheme} />
          <p className="text-xs text-mute">Currently showing the {theme.resolved} theme.</p>
        </Section>

        <Section title="Default currencies" description="Used when you open the app. Changing them also updates the converter right now.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CurrencySelect label="Default base" value={settings.defaultBase} onChange={(c) => resetDefaults({ defaultBase: c })} />
            <CurrencySelect label="Default target" value={settings.defaultTarget} onChange={(c) => resetDefaults({ defaultTarget: c })} align="right" />
          </div>
        </Section>

        <Section title="Number format" description="Controls separators and decimal places for converted amounts.">
          <div>
            <label htmlFor="locale" className="label mb-2 block">Style</label>
            <select id="locale" className="field" value={settings.locale} onChange={(e) => updateSettings({ locale: e.target.value })}>
              {LOCALES.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </div>
          <div>
            <p className="label mb-2">Decimal places</p>
            <Segmented label="Decimal places" options={DECIMALS} value={String(settings.decimals)} onChange={(d) => updateSettings({ decimals: d === 'auto' ? 'auto' : Number(d) })} />
          </div>
          <p className="num rounded-xl bg-elevated/60 px-3.5 py-3 text-sm">
            Preview: <span className="font-bold text-accent2">{formatMoney(1234567.891, 'USD', fmt)}</span>{' '}
            <span className="text-mute">· {formatNumber(1234567.891, { locale, maximumFractionDigits: 2 })}</span>
          </p>
        </Section>

        <Section title="Favorite currencies" description="Pinned to the top of every currency picker.">
          {favorites.length === 0 ? (
            <p className="text-sm text-mute">No favorites yet. Tap the star next to a currency in any dropdown.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {favorites.map((c) => (
                <li key={c} className="surface inline-flex items-center gap-2 py-1.5 pl-2 pr-1.5">
                  <CurrencyFlag code={c} size="sm" />
                  <span className="text-sm font-bold">{c}</span>
                  <button type="button" onClick={() => toggleFavorite(c)} aria-label={`Remove ${c}`} className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-mute hover:bg-card hover:text-danger">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Your data" description="History and favorites never leave this device.">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-mute">
              <span className="font-semibold text-ink">{history.length}</span> saved conversion{history.length === 1 ? '' : 's'}
            </p>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={() => confirmOr('history', clearHistory, 'History cleared')}
              className="btn-danger"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {confirm === 'history' ? 'Tap again to confirm' : 'Clear conversion history'}
            </button>
          </div>
        </Section>

        <Section title="Cached rates" description="Rates are saved so the app can convert offline. Saved data is always labelled as such.">
          <p className="flex items-start gap-2 text-sm text-mute">
            <Database className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {stats.entries} saved response{stats.entries === 1 ? '' : 's'}
              {stats.newest ? `, newest fetched ${timeAgo(stats.newest, locale)}` : ''}. Rates refresh after 30 minutes; saved data older than 24 hours is
              flagged as outdated and anything older than {CACHE.expiresAfter / 86400000} days is discarded.
            </span>
          </p>
          <button
            type="button"
            onClick={() => {
              confirmOr('cache', clearCachedData, 'Cached data cleared');
              setTimeout(() => setStats(cacheStats()), 300);
            }}
            className="btn-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {confirm === 'cache' ? 'Tap again to confirm' : 'Clear cached data'}
          </button>
        </Section>
      </div>
    </>
  );
}
