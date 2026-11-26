import React from 'react';
import {
  CalendarCheck,
  Scissors,
  Wallet,
  Users,
  UserCheck,
} from 'lucide-react';
import { DESTINATIONS, resolveDestination } from '../navigation/destinations.js';

const DEST_ICONS = {
  today: CalendarCheck,
  menu: Scissors,
  money: Wallet,
  clients: Users,
  team: UserCheck,
};

export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  lossCount = 0,
}) {
  const activeDest = resolveDestination(activeTab);

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[var(--z-nav)] bg-[var(--bg-surface-1)] border-t border-[var(--border-subtle)] pb-[env(safe-area-inset-bottom,0px)] no-print"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {DESTINATIONS.map((dest) => {
          const Icon = DEST_ICONS[dest.id] || CalendarCheck;
          const isActive = activeDest === dest.id;
          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => setActiveTab?.(dest.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 focus-ring cursor-pointer ${
                isActive
                  ? 'text-[var(--brand-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[var(--brand)]"
                />
              )}
              <span className="relative">
                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 1.85 : 1.5} />
                {dest.id === 'menu' && lossCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[var(--danger)]"
                    aria-label={`${lossCount} services losing money`}
                  />
                )}
              </span>
              <span className="text-[12px] font-medium leading-none truncate max-w-full">
                {dest.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
