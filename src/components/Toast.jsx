import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, AlertOctagon, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Graceful fallback if called outside provider
    return {
      toast: () => {},
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(({ message, type = 'info', duration = 3500, action = null }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newToast = { id, message, type, action };

    setToasts((prev) => [...prev.slice(-3), newToast]); // Keep at most 4 toasts visible

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, [removeToast]);

  const success = useCallback((message, opts) => addToast({ message, type: 'success', ...opts }), [addToast]);
  const error = useCallback((message, opts) => addToast({ message, type: 'error', duration: 5000, ...opts }), [addToast]);
  const warning = useCallback((message, opts) => addToast({ message, type: 'warning', duration: 4500, ...opts }), [addToast]);
  const info = useCallback((message, opts) => addToast({ message, type: 'info', ...opts }), [addToast]);

  const value = useMemo(() => ({
    toast: addToast,
    success,
    error,
    warning,
    info,
    removeToast,
  }), [addToast, success, error, warning, info, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Toast Render Portal / Container */}
      <aside
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-24 md:bottom-10 right-3 sm:right-6 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-1.5rem)] pointer-events-none no-print"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          const isError = t.type === 'error';
          const isWarning = t.type === 'warning';
          return (
            <div
              key={t.id}
              role={isError ? 'alert' : 'status'}
              data-type={t.type}
              className={`pro-toast-card pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-surface-1)]/95 backdrop-blur-2xl border text-xs transition-all duration-200 animate-in fade-in slide-in-from-bottom-3 ${
                isSuccess
                  ? 'border-emerald-500/40 text-emerald-400'
                  : isError
                  ? 'border-rose-500/40 text-rose-400'
                  : isWarning
                  ? 'border-amber-500/40 text-amber-400'
                  : 'border-gold-500/40 text-gold-400'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="shrink-0">
                  {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  {isError && <AlertOctagon className="w-4 h-4 text-rose-400" />}
                  {isWarning && <AlertCircle className="w-4 h-4 text-amber-400" />}
                  {!isSuccess && !isError && !isWarning && <Info className="w-4 h-4 text-gold-400" />}
                </span>
                <span className="text-[var(--text-primary)] font-medium leading-relaxed break-words line-clamp-2">
                  {t.message}
                </span>
              </div>

              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action.onClick?.();
                    removeToast(t.id);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[var(--brand-soft)] hover:bg-[var(--brand-line)] text-[11px] font-bold text-[var(--brand-hover)] border border-[var(--brand-line)] shrink-0 transition cursor-pointer"
                >
                  {t.action.label}
                </button>
              )}

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                aria-label="Dismiss notification"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg transition shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
