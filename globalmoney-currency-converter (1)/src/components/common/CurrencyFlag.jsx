import { memo } from 'react';
import { flagEmoji } from '../../utils/flags';

const SIZES = {
  sm: 'h-7 w-7 text-base',
  md: 'h-9 w-9 text-xl',
  lg: 'h-11 w-11 text-2xl',
};

function CurrencyFlag({ code, size = 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={`flag inline-flex shrink-0 items-center justify-center rounded-full bg-elevated ring-1 ring-line ${SIZES[size]}`}
    >
      {flagEmoji(code)}
    </span>
  );
}

export default memo(CurrencyFlag);
