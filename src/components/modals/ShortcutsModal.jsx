import React from 'react';
import { Keyboard } from 'lucide-react';
import { ModalDialog, Button } from '../kit';

const SHORTCUT_GROUPS = [
  {
    title: 'Destinations',
    items: [
      { keys: ['1'], label: 'Go to Today' },
      { keys: ['2'], label: 'Go to Menu & Pricing' },
      { keys: ['3'], label: 'Go to Money & Stock' },
      { keys: ['4'], label: 'Go to Clients' },
      { keys: ['5'], label: 'Go to Team & Pay' },
    ],
  },
  {
    title: 'Quick actions',
    items: [
      { keys: [/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl', 'K'], label: 'Open Command Search' },
      { keys: ['/'], label: 'Search services or pages' },
      { keys: ['Q'], label: 'Toggle Quick Quote' },
      { keys: ['T'], label: 'Switch Dark / Light theme' },
      { keys: ['?'], label: 'Show keyboard shortcuts' },
      { keys: ['Esc'], label: 'Close open dialog or palette' },
    ],
  },
];

export default function ShortcutsModal({ isOpen, onClose }) {
  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Keyboard shortcuts"
      subtitle="Move across your workspace without reaching for the mouse"
      icon={Keyboard}
      size="md"
      footer={
        <div className="flex justify-end">
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title} className="space-y-2">
            <h3 className="text-xs font-medium text-[var(--text-secondary)]">
              {group.title}
            </h3>
            <div className="pro-panel divide-y divide-[var(--border-subtle)] overflow-hidden">
              {group.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <span className="text-[var(--text-primary)]">{item.label}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k, idx) => (
                      <React.Fragment key={k}>
                        <kbd className="pro-kbd">{k}</kbd>
                        {idx < item.keys.length - 1 && (
                          <span className="text-xs text-[var(--text-muted)]">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Single-key shortcuts pause automatically while typing inside any input, search bar, or dialog.
        </p>
      </div>
    </ModalDialog>
  );
}
