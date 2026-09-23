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
  ariaLabel = 'Delete',
  small = false,
}) {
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

  const size = small ? 'min-h-[40px] min-w-[40px] p-2' : 'min-h-[40px] px-3 py-2';
  return (
    <button
      type="button"
      onClick={handleClick}
      title={armed ? 'Tap again to confirm deletion' : title}
      aria-label={armed ? `Confirm ${ariaLabel}` : ariaLabel}
      className={`${size} rounded-lg transition flex items-center justify-center gap-1 text-xs font-bold shrink-0 ${
        armed
          ? 'bg-rose-600 text-white animate-pulse'
          : 'bg-slate-800 text-slate-400 hover:text-rose-300 hover:bg-rose-950'
      }`}
    >
      {armed ? (
        <span className="whitespace-nowrap">Confirm?</span>
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
