import React from 'react';
import {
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
  Command,
} from 'lucide-react';

/**
 * Sidebar — Linear-style desktop navigation (Phase 1).
 * md+ only (`hidden md:flex`); mobile keeps MobileBottomNav + drawer.
 * Expanded 264px / collapsed rail 68px via Phase-0 tokens.
 * Groups: Operations / Management / Tools & Config.
 */
const GROUPS = [
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { id: 'overview', label: 'Executive Dashboard', icon: LayoutDashboard, shortcut: '1' },
      { id: 'daily', label: 'Daily Business & POS', icon: Wallet, shortcut: '2' },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      { id: 'services', label: 'Services & Pricing', icon: Tag, shortcut: '3' },
      { id: 'expenses', label: 'Operating Expenses', icon: Building2, shortcut: '4' },
      { id: 'staff', label: 'Stylist Compensation', icon: Users, shortcut: '5' },
      { id: 'products', label: 'Chemical Inventory', icon: FlaskConical, shortcut: '6' },
      { id: 'grow', label: 'Client Retention & Team', icon: Crown, shortcut: '7' },
    ],
  },
  {
    id: 'tools',
    label: 'Strategy & Tools',
    items: [
      { id: 'menucard', label: 'Client Rate Card', icon: Printer, shortcut: '8' },
      { id: 'formulas', label: 'Financial Proofs', icon: Calculator, shortcut: '9' },
      { id: 'tools', label: 'Business Growth Tools', icon: Sparkles, shortcut: '0' },
    ],
  },
];

export default function Sidebar({
  activeTab,
  onSelect,
  collapsed = false,
  lossCount = 0,
  onOpenShortcuts,
}) {
  return (
    <aside
      aria-label="Salon workspace navigation"
      className="hidden md:flex shrink-0 flex-col sticky top-0 h-screen no-print"
      style={{
        width: collapsed ? 'var(--sidebar-rail-width)' : 'var(--sidebar-width)',
        backgroundColor: 'var(--surface-card)',
        borderRight: '1px solid var(--border-subtle)',
        transition: 'width var(--duration-med) var(--ease-snappy)',
      }}
    >
      {/* Brand mark row — 56px to align with header rail */}
      <div
        className="flex items-center gap-2.5 px-3.5 shrink-0"
        style={{ height: 'var(--header-height)', borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span
          className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0"
          style={{ background: 'var(--brand-soft)', border: '1px solid var(--brand-line)' }}
          aria-hidden="true"
        >
          <span className="text-sm leading-none">✂️</span>
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block text-[13px] font-bold text-[var(--text-primary)] truncate tracking-tight">
              Salon Studio Pro
            </span>
            <span className="block text-[10px] text-slate-400 truncate">
              Pricing &amp; Profitability
            </span>
          </span>
        )}
      </div>

      {/* Grouped nav */}
      <nav className="flex-1 overflow-y-auto touch-scroll py-3 px-2 space-y-4" aria-label="Workspace groups">
        {GROUPS.map((group) => (
          <div key={group.id}>
            {!collapsed && (
              <p className="px-2 mb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5" role="list">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const label = item.label;
                const showLossBadge = item.id === 'overview' || item.id === 'services';
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      title={collapsed ? `${group.label} / ${label} (${item.shortcut})` : `${group.label} / ${label} (Key: ${item.shortcut})`}
                      aria-label={`${group.label}: ${label}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`shell-transition group relative w-full flex items-center rounded-xl text-[13px] ${
                        collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-3 py-2'
                      } ${
                        isActive
                          ? 'font-bold text-[var(--text-primary)] bg-[var(--brand-soft)] border border-[var(--brand-line)] shadow-sm'
                          : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.05] dark:hover:bg-white/[0.05] light:hover:bg-slate-200/60 border border-transparent'
                      }`}
                    >
                      {/* Gold active tick */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                          style={{ backgroundColor: 'var(--brand)' }}
                        />
                      )}
                      <Icon
                        className="shrink-0 w-[18px] h-[18px]"
                        style={{ color: isActive ? 'var(--brand-hover)' : undefined }}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{label}</span>
                          {showLossBadge && lossCount > 0 && (
                            <span className="pro-badge-danger px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0">
                              {lossCount}
                            </span>
                          )}
                          <kbd className="pro-kbd text-[10px] opacity-40 group-hover:opacity-100 shrink-0 transition">
                            {item.shortcut}
                          </kbd>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse & Velocity hint footer */}
      <div
        className="px-3 py-2.5 shrink-0 flex items-center justify-between text-[11px] text-slate-500"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        {!collapsed ? (
          <>
            <span className="flex items-center gap-1 text-slate-400">
              <Command className="w-3 h-3 text-gold-400" />
              <span>⌘K jump</span>
            </span>
            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/[0.06] transition cursor-pointer"
                title="View Keyboard Shortcuts (?)"
              >
                ? keys
              </button>
            )}
          </>
        ) : (
          <span className="mx-auto font-mono text-[10px] text-slate-400">⌘K</span>
        )}
      </div>
    </aside>
  );
}

export { GROUPS };
