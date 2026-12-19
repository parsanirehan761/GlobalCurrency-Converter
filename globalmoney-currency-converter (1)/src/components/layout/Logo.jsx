export default function Logo({ showText = true, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent shadow-glow">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-onaccent" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9h15l-4-4M20 15H5l4 4" />
        </svg>
      </span>
      {showText && (
        <span className="leading-tight">
          <span className="block font-display text-lg font-extrabold tracking-tight">GlobalMoney</span>
          <span className="block text-[11px] font-medium text-mute">Global Money. Simplified.</span>
        </span>
      )}
    </div>
  );
}
