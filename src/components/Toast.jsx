import React, { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertOctagon, Info, X } from 'lucide-react';
import { makeUniqueId } from '../utils/opsExtended';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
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

const TONE_MAP = {
  success: {
    Icon: CheckCircle2,
    border: 'border-[var(--success-line)]',
    iconColor: 'text-[var(--success)]',
  },
  error: {
    Icon: AlertOctagon,
    border: 'border-[var(--danger-line)]',
    iconColor: 'text-[var(--danger)]',
  },
  warning: {
    Icon: AlertCircle,
    border: 'border-[var(--warning-line)]',
    iconColor: 'text-[var(--warning)]',
  },
  info: {
    Icon: Info,
    border: 'border-[var(--border-strong)]',
    iconColor: 'text-[var(--brand-text)]',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      for (const timer of map.values()) clearTimeout(timer);
      map.clear();
    };
  }, []);

  const addToast = useCallback(
    ({ message, type = 'info', duration = 3500, action = null }) => {
      const id = makeUniqueId('toast');
      const newToast = { id, message, type, action };

      setToasts((prev) => [...prev.slice(-3), newToast]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [removeToast]
  );

  const success = useCallback(
    (message, opts) => addToast({ message, type: 'success', ...opts }),
    [addToast]
  );
  const error = useCallback(
    (message, opts) => addToast({ message, type: 'error', duration: 5000, ...opts }),
    [addToast]
  );
  const warning = useCallback(
    (message, opts) => addToast({ message, type: 'warning', duration: 4500, ...opts }),
    [addToast]
  );
  const info = useCallback(
    (message, opts) => addToast({ message, type: 'info', ...opts }),
    [addToast]
  );

  const value = useMemo(
    () => ({
      toast: addToast,
      success,
      error,
      warning,
      info,
      removeToast,
    }),
    [addToast, success, error, warning, info, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <aside
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-[var(--z-toast)] flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] pointer-events-none no-print"
      >
        {toasts.map((t) => {
          const isError = t.type === 'error';
          const spec = TONE_MAP[t.type] || TONE_MAP.info;
          const IconComp = spec.Icon;
          return (
            <div
              key={t.id}
              role={isError ? 'alert' : 'status'}
              data-type={t.type}
              className={`pointer-events-auto animate-fade-up flex items-center justify-between gap-2.5 pl-3.5 pr-2 py-2.5 rounded-xl bg-[var(--bg-surface-1)] border shadow-[var(--shadow-popover)] text-xs ${spec.border}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <IconComp
                  className={`w-4 h-4 shrink-0 ${spec.iconColor}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-[var(--text-primary)] font-medium leading-snug break-words line-clamp-2">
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
                  className="min-h-[36px] px-2.5 rounded-lg bg-[var(--brand-soft)] hover:bg-[var(--brand-line)] text-xs font-medium text-[var(--brand-text)] border border-[var(--brand-line)] shrink-0 cursor-pointer focus-ring"
                >
                  {t.action.label}
                </button>
              )}

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                aria-label="Dismiss notification"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg shrink-0 cursor-pointer focus-ring"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
