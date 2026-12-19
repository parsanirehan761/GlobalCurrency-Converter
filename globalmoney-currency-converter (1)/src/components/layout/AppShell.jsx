import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import MobileNavigation from './MobileNavigation';
import Sidebar from './Sidebar';
import Toaster from '../common/Toaster';

/**
 * Ambient background. Wise-style light mode stays flat and neutral — just a
 * faint, static wash in one corner, no neon blobs. Dark mode keeps a quiet,
 * slow-drifting glow (disabled for reduced motion either way).
 */
function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-accent/[0.07] blur-[120px] dark:hidden" />
      <div className="absolute -left-32 -top-32 hidden h-[28rem] w-[28rem] animate-float1 rounded-full bg-accent/10 blur-[120px] dark:block" />
      <div className="absolute -right-24 top-1/3 hidden h-[26rem] w-[26rem] animate-float2 rounded-full bg-accent/[0.06] blur-[120px] dark:block" />
    </div>
  );
}

export default function AppShell({ children }) {
  const location = useLocation();
  return (
    <div className="relative min-h-dvh">
      <Background />
      <Sidebar />
      <div className="md:pl-20 lg:pl-64">
        <Header />
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-8">
          {/* Enter-only page transition. (An exit animation with mode="wait" can stall when the
              outgoing page contains nested layout animations, leaving a blank screen.) */}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>
      <MobileNavigation />
      <Toaster />
    </div>
  );
}
