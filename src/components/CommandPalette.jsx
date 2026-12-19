import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Scissors,
  CornerDownLeft,
  ArrowRight,
  Compass,
  Zap,
  X,
} from 'lucide-react';
import { classifySale } from '../utils/pricingCalculations';
import { DESTINATIONS } from '../navigation/destinations.js';
import { MoneyText, StatusBadge } from './kit';
import WorkspaceOverlay from './kit/WorkspaceOverlay';

export default function CommandPalette({
  open,
  onClose,
  tabs = [],
  actions = [],
  services = [],
  clients = [],
  sales = [],
  onSelectRecord,
  onSelectService,
  onNavigateToServices,
  currency = '₹',
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const resultsRef = useRef(null);
  const searchRef = useRef(null);

  useLayoutEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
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
    const matchesHint = hint => String(hint || '').toLowerCase().includes(q);

    const matchedTabs = effectiveTabs.filter(
      (t) =>
        !q ||
        t.label.toLowerCase().includes(q) ||
        matchesHint(t.hint) ||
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
        matchesHint(a.hint)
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
    const rank = (title, subtitle) => {
      const text = String(title || '').toLowerCase();
      if (text === q) return 0;
      if (text.startsWith(q)) return 1;
      if (text.includes(q)) return 2;
      return String(subtitle || '').toLowerCase().startsWith(q) ? 3 : 4;
    };
    const matchedServices = (services || [])
      .filter(
        (s) =>
          !q ||
          String(s.name || '').toLowerCase().includes(q) ||
          String(s.category || '').toLowerCase().includes(q)
      )
      .sort((a, b) => rank(a.name) - rank(b.name))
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

    if (open && q) {
      const addRecord = (type, record, title, subtitle) => list.push({
        type, key: type + '-' + record.id, title, subtitle,
        run: () => { onSelectRecord?.(type, record); onClose?.(); },
      });
      const digits = /^[\d+() -]+$/.test(q) ? q.replace(/\D/g, '') : '';
      let count = 0;
      for (const client of clients) {
        if (!matchesHint(client.name) && !matchesHint(client.phone) &&
          !(digits && String(client.phone || '').replace(/\D/g, '').includes(digits))) continue;
        addRecord('client', client, client.name, 'Client · ' + (client.phone || 'Directory'));
        if (++count === 10) break;
      }
      count = 0;
      for (let i = sales.length - 1; i >= 0; i--) {
        const sale = sales[i];
        if (!sale || classifySale(sale) === 'void' || ![sale.id, sale.billNo, sale.provisionalBillNo, sale.clientName].some(matchesHint)) continue;
        addRecord('bill', sale, sale.billNo || sale.id, 'Bill · ' + (sale.clientName || 'Walk-in'));
        if (++count === 10) break;
      }
    }

    // A search for "hair" should surface hair services before a hint about a chair.
    return q ? list.sort((a, b) => rank(a.title, a.subtitle) - rank(b.title, b.subtitle)) : list;
  }, [open, query, effectiveTabs, actions, services, clients, sales, onSelectRecord, onClose, onSelectService]);

  const changeQuery = (value) => {
    setQuery(value);
    setActiveIndex(0);
    if (resultsRef.current) resultsRef.current.scrollTop = 0;
  };

  const handleSearchKey = (e) => {
    if (e.nativeEvent.isComposing || filteredItems.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const next = (activeIndex + delta + filteredItems.length) % filteredItems.length;
      setActiveIndex(next);
      resultsRef.current?.children[next]?.scrollIntoView?.({ block: 'nearest' });
    } else if (e.key === 'Enter' && filteredItems[activeIndex]) {
      e.preventDefault();
      filteredItems[activeIndex].run();
    }
  };

  if (!open) return null;

  return (
    <WorkspaceOverlay
      label="Command Search"
      onClose={onClose}
      className="flex items-start justify-center pt-[10vh] px-3 sm:px-4"
    >
      <div className="w-full max-w-xl flex flex-col max-h-[85dvh] rounded-2xl bg-[var(--bg-surface-1)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] overflow-hidden animate-fade-up">
        <div className="command-search px-4 py-3 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onKeyDown={handleSearchKey}
            onChange={(e) => changeQuery(e.target.value)}
            placeholder="Find services or actions"
            aria-label="Search destinations, services, clients, bills and actions"
            className="unstyled-input flex-1 min-w-0 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none min-h-[44px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => { changeQuery(''); searchRef.current?.focus(); }}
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

        <div ref={resultsRef} className="max-h-[60vh] overflow-y-auto overscroll-contain p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
              No matching workspace results.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const eco = item.service?.eco;
              const marginPct = Number(eco?.currentNetMarginPercent ?? 0);
              const tone =
                eco?.healthStatus === 'loss' ? 'loss' : eco?.healthStatus === 'low-margin' ? 'warning' : 'healthy';

              return (
                <button
                  key={item.key}
                  data-result={item.type}
                  type="button"
                  onMouseMove={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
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
                      <div className="text-sm font-medium text-[var(--text-primary)] break-words">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="search-result-meta flex items-center gap-2 shrink-0">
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
                            label={tone === 'loss' ? 'Loss' : `${Math.round(marginPct)}% ${tone === 'warning' ? 'tight' : 'healthy'}`}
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
          <span className="hidden sm:block">Use arrow keys and Enter to jump</span>
          <button
            type="button"
            onClick={() => {
              onNavigateToServices?.('all', 'menu');
              onClose?.();
            }}
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>Open service menu</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </WorkspaceOverlay>
  );
}
