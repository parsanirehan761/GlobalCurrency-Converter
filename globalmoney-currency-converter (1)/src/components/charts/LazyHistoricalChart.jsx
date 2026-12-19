import { lazy, Suspense } from 'react';
import { ChartSkeleton } from '../common/LoadingSkeleton';

// Recharts is large – load it only when a chart is actually shown.
const HistoricalChart = lazy(() => import('./HistoricalChart'));

export default function LazyHistoricalChart(props) {
  return (
    <Suspense fallback={<ChartSkeleton height={props.height ?? 280} />}>
      <HistoricalChart {...props} />
    </Suspense>
  );
}
