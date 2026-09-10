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

  return (
    <header className="sticky top-0 z-40 bg-[#060911]/90 backdrop-blur-2xl border-b border-white/[0.08] shadow-2xl shadow-black/70 text-slate-100 no-print transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          {/* Authentic Brand Emblem & Name */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <SalonLogo size={42} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base lg:text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-300 font-['Cinzel',serif]">
                  {salonInfo.name || 'SHIV UNISEX SALON'}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-gradient-to-r from-rose-950/80 to-amber-950/80 text-amber-300 border border-amber-500/30 uppercase tracking-widest shadow-sm">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  Studio Pro
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block tracking-wide">
                <span className="text-amber-400/90 font-semibold">{salonInfo.stylistName || 'Paresh Sharma'}</span> • Luxury Pricing & Profit Engine
              </p>
            </div>
          </div>

          {/* Mode Switcher: Simple Everyday vs Advanced Pro */}
          <div className="flex items-center p-1 bg-slate-900/90 border border-white/[0.08] rounded-2xl shadow-inner shadow-black/50 shrink-0">
            <button
              onClick={() => setUserMode('simple')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 ${
                userMode === 'simple'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/80 font-black scale-[1.02] ring-1 ring-emerald-300'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Everyday Simple Mode: 100% Plain English, zero business or salon background needed"
            >
              <span>🌿</span>
              <span>Simple Mode</span>
            </button>
            <button
              onClick={() => setUserMode('pro')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 ${
                userMode === 'pro'
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md shadow-rose-950/80 scale-[1.02] ring-1 ring-rose-300'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Advanced Business Mode: Detailed analytics, TDABC capacity modeling, margin sliders"
            >
              <span>📊</span>
              <span className="hidden sm:inline">Advanced Pro</span>
              <span className="sm:hidden">Pro</span>
            </button>
          </div>

          {/* Quick Status Badges & Global Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* "How It Works" Friendly Guide Button */}
            <button
              onClick={onOpenHowItWorks}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 transition-all duration-200 shadow-sm shadow-amber-950/20 hover:scale-105"
              title="Click for a simple 60-second explanation of how salon pricing works"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">How It Works</span>
            </button>

            {/* Quick 10-Sec Estimator Toggle */}
            <button
              onClick={onToggleEstimator}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border ${
                isEstimatorOpen
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white border-rose-400 shadow-md shadow-rose-950/60 ring-2 ring-rose-500/30'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-rose-300 border-white/[0.08] hover:border-rose-500/40'
              }`}
              title="Quickly estimate price for any custom service"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Quick Quote</span>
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
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium border border-white/[0.08] hover:border-slate-600 transition"
            >
              <DownloadCloud className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettings}
              title="Salon Capacity, Taxes & Rates"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium border border-white/[0.08] hover:border-slate-600 transition"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {/* Customer Menu Card Tab Quick Jump */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg ${
                activeTab === 'menucard'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-amber-900/50 ring-2 ring-amber-300 font-extrabold'
                  : 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-rose-950/50 hover:scale-105'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Rate Card</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
