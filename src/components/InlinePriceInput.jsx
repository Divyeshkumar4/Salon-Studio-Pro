import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

/**
 * InlinePriceInput - Rock-solid inline editable price input.
 * Solves the problem where erasing input moves service to loss or wipes the field.
 * Allows users to clear input, type any new price, and commits cleanly on blur, Enter, or checkmark tap.
 */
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
  const inputRef = useRef(null);
  const isCancelledRef = useRef(false);
  const lastCommittedRef = useRef(value);

  // Sync with incoming value when NOT currently focused by the user
  useEffect(() => {
    lastCommittedRef.current = value;
    if (!isFocused) {
      setLocalValue(value !== undefined && value !== null ? String(value) : '');
    }
  }, [value, isFocused]);

  const commitChange = (overrideVal) => {
    const valToParse = overrideVal !== undefined ? String(overrideVal) : localValue;
    const trimmed = valToParse.trim();
    if (trimmed === '') {
      // Revert to original value if left blank
      setLocalValue(String(value ?? 0));
      return;
    }

    const parsed = parseFloat(trimmed);
    if (!isNaN(parsed) && parsed >= min) {
      const rounded = Math.round(parsed);
      setLocalValue(String(rounded));
      if (rounded !== lastCommittedRef.current) {
        lastCommittedRef.current = rounded;
        onUpdate(rounded);
      }
    } else {
      // Revert to valid value if invalid
      setLocalValue(String(value ?? 0));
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
    const raw = e.target.value;
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const digitsOnly = parts.length <= 1 ? cleaned : `${parts[0]}.${parts.slice(1).join('')}`;
    setLocalValue(digitsOnly);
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

  return (
    <div
      className={`inline-flex items-center gap-1 bg-slate-950 border rounded-xl px-2 py-1 transition-all duration-150 shadow-inner ${
        isFocused
          ? 'border-indigo-500 ring-2 ring-indigo-500/30 shadow-indigo-950/40'
          : 'border-slate-700/80 hover:border-slate-600'
      } ${className}`}
    >
      <span className="text-slate-500 text-xs font-bold select-none">{currency}</span>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={localValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="0"
        aria-label={ariaLabel}
        className={`w-16 sm:w-20 bg-transparent text-right font-black text-white text-base focus:outline-none font-mono min-h-[36px] ${inputClassName}`}
      />

      {/* On-Screen Mobile/Touch Quick Confirm & Cancel Buttons when editing */}
      {isFocused && (
        <div className="flex items-center gap-1 shrink-0 pl-1.5 border-l border-slate-800 animate-in fade-in duration-150">
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => {
              e.preventDefault();
              commitChange();
              inputRef.current?.blur();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              commitChange();
              inputRef.current?.blur();
            }}
            className={`p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition active:scale-95 ${
              isModified
                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Confirm Price"
            aria-label="Confirm Price"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => {
              e.preventDefault();
              revertChange();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              revertChange();
            }}
            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition active:scale-95"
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
