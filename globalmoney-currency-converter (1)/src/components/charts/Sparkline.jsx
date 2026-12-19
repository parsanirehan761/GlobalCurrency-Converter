/** Tiny dependency-free trend line. Colour follows the direction over the shown range. */
export default function Sparkline({ points, width = 96, height = 32 }) {
  if (!points || points.length < 2) return <span className="text-xs text-mute">—</span>;
  const vals = points.map((p) => p.rate);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pad = 2;
  const step = (width - pad * 2) / (vals.length - 1);
  const d = vals
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + i * step).toFixed(1)} ${(height - pad - ((v - min) / span) * (height - pad * 2)).toFixed(1)}`)
    .join(' ');
  const up = vals[vals.length - 1] >= vals[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={up ? 'Trend up' : 'Trend down'} className="shrink-0">
      <path d={d} fill="none" stroke={up ? '#16834A' : '#D64545'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
