import React, { useState, useRef, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

/**
 * ConfirmDeleteButton — two-tap safe delete for thumb-driven phones.
 * First tap arms ("Sure?"), second tap within 2.5s confirms. Anything else
 * disarms. All targets are 40px+ for accessibility. Replaces every
 * unguarded trash button across Daily Business + Grow & Team hubs.
 */
export default function ConfirmDeleteButton({
  onConfirm,
  title = 'Delete',
  ariaLabel,
  label,
  small = false,
}) {
  const accessibleName = ariaLabel || label || 'Delete';
  const [armed, setArmed] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handleClick = () => {
    if (!armed) {
      setArmed(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setArmed(false), 2500);
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setArmed(false);
    if (onConfirm) onConfirm();
  };

  const size = small ? 'touch-target p-1.5' : 'touch-target px-2.5 py-1.5';
  return (
    <button
      type="button"
      onClick={handleClick}
      onBlur={() => setArmed(false)}
      title={armed ? 'Tap again to confirm deletion' : title}
      aria-label={armed ? `Confirm ${accessibleName}` : accessibleName}
      className={`${size} rounded-lg border transition-colors duration-150 inline-flex items-center justify-center gap-1 text-xs font-medium shrink-0 cursor-pointer focus-ring ${
        armed
          ? 'bg-[var(--danger-fill)] text-[var(--text-on-brand)] border-[var(--danger-line)]'
          : 'bg-transparent text-[var(--text-muted)] border-transparent hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] hover:border-[var(--danger-line)]'
      }`}
    >
      {armed ? (
        <span className="whitespace-nowrap">Confirm?</span>
      ) : (
        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
      )}
    </button>
  );
}
