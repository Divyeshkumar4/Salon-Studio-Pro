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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070a12]/95 backdrop-blur-2xl border-t border-slate-800/90 shadow-2xl shadow-black/80 select-none no-print transition-all pb-[env(safe-area-inset-bottom,0px)]"
      aria-label="Mobile Salon Navigation"
    >
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around gap-1">
        {/* 1. Primary Workspace: Live Menu or Dashboard */}
        <button
          type="button"
          onClick={() => setActiveTab(isSimple ? 'overview' : 'services')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 relative min-h-[46px] cursor-pointer active:scale-95 ${
            isOverviewActive
              ? isSimple
                ? 'text-emerald-300 font-extrabold'
                : 'text-rose-400 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label={isSimple ? 'Live Menu' : 'Dashboard Matrix'}
        >
          <div className="relative">
            <LayoutDashboard className={`w-5 h-5 ${isOverviewActive ? (isSimple ? 'text-emerald-400' : 'text-rose-500') : 'text-slate-400'}`} />
            {lossCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse ring-2 ring-[#070a12]" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium leading-none">
            {isSimple ? 'Menu' : 'Pricing'}
          </span>
          {isOverviewActive && (
            <span className={`w-4 h-0.5 rounded-full mt-1 ${isSimple ? 'bg-emerald-400' : 'bg-rose-500'}`} />
          )}
        </button>

        {/* 2. Quick Quote (10-Second Instant Estimator) */}
        <button
          type="button"
          onClick={onToggleEstimator}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 min-h-[46px] cursor-pointer active:scale-95 ${
            isEstimatorOpen
              ? 'text-amber-300 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Quick Price Estimator"
        >
          <div className={`p-1 rounded-lg transition ${isEstimatorOpen ? 'bg-amber-500/20 text-amber-300' : ''}`}>
            <Zap className={`w-5 h-5 ${isEstimatorOpen ? 'text-amber-400 fill-amber-400/20' : 'text-amber-400/80'}`} />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium leading-none">
            Quote
          </span>
          {isEstimatorOpen && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-amber-400" />
          )}
        </button>

        {/* 3. Rate Card (Printable Client Menu) */}
        <button
          type="button"
          onClick={() => setActiveTab('menucard')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 min-h-[46px] cursor-pointer active:scale-95 ${
            isRateCardActive
              ? 'text-amber-300 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Client Rate Card"
        >
          <FileText className={`w-5 h-5 ${isRateCardActive ? 'text-amber-400' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5 tracking-tight font-medium leading-none">
            Rate Card
          </span>
          {isRateCardActive && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-amber-400" />
          )}
        </button>

        {/* 4. Direct Cloud Sign In / Account Button */}
        <button
          type="button"
          onClick={onOpenAuth}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 min-h-[46px] cursor-pointer active:scale-95 ${
            currentUser
              ? 'text-emerald-300'
              : 'text-sky-300'
          }`}
          aria-label={currentUser ? 'Cloud Account' : 'Sign In to Cloud'}
        >
          <div className="relative">
            {currentUser ? (
              <User className="w-5 h-5 text-emerald-400" />
            ) : (
              <Cloud className="w-5 h-5 text-sky-400" />
            )}
            {currentUser && (
              <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#070a12] ${
                syncStatus === 'syncing' ? 'bg-amber-400 animate-spin' :
                syncStatus === 'error' ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
              }`} />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium leading-none truncate max-w-[55px]">
            {currentUser ? 'Account' : 'Sign In'}
          </span>
        </button>

        {/* 5. More Options & Workspaces Drawer */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 min-h-[46px] cursor-pointer active:scale-95 ${
            isMobileDrawerOpen
              ? 'text-rose-400 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="More salon tools and workspaces"
        >
          <Menu className={`w-5 h-5 ${isMobileDrawerOpen ? 'text-rose-400' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5 tracking-tight font-medium leading-none">
            More
          </span>
          {isMobileDrawerOpen && (
            <span className="w-4 h-0.5 rounded-full mt-1 bg-rose-400" />
          )}
        </button>
      </div>
    </nav>
  );
}
