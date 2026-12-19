export default function LoadingSkeleton({ className = 'h-6 w-full' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function SkeletonRows({ rows = 4, className = 'h-14' }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <LoadingSkeleton key={i} className={`${className} w-full`} />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Animated placeholder shown while chart data loads. */
export function ChartSkeleton({ height = 260 }) {
  return (
    <div className="relative w-full" style={{ height }} role="status" aria-label="Loading chart">
      <div className="skeleton absolute inset-0 rounded-2xl" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 140 C40 120 60 160 100 120 S160 60 200 90 S280 140 320 80 S380 60 400 50"
          fill="none"
          stroke="rgb(var(--accent))"
          strokeOpacity="0.5"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          pathLength="1"
          strokeDasharray="1"
        >
          <animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.6s" repeatCount="indefinite" />
        </path>
      </svg>
      <span className="sr-only">Loading chart…</span>
    </div>
  );
}
