import { AnimatePresence, motion } from 'framer-motion';
import { Download, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../config/nav';
import { useApp } from '../../context/AppContext';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import Logo from './Logo';

export default function Header() {
  const { theme, online, toast } = useApp();
  const { pathname } = useLocation();
  const { canInstall, install } = usePwaInstall();
  const current = NAV_ITEMS.find((n) => n.path === pathname) ?? NAV_ITEMS[0];
  const isDark = theme.resolved === 'dark';

  const onInstall = async () => {
    const ok = await install();
    if (ok) toast('App installed');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <Logo className="md:hidden" />
          <div className="hidden md:block">
            <p className="truncate font-display text-base font-bold">{current.label}</p>
            <p className="text-xs text-mute">Global Money. Simplified.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
              online ? 'border-accent2/25 bg-accent/10 text-accent2' : 'border-warn/40 bg-warn/10 text-warn'
            }`}
            role="status"
          >
            {online ? <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
            {online ? 'Online' : 'Offline – saved rates'}
          </span>

          {!online && (
            <span className="inline-flex sm:hidden" role="status" aria-label="Offline – using saved rates">
              <WifiOff className="h-5 w-5 text-warn" aria-hidden="true" />
            </span>
          )}

          {canInstall && (
            <button type="button" onClick={onInstall} className="btn-ghost !px-3 !py-2 text-xs">
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Install app</span>
            </button>
          )}

          <button
            type="button"
            onClick={theme.toggle}
            className="icon-btn overflow-hidden"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'moon' : 'sun'}
                initial={{ y: 14, opacity: 0, rotate: -40 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -14, opacity: 0, rotate: 40 }}
                transition={{ duration: 0.2 }}
                className="inline-flex"
              >
                {isDark ? <Moon className="h-5 w-5" aria-hidden="true" /> : <Sun className="h-5 w-5" aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}
