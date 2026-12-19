import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MoreHorizontal, X } from 'lucide-react';
import { NAV_ITEMS } from '../../config/nav';

const PRIMARY = NAV_ITEMS.filter((n) => n.primary);
const SECONDARY = NAV_ITEMS.filter((n) => !n.primary);

/** Compact bottom bar for phones: 4 main destinations + a "More" sheet for the rest. */
export default function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const moreActive = SECONDARY.some((n) => n.path === pathname);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="More destinations"
              className="glass safe-bottom fixed inset-x-3 bottom-20 z-50 rounded-3xl p-3 md:hidden"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-1 flex items-center justify-between px-3 pt-1">
                <p className="label">More</p>
                <button type="button" onClick={() => setOpen(false)} className="icon-btn !h-8 !w-8" aria-label="Close">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {SECONDARY.map(({ path, label, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-3 py-3.5 text-sm font-semibold ${
                      isActive ? 'bg-accent/10 text-accent2' : 'text-ink hover:bg-elevated'
                    }`
                  }
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Primary"
        className="glass safe-bottom fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-x-0 border-b-0 px-2 pt-2 md:hidden"
      >
        {PRIMARY.map(({ path, label, short, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} className="relative">
            {({ isActive }) => (
              <span
                className={`flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-accent2' : 'text-mute'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-active"
                    className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-accent"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon className="h-5 w-5" aria-hidden="true" />
                {short ?? label}
              </span>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors ${
            open || moreActive ? 'text-accent2' : 'text-mute'
          }`}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          More
        </button>
      </nav>
    </>
  );
}
