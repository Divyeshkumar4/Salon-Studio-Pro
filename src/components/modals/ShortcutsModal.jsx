import React, { useEffect } from 'react';
import { X, Command, Keyboard, ArrowRight } from 'lucide-react';

export default function ShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const SHORTCUT_SECTIONS = [
    {
      title: 'Global & Command Velocity',
      items: [
        { keys: ['⌘', 'K'], altKeys: ['Ctrl', 'K'], label: 'Open Command Palette', desc: 'Instant search across full catalog, tools & quick actions' },
        { keys: ['?'], label: 'Keyboard Shortcuts Cheatsheet', desc: 'Display this interactive guide' },
        { keys: ['Q'], label: 'Instant Chair-Side Quick Quote', desc: 'Toggle 10-second custom quotation calculator' },
        { keys: ['T'], label: 'Toggle Dark / Light Theme', desc: 'Switch between Obsidian Dark and Alabaster Snow' },
        { keys: ['Esc'], label: 'Close Active Overlay', desc: 'Dismiss modals, palette, drawers, or slide-overs' },
      ],
    },
    {
      title: 'Direct Workspace Navigation (Linear Style)',
      items: [
        { keys: ['1'], label: 'Executive Operations Dashboard', desc: 'Menu health ring, capacity simulator & break-even' },
        { keys: ['2'], label: 'Daily Business & POS Billing', desc: 'Real-time billing, appointments, and client CRM' },
        { keys: ['3'], label: 'Services & Pricing Matrix', desc: 'Full-catalog TDABC cost breakdown & 1-click fixer' },
        { keys: ['4'], label: 'Operating Expenses & Rent', desc: 'Overhead allocation per billable chair-minute' },
        { keys: ['5'], label: 'Stylist Payroll & Rates', desc: 'Staff compensation, tiered commissions, and hourly rates' },
        { keys: ['6'], label: 'Chemical & Product Inventory', desc: 'Chemical dispensing recipes & low-stock alerts' },
        { keys: ['7'], label: 'Client Retention & Team', desc: 'Memberships, loyalty points, packages, and gift cards' },
        { keys: ['8'], label: 'Client Rate Card', desc: 'Printable luxury salon menu for reception & desks' },
        { keys: ['9'], label: 'Financial Proofs & Formulas', desc: 'Algebraic equations and tax-protection derivations' },
        { keys: ['0'], label: 'Business Growth Tools', desc: 'Combo creator and hair length / density matrix' },
      ],
    },
    {
      title: 'Matrix & Catalog Quick Actions',
      items: [
        { keys: ['F'], label: 'Fix All Below-Cost Services', desc: '1-click portfolio price calibration to target margins' },
        { keys: ['/'], label: 'Focus Active Search', desc: 'Instantly jump cursor into the search filter input' },
      ],
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto no-print"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--bg-surface-1)] border border-[var(--border-strong)] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[88dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200 backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 shrink-0">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                Keyboard Shortcuts &amp; Velocity
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-gold-500/20 text-gold-300 border border-gold-500/30">
                  Pro
                </span>
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Speed up front-desk and salon management operations with instant keys.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-6 flex-1 overflow-y-auto touch-scroll">
          {SHORTCUT_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-2.5">
              <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] px-1">
                {section.title}
              </h4>
              <div className="bg-[var(--bg-surface-2)]/50 border border-[var(--border-subtle)] rounded-2xl divide-y divide-[var(--border-subtle)] overflow-hidden">
                {section.items.map((item, idx) => (
                  <div key={idx} className="p-3 sm:px-4 flex items-center justify-between gap-4 hover:bg-white/[0.02] light:hover:bg-slate-100 transition">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="pro-kbd min-w-[24px] h-6 px-2 text-[11px]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:px-6 bg-[var(--bg-surface-2)] border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <Command className="w-3.5 h-3.5 text-gold-400" />
            <span>Shortcuts are active whenever text inputs are not focused</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-[var(--bg-surface-3)] hover:bg-slate-300 dark:hover:bg-white/15 border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold transition cursor-pointer"
          >
            Got it (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
