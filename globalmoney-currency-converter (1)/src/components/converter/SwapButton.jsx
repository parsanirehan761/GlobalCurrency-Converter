import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowUpDown } from 'lucide-react';

/** Round swap button. The icon spins half a turn per click. */
export default function SwapButton({ onSwap, className = '' }) {
  const [turns, setTurns] = useState(0);
  return (
    <motion.button
      type="button"
      aria-label="Swap currencies"
      title="Swap currencies"
      onClick={() => {
        setTurns((t) => t + 1);
        onSwap();
      }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      className={`inline-flex h-12 w-12 items-center justify-center rounded-full border border-line bg-card text-ink shadow-soft transition-colors hover:border-accent2/40 hover:bg-accent/15 hover:text-accent2 ${className}`}
    >
      <motion.span
        animate={{ rotate: turns * 180 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="inline-flex"
      >
        <ArrowUpDown className="h-5 w-5 md:hidden" aria-hidden="true" />
        <ArrowLeftRight className="hidden h-5 w-5 md:block" aria-hidden="true" />
      </motion.span>
    </motion.button>
  );
}
