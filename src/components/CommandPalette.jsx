import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  LayoutDashboard,
  Wallet,
  Tag,
  Building2,
  Users,
  FlaskConical,
  Crown,
  Printer,
  Calculator,
  Sparkles,
  AlertOctagon,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sliders,
  Settings,
  DownloadCloud,
  Keyboard,
  Sun,
  Moon,
  Clock,
} from 'lucide-react';

/**
 * CommandPalette — Linear & Raycast style global command center.
 * Instant search across workspaces, full service catalog, margin filters & actions.
 * Keyboard-first navigation (ArrowUp/Down, Enter, Esc).
 */
export default function CommandPalette({
  open,
  onClose,
  tabs = [],
  actions = [],
  services = [],
  onSelectService,
  onNavigateToServices,
  currency = '₹',
}) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // 1. Filtered Tabs / Workspaces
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

  // 2. Filtered Actions
  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.hint || '').toLowerCase().includes(q)
    );
  }, [actions, query]);

  // 3. Filtered Services (Live search across catalog — count is dynamic via services.length)
  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // When query is empty, show up to 6 services that are below cost or high priority
      return services
        .filter((s) => s.eco?.healthStatus === 'loss' || s.eco?.healthStatus === 'low-margin')
        .slice(0, 5);
    }
    return services
      .filter((s) => {
        const name = (s.name || '').toLowerCase();
        const cat = (s.category || '').toLowerCase();
        const desc = (s.description || '').toLowerCase();
        return name.includes(q) || cat.includes(q) || desc.includes(q);
      })
      .slice(0, 15); // Show top 15 matches for optimal performance
  }, [services, query]);

  // 4. Smart Filter Jumps (e.g. "Below Cost Services", "Thin Margins")
  const filterJumps = useMemo(() => {
    if (!onNavigateToServices) return [];
    const q = query.trim().toLowerCase();
    const items = [
      { id: 'filter-loss', label: 'View All Below-Cost Services', hint: 'Jump to loss-making services in matrix', filter: 'loss' },
      { id: 'filter-low', label: 'View All Narrow Margin Services', hint: 'Jump to thin margin services in matrix', filter: 'low-margin' },
      { id: 'filter-all', label: 'View Full Catalog (All Services)', hint: 'Open unfiltered services matrix', filter: 'all' },
    ];
    if (!q) return items.slice(0, 2);
    return items.filter((f) => f.label.toLowerCase().includes(q) || f.hint.toLowerCase().includes(q));
  }, [onNavigateToServices, query]);

  // Flatten items for linear index navigation
  const flat = useMemo(() => {
    const list = [];

    // When query is active, prioritize matching services first!
    if (query.trim()) {
      filteredServices.forEach((s) => list.push({ kind: 'service', ...s }));
      filteredTabs.forEach((t) => list.push({ kind: 'tab', ...t }));
      filteredActions.forEach((a) => list.push({ kind: 'action', ...a }));
      filterJumps.forEach((f) => list.push({ kind: 'filter', ...f }));
    } else {
      // When query is empty, show primary workspaces, actions, then critical services
      filteredTabs.forEach((t) => list.push({ kind: 'tab', ...t }));
      filteredActions.forEach((a) => list.push({ kind: 'action', ...a }));
      filterJumps.forEach((f) => list.push({ kind: 'filter', ...f }));
      filteredServices.forEach((s) => list.push({ kind: 'service', ...s }));
    }

    return list;
  }, [query, filteredServices, filteredTabs, filteredActions, filterJumps]);

  // Reset query and focus input on open
  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Clamp cursor if results list changes
  useEffect(() => {
    if (cursor >= flat.length) setCursor(0);
  }, [flat.length, cursor]);

  // Keyboard navigation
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
          executeItem(item);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, flat, cursor, onClose]);

  // Keep cursor element in view
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [cursor, open]);

  const executeItem = (item) => {
    if (!item) return;
    if (item.kind === 'tab' && item.onSelect) {
      item.onSelect(item.id);
    } else if (item.kind === 'action' && item.run) {
      item.run();
    } else if (item.kind === 'service') {
      if (onSelectService) {
        onSelectService(item);
      } else if (onNavigateToServices) {
        onNavigateToServices('all');
      }
    } else if (item.kind === 'filter' && onNavigateToServices) {
      onNavigateToServices(item.filter);
    }
    onClose();
  };

  if (!open) return null;

  let rowCounter = -1;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center px-3 pt-[10vh] sm:pt-[12vh] no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette — jump to any workspace, service, or action"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-200"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Main Command Dialog Box (Raycast & Linear floating surface) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-[var(--bg-surface-1)] border border-[var(--border-strong)] rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[75vh] backdrop-blur-2xl command-palette-dialog"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/60 shrink-0">
          <Search className="w-4 h-4 text-gold-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            placeholder="Search services, tools, or run actions… (Type 'Keratin', 'Cut', 'Quote')"
            aria-label="Search services, tools, and actions"
            className="flex-1 bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-medium min-h-[44px]"
            autoComplete="off"
            spellCheck="false"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCursor(0);
              }}
              className="text-slate-400 hover:text-[var(--text-primary)] p-1 rounded-md transition cursor-pointer"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="pro-kbd text-[10px]">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Search suggestions"
          className="flex-1 overflow-y-auto touch-scroll p-2 space-y-4 divide-y divide-white/[0.04]"
        >
          {flat.length === 0 ? (
            <div className="py-12 text-center px-4">
              <Search className="w-6 h-6 text-slate-500 mx-auto mb-2 opacity-50" />
              <p className="text-xs font-semibold text-slate-300">
                No matching results found for "{query}"
              </p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                Try searching for service names like "Keratin", "Beard", "Highlights", or actions like "Quote", "Settings".
              </p>
            </div>
          ) : null}

          {/* 1. Services Group (if matches exist) */}
          {filteredServices.length > 0 && (
            <div className="pt-2 first:pt-0">
              <div className="px-2.5 mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <span>{query ? `Matching Services (${filteredServices.length})` : 'Services Needing Margin Review'}</span>
                <span className="text-[9px] font-normal lowercase opacity-75">click to inspect costing</span>
              </div>
              <div className="space-y-0.5">
                {filteredServices.map((service) => {
                  rowCounter += 1;
                  const idx = rowCounter;
                  const selected = idx === cursor;
                  const eco = service.eco || {};
                  const isLoss = eco.healthStatus === 'loss';
                  const isLow = eco.healthStatus === 'low-margin';
                  const price = Math.round(Number(service.currentMenuPrice) || 0);

                  return (
                    <button
                      key={`srv-${service.id}`}
                      type="button"
                      data-idx={idx}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => executeItem({ kind: 'service', ...service })}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-100 ${
                        selected
                          ? 'bg-gold-500/15 border border-gold-500/35 text-white'
                          : 'hover:bg-white/[0.04] text-slate-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                          {service.category?.split(' ')[0] || 'Hair'}
                        </span>
                        <div className="min-w-0 flex-1 truncate">
                          <span className="text-xs font-semibold text-white block truncate">
                            {service.name}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-500 inline" />
                            <span>{service.durationMinutes || 30}m</span>
                            <span>•</span>
                            <span>Target: {currency}{Math.round(Number(eco.recommendedPrice) || price)}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-bold text-white">
                          {currency}{price.toLocaleString('en-IN')}
                        </span>

                        {isLoss ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                            <AlertOctagon className="w-3 h-3" />
                            <span>Loss</span>
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Thin</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Safe</span>
                          </span>
                        )}

                        {selected && (
                          <kbd className="text-[10px] font-mono text-slate-400 border border-white/20 rounded px-1.5 py-0.5 hidden sm:inline-block">
                            ↵
                          </kbd>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Workspaces & Tabs */}
          {filteredTabs.length > 0 && (
            <div className="pt-2 first:pt-0">
              <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Salon Workspaces
              </div>
              <div className="space-y-0.5">
                {filteredTabs.map((tab) => {
                  rowCounter += 1;
                  const idx = rowCounter;
                  const selected = idx === cursor;
                  const Icon = tab.icon || LayoutDashboard;

                  return (
                    <button
                      key={`tab-${tab.id}`}
                      type="button"
                      data-idx={idx}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => executeItem({ kind: 'tab', ...tab })}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors duration-100 ${
                        selected
                          ? 'bg-gold-500/15 border border-gold-500/35 text-white'
                          : 'hover:bg-white/[0.04] text-slate-300 border border-transparent'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${selected ? 'text-gold-400' : 'text-slate-400'}`} />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-white block truncate">
                          {tab.label}
                        </span>
                        {tab.hint && (
                          <span className="text-[10px] text-slate-400 block truncate">
                            {tab.hint}
                          </span>
                        )}
                      </div>
                      {selected && (
                        <kbd className="text-[10px] font-mono text-slate-400 border border-white/20 rounded px-1.5 py-0.5 shrink-0">
                          ↵
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Quick Actions */}
          {filteredActions.length > 0 && (
            <div className="pt-2 first:pt-0">
              <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Quick Actions
              </div>
              <div className="space-y-0.5">
                {filteredActions.map((act) => {
                  rowCounter += 1;
                  const idx = rowCounter;
                  const selected = idx === cursor;

                  return (
                    <button
                      key={`act-${act.id}`}
                      type="button"
                      data-idx={idx}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => executeItem({ kind: 'action', ...act })}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors duration-100 ${
                        selected
                          ? 'bg-gold-500/15 border border-gold-500/35 text-white'
                          : 'hover:bg-white/[0.04] text-slate-300 border border-transparent'
                      }`}
                    >
                      <Sparkles className={`w-4 h-4 shrink-0 ${selected ? 'text-gold-400' : 'text-slate-400'}`} />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-white block truncate">
                          {act.label}
                        </span>
                        {act.hint && (
                          <span className="text-[10px] text-slate-400 block truncate">
                            {act.hint}
                          </span>
                        )}
                      </div>
                      {selected && (
                        <kbd className="text-[10px] font-mono text-slate-400 border border-white/20 rounded px-1.5 py-0.5 shrink-0">
                          ↵
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Margin Filter Jumps */}
          {filterJumps.length > 0 && (
            <div className="pt-2 first:pt-0">
              <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Filter Catalog Views
              </div>
              <div className="space-y-0.5">
                {filterJumps.map((fj) => {
                  rowCounter += 1;
                  const idx = rowCounter;
                  const selected = idx === cursor;

                  return (
                    <button
                      key={fj.id}
                      type="button"
                      data-idx={idx}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => executeItem({ kind: 'filter', ...fj })}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors duration-100 ${
                        selected
                          ? 'bg-gold-500/15 border border-gold-500/35 text-white'
                          : 'hover:bg-white/[0.04] text-slate-300 border border-transparent'
                      }`}
                    >
                      <Tag className={`w-4 h-4 shrink-0 ${selected ? 'text-gold-400' : 'text-slate-400'}`} />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-white block truncate">
                          {fj.label}
                        </span>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {fj.hint}
                        </span>
                      </div>
                      {selected && (
                        <kbd className="text-[10px] font-mono text-slate-400 border border-white/20 rounded px-1.5 py-0.5 shrink-0">
                          ↵
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Guidance Bar */}
        <div className="px-4 py-2.5 bg-[var(--bg-surface-2)]/90 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)] shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <kbd className="pro-kbd text-[9px] px-1 py-0.5">↑↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="pro-kbd text-[9px] px-1 py-0.5">↵</kbd>
              <span>Select</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="pro-kbd text-[9px] px-1 py-0.5">esc</kbd>
              <span>Close</span>
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline font-medium">
            Salon Studio Pro • Precision Velocity
          </span>
        </div>
      </div>
    </div>
  );
}
