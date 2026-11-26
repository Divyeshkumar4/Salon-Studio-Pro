import React from 'react';
import {
  CalendarCheck,
  Scissors,
  Wallet,
  Users,
  UserCheck,
  Search,
  Keyboard,
} from 'lucide-react';
import { DESTINATIONS, resolveDestination } from '../navigation/destinations.js';
import SalonLogo from './SalonLogo.jsx';

const DEST_ICONS = {
  today: CalendarCheck,
  menu: Scissors,
  money: Wallet,
  clients: Users,
  team: UserCheck,
};

export default function Sidebar({
  activeTab,
  onSelect,
  collapsed = false,
  lossCount = 0,
  onOpenShortcuts,
  onOpenPalette,
  salonName = 'Salon Studio Pro',
}) {
  const activeDest = resolveDestination(activeTab);

  return (
    <aside
      aria-label="Workspace navigation"
      className={`hidden md:flex flex-col shrink-0 h-full bg-[var(--bg-surface-1)] border-r border-[var(--border-subtle)] transition-[width] duration-150 select-none no-print ${
        collapsed ? 'w-[var(--sidebar-rail-width)]' : 'w-[var(--sidebar-width)]'
      }`}
    >
      {/* Brand header */}
      <div
        className={`h-[var(--header-height)] px-3 flex items-center border-b border-[var(--border-subtle)] shrink-0 ${
          collapsed ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        <SalonLogo
          size={32}
          showText={!collapsed}
          salonName={salonName}
        />
      </div>

      {/* Quick command search trigger (expanded only; topbar also has it) */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1 shrink-0">
          <button
            type="button"
            onClick={onOpenPalette}
            className="w-full min-h-[38px] px-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-between gap-2 focus-ring cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span className="truncate">Search services, pages</span>
            </span>
            <kbd className="pro-kbd shrink-0">⌘K</kbd>
          </button>
        </div>
      )}

      {/* Five destinations */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1" aria-label="Primary destinations">
        {DESTINATIONS.map((dest) => {
          const Icon = DEST_ICONS[dest.id] || CalendarCheck;
          const isActive = activeDest === dest.id;
          const showLossPill = !collapsed && dest.id === 'menu' && lossCount > 0;

          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelect?.(dest.id)}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? `${dest.label} (${dest.shortcut})` : dest.hint}
              className={`group w-full min-h-[44px] rounded-lg flex items-center transition-colors duration-150 focus-ring cursor-pointer ${
                collapsed ? 'justify-center px-0' : 'justify-between px-3 gap-2.5'
              } ${
                isActive
                  ? 'bg-[var(--brand-soft)] text-[var(--text-primary)] border border-[var(--brand-line)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] border border-transparent'
              }`}
            >
              <span className={`flex items-center gap-2.5 min-w-0 ${collapsed ? 'relative' : ''}`}>
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-[var(--brand-text)]' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                  }`}
                  strokeWidth={1.5}
                />
                {!collapsed && (
                  <span className="text-[13px] font-medium truncate">{dest.label}</span>
                )}
                {collapsed && dest.id === 'menu' && lossCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[var(--danger)]"
                    aria-label={`${lossCount} services losing money`}
                  />
                )}
              </span>

              {!collapsed && (
                showLossPill ? (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium nums-tabular bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger-line)] shrink-0">
                    {lossCount} at loss
                  </span>
                ) : (
                  <kbd className="pro-kbd opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
                    {dest.shortcut}
                  </kbd>
                )
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom utility links */}
      <div className="p-2.5 border-t border-[var(--border-subtle)] shrink-0">
        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard shortcuts (?)"
          className={`w-full min-h-[44px] rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] flex items-center focus-ring cursor-pointer ${
            collapsed ? 'justify-center px-0' : 'justify-between px-3'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Keyboard className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            {!collapsed && <span>Shortcuts</span>}
          </span>
          {!collapsed && <kbd className="pro-kbd">?</kbd>}
        </button>
      </div>
    </aside>
  );
}
