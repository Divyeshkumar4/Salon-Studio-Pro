import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Scissors,
  CornerDownLeft,
  ArrowRight,
  Compass,
  Zap,
  X,
} from 'lucide-react';
import { DESTINATIONS } from '../navigation/destinations.js';
import { MoneyText, StatusBadge } from './kit';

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
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const t = setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => clearTimeout(t);
  }, [open]);

  const effectiveTabs = useMemo(() => {
    if (Array.isArray(tabs) && tabs.length > 0) return tabs;
    return DESTINATIONS.map((d) => ({
      id: d.id,
      label: d.label,
      hint: d.hint,
      shortcut: d.shortcut,
      onSelect: () => onNavigateToServices?.(null, d.id),
    }));
  }, [tabs, onNavigateToServices]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const matchedTabs = effectiveTabs.filter(
      (t) =>
        !q ||
        t.label.toLowerCase().includes(q) ||
        String(t.hint || '').toLowerCase().includes(q) ||
        String(t.id || '').toLowerCase().includes(q)
    );
    matchedTabs.forEach((t) => {
      list.push({
        type: 'tab',
        key: `tab-${t.id}`,
        title: t.label,
        subtitle: t.hint,
        shortcut: t.shortcut,
        run: () => {
          t.onSelect?.(t.id);
          onClose?.();
        },
      });
    });

    const matchedActions = (actions || []).filter(
      (a) =>
        !q ||
        a.label.toLowerCase().includes(q) ||
        String(a.hint || '').toLowerCase().includes(q)
    );
    matchedActions.forEach((a) => {
      list.push({
        type: 'action',
        key: `act-${a.id}`,
        title: a.label,
        subtitle: a.hint,
        run: () => {
          a.run?.();
          onClose?.();
        },
      });
    });

    const serviceLimit = q ? 12 : 6;
    const matchedServices = (services || [])
      .filter(
        (s) =>
          !q ||
          String(s.name || '').toLowerCase().includes(q) ||
          String(s.category || '').toLowerCase().includes(q)
      )
      .slice(0, serviceLimit);

    matchedServices.forEach((s) => {
      list.push({
        type: 'service',
        key: `srv-${s.id}`,
        title: s.name,
        subtitle: s.category,
        service: s,
        run: () => {
          onSelectService?.(s);
          onClose?.();
        },
      });
    });

    return list;
  }, [query, effectiveTabs, actions, services, onClose, onSelectService]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length === 0
            ? 0
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
        return;
      }
      if (e.key === 'Enter' && filteredItems[activeIndex]) {
        e.preventDefault();
        filteredItems[activeIndex].run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filteredItems, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center pt-[10vh] px-3 sm:px-4 bg-[var(--bg-overlay)] overscroll-contain no-print"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[var(--bg-surface-1)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] overflow-hidden animate-fade-up">
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to destination, service, or quick action..."
            aria-label="Search destinations, services, and actions"
            className="unstyled-input flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none min-h-[36px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="pro-kbd cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto overscroll-contain p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
              No matching pages, actions, or services found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const eco = item.service?.eco;
              const marginPct = Number(eco?.currentNetMarginPercent ?? 0);
              const netProfit = Number(eco?.currentNetProfit ?? 0);
              const tone =
                netProfit < 0 ? 'loss' : marginPct < 20 ? 'warning' : 'healthy';

              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-left flex items-center justify-between gap-3 cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[var(--brand-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.type === 'tab' && (
                      <Compass className="w-4 h-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.5} />
                    )}
                    {item.type === 'action' && (
                      <Zap className="w-4 h-4 shrink-0 text-[var(--brand-text)]" strokeWidth={1.5} />
                    )}
                    {item.type === 'service' && (
                      <Scissors className="w-4 h-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.5} />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.type === 'service' && item.service && (
                      <>
                        <MoneyText
                          value={item.service.currentMenuPrice}
                          currency={currency}
                          className="text-xs font-semibold"
                        />
                        {eco && (
                          <StatusBadge
                            tone={tone}
                            label={netProfit < 0 ? 'Loss' : `${Math.round(marginPct)}%`}
                          />
                        )}
                      </>
                    )}
                    {item.shortcut && <kbd className="pro-kbd">{item.shortcut}</kbd>}
                    {isSelected && !item.shortcut && (
                      <CornerDownLeft className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Use arrow keys and Enter to jump</span>
          <button
            type="button"
            onClick={() => {
              onNavigateToServices?.('all', 'menu');
              onClose?.();
            }}
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>Open full menu table</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
