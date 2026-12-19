import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NAV_ITEMS } from '../../config/nav';
import Logo from './Logo';

/** Fixed sidebar: icon-only on tablets (md), full labels on desktop (lg+). Hidden on phones. */
export default function Sidebar() {
  return (
    <aside
      className="glass fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-y-0 border-l-0 px-3 py-6 md:flex lg:w-64 lg:px-4"
    >
      <div className="mb-8 flex justify-center px-1 lg:justify-start lg:px-2">
        <Logo showText={false} className="lg:hidden" />
        <Logo className="hidden lg:flex" />
      </div>

      <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} title={label} className="group relative">
            {({ isActive }) => (
              <span
                className={`relative flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors lg:justify-start ${
                  isActive ? 'text-ink' : 'text-mute hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl border border-accent/30 bg-accent/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon className={`relative h-5 w-5 shrink-0 ${isActive ? 'text-accent2' : ''}`} aria-hidden="true" />
                <span className="relative hidden lg:inline">{label}</span>
                <span className="sr-only lg:hidden">{label}</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <p className="hidden px-2 text-[11px] leading-relaxed text-mute lg:block">
        Reference rates via Frankfurter. Not for live trading.
      </p>
    </aside>
  );
}
