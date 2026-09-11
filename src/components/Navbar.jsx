import React, { useState, useEffect } from 'react';
import {
  Scissors,
  CheckCircle2,
  Settings,
  DownloadCloud,
  FileText,
  HelpCircle,
  Calculator,
  Sparkles,
  ShieldCheck,
  AlertOctagon,
  Menu,
  X,
  ChevronRight,
  MoreVertical,
  Cloud,
  User,
  RefreshCw,
} from 'lucide-react';
import SalonLogo from './SalonLogo';

export default function Navbar({
  salonData,
  activeTab,
  setActiveTab,
  onOpenSettings,
  onOpenBackup,
  onOpenHowItWorks,
  onToggleEstimator,
  isEstimatorOpen,
  lastSavedTime,
  userMode = 'simple',
  setUserMode,
  integrity,
  currentUser,
  syncStatus = 'synced',
  onOpenAuth,
}) {
  const { salonInfo } = salonData;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on escape key or resize
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#070a12]/90 backdrop-blur-2xl border-b border-slate-800/80 shadow-xl shadow-black/40 text-slate-100 no-print transition-all">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-1 sm:gap-4 w-full">
          {/* Authentic Brand Emblem & Name */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 sm:flex-initial overflow-hidden text-left cursor-pointer hover:opacity-90 transition active:scale-[0.99] border-none bg-transparent p-0"
            title="Go to Home Overview"
            aria-label="Salon Home Overview"
          >
            <div className="scale-[0.7] sm:scale-100 origin-left shrink-0">
              <SalonLogo size={36} />
            </div>
            <div className="min-w-0 overflow-hidden">
              <div className="flex items-center gap-1 sm:gap-2">
                <span className="font-extrabold text-[11px] sm:text-base lg:text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-rose-100 to-amber-200 font-['Cinzel',serif] truncate block max-w-[85px] min-[360px]:max-w-[120px] sm:max-w-none">
                  {salonInfo.name || 'SHIV UNISEX SALON'}
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/25 uppercase tracking-widest shrink-0">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  Studio Pro
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 hidden sm:block tracking-wide truncate">
                <span className="text-amber-400 font-semibold">{salonInfo.stylistName || 'Paresh Sharma'}</span> • Precision Profitability
              </p>
            </div>
          </button>

          {/* Mode Switcher: Simple Everyday vs Advanced Pro */}
          <div className="flex items-center p-0.5 sm:p-1 bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl shadow-inner shrink-0">
            <button
              onClick={() => setUserMode('simple')}
              className={`flex items-center gap-1 sm:gap-1.5 px-1.5 min-[360px]:px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] min-[360px]:text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[28px] sm:min-h-[38px] ${
                userMode === 'simple'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/60 font-black scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Everyday Simple Mode: 100% Plain English, zero accounting background needed"
              aria-label="Switch to Simple Everyday Mode"
            >
              <span className="text-xs sm:text-sm">🌿</span>
              <span className="hidden min-[340px]:inline">Simple</span>
            </button>
            <button
              onClick={() => setUserMode('pro')}
              className={`flex items-center gap-1 sm:gap-1.5 px-1.5 min-[360px]:px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] min-[360px]:text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[28px] sm:min-h-[38px] ${
                userMode === 'pro'
                  ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-md shadow-rose-950/60 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Advanced Business Mode: Detailed analytics, TDABC capacity modeling, margin sliders"
              aria-label="Switch to Advanced Pro Mode"
            >
              <span className="text-xs sm:text-sm">📊</span>
              <span className="hidden min-[340px]:inline">Pro</span>
            </button>
          </div>

          {/* Desktop Navigation & Actions (Hidden on mobile < 1024px) */}
          <div className="hidden lg:flex items-center gap-2">
            {/* "How It Works" Guide Button */}
            <button
              onClick={onOpenHowItWorks}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold border border-amber-500/25 transition-all duration-150 shadow-sm hover:border-amber-500/40 min-h-[38px]"
              title="Click for a simple 60-second explanation of how salon pricing works"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>How It Works</span>
            </button>

            {/* Quick Estimator Toggle */}
            <button
              onClick={onToggleEstimator}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 border min-h-[38px] ${
                isEstimatorOpen
                  ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-rose-300 border-slate-800 hover:border-rose-500/30'
              }`}
              title="Quickly estimate price for any custom service"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Quick Quote</span>
            </button>

            {/* Auto-save & Cloud Sync status */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium">
              {currentUser ? (
                syncStatus === 'syncing' ? (
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Syncing...</span>
                  </span>
                ) : syncStatus === 'error' ? (
                  <span className="flex items-center gap-1.5 text-rose-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                    <span>Sync Error</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Cloud Synced</span>
                  </span>
                )
              ) : (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Auto-Saved</span>
                </span>
              )}
            </div>

            {/* Cloud Account / Login Button */}
            <button
              onClick={onOpenAuth}
              title={currentUser ? `Logged in as ${currentUser.email}. Manage cloud account.` : 'Sign in to sync your salon data across all devices.'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition min-h-[38px] ${
                currentUser
                  ? 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-emerald-500/30 hover:border-emerald-500/50'
                  : 'bg-slate-900 hover:bg-slate-800 text-sky-300 border-sky-500/30 hover:border-sky-500/50'
              }`}
            >
              {currentUser ? (
                <>
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="max-w-[110px] truncate">{currentUser.email?.split('@')[0]}</span>
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5 text-sky-400" />
                  <span>Cloud Login</span>
                </>
              )}
            </button>

            {/* Mathematical Invariant Safety Badge */}
            {integrity && (
              integrity.isHealthy ? (
                <div
                  className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-xs font-medium cursor-help"
                  title={`TDABC Costing & Formulas: 100% verified across ${integrity.verifiedServicesCount || 88} services.`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Math Safe</span>
                </div>
              ) : (
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-bold animate-pulse cursor-pointer"
                  title={integrity.errors.join('\n')}
                  onClick={() => alert(`Mathematical Invariant Warning:\n\n${integrity.errors.join('\n')}`)}
                >
                  <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                  <span>Math Warning ({integrity.errors.length})</span>
                </div>
              )
            )}

            {/* Backup & Data Button */}
            <button
              onClick={onOpenBackup}
              title="Save backup file or restore data"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800 hover:border-slate-700 transition min-h-[38px]"
            >
              <DownloadCloud className="w-3.5 h-3.5 text-sky-400" />
              <span>Backup</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettings}
              title="Salon Capacity, Taxes & Rates"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800 hover:border-slate-700 transition min-h-[38px]"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Settings</span>
            </button>

            {/* Customer Menu Card Tab Quick Jump */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md min-h-[38px] ${
                activeTab === 'menucard'
                  ? 'bg-amber-400 text-slate-950 shadow-amber-950/40 font-extrabold'
                  : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white shadow-rose-950/40'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Rate Card</span>
            </button>
          </div>

          {/* Mobile Actions Bar (< 1024px) - GUARANTEED VISIBLE */}
          <div className="flex lg:hidden items-center gap-1 sm:gap-1.5 shrink-0 z-20">
            {/* Primary Action on Mobile: Rate Card quick jump */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition min-h-[30px] sm:min-h-[36px] active:scale-95 shrink-0 ${
                activeTab === 'menucard'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-rose-600 text-white'
              }`}
              title="View Customer Menu Rate Card"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Menu</span>
            </button>

            {/* Mobile Drawer Toggle Button - 3 DOT OPTION */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition min-h-[30px] min-w-[30px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center shrink-0 active:scale-95 shadow-sm"
              aria-label="Open salon tools menu"
              title="More options & salon settings"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 text-rose-400" /> : <MoreVertical className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Actions Dropdown / Sheet & Backdrop */}
      {mobileMenuOpen && (
        <>
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-[56px] sm:top-20 z-10 bg-black/60 backdrop-blur-sm lg:hidden animate-in fade-in duration-150"
            aria-hidden="true"
          />
          <div className="relative z-20 lg:hidden border-t border-slate-800 bg-[#070a12]/98 backdrop-blur-2xl shadow-2xl px-3 py-4 space-y-3 animate-in slide-in-from-top duration-200 max-h-[80dvh] overflow-y-auto touch-scroll">
          {/* Section: Direct Tabs Access */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
              Salon Workspaces & Tabs
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => {
                  setActiveTab('overview');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'overview'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>🌿</span>
                <span className="truncate">{userMode === 'simple' ? 'Live Menu' : 'Dashboard'}</span>
              </button>

              {userMode === 'pro' && (
                <button
                  onClick={() => {
                    setActiveTab('services');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'services'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>🏷️</span>
                  <span className="truncate">Price Matrix</span>
                </button>
              )}

              <button
                onClick={() => {
                  setActiveTab('tools');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'tools'
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>✨</span>
                <span className="truncate">{userMode === 'simple' ? 'Combos & Deals' : 'Specialist Tools'}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('expenses');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'expenses'
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>💡</span>
                <span className="truncate">{userMode === 'simple' ? 'Shop Bills' : 'Overheads'}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('staff');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'staff'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>✂️</span>
                <span className="truncate">{userMode === 'simple' ? 'Stylists' : 'Staff & Payroll'}</span>
              </button>

              {userMode === 'pro' && (
                <button
                  onClick={() => {
                    setActiveTab('products');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'products'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>🧪</span>
                  <span className="truncate">Chemicals</span>
                </button>
              )}

              <button
                onClick={() => {
                  setActiveTab('formulas');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'formulas'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>🧮</span>
                <span className="truncate">{userMode === 'simple' ? 'Pricing Logic' : 'Math & Formulas'}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('menucard');
                  setMobileMenuOpen(false);
                }}
                className={`p-2 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                  activeTab === 'menucard'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                <span>📄</span>
                <span className="truncate">Rate Card & Audit</span>
              </button>
            </div>
          </div>

          {/* Section: Tools & Actions */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
              Tools & Data Settings
            </div>
            <div className="grid grid-cols-2 gap-2">
              {/* Quick Estimator Button */}
              <button
                onClick={() => {
                  onToggleEstimator();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-rose-500/30 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0">
                  <Calculator className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">Quick Quote</div>
                  <div className="text-[9px] text-slate-400 truncate">10-Sec Estimator</div>
                </div>
              </button>

              {/* How It Works Button */}
              <button
                onClick={() => {
                  onOpenHowItWorks();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/30 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                  <HelpCircle className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">How It Works</div>
                  <div className="text-[9px] text-slate-400 truncate">60-Sec Guide</div>
                </div>
              </button>

              {/* Settings Button */}
              <button
                onClick={() => {
                  onOpenSettings();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/30 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                  <Settings className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">Settings</div>
                  <div className="text-[9px] text-slate-400 truncate">Capacity & Tax</div>
                </div>
              </button>

              {/* Supabase Cloud Account / Login */}
              <button
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition col-span-2 ${
                  currentUser
                    ? 'bg-slate-900/90 border-emerald-500/40 hover:bg-slate-800'
                    : 'bg-gradient-to-r from-rose-950/40 to-slate-900 border-rose-500/30 hover:border-rose-500/50'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  currentUser ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  {currentUser ? <User className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate flex items-center justify-between">
                    <span>{currentUser ? 'Cloud Account Active' : 'Sign In / Cloud Sync'}</span>
                    {currentUser && (
                      <span className="text-[10px] text-emerald-400 font-semibold px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30">
                        {syncStatus === 'syncing' ? 'Syncing...' : 'Synced'}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {currentUser ? currentUser.email : 'Auto-save your salon across all devices'}
                  </div>
                </div>
              </button>

              {/* Backup & Restore Button */}
              <button
                onClick={() => {
                  onOpenBackup();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-sky-500/30 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400 shrink-0">
                  <DownloadCloud className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">Backup Data</div>
                  <div className="text-[9px] text-slate-400 truncate">Export / Restore</div>
                </div>
              </button>
            </div>
          </div>

          {/* Status Row */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{currentUser ? 'Cloud & Device Synced' : 'Auto-saved to device'}</span>
            </div>

            {integrity && (
              integrity.isHealthy ? (
                <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Math Verified ({integrity.verifiedServicesCount || salonData.services?.length || 88} Services)</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-rose-400 font-bold">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>Math Warning ({integrity.errors.length})</span>
                </div>
              )
            )}
          </div>
        </div>
        </>
      )}
    </header>
  );
}
