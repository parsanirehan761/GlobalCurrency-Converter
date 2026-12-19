import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, RefreshCw, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';
import { copyText, shareText } from '../../utils/share';
import { formatDate, formatMoney, formatRate, timeAgo } from '../../utils/formatCurrency';
import ErrorMessage from '../common/ErrorMessage';
import LoadingSkeleton from '../common/LoadingSkeleton';
import { ReferenceNote } from '../common/RateStatus';

export default function ConversionResult({
  amount, // number | null
  amountError, // 'empty' | 'invalid' | null
  from,
  to,
  rate,
  rateDate,
  status, // 'loading' | 'ready' | 'error'
  error,
  meta,
  refreshing,
  onRetry,
  compact = false,
}) {
  const { locale, settings, toast } = useApp();
  const [copied, setCopied] = useState(null);
  const fmt = { locale, decimals: settings.decimals };

  const result = amount != null && rate != null ? amount * rate : null;
  const animated = useAnimatedNumber(result ?? NaN);

  const lines = result != null
    ? {
        plain: `${formatMoney(amount, from, fmt)} = ${formatMoney(result, to, fmt)}`,
        rate: `1 ${from} = ${formatRate(rate, locale)} ${to}`,
        inverse: `1 ${to} = ${formatRate(1 / rate, locale)} ${from}`,
      }
    : null;
  const dateText = rateDate ? formatDate(rateDate, locale) : null;

  const flash = (key) => {
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
  };

  const doCopy = async (key, text, message) => {
    const ok = await copyText(text);
    if (ok) {
      flash(key);
      toast(message);
    } else {
      toast('Couldn’t copy – please copy manually', 'error');
    }
  };

  const onShare = async () => {
    const outcome = await shareText({
      title: 'GlobalMoney conversion',
      text: `${lines.plain}\n${lines.rate} · reference rate dated ${dateText}`,
    });
    if (outcome === 'copied') toast('Share not supported here – copied to clipboard');
    else if (outcome === 'failed') toast('Couldn’t share', 'error');
  };

  /* ------------------------------ states ------------------------------ */
  let body;
  if (status === 'error') {
    body = <ErrorMessage error={error} onRetry={onRetry} />;
  } else if (status === 'loading') {
    body = (
      <div className="space-y-3" role="status" aria-label="Loading exchange rate">
        <LoadingSkeleton className="h-4 w-32" />
        <LoadingSkeleton className={compact ? 'h-10 w-3/4' : 'h-14 w-3/4'} />
        <LoadingSkeleton className="h-4 w-1/2" />
        <span className="sr-only">Loading exchange rate…</span>
      </div>
    );
  } else if (amountError === 'empty') {
    body = <p className="py-3 text-sm text-mute">Enter an amount above to see the converted value.</p>;
  } else if (amountError === 'invalid') {
    body = <p className="py-3 text-sm text-warn">That doesn’t look like a valid amount. Use digits and one decimal point.</p>;
  } else if (rate == null) {
    body = (
      <ErrorMessage
        title="Rate unavailable"
        message={`The rate service has no ${from} → ${to} rate right now. Try a different currency.`}
        onRetry={onRetry}
      />
    );
  } else {
    body = (
      <>
        <p className="num text-sm font-medium text-mute">{formatMoney(amount, from, fmt)} {from} equals</p>
        <motion.p
          key={`${from}-${to}`}
          initial={{ opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          aria-hidden="true"
          className={`num mt-1 break-words font-display font-extrabold leading-tight tracking-tight text-ink ${
            compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'
          }`}
        >
          {formatMoney(animated, to, fmt)}
          <span className="ml-2 align-middle text-base font-bold text-mute">{to}</span>
        </motion.p>
        {/* Stable value for screen readers (the visible number animates). */}
        <p className="sr-only" role="status" aria-live="polite">
          {lines.plain}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="num font-semibold">{lines.rate}</span>
          <span className="num text-mute">{lines.inverse}</span>
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-mute">
          <span>
            Reference rate dated <span className="font-semibold text-ink">{dateText}</span>
          </span>
          {meta?.fetchedAt && <span>· fetched {timeAgo(meta.fetchedAt, locale)}</span>}
          {meta?.stale && <span className="font-semibold text-warn">· saved data</span>}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => doCopy('result', lines.plain, 'Result copied')}>
            {copied === 'result' ? <Check className="h-4 w-4 text-accent2" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            Copy result
          </button>
          <button
            type="button"
            className="btn-ghost !py-2 text-xs"
            onClick={() => doCopy('rate', `${lines.rate} (reference rate, ${dateText} · Frankfurter)`, 'Rate info copied')}
          >
            {copied === 'rate' ? <Check className="h-4 w-4 text-accent2" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            Copy rate
          </button>
          <button type="button" className="btn-ghost !py-2 text-xs" onClick={onShare}>
            <Share2 className="h-4 w-4" aria-hidden="true" /> Share
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-bg2 p-5">
      <button
        type="button"
        onClick={onRetry}
        aria-label="Refresh rates"
        title="Refresh rates"
        className="icon-btn absolute right-3 top-3 !h-8 !w-8"
      >
        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
      </button>
      {body}
      {!compact && <ReferenceNote className="mt-5 border-t border-line/60 pt-4" />}
    </div>
  );
}
