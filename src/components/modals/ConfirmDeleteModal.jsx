import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

/**
 * ConfirmDeleteModal - A dark luxury accessible in-app confirmation dialog.
 * Replaces native window.confirm() which gets blocked/suppressed by Chromium/Edge
 * after repeated deletions ("Prevent this page from creating additional dialogs").
 */
export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Removal',
  message = 'Are you sure you want to permanently remove this record? This action cannot be undone.',
  itemName = '',
  itemType = '',
  confirmText = 'Delete Record',
  confirmVariant = 'danger',
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      // Escape closes; Enter never confirms globally (keyboard users must
      // explicitly tab to Delete). Prevents nuking a service on dialog open.
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141110] border border-rose-500/30 rounded-3xl w-full max-w-md shadow-2xl shadow-black/40 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#100e0c] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="confirm-modal-title" className="text-base sm:text-lg font-bold text-white tracking-tight">
                {title}
              </h3>
              {itemType && (
                <span className="text-[10px] text-rose-300/80 uppercase font-bold tracking-wider">
                  {itemType}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
            data-action="cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          {itemName && (
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Selected Record
              </span>
              <p className="text-sm font-black text-white mt-0.5 truncate font-mono">
                {itemName}
              </p>
            </div>
          )}

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {message}
          </p>

          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start gap-2.5">
            <Trash2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="text-[11px] text-rose-200/90 leading-tight">
              All dependent costing models, salon overhead rates per chair-minute, and menu margins will recalculate immediately.
            </span>
          </div>
        </div>

        {/* Footer Actions — focus starts on Cancel (safe default) */}
        <div className="p-4 sm:p-5 bg-[#100e0c] border-t border-white/[0.06] flex items-center justify-end gap-2.5 shrink-0">
          <button
            onClick={onClose}
            data-action="cancel"
            autoFocus
            className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold transition min-h-[40px] flex items-center justify-center"
          >
            Keep Record
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold transition flex items-center gap-2 min-h-[40px] shadow-lg ${
              confirmVariant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-500 shadow-black/50 active:scale-95'
                : 'bg-amber-600 hover:bg-amber-500 shadow-black/50 active:scale-95'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
