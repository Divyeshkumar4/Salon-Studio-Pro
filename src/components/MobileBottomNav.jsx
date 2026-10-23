import React from 'react';
import {
  LayoutGrid,
  Receipt,
  Scissors,
  Sparkles,
  Menu,
} from 'lucide-react';

/**
 * MobileBottomNav — Apple HIG / Linear-style glass dock for phones (< 768px).
 * md:hidden by design: desktop workspace is intentionally untouched.
 *
 * Container: fixed bottom-0 inset-x-0 z-40 bg-[#09090b]/95 backdrop-blur-2xl
 * border-t border-white/[0.08] pb-[env(safe-area-inset-bottom,0px)].
 *
 * 5 high-priority thumb destinations:
 * Overview (LayoutGrid) · Daily POS (Receipt) · Services (Scissors) ·
 * Quick Quote (Sparkles overlay) · More (Menu drawer).
 * Account lives in the header avatar + More drawer — never in this bar.
 */
export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  onToggleEstimator,
  isEstimatorOpen = false,
  onToggleMobileDrawer,
  isMobileDrawerOpen = false,
  lossCount = 0,
}) {
  // Quote is an exclusive overlay: while it is open no destination tab shows
  // active, so exactly one bottom-bar item is highlighted at a time.
  const isQuoteOpen = Boolean(isEstimatorOpen);
  const isOverviewActive = !isQuoteOpen && activeTab === 'overview';
  const isDailyActive = !isQuoteOpen && activeTab === 'daily';
  const isServicesActive = !isQuoteOpen && activeTab === 'services';

  // Minimum h-12 (48px) touch targets per tab.
  const baseBtn =
    'flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 rounded-2xl transition-colors duration-150 min-h-[52px] cursor-pointer active:scale-95 select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-amber-400';

  // Micro-states — Active: champagne-wash icon + crisp white 10px label + dot.
  // Inactive: neutral-400, 10px medium.
  const activeLabel = 'text-[10px] font-semibold text-white tracking-tight leading-none whitespace-nowrap';
  const inactiveLabel = 'text-[10px] font-medium text-neutral-400 tracking-tight leading-none whitespace-nowrap';
  const activeDot = <span className="w-1 h-1 rounded-full mt-0.5 bg-gold-400" aria-hidden="true" />;
  const idleDot = <span className="w-1 h-1 mt-0.5 bg-transparent" aria-hidden="true" />;

  const destBtn = (isActive) =>
    isActive
      ? 'text-white bg-gold-500/[0.12] ring-1 ring-gold-400/30'
      : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]';

  const destIcon = (isActive) => (isActive ? 'text-gold-300' : 'text-neutral-400');

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0b0c10] border-t border-white/[0.08] select-none no-print shadow-[0_-8px_30px_rgba(0,0,0,0.55)]"
      aria-label="Mobile Salon Navigation"
    >
      <div className="max-w-md mx-auto px-2 pt-1 flex items-stretch justify-around gap-1" style={{ paddingBottom: 'calc(4px + env(safe-area-inset-bottom, 0px))' }}>
        {/* 1. Overview / Home -> Dashboard */}
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`${baseBtn} ${destBtn(isOverviewActive)}`}
          aria-label="Executive Dashboard"
          aria-current={isOverviewActive ? 'page' : undefined}
        >
          <LayoutGrid className={`w-[22px] h-[22px] ${destIcon(isOverviewActive)}`} aria-hidden="true" />
          <span className={isOverviewActive ? activeLabel : inactiveLabel}>Dashboard</span>
          {isOverviewActive ? activeDot : idleDot}
        </button>

        {/* 2. Daily POS -> Daily Business */}
        <button
          type="button"
          onClick={() => setActiveTab('daily')}
          className={`${baseBtn} ${destBtn(isDailyActive)}`}
          aria-label="Daily Register & POS"
          aria-current={isDailyActive ? 'page' : undefined}
        >
          <Receipt className={`w-[22px] h-[22px] ${destIcon(isDailyActive)}`} aria-hidden="true" />
          <span className={isDailyActive ? activeLabel : inactiveLabel}>Register</span>
          {isDailyActive ? activeDot : idleDot}
        </button>

        {/* 3. Services -> Services Matrix */}
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`${baseBtn} ${destBtn(isServicesActive)}`}
          aria-label="Services price matrix"
          aria-current={isServicesActive ? 'page' : undefined}
        >
          <span className="relative" aria-hidden="true">
            <Scissors className={`w-[22px] h-[22px] ${destIcon(isServicesActive)}`} />
            {lossCount > 0 && (
              <span className="absolute -top-2 -right-3.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#0b0c10] animate-pulse-dot">
                {lossCount > 99 ? '99+' : lossCount}
              </span>
            )}
          </span>
          <span className={isServicesActive ? activeLabel : inactiveLabel}>Services</span>
          {isServicesActive ? activeDot : idleDot}
        </button>

        {/* 4. Quick Quote — overlay action, champagne fill while open */}
        <button
          type="button"
          onClick={onToggleEstimator}
          className={`${baseBtn} ${
            isQuoteOpen
              ? 'text-[#1d1403] font-semibold bg-gold-400 ring-1 ring-gold-300'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]'
          }`}
          aria-label="Quick Price Quote (overlay)"
          aria-expanded={isQuoteOpen}
          aria-pressed={isQuoteOpen}
        >
          <Sparkles className={`w-[22px] h-[22px] ${isQuoteOpen ? 'text-[#1d1403]' : 'text-neutral-400'}`} aria-hidden="true" />
          <span className={isQuoteOpen ? 'text-[10px] font-semibold text-[#1d1403] tracking-tight leading-none whitespace-nowrap' : inactiveLabel}>Quote</span>
          {isQuoteOpen
            ? <span className="w-1 h-1 rounded-full mt-0.5 bg-[#1d1403]" aria-hidden="true" />
            : idleDot}
        </button>

        {/* 5. More — workspaces drawer */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className={`${baseBtn} ${
            isMobileDrawerOpen
              ? 'text-white font-semibold bg-white/[0.08] ring-1 ring-white/20'
              : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]'
          }`}
          aria-label="More salon tools and workspaces"
          aria-expanded={isMobileDrawerOpen}
        >
          <Menu className={`w-[22px] h-[22px] ${isMobileDrawerOpen ? 'text-white' : 'text-neutral-400'}`} aria-hidden="true" />
          <span className={isMobileDrawerOpen ? activeLabel : inactiveLabel}>More</span>
          <span className="w-1 h-1 mt-0.5 bg-transparent" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
