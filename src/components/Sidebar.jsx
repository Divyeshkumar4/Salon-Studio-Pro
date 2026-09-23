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
      { id: 'overview', label: 'Overview', simpleLabel: 'Live Menu', icon: LayoutDashboard },
      { id: 'daily', label: 'Daily Business', simpleLabel: 'Daily Business', icon: Wallet },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      { id: 'services', label: 'Services', icon: Tag },
      { id: 'expenses', label: 'Expenses', simpleLabel: 'Shop Bills', icon: Building2 },
      { id: 'staff', label: 'Staff', simpleLabel: 'Stylists', icon: Users },
      { id: 'products', label: 'Products', simpleLabel: 'Products', icon: FlaskConical },
      { id: 'grow', label: 'Grow Team', simpleLabel: 'Grow & Team', icon: Crown },
    ],
  },
  {
    id: 'tools',
    label: 'Tools & Config',
    items: [
      { id: 'menucard', label: 'Menu Card', simpleLabel: 'Rate Card', icon: Printer },
      { id: 'formulas', label: 'Formulas', simpleLabel: 'Pricing Logic', icon: Calculator },
      { id: 'tools', label: 'Business Tools', simpleLabel: 'Combos & Deals', icon: Sparkles },
    ],
  },
];

function itemLabel(item, userMode) {
  if (userMode === 'simple' && item.simpleLabel) return item.simpleLabel;
  return item.label;
}

export default function Sidebar({
  activeTab,
  onSelect,
  collapsed = false,
  userMode = 'simple',
  lossCount = 0,
}) {
  const isSimple = userMode === 'simple';

  return (
    <aside
      aria-label="Salon workspace navigation"
      className="hidden md:flex shrink-0 flex-col sticky top-0 h-screen no-print"
      style={{
        width: collapsed ? 'var(--sidebar-rail-width)' : 'var(--sidebar-width)',
        backgroundColor: 'var(--surface-card-hex)',
        borderRight: '1px solid var(--border-subtle)',
        transition: 'width var(--duration-med) var(--ease-snappy)',
      }}
    >
      {/* Brand mark row — 56px to align with header rail */}
      <div
        className="flex items-center gap-2 px-3 shrink-0"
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
            <span className="block text-[13px] font-bold text-white truncate tracking-tight">
              Salon Studio Pro
            </span>
            <span className="block text-[10px] text-slate-400 truncate">
              {isSimple ? 'Everyday Simple' : 'Pro Workspace'}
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
                const label = itemLabel(item, userMode);
                const showLossBadge = item.id === 'overview' || item.id === 'services';
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      title={collapsed ? `${group.label} / ${label}` : `${group.label} / ${label}`}
                      aria-label={`${group.label}: ${label}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`shell-transition relative w-full flex items-center rounded-lg text-[13px] ${
                        collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-2.5 py-2'
                      } ${
                        isActive
                          ? 'font-bold text-white'
                          : 'font-medium text-slate-400 hover:text-white'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: 'rgba(212,168,83,0.12)' }
                          : { backgroundColor: 'transparent' }
                      }
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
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

      {/* Collapse hint footer */}
      <div
        className="px-3 py-2.5 shrink-0 text-[10px] text-slate-500"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        {!collapsed ? '⌘K to jump anywhere' : '⌘K'}
      </div>
    </aside>
  );
}

export { GROUPS };
