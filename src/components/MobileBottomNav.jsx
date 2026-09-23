import React from 'react';
import {
  LayoutDashboard,
  Zap,
  FileText,
  Cloud,
  User,
  Menu,
} from 'lucide-react';

/**
 * MobileBottomNav — native-style thumb-zone bar for phones (< 768px).
 * md:hidden by design: desktop workspace is intentionally untouched.
 *
 * ORGANISED into 3 visual groups so thumbs learn positions once:
 * DESTINATIONS (tabs — gold active): Menu/Pricing · Rate Card
 * ACTION (overlay — gold, never a tab): Quote — SOLE mobile Quote entry.
 *   The top dock + desk toolbars never duplicate it.
 * SYSTEM (quiet, no active dot): Account · More drawer.
 */
export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  userMode = 'simple',
  currentUser = null,
  syncStatus = 'synced',
  onOpenAuth,
  onToggleEstimator,
  isEstimatorOpen = false,
  onToggleMobileDrawer,
  isMobileDrawerOpen = false,
  lossCount = 0,
}) {
  const isSimple = userMode === 'simple';
  // Quote is an exclusive overlay: while it is open no destination tab shows
  // active, so exactly one bottom-bar item is highlighted at a time.
  const isQuoteOpen = Boolean(isEstimatorOpen);
  // Primary workspace differs by mode: Simple users live in Live Menu
  // (overview); Pro users live in the Service Pricing Matrix (services).
  // Previously Pro tapped "Pricing" but landed on Dashboard (overview).
  const primaryTabId = isSimple ? 'overview' : 'services';
  const isPrimaryActive = !isQuoteOpen && activeTab === primaryTabId;
  const isRateCardActive = !isQuoteOpen && activeTab === 'menucard';

  const baseBtn =
    'flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-0.5 rounded-2xl transition-all duration-150 min-h-[64px] cursor-pointer active:scale-90 select-none focus-visible:outline-2 focus-visible:outline-gold-400';

  const labelCls = 'text-[11px] tracking-tight font-semibold leading-none whitespace-nowrap mt-1';
  const activeDot = <span className="w-5 h-1 rounded-full mt-1 bg-gold-400" />;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/90 backdrop-blur-xl border-t select-none no-print shadow-[0_-8px_30px_rgba(0,0,0,0.55)] pb-[env(safe-area-inset-bottom,0px)]"
      style={{ borderTopColor: 'var(--border-subtle)' }}
      aria-label="Mobile Salon Navigation"
    >
      {/* Thumb-comfort top padding so 5 targets breathe on 320px phones */}
      <div className="max-w-md mx-auto px-2 pt-1.5 pb-1.5 flex items-stretch justify-around gap-1">
        {/* 1. Primary workspace: Live Menu (Simple) / Pricing Matrix (Pro) */}
        <button
          type="button"
          onClick={() => setActiveTab(primaryTabId)}
          className={`${baseBtn} ${
            isPrimaryActive
              ? 'text-white font-bold bg-gold-500/20 ring-1 ring-gold-400/40'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label={isSimple ? 'Live Menu and Pricing' : 'Service Pricing Matrix'}
          aria-current={isPrimaryActive ? 'page' : undefined}
        >
          <span className="relative">
            <LayoutDashboard className={`w-[22px] h-[22px] ${isPrimaryActive ? 'text-gold-200' : 'text-slate-400'}`} />
            {lossCount > 0 && (
              <span className="absolute -top-2 -right-3.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#0c0a09] animate-pulse">
                {lossCount > 99 ? '99+' : lossCount}
              </span>
            )}
          </span>
          <span className={labelCls}>{isSimple ? 'Menu' : 'Pricing'}</span>
          {isPrimaryActive ? activeDot : <span className="w-5 h-1 mt-1" />}
        </button>

        {/* 2. Quick Quote — SOLE mobile Quote entry (amber = action, not a tab).
            Exclusive overlay: while open it owns the active dot and the
            Menu/Rate Card dots are suppressed. Top dock never duplicates it. */}
        <button
          type="button"
          onClick={onToggleEstimator}
          className={`${baseBtn} ${
            isQuoteOpen
              ? 'text-slate-950 font-black bg-gold-400 ring-1 ring-gold-300'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label="Quick Price Quote (overlay)"
          aria-expanded={isQuoteOpen}
          aria-pressed={isQuoteOpen}
        >
          <span className={`p-1 rounded-xl ${isQuoteOpen ? 'bg-black/10' : ''}`}>
            <Zap className={`w-[22px] h-[22px] ${isQuoteOpen ? 'text-slate-950' : 'text-slate-400'}`} />
          </span>
          <span className={labelCls}>Quote</span>
          {isQuoteOpen
            ? <span className="w-5 h-1 rounded-full mt-1 bg-slate-950" />
            : <span className="w-5 h-1 mt-1" aria-hidden="true" />}
        </button>

        {/* 3. Rate Card — second destination (indigo family, same as Menu) */}
        <button
          type="button"
          onClick={() => setActiveTab('menucard')}
          className={`${baseBtn} ${
            isRateCardActive
              ? 'text-white font-bold bg-gold-500/20 ring-1 ring-gold-400/40'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label="Client Rate Card"
          aria-current={isRateCardActive ? 'page' : undefined}
        >
          <FileText className={`w-[22px] h-[22px] ${isRateCardActive ? 'text-gold-200' : 'text-slate-400'}`} />
          <span className={labelCls}>Rate Card</span>
          {isRateCardActive ? activeDot : <span className="w-5 h-1 mt-1" />}
        </button>

        {/* Group divider: destinations + action end here, system begins */}
        <span className="w-px self-stretch my-2 bg-white/[0.08] shrink-0" aria-hidden="true" />

        {/* 4. Cloud Account — SYSTEM, never a destination dot */}
        <button
          type="button"
          onClick={onOpenAuth}
          className={`${baseBtn} ${
            currentUser
              ? 'text-white bg-emerald-500/10 ring-1 ring-emerald-500/25'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label={currentUser ? 'Cloud Account' : 'Sign In to Cloud'}
        >
          <span className="relative">
            {currentUser ? (
              <User className="w-[22px] h-[22px] text-emerald-300" />
            ) : (
              <Cloud className="w-[22px] h-[22px] text-slate-400" />
            )}
            {currentUser && (
              <span
                className={`absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-[#0c0a09] ${
                  syncStatus === 'syncing'
                    ? 'bg-amber-400 animate-pulse'
                    : syncStatus === 'error'
                      ? 'bg-rose-500 animate-pulse'
                      : 'bg-emerald-400'
                }`}
              />
            )}
          </span>
          <span className={`${labelCls} truncate max-w-[64px]`}>
            {currentUser ? 'Account' : 'Sign In'}
          </span>
          <span className="w-5 h-1 mt-1" />
        </button>

        {/* 5. More — drawer toggle, NOT a destination. No active dot. */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className={`${baseBtn} ${
            isMobileDrawerOpen
              ? 'text-white font-bold bg-white/[0.08] ring-1 ring-white/20'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
          }`}
          aria-label="More salon tools and workspaces"
          aria-expanded={isMobileDrawerOpen}
        >
          <Menu className={`w-[22px] h-[22px] ${isMobileDrawerOpen ? 'text-white' : 'text-slate-400'}`} />
          <span className={labelCls}>More</span>
          <span className="w-5 h-1 mt-1" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
