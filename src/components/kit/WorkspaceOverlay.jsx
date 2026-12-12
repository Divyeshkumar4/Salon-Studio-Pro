import React, { useLayoutEffect, useRef } from 'react';

// Full-screen surfaces with custom layouts (the command search and mobile drawer).
export default function WorkspaceOverlay({ label, onClose, className, children }) {
  const ref = useRef(null);
  const native = typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function';
  const Surface = native ? 'dialog' : 'div';

  useLayoutEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    if (native) el.showModal();
    else el.querySelector('input,button')?.focus();
    return () => {
      if (native && el.open) el.close();
      if (opener?.isConnected && (el.contains(document.activeElement) || document.activeElement === document.body)) {
        opener.focus();
      }
    };
  }, [native]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose?.();
    } else if (!native && e.key === 'Tab') {
      const controls = e.currentTarget.querySelectorAll('input:not(:disabled), button:not(:disabled)');
      const boundary = e.shiftKey ? controls[0] : controls[controls.length - 1];
      if (boundary && document.activeElement === boundary) {
        e.preventDefault();
        (e.shiftKey ? controls[controls.length - 1] : controls[0]).focus();
      }
    }
  };

  return (
    <Surface
      ref={ref}
      role="dialog"
      aria-label={label}
      aria-modal="true"
      onKeyDown={handleKeyDown}
      onCancel={(e) => { e.preventDefault(); onClose?.(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      className={`fixed inset-0 z-[var(--z-modal)] m-0 w-full max-w-none h-dvh max-h-none border-0 rounded-none shadow-none overscroll-contain no-print ${native ? 'bg-transparent' : 'bg-[var(--bg-overlay)]'} ${className}`}
    >
      {children}
    </Surface>
  );
}
