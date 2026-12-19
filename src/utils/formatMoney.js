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
