import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  Tag,
  Zap,
  Menu,
} from 'lucide-react';

/**
 * MobileBottomNav — native-style thumb-zone bar for phones (< 768px).
 * md:hidden by design: desktop workspace is intentionally untouched.
 *
 * 5 high-priority destinations:
 * Overview (Home) · Daily POS · Services · Quick Quote (overlay) · More drawer.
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

  const baseBtn =
    'flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 rounded-2xl transition-colors duration-150 min-h-[56px] cursor-pointer active:scale-95 select-none focus-visible:outline-2 focus-visible:outline-gold-400';

  const labelCls = 'text-[10px] tracking-tight font-semibold leading-none whitespace-nowrap';
  const activeDot = <span className="w-5 h-1 rounded-full mt-1 bg-gold-400" aria-hidden="true" />;
  const idleDot = <span className="w-5 h-1 mt-1" aria-hidden="true" />;

  const destBtn = (isActive) =>
    isActive
      ? 'text-white font-bold bg-gold-500/15 ring-1 ring-gold-400/40'
      : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]';

  const destIcon = (isActive) => (isActive ? 'text-gold-200' : 'text-neutral-400');

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-xl border-t border-white/[0.08] select-none no-print shadow-[0_-8px_30px_rgba(0,0,0,0.55)] pb-[env(safe-area-inset-bottom,0px)]"
      aria-label="Mobile Salon Navigation"
    >
      <div className="max-w-md mx-auto px-2 pt-1 pb-1 flex items-stretch justify-around gap-1">
        {/* 1. Overview / Home */}
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`${baseBtn} ${destBtn(isOverviewActive)}`}
          aria-label="Overview home"
          aria-current={isOverviewActive ? 'page' : undefined}
        >
          <LayoutDashboard className={`w-[22px] h-[22px] ${destIcon(isOverviewActive)}`} aria-hidden="true" />
          <span className={labelCls}>Home</span>
          {isOverviewActive ? activeDot : idleDot}
        </button>

        {/* 2. Daily POS */}
        <button
          type="button"
          onClick={() => setActiveTab('daily')}
          className={`${baseBtn} ${destBtn(isDailyActive)}`}
          aria-label="Daily business register"
          aria-current={isDailyActive ? 'page' : undefined}
        >
          <Wallet className={`w-[22px] h-[22px] ${destIcon(isDailyActive)}`} aria-hidden="true" />
          <span className={labelCls}>Daily POS</span>
          {isDailyActive ? activeDot : idleDot}
        </button>

        {/* 3. Services */}
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`${baseBtn} ${destBtn(isServicesActive)}`}
          aria-label="Services price matrix"
          aria-current={isServicesActive ? 'page' : undefined}
        >
          <span className="relative" aria-hidden="true">
            <Tag className={`w-[22px] h-[22px] ${destIcon(isServicesActive)}`} />
            {lossCount > 0 && (
              <span className="absolute -top-2 -right-3.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#0c0a09] animate-pulse">
                {lossCount > 99 ? '99+' : lossCount}
              </span>
            )}
          </span>
          <span className={labelCls}>Services</span>
          {isServicesActive ? activeDot : idleDot}
        </button>

        {/* 4. Quick Quote — overlay action, amber tint while open */}
        <button
          type="button"
          onClick={onToggleEstimator}
          className={`${baseBtn} ${
            isQuoteOpen
              ? 'text-slate-950 font-black bg-gold-400 ring-1 ring-gold-300'
              : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label="Quick Price Quote (overlay)"
          aria-expanded={isQuoteOpen}
          aria-pressed={isQuoteOpen}
        >
          <Zap className={`w-[22px] h-[22px] ${isQuoteOpen ? 'text-slate-950' : 'text-neutral-400'}`} aria-hidden="true" />
          <span className={labelCls}>Quote</span>
          {isQuoteOpen
            ? <span className="w-5 h-1 rounded-full mt-1 bg-slate-950" aria-hidden="true" />
            : idleDot}
        </button>

        {/* 5. More — workspaces drawer */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className={`${baseBtn} ${
            isMobileDrawerOpen
              ? 'text-white font-bold bg-white/[0.08] ring-1 ring-white/20'
              : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label="More salon tools and workspaces"
          aria-expanded={isMobileDrawerOpen}
        >
          <Menu className={`w-[22px] h-[22px] ${isMobileDrawerOpen ? 'text-white' : 'text-neutral-400'}`} aria-hidden="true" />
          <span className={labelCls}>More</span>
          <span className="w-5 h-1 mt-1" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
