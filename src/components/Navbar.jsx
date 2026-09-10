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
    <header className="sticky top-0 z-40 bg-[#060911]/95 backdrop-blur-2xl border-b border-white/[0.08] shadow-2xl shadow-black/70 text-slate-100 no-print transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 sm:h-20 gap-1.5 sm:gap-4">
          {/* Authentic Brand Emblem & Name */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0 min-w-0">
            <div className="scale-85 sm:scale-100 origin-left shrink-0">
              <SalonLogo size={38} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-xs sm:text-base lg:text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-300 font-['Cinzel',serif] truncate block">
                  {salonInfo.name || 'SHIV UNISEX SALON'}
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-gradient-to-r from-rose-950/80 to-amber-950/80 text-amber-300 border border-amber-500/30 uppercase tracking-widest shadow-sm shrink-0">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  Studio Pro
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 hidden sm:block tracking-wide truncate">
                <span className="text-amber-400/90 font-semibold">{salonInfo.stylistName || 'Paresh Sharma'}</span> • Luxury Pricing Engine
              </p>
            </div>
          </div>

          {/* Mode Switcher: Simple Everyday vs Advanced Pro */}
          <div className="flex items-center p-0.5 sm:p-1 bg-slate-900/95 border border-white/[0.1] rounded-xl sm:rounded-2xl shadow-inner shadow-black/60 shrink-0">
            <button
              onClick={() => setUserMode('simple')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[34px] sm:min-h-[38px] ${
                userMode === 'simple'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/80 font-black scale-[1.02] ring-1 ring-emerald-300'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Everyday Simple Mode: 100% Plain English, zero business or salon background needed"
            >
              <span>🌿</span>
              <span>Simple</span>
            </button>
            <button
              onClick={() => setUserMode('pro')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[34px] sm:min-h-[38px] ${
                userMode === 'pro'
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md shadow-rose-950/80 scale-[1.02] ring-1 ring-rose-300'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Advanced Business Mode: Detailed analytics, TDABC capacity modeling, margin sliders"
            >
              <span>📊</span>
              <span>Pro</span>
            </button>
          </div>

          {/* Desktop Navigation & Actions (Hidden on mobile < 1024px) */}
          <div className="hidden lg:flex items-center gap-1.5 sm:gap-2">
            {/* "How It Works" Friendly Guide Button */}
            <button
              onClick={onOpenHowItWorks}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 transition-all duration-200 shadow-sm shadow-amber-950/20 hover:scale-105 min-h-[38px]"
              title="Click for a simple 60-second explanation of how salon pricing works"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>How It Works</span>
            </button>

            {/* Quick 10-Sec Estimator Toggle */}
            <button
              onClick={onToggleEstimator}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border min-h-[38px] ${
                isEstimatorOpen
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white border-rose-400 shadow-md shadow-rose-950/60 ring-2 ring-rose-500/30'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-rose-300 border-white/[0.08] hover:border-rose-500/40'
              }`}
              title="Quickly estimate price for any custom service"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Quick Quote</span>
            </button>

            {/* Auto-save status */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Auto-Saved</span>
            </div>

            {/* Mathematical Invariant Safety Badge */}
            {integrity && (
              integrity.isHealthy ? (
                <div
                  className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-medium cursor-help"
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
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium border border-white/[0.08] hover:border-slate-600 transition min-h-[38px]"
            >
              <DownloadCloud className="w-4 h-4 text-sky-400" />
              <span>Backup</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettings}
              title="Salon Capacity, Taxes & Rates"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium border border-white/[0.08] hover:border-slate-600 transition min-h-[38px]"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              <span>Settings</span>
            </button>

            {/* Customer Menu Card Tab Quick Jump */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg min-h-[38px] ${
                activeTab === 'menucard'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-amber-900/50 ring-2 ring-amber-300 font-extrabold'
                  : 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-rose-950/50 hover:scale-105'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Rate Card</span>
            </button>
          </div>

          {/* Mobile Actions Bar (< 1024px) */}
          <div className="flex lg:hidden items-center gap-1.5">
            {/* Primary Action on Mobile: Rate Card quick jump */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition min-h-[36px] ${
                activeTab === 'menucard'
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-gradient-to-r from-rose-600 to-rose-700 text-white'
              }`}
              title="View Customer Menu Rate Card"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Menu</span>
            </button>

            {/* Mobile Drawer Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-900/90 border border-white/[0.1] text-slate-300 hover:text-white transition min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label="Open salon tools menu"
              title="More options & salon settings"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 text-rose-400" /> : <MoreVertical className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Actions Dropdown / Sheet */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#060911]/98 backdrop-blur-2xl shadow-2xl px-4 py-4 space-y-3 animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-2 gap-2">
            {/* Quick Estimator Button */}
            <button
              onClick={() => {
                onToggleEstimator();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-white/[0.08] text-left hover:border-rose-500/40 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-400 shrink-0">
                <Calculator className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Quick Quote</div>
                <div className="text-[10px] text-slate-400 truncate">10-Sec Estimator</div>
              </div>
            </button>

            {/* How It Works Button */}
            <button
              onClick={() => {
                onOpenHowItWorks();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-white/[0.08] text-left hover:border-amber-500/40 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">How It Works</div>
                <div className="text-[10px] text-slate-400 truncate">60-Sec Guide</div>
              </div>
            </button>

            {/* Settings Button */}
            <button
              onClick={() => {
                onOpenSettings();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-white/[0.08] text-left hover:border-amber-500/40 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
                <Settings className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Salon Settings</div>
                <div className="text-[10px] text-slate-400 truncate">Capacity & Tax</div>
              </div>
            </button>

            {/* Backup & Restore Button */}
            <button
              onClick={() => {
                onOpenBackup();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-white/[0.08] text-left hover:border-sky-500/40 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-sky-500/15 flex items-center justify-center text-sky-400 shrink-0">
                <DownloadCloud className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Backup Data</div>
                <div className="text-[10px] text-slate-400 truncate">Export / Restore</div>
              </div>
            </button>
          </div>

          {/* Status Row */}
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Auto-saved to device</span>
            </div>

            {integrity && (
              integrity.isHealthy ? (
                <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Math Verified (88 Services)</span>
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
      )}
    </header>
  );
}
