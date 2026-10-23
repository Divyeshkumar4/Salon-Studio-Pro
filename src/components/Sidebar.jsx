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
  Scissors,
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
        backgroundColor: 'rgba(10, 12, 18, 0.6)',
        borderRight: '1px solid var(--border-subtle)',
        transition: 'width var(--duration-med) var(--ease-snappy)',
      }}
    >
      {/* Brand mark row — 56px to align with header rail.
          Champagne monogram tile + wordmark; rail mode shows tile only. */}
      <div
        className="flex items-center gap-2.5 px-3.5 shrink-0"
        style={{ height: 'var(--header-height)', borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span
          className="flex items-center justify-center w-8 h-8 rounded-[10px] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_8px_-2px_rgba(229,184,66,0.4)]"
          style={{ background: 'linear-gradient(180deg, #f3d98a 0%, #e5b842 55%, #c69a2a 100%)' }}
          aria-hidden="true"
        >
          <Scissors className="w-4 h-4 text-[#1d1403]" strokeWidth={2.4} />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block text-[13px] font-bold text-[var(--text-primary)] truncate tracking-tight leading-tight">
              Salon Studio Pro
            </span>
            <span className="block text-[10px] text-slate-500 truncate leading-tight mt-px">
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
              <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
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
                      className={`shell-transition group relative w-full flex items-center rounded-[10px] text-[13px] ${
                        collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-2.5 py-[7px]'
                      } ${
                        isActive
                          ? 'font-bold text-[var(--text-primary)] border shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                          : 'font-medium text-[var(--text-secondary)] border border-transparent'
                      }`}
                      style={
                        isActive
                          ? { background: 'rgba(229, 184, 66, 0.1)', borderColor: 'rgba(229, 184, 66, 0.22)' }
                          : undefined
                      }
                    >
                      {/* Gold active tick */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full"
                          style={{ backgroundColor: 'var(--brand)' }}
                        />
                      )}
                      <Icon
                        className="shrink-0 w-[17px] h-[17px] transition-colors"
                        style={{ color: isActive ? 'var(--brand-hover)' : undefined }}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{label}</span>
                          {showLossBadge && lossCount > 0 && (
                            <span
                              className="shrink-0 min-w-[20px] text-center px-1.5 py-[1px] rounded-full text-[10px] font-black tabular-nums border"
                              style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#fda4af', borderColor: 'rgba(244, 63, 94, 0.28)' }}
                            >
                              {lossCount}
                            </span>
                          )}
                          <kbd className="pro-kbd text-[10px] opacity-55 group-hover:opacity-100 shrink-0 transition">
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
            <span className="flex items-center gap-1.5 text-slate-500">
              <Command className="w-3 h-3 text-gold-400/80" />
              <span className="font-medium">⌘K jump</span>
            </span>
            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                className="text-slate-500 hover:text-[var(--text-primary)] px-1.5 py-0.5 rounded-md hover:bg-white/[0.06] transition cursor-pointer"
                title="View Keyboard Shortcuts (?)"
              >
                ? keys
              </button>
            )}
          </>
        ) : (
          <span className="mx-auto font-mono text-[10px] text-slate-500">⌘K</span>
        )}
      </div>
    </aside>
  );
}

export { GROUPS };
