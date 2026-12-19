import { useMemo } from 'react';
import { useSeries } from './useRates';
import { summariseMovement } from '../utils/conversion';

/**
 * Recent history for several quotes in ONE request, plus the movement figures
 * that can honestly be derived from it (previous available rate, 7d, 30d).
 * rows = { QUOTE: { series, latest, previous, changePrev, change7d, change30d } }
 */
export function useMovement(base, quotes, days = 40) {
  const s = useSeries(base, quotes, days);
  const rows = useMemo(() => {
    if (!s.data) return null;
    return Object.fromEntries(
      Object.entries(s.data)
        .map(([q, series]) => [q, { series, ...summariseMovement(series) }])
        .filter(([, v]) => v.latest),
    );
  }, [s.data]);
  return { ...s, rows };
}

export default useMovement;
