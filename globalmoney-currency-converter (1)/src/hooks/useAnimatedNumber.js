import { useEffect, useRef, useState } from 'react';

/** Smoothly tweens a number toward `target` (skipped for reduced-motion users). */
export function useAnimatedNumber(target, duration = 350) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setValue(target);
      fromRef.current = target;
      return undefined;
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const from = Number.isFinite(fromRef.current) ? fromRef.current : target;
    if (reduce || from === target) {
      setValue(target);
      fromRef.current = target;
      return undefined;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3; // easeOutCubic
      const v = from + (target - from) * eased;
      fromRef.current = v;
      setValue(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

export default useAnimatedNumber;
