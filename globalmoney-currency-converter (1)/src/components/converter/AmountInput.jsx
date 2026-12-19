import { useEffect, useId, useRef, useState } from 'react';
import { currencySymbol } from '../../utils/formatCurrency';

/**
 * Large amount field. Typing is sanitised by the parent (digits + one decimal point),
 * so negatives, letters and extra dots can never get in. We tell the user why.
 */
export default function AmountInput({ value, onChange, currency, locale, error, preview }) {
  const id = useId();
  const [notice, setNotice] = useState('');
  const timer = useRef(0);
  const symbol = currencySymbol(currency, locale);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handle = (e) => {
    const raw = e.target.value;
    if (/-/.test(raw)) {
      setNotice('Negative amounts aren’t supported.');
    } else if (/[^\d.,\s]/.test(raw)) {
      setNotice('Only numbers are allowed.');
    } else {
      setNotice('');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(''), 2200);
    onChange(raw);
  };

  const message = notice || error;

  return (
    <div>
      <label htmlFor={id} className="label mb-2 block">
        Amount
      </label>
      <div
        className={`surface flex items-center gap-3 px-4 py-3 transition-colors focus-within:border-accent ${
          message ? '!border-danger/60' : ''
        }`}
      >
        <span className="font-display text-2xl font-bold text-mute sm:text-3xl" aria-hidden="true">
          {symbol}
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={22}
          value={value}
          onChange={handle}
          onFocus={(e) => e.target.select()}
          placeholder="0"
          aria-invalid={!!message}
          aria-describedby={message ? `${id}-msg` : preview ? `${id}-preview` : undefined}
          className="num w-full min-w-0 flex-1 bg-transparent font-display text-3xl font-extrabold tracking-tight text-ink outline-none placeholder:text-mute/40 sm:text-4xl"
        />
        <span className="rounded-lg bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent2">{currency}</span>
      </div>
      <p
        id={message ? `${id}-msg` : `${id}-preview`}
        className={`mt-2 min-h-[1.25rem] text-xs ${message ? 'font-medium text-danger' : 'num text-mute'}`}
        role={message ? 'alert' : undefined}
      >
        {message || preview || ''}
      </p>
    </div>
  );
}
