import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

const MAX_WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/**
 * Native top-layer <dialog> wrapper implementing:
 * - showModal() for focus trapping, Inert background, and Esc dismissal
 * - closedby="any" + pointer backdrop click fallback
 * - overscroll-behavior: contain on dialog & body
 * - Always-mounted hooks (never conditionally skipped)
 */
export default function ModalDialog({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  size = 'lg',
  closeOnBackdrop = true,
  confirmClose = false,
  footer,
  headerExtra,
  className = '',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const isNativeSupported =
    typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function';

  // Close while the dialog is still connected, so the browser can restore
  // focus to its trigger even when the parent unmounts it on dismissal.
  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!isOpen || !el || !isNativeSupported) return;
    if (!el.open) el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, [isOpen, isNativeSupported]);

  // iOS can pan and shrink the visual viewport while dvh stays unchanged.
  // Keep the sheet and the active field inside the visible area, without
  // scrolling the page or interfering with pinch zoom.
  useLayoutEffect(() => {
    const panel = dialogRef.current;
    const viewport = window.visualViewport;
    if (!isOpen || !panel || !viewport) return;
    let frame;
    const reset = () => {
      panel.removeAttribute('data-viewport');
      panel.style.removeProperty('--sheet-top');
      panel.style.removeProperty('--sheet-height');
    };
    const fit = () => {
      const { height, offsetTop, scale } = viewport;
      if (Math.abs(scale - 1) > 0.01 || height <= 0) {
        reset();
        return;
      }
      if (height >= document.documentElement.clientHeight - 1) {
        if (panel.hasAttribute('data-viewport')) {
          reset();
          frame = requestAnimationFrame(revealField);
        }
        return;
      }
      panel.style.setProperty('--sheet-top', `${Math.max(0, offsetTop)}px`);
      panel.style.setProperty('--sheet-height', `${height}px`);
      panel.dataset.viewport = height <= 530 ? 'short' : 'normal';

      // Switching from body scrolling to sheet scrolling resets the old
      // scroll offset on layout. Measure the field after that transition.
      frame = requestAnimationFrame(revealField);
    };
    const revealField = () => {
      const field = document.activeElement;
      if (!panel.contains(field) || !field.matches('input, textarea, select, [contenteditable]')) return;
      const body = field.closest('.dialog-body');
      const scroller = body && getComputedStyle(body).overflowY === 'auto' ? body : panel;
      const bounds = scroller.getBoundingClientRect();
      const rect = field.getBoundingClientRect();
      if (rect.top < bounds.top) scroller.scrollTop += rect.top - bounds.top - 12;
      else if (rect.bottom > bounds.bottom) scroller.scrollTop += rect.bottom - bounds.bottom + 12;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    fit();
    viewport.addEventListener('resize', schedule);
    viewport.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    panel.addEventListener('focusin', schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', schedule);
      viewport.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      panel.removeEventListener('focusin', schedule);
      reset();
    };
  }, [isOpen]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el || !isNativeSupported) return undefined;

    const handleCancel = (e) => {
      e.preventDefault();
      if (closeOnBackdrop) {
        onClose?.();
      }
    };

    const handlePointerClick = (e) => {
      if (!closeOnBackdrop) return;
      const rect = el.getBoundingClientRect();
      if (e.target === el && (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom)) {
        onClose?.();
      }
    };

    el.addEventListener('cancel', handleCancel);
    el.addEventListener('click', handlePointerClick);
    return () => {
      el.removeEventListener('cancel', handleCancel);
      el.removeEventListener('click', handlePointerClick);
    };
  }, [closeOnBackdrop, onClose, isNativeSupported]);

  useEffect(() => {
    if (!isOpen || isNativeSupported) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose, isNativeSupported]);

  const widthClass = MAX_WIDTHS[size] || MAX_WIDTHS.lg;

  if (!isNativeSupported) {
    if (!isOpen) return null;
    return (
      <div
        className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[var(--bg-overlay)] overscroll-contain no-print"
        onClick={(e) => {
          if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        <div
          ref={dialogRef}
          className={`w-full ${widthClass} bg-[var(--bg-surface-1)] border border-[var(--border-strong)] rounded-t-2xl sm:rounded-2xl shadow-[var(--shadow-popover)] max-h-[92dvh] flex flex-col overflow-hidden ${className}`.trim()}
        >
          {(title || onClose) && (
            <div className="dialog-heading px-5 py-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                {Icon && (
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] shrink-0 mt-0.5">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {headerExtra && <div className="dialog-extra">{headerExtra}</div>}
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring"
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="dialog-body flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
          {footer && (
            <div className="dialog-actions px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      closedby={closeOnBackdrop && !confirmClose ? 'any' : 'closerequest'}
      aria-labelledby={title ? titleId : undefined}
      className={`m-auto w-[calc(100%-16px)] sm:w-full ${widthClass} max-h-[90dvh] rounded-2xl bg-[var(--bg-surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] open:flex flex-col overflow-hidden no-print ${className}`.trim()}
    >
      {isOpen && (
        <>
          {(title || onClose) && (
            <div className="dialog-heading px-5 py-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                {Icon && (
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] shrink-0 mt-0.5">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {headerExtra && <div className="dialog-extra">{headerExtra}</div>}
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring"
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="dialog-body flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
          {footer && (
            <div className="dialog-actions px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] shrink-0">
              {footer}
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
