import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';

/** Turn an ApiError (or anything thrown) into friendly copy. */
export function describeError(error, context = 'exchange rates') {
  switch (error?.code) {
    case 'offline':
      return {
        title: "You're offline",
        message: `Connect to the internet to load ${context}. Previously saved data will be used when available.`,
        icon: 'offline',
      };
    case 'not_found':
      return {
        title: 'No data available',
        message: `The rate service has no ${context} for this selection. Try a different currency or period.`,
      };
    case 'invalid':
      return {
        title: 'Unsupported request',
        message: 'This currency or date range isn’t supported by the rate service. Pick another option.',
      };
    case 'bad_response':
      return { title: 'Unexpected response', message: 'The rate service returned data we couldn’t read. Please try again.' };
    case 'unavailable':
      return {
        title: 'Rate service unavailable',
        message: 'The exchange-rate service isn’t responding right now. Please try again in a moment.',
      };
    default:
      return { title: 'Something went wrong', message: `We couldn’t load ${context}. Please try again.` };
  }
}

export default function ErrorMessage({ error, context, title, message, onRetry, compact = false }) {
  const d = describeError(error, context);
  const Icon = d.icon === 'offline' ? WifiOff : AlertTriangle;
  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger/10 ${compact ? 'p-3' : 'p-4'}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title ?? d.title}</p>
        <p className="mt-0.5 text-sm text-mute">{message ?? d.message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-ghost mt-3 !px-3 !py-1.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
          </button>
        )}
      </div>
    </div>
  );
}
