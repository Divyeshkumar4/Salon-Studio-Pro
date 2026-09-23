import React, { useEffect, useMemo, useRef, useState } from 'react';

/**
 * CommandPalette — Cmd/Ctrl+K instant navigation (Phase 1).
 * Centered overlay on --surface-overlay, 1px subtle border, 150-200ms motion.
 * ArrowUp/Down + Enter keyboard selection, Escape dismiss, autofocus on open.
 */
export default function CommandPalette({ open, onClose, tabs = [], actions = [] }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filteredTabs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tabs;
    return tabs.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        (t.hint || '').toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    );
  }, [tabs, query]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.hint || '').toLowerCase().includes(q)
    );
  }, [actions, query]);

  const flat = useMemo(
    () => [
      ...filteredTabs.map((t) => ({ kind: 'tab', ...t })),
      ...filteredActions.map((a) => ({ kind: 'action', ...a })),
    ],
    [filteredTabs, filteredActions]
  );

  // Reset on open + autofocus input
  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
  }, [open ]);

  // Clamp cursor when results shrink
  useEffect(() => {
    if (cursor >= flat.length) setCursor(0);
  }, [flat.length, cursor]);

  // Keyboard: Escape dismiss, arrows move, Enter run
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => (flat.length ? (c + 1) % flat.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => (flat.length ? (c - 1 + flat.length) % flat.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = flat[cursor];
        if (item) {
          if (item.kind === 'tab' && item.onSelect) item.onSelect(item.id);
          else if (item.kind === 'action' && item.run) item.run();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, flat, cursor, onClose]);

  // Keep cursor item scrolled into view
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector(`[data-idx="${cursor}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [cursor, open]);

  if (!open) return null;

  const renderRow = (item, idx) => {
    const selected = idx === cursor;
    const Icon = item.icon;
    return (
      <button
        key={`${item.kind}-${item.id}`}
        type="button"
        data-idx={idx}
        role="option"
        aria-selected={selected}
        onMouseEnter={() => setCursor(idx)}
        onClick={() => {
          if (item.kind === 'tab' && item.onSelect) item.onSelect(item.id);
          else if (item.kind === 'action' && item.run) item.run();
          onClose();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left shell-transition"
        style={{
          backgroundColor: selected ? 'rgba(212,168,83,0.12)' : 'transparent',
          border: '1px solid transparent',
          borderColor: selected ? 'var(--brand-line)' : 'transparent',
        }}
      >
        {Icon ? (
          <Icon className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
        ) : (
          <span className="w-4 h-4 shrink-0 text-center text-xs" aria-hidden="true">
            {item.kind === 'tab' ? '→' : '⚡'}
          </span>
        )}
        <span className="flex-1 min-w-0">
          <span className="block text-[13px] font-semibold text-white truncate">{item.label}</span>
          {item.hint && (
            <span className="block text-[11px] text-slate-400 truncate">{item.hint}</span>
          )}
        </span>
        {selected && (
          <kbd className="text-[10px] text-slate-400 border border-subtle rounded px-1.5 py-0.5 shrink-0">
            ↵
          </kbd>
        )}
      </button>
    );
  };

  let rowIdx = -1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh] no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette — jump to workspace or run action"
    >
      <div
        className="fixed inset-0 bg-black/70"
        style={{ backdropFilter: 'blur(4px)' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative w-full max-w-lg overflow-hidden surface-overlay animate-fade-in"
        style={{ animationDuration: '150ms' }}
      >
        {/* Search input */}
        <div
          className="flex items-center gap-2 px-4"
          style={{ height: '52px', borderBottom: '1px solid var(--border-subtle)' }}
        >
          <span aria-hidden="true" className="text-slate-400 text-sm">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            placeholder="Search salon views, services, or run quick actions… (⌘K)"
            aria-label="Search workspaces and actions"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={flat[cursor] ? `cmdk-${flat[cursor].kind}-${flat[cursor].id}` : undefined}
            className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-slate-500 min-h-[44px]"
          />
          <kbd className="text-[10px] font-bold text-slate-400 rounded-md px-1.5 py-1 shrink-0 border-subtle">
            ESC
          </kbd>
        </div>

        {/* Grouped results */}
        <div ref={listRef} id="cmdk-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto touch-scroll p-2">
          {flat.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">
              No matching salon views or actions found. Try searching for “services”, “quote”, “rate card”, or “pricing”.
            </p>
          )}
          {filteredTabs.length > 0 && (
            <div className="mb-1">
              <p className="px-2 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                Salon Workspaces
              </p>
              {filteredTabs.map((t) => {
                rowIdx += 1;
                return renderRow({ kind: 'tab', ...t }, rowIdx);
              })}
            </div>
          )}
          {filteredActions.length > 0 && (
            <div>
              <p className="px-2 pt-2 pb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                Quick Actions
              </p>
              {filteredActions.map((a) => {
                rowIdx += 1;
                return renderRow({ kind: 'action', ...a }, rowIdx);
              })}
            </div>
          )}
        </div>

        <div
          className="px-4 py-2 flex items-center gap-3 text-[10px] text-slate-500"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>esc Dismiss</span>
        </div>
      </div>
    </div>
  );
}
