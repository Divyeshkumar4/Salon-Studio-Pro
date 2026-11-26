import React from 'react';

export function formatMoney(value, currency = '₹', { showDecimals = false } = {}) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  const abs = Math.abs(safe);
  const locale = currency === '₹' ? 'en-IN' : 'en-US';
  const formatted = showDecimals
    ? abs.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(abs).toLocaleString(locale);
  const sign = safe < 0 ? '-' : '';
  return `${sign}${currency}${formatted}`;
}

const TONES = {
  ink: 'text-[var(--text-primary)]',
  secondary: 'text-[var(--text-secondary)]',
  success: 'text-[var(--success)]',
  warning: 'text-[var(--warning)]',
  danger: 'text-[var(--danger)]',
};

export default function MoneyText({
  value,
  currency = '₹',
  showDecimals = false,
  showPlus = false,
  tone = 'ink',
  className = '',
}) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  const formatted = formatMoney(safe, currency, { showDecimals });
  const display = showPlus && safe > 0 ? `+${formatted}` : formatted;
  const toneClass = TONES[tone] || TONES.ink;

  return (
    <span className={`nums-tabular whitespace-nowrap ${toneClass} ${className}`.trim()} data-money="true">
      {display}
    </span>
  );
}
