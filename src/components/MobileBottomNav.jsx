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
 * MobileBottomNav - Native-style bottom navigation bar for mobile devices (< 768px).
 * Provides thumb-zone ergonomics for the 5 most critical daily salon actions:
 * 1. Live Menu / Dashboard
 * 2. Instant Quick Quote (10s Estimator)
 * 3. Customer Rate Card
 * 4. Sign In / Cloud Account
 * 5. More (Opens the full mobile drawer for Settings, Bills, Stylists, Tools, Backup)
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
  const isOverviewActive = activeTab === 'overview' || activeTab === 'services';
  const isRateCardActive = activeTab === 'menucard';

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060b16]/95 backdrop-blur-xl border-t border-white/[0.06] select-none no-print transition-all pb-[env(safe-area-inset-bottom,0px)]"
      aria-label="Mobile Salon Navigation"
    >
      <div className="max-w-md mx-auto px-1.5 py-1.5 flex items-center justify-around gap-0.5">
        {/* 1. Primary Workspace: Live Menu or Dashboard */}
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg transition-all duration-150 relative min-h-[52px] cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
            isOverviewActive
              ? 'text-white font-semibold bg-indigo-500/15'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-label={isSimple ? 'Live Menu and Pricing' : 'Dashboard and Pricing'}
          aria-current={isOverviewActive ? 'page' : undefined}
        >
          <div className="relative">
            <LayoutDashboard className={`w-5 h-5 ${isOverviewActive ? 'text-indigo-200' : 'text-slate-400'}`} />
            {lossCount > 0 && (
              <span className="absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#060b16]">
                {lossCount > 99 ? '99+' : lossCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1 tracking-tight font-medium leading-none whitespace-nowrap">
            {isSimple ? 'Menu' : 'Pricing'}
          </span>
          {isOverviewActive && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-indigo-400" />
          )}
        </button>

        {/* 2. Quick Quote (10-Second Instant Estimator) */}
        <button
          type="button"
          onClick={onToggleEstimator}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg transition-all duration-150 min-h-[52px] cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
            isEstimatorOpen
              ? 'text-white font-semibold bg-indigo-500/15'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-label="Quick Price Estimator"
        >
          <div className={`p-1 rounded-lg transition ${isEstimatorOpen ? 'bg-indigo-500/20 text-indigo-200' : ''}`}>
            <Zap className={`w-5 h-5 ${isEstimatorOpen ? 'text-indigo-300' : 'text-slate-400'}`} />
          </div>
          <span className="text-[10px] mt-1 tracking-tight font-medium leading-none whitespace-nowrap">
            Quote
          </span>
          {isEstimatorOpen && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-indigo-400" />
          )}
        </button>

        {/* 3. Rate Card (Printable Client Menu) */}
        <button
          type="button"
          onClick={() => setActiveTab('menucard')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg transition-all duration-150 min-h-[52px] cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
            isRateCardActive
              ? 'text-white font-semibold bg-indigo-500/15'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-label="Client Rate Card"
          aria-current={isRateCardActive ? 'page' : undefined}
        >
          <FileText className={`w-5 h-5 ${isRateCardActive ? 'text-indigo-300' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-1 tracking-tight font-medium leading-none whitespace-nowrap">
            Rate Card
          </span>
          {isRateCardActive && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-indigo-400" />
          )}
        </button>

        {/* 4. Direct Cloud Sign In / Account Button */}
        <button
          type="button"
          onClick={onOpenAuth}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl transition-all duration-150 min-h-[52px] cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
            currentUser
              ? 'text-white bg-indigo-500/10'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-label={currentUser ? 'Cloud Account' : 'Sign In to Cloud'}
        >
          <div className="relative">
            {currentUser ? (
              <User className="w-5 h-5 text-indigo-300" />
            ) : (
              <Cloud className="w-5 h-5 text-slate-400" />
            )}
            {currentUser && (
              <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#060b16] ${
                syncStatus === 'syncing' ? 'bg-amber-400 animate-spin' :
                syncStatus === 'error' ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
              }`} />
            )}
          </div>
          <span className="text-[10px] mt-1 tracking-tight font-medium leading-none truncate max-w-[60px] whitespace-nowrap">
            {currentUser ? 'Account' : 'Sign In'}
          </span>
        </button>

        {/* 5. More Options & Workspaces Drawer */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl transition-all duration-150 min-h-[52px] cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
            isMobileDrawerOpen
              ? 'text-white font-semibold bg-indigo-500/15'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-label="More salon tools and workspaces"
          aria-expanded={isMobileDrawerOpen}
        >
          <Menu className={`w-5 h-5 ${isMobileDrawerOpen ? 'text-indigo-300' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-1 tracking-tight font-medium leading-none whitespace-nowrap">
            More
          </span>
          {isMobileDrawerOpen && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-indigo-400" />
          )}
        </button>
      </div>
    </nav>
  );
}
