import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

/**
 * InlinePriceInput - Rock-solid inline editable price input.
 * Solves the problem where erasing input moves service to loss or wipes the field.
 * Allows users to clear input, type any new price, and commits cleanly on blur, Enter, or checkmark tap.
 */
// Premium bridal / multi-session packages can legitimately exceed ₹1L.
// Cap at ₹10L instead: still catches extra-zero typos without blocking real menus.
export const MAX_PRICE = 1000000;

export default function InlinePriceInput({
  value,
  onUpdate,
  currency = '₹',
  className = '',
  inputClassName = '',
  ariaLabel = 'Menu Price',
  min = 0,
}) {
  const [localValue, setLocalValue] = useState(value !== undefined && value !== null ? String(value) : '');
  const [isFocused, setIsFocused] = useState(false);
  const [hint, setHint] = useState('');
  const inputRef = useRef(null);
  const isCancelledRef = useRef(false);
  const lastCommittedRef = useRef(value);

  // Sync with incoming value when NOT currently focused by the user.
  // Do not overwrite lastCommitted while editing — otherwise a bulk "Fix prices"
  // firing mid-edit would be silently clobbered on the next commit.
  useEffect(() => {
    if (!isFocused) {
      lastCommittedRef.current = value;
      setLocalValue(value !== undefined && value !== null ? String(value) : '');
      setHint('');
    }
  }, [value, isFocused]);

  const commitChange = (overrideVal) => {
    const valToParse = overrideVal !== undefined ? String(overrideVal) : localValue;
    const trimmed = valToParse.trim();
    if (trimmed === '') {
      // Revert to original value if left blank
      setLocalValue(String(value ?? 0));
      setHint('');
      return;
    }

    const parsed = parseFloat(trimmed);
    if (!Number.isFinite(parsed) || parsed < min) {
      // Negative / invalid: revert with feedback instead of silently turning "-500" into "500".
      setLocalValue(String(value ?? 0));
      setHint(parsed < min ? `Min ${currency}${min}` : 'Invalid price');
      return;
    }
    if (parsed > MAX_PRICE) {
      setLocalValue(String(value ?? 0));
      setHint(`Max ${currency}${MAX_PRICE.toLocaleString('en-IN')}`);
      return;
    }
    const rounded = Math.round(parsed);
    if (rounded !== parsed) {
      setHint(`Rounded to ${currency}${rounded}`);
    } else {
      setHint('');
    }
    setLocalValue(String(rounded));
    if (rounded !== lastCommittedRef.current) {
      lastCommittedRef.current = rounded;
      onUpdate(rounded);
    }
  };

  const revertChange = () => {
    isCancelledRef.current = true;
    setLocalValue(String(value ?? 0));
    setIsFocused(false);
    inputRef.current?.blur();
  };

  const handleChange = (e) => {
    // Sanitize pasted/typed input: keep digits and a single decimal point so
    // "₹499.99" pastes as 499.99 (rounded on commit) instead of 49999.
    // Preserve a leading "-" so "-500" shows as invalid instead of silently becoming "500".
    const raw = e.target.value;
    const hasLeadingMinus = /^\s*-/.test(raw);
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const digitsOnly = parts.length <= 1 ? cleaned : `${parts[0]}.${parts.slice(1).join('')}`;
    setLocalValue((hasLeadingMinus ? '-' : '') + digitsOnly);
    if (hint) setHint('');
  };

  const handleFocus = (e) => {
    setIsFocused(true);
    isCancelledRef.current = false;
    // Auto-select text on focus so user can immediately type new amount without backspacing
    try {
      e.target.select();
    } catch (err) {}
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (isCancelledRef.current) {
      isCancelledRef.current = false;
      return;
    }
    commitChange();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur(); // Triggers blur which commits
    } else if (e.key === 'Escape') {
      revertChange();
    }
  };

  const isModified = isFocused && localValue !== '' && localValue !== String(value);

  const hintId = React.useId ? React.useId() : undefined;
  return (
    <div
      className={`inline-flex items-center gap-1 min-w-0 max-w-full bg-[var(--bg-surface-1)] border rounded-xl px-2 py-1 transition-all duration-150 shadow-inner ${
        isFocused
          ? 'border-[var(--brand)] ring-2 ring-[var(--focus-ring)]'
          : 'border-[var(--border-strong)] hover:border-[var(--text-muted)]'
      } ${className}`}
      title={hint || undefined}
    >
      <span className="text-[var(--text-muted)] text-xs font-bold select-none">{currency}</span>
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        pattern="[0-9.]*"
        value={localValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="0"
        aria-label={ariaLabel}
        aria-invalid={hint ? 'true' : undefined}
        aria-describedby={hint && hintId ? hintId : undefined}
        className={`w-[72px] sm:w-20 shrink-0 bg-transparent text-right font-black text-[var(--text-primary)] text-base focus:outline-none font-mono min-h-[44px] ${inputClassName}`}
      />
      {hint && hintId && (
        <span id={hintId} role="status" className="sr-only">{hint}</span>
      )}

      {/* On-Screen Mobile/Touch Quick Confirm & Cancel Buttons when editing */}
      {isFocused && (
        <div className="flex items-center gap-1 shrink-0 pl-1.5 border-l border-[var(--border-subtle)] animate-in fade-in duration-150">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              // Click only (no touchstart+mousedown pair): touch browsers
              // synthesize exactly one click, so the price commits once.
              e.preventDefault();
              commitChange();
              inputRef.current?.blur();
            }}
            className={`p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition active:scale-95 ${
              isModified
                ? 'bg-[var(--success-soft)] text-[var(--success)] font-black'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Confirm Price"
            aria-label="Confirm Price"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              revertChange();
            }}
            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition active:scale-95"
            title="Cancel Editing"
            aria-label="Cancel Editing"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
