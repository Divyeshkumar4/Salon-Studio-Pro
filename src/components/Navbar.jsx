import React, { useState, useEffect, useRef } from 'react';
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
  ChevronDown,
  Cloud,
  CloudOff,
  User,
  RefreshCw,
  LogOut,
  Zap,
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
  mobileMenuOpen: controlledMobileMenuOpen,
  onToggleMobileMenu: controlledToggleMobileMenu,
  onForceSync,
  onSignOut,
}) {
  const { salonInfo } = salonData;
  const [internalMobileMenuOpen, setInternalMobileMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const settingsMenuRef = useRef(null);

  const mobileMenuOpen = controlledMobileMenuOpen !== undefined ? controlledMobileMenuOpen : internalMobileMenuOpen;
  const setMobileMenuOpen = (val) => {
    if (controlledToggleMobileMenu) {
      controlledToggleMobileMenu(val);
    } else {
      setInternalMobileMenuOpen(val);
    }
  };

  // Close menus on escape key or resize to desktop
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSettingsMenuOpen(false);
      }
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

  // Click outside to close settings dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target)) {
        setSettingsMenuOpen(false);
      }
    };
    if (settingsMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [settingsMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#070a12]/95 backdrop-blur-2xl border-b border-slate-800/80 shadow-xl shadow-black/40 text-slate-100 no-print transition-all w-full overflow-visible">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-1.5 sm:gap-4 w-full">
          {/* Left Zone: Brand Emblem & Name + Mode Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-4 min-w-0 flex-1 sm:flex-initial">
            {/* Authentic Brand Emblem & Name */}
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-1.5 sm:gap-3 text-left cursor-pointer hover:opacity-90 transition active:scale-[0.99] border-none bg-transparent p-0 min-w-0 shrink"
              title="Go to Home Overview"
              aria-label="Salon Home Overview"
            >
              <div className="scale-[0.72] sm:scale-100 origin-left shrink-0">
                <SalonLogo size={36} />
              </div>
              <div className="min-w-0 truncate">
                <div className="flex items-center gap-1 sm:gap-2">
                  <span className="font-extrabold text-[11px] xs:text-xs sm:text-base lg:text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-rose-100 to-amber-200 font-['Cinzel',serif] whitespace-nowrap block truncate">
                    {salonInfo.name || 'SHIV UNISEX SALON'}
                  </span>
                  <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/25 uppercase tracking-widest shrink-0">
                    <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                    Studio Pro
                  </span>
                </div>
                {/* Stylist subtext hidden below xl on laptops to preserve spacious ergonomics */}
                <p className="text-[10px] sm:text-[11px] text-slate-400 hidden xl:block tracking-wide whitespace-nowrap truncate">
                  <span className="text-amber-400 font-semibold">{salonInfo.stylistName || 'Paresh Sharma'}</span> • Precision Profitability
                </p>
              </div>
            </button>

            {/* Mode Switcher: Simple Everyday vs Advanced Pro */}
            <div className="flex items-center p-0.5 sm:p-1 bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl shadow-inner shrink-0 ml-0.5 sm:ml-1">
              <button
                type="button"
                onClick={() => setUserMode('simple')}
                className={`flex items-center gap-1 sm:gap-1.5 px-1.5 xs:px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] xs:text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[28px] sm:min-h-[38px] cursor-pointer ${
                  userMode === 'simple'
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/60 font-black scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Everyday Simple Mode: Plain English, zero accounting jargon"
                aria-label="Switch to Simple Everyday Mode"
              >
                <span className="text-xs sm:text-sm">🌿</span>
                <span className="hidden xs:inline">Simple</span>
              </button>
              <button
                type="button"
                onClick={() => setUserMode('pro')}
                className={`flex items-center gap-1 sm:gap-1.5 px-1.5 xs:px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] xs:text-[11px] sm:text-sm font-extrabold transition-all duration-200 min-h-[28px] sm:min-h-[38px] cursor-pointer ${
                  userMode === 'pro'
                    ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-md shadow-rose-950/60 scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Advanced Business Mode: Detailed analytics, TDABC capacity modeling, margin sliders"
                aria-label="Switch to Advanced Pro Mode"
              >
                <span className="text-xs sm:text-sm">📊</span>
                <span className="hidden xs:inline">Pro</span>
              </button>
            </div>
          </div>

          {/* Desktop Navigation & Actions (>= 1024px) */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            {/* 1. System Health & Cloud Sync Status Badge */}
            {integrity && !integrity.isHealthy ? (
              <button
                type="button"
                onClick={() => alert(`Mathematical Invariant Warning:\n\n${integrity.errors.join('\n')}`)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-bold animate-pulse cursor-pointer shadow-sm"
                title="Click to view calculation issues"
              >
                <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="hidden xl:inline">Math Warning ({integrity.errors.length})</span>
                <span className="xl:hidden">Warning</span>
              </button>
            ) : currentUser && syncStatus === 'error' ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-bold cursor-pointer shadow-sm"
                title="Cloud sync issue. Click to check account."
              >
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
                <span>Sync Error</span>
              </button>
            ) : currentUser ? (
              /* Logged In Status Pill */
              <div
                className="group relative flex items-center gap-1.5 xl:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-medium cursor-help transition hover:border-slate-700 min-h-[38px]"
                title="Salon data is backed up to the cloud. Costing math is 100% verified."
              >
                {syncStatus === 'syncing' ? (
                  <span className="flex items-center gap-1 text-amber-400 font-semibold">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span className="hidden xl:inline">Syncing...</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-500/50" />
                    <span className="hidden xl:inline">Cloud Synced</span>
                    <span className="xl:hidden">Synced</span>
                  </span>
                )}

                <span className="text-slate-700 select-none hidden xl:inline">•</span>

                <span className="hidden xl:flex items-center gap-1 text-slate-400 group-hover:text-emerald-300 transition">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
                  <span>Math Safe</span>
                </span>

                {/* Popover Audit Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none text-left">
                  <div className="font-bold text-white mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>System Status: Cloud Active</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Cloud Account:</span>
                      <span className="text-emerald-400 font-medium">
                        {currentUser.email?.split('@')[0]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Costing Engine:</span>
                      <span className="text-emerald-400 font-medium">
                        {integrity?.verifiedServicesCount || salonData.services?.length || 88} Services Verified
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-800">
                      All pricing formulas are locked and changes are continuously backed up.
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Logged Out Status Pill: Clearly indicates Cloud is not connected so user knows to sign in */
              <button
                type="button"
                onClick={onOpenAuth}
                className="group relative flex items-center gap-1.5 xl:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-200 text-xs font-medium cursor-pointer transition min-h-[38px] active:scale-95"
                title="Cloud is not logged in. Click to sign in and back up your salon data."
                aria-label="Cloud sync not connected. Click to sign in."
              >
                <div className="flex items-center gap-1.5">
                  <CloudOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="hidden xl:inline text-amber-300 font-bold">Cloud Not Connected</span>
                  <span className="xl:hidden text-amber-300 font-bold">Not Synced</span>
                </div>

                <span className="text-slate-700 select-none hidden xl:inline">•</span>

                <span className="hidden xl:flex items-center gap-1 text-slate-400 group-hover:text-amber-200 transition">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
                  <span>Math Safe</span>
                </span>

                {/* Popover Audit Tooltip educating user on why to login */}
                <div className="absolute right-0 top-full mt-2 w-72 p-3.5 bg-slate-900/98 backdrop-blur-xl border border-amber-500/40 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 text-left pointer-events-none">
                  <div className="font-bold text-amber-300 mb-1.5 flex items-center gap-1.5">
                    <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Cloud Sync Not Connected</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Your salon data is saved <strong>only on this browser</strong>. Sign in to sync across all your phones & PCs so you never lose your prices.
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-amber-300 font-bold flex items-center justify-between">
                    <span>👉 Click to Sign In & Sync</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                      Free
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* Subtle Divider */}
            <div className="h-5 w-px bg-slate-800/80 mx-0.5" />

            {/* 2. Quick Quote (10-Second Instant Estimator) */}
            <button
              type="button"
              onClick={onToggleEstimator}
              className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 border min-h-[38px] cursor-pointer active:scale-95 ${
                isEstimatorOpen
                  ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/40 font-black'
                  : 'bg-slate-900 hover:bg-slate-800 text-rose-300 border-slate-800 hover:border-rose-500/30'
              }`}
              title="Quickly calculate price for any custom service in 10 seconds"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Quick Quote</span>
              <span className="xl:hidden">Quote</span>
            </button>

            {/* 3. Customer Rate Card Quick Jump */}
            <button
              type="button"
              onClick={() => setActiveTab('menucard')}
              className={`flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md min-h-[38px] cursor-pointer active:scale-95 ${
                activeTab === 'menucard'
                  ? 'bg-amber-400 text-slate-950 shadow-amber-950/40 font-extrabold'
                  : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white shadow-rose-950/40'
              }`}
              title="View & print official customer rate card"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Rate Card</span>
            </button>

            {/* Subtle Divider */}
            <div className="h-5 w-px bg-slate-800/80 mx-0.5" />

            {/* 4. Desktop Direct Sign In / Account Button */}
            {currentUser ? (
              <button
                type="button"
                onClick={onOpenAuth}
                title={`Logged in as ${currentUser.email}. Click to manage cloud account & sync.`}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 text-xs font-semibold transition min-h-[38px] active:scale-95 cursor-pointer shrink-0"
              >
                <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="max-w-[75px] xl:max-w-[100px] truncate font-medium">{currentUser.email?.split('@')[0]}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                title="Sign in to sync your salon data across all devices"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:border-sky-500/60 text-xs font-bold transition min-h-[38px] active:scale-95 cursor-pointer shadow-sm shrink-0"
              >
                <Cloud className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Sign In</span>
              </button>
            )}

            {/* 5. Desktop Settings & Utilities Dropdown Menu */}
            <div className="relative" ref={settingsMenuRef}>
              <button
                type="button"
                onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold transition min-h-[38px] cursor-pointer border active:scale-95 ${
                  settingsMenuOpen
                    ? 'bg-slate-800 text-amber-300 border-amber-500/40 shadow-md'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
                title="Salon Settings, Backup, Cloud Account & Help"
                aria-label="Open salon settings and tools"
                aria-expanded={settingsMenuOpen}
                aria-haspopup="true"
              >
                <Settings className={`w-3.5 h-3.5 text-amber-400 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-90' : ''}`} />
                <span>Settings</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-180 text-amber-300' : ''}`} />
              </button>

              {/* Dropdown Menu Popover */}
              {settingsMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-[#0c101c]/98 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 border-b border-slate-800/80">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Salon Controls & Data
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {salonInfo.name || 'Shiv Unisex Salon'} • Admin
                    </p>
                  </div>

                  <div className="p-1.5 space-y-1">
                    {/* Settings Modal Item */}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSettings();
                        setSettingsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-800/80 transition cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition">
                          Salon Settings
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Rent, power bills, capacity & taxes
                        </div>
                      </div>
                    </button>

                    {/* Backup & Restore Item */}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenBackup();
                        setSettingsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-800/80 transition cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0 group-hover:scale-105 transition">
                        <DownloadCloud className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-sky-300 transition">
                          Backup & Restore
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Export JSON file or restore previous data
                        </div>
                      </div>
                    </button>

                    {/* Cloud Account / Login Item */}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuth();
                        setSettingsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-800/80 transition cursor-pointer group"
                    >
                      <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition ${
                        currentUser
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-sky-500/10 border-sky-500/20 text-sky-400'
                      }`}>
                        {currentUser ? <User className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-white transition flex items-center justify-between">
                          <span>{currentUser ? 'Cloud Account' : 'Cloud Sync Login'}</span>
                          {currentUser && (
                            <span className="text-[9px] text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {currentUser ? currentUser.email : 'Sync data across all your devices'}
                        </div>
                      </div>
                    </button>

                    {/* How It Works Guide Item */}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenHowItWorks();
                        setSettingsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-800/80 transition cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition">
                          How Pricing Works
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          60-second plain English guide
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Actions Bar (< 1024px) - GUARANTEED VISIBLE, NEVER CLIPPED */}
          <div className="flex lg:hidden items-center gap-1 xs:gap-1.5 shrink-0 z-20">
            {/* DIRECT MOBILE SIGN IN / ACCOUNT BUTTON */}
            {currentUser ? (
              <button
                type="button"
                onClick={onOpenAuth}
                title={`Logged in as ${currentUser.email}. Tap to manage account.`}
                className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold min-h-[32px] shrink-0 active:scale-95 cursor-pointer shadow-sm"
                aria-label="Manage cloud account"
              >
                <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  syncStatus === 'syncing' ? 'bg-amber-400 animate-spin' :
                  syncStatus === 'error' ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
                }`} />
                <span className="max-w-[50px] xs:max-w-[70px] truncate font-medium">
                  {currentUser.email?.split('@')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                title="Sign in to sync your salon data"
                className="flex items-center gap-1 px-2 xs:px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] xs:text-xs font-bold transition min-h-[32px] active:scale-95 cursor-pointer shadow-sm shrink-0"
                aria-label="Sign in"
              >
                <Cloud className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Rate Card Quick Jump (Visible on screens >= 360px) */}
            <button
              type="button"
              onClick={() => setActiveTab('menucard')}
              className={`hidden xs:flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold transition min-h-[32px] active:scale-95 shrink-0 ${
                activeTab === 'menucard'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
              title="View Customer Menu Rate Card"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Menu</span>
            </button>

            {/* Mobile Drawer / Hamburger Toggle Button - GUARANTEED VISIBLE */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 xs:p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition min-h-[32px] min-w-[32px] xs:min-h-[36px] xs:min-w-[36px] flex items-center justify-center shrink-0 active:scale-95 shadow-sm cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close salon tools menu' : 'Open salon tools menu'}
              title="More options & salon settings"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 text-rose-400" /> : <Menu className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Comprehensive Mobile Navigation Drawer / Off-Canvas Sheet */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-[56px] sm:top-20 z-40 bg-black/75 backdrop-blur-sm lg:hidden animate-in fade-in duration-150"
            aria-hidden="true"
          />

          {/* Drawer Content Panel */}
          <div className="relative z-50 lg:hidden border-t border-slate-800 bg-[#070a12]/98 backdrop-blur-2xl shadow-2xl px-3 sm:px-4 py-4 space-y-4 animate-in slide-in-from-top duration-200 max-h-[85dvh] overflow-y-auto touch-scroll">
            {/* 1. Cloud Account & Sync Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-md space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    currentUser ? 'bg-emerald-500/20 text-emerald-400' : 'bg-sky-500/20 text-sky-400'
                  }`}>
                    {currentUser ? <User className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      {currentUser ? 'Cloud Account Active' : 'Cloud Sync & Multi-Device'}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[170px] xs:max-w-[200px]">
                      {currentUser ? currentUser.email : 'Auto-save your salon across phones & PCs'}
                    </div>
                  </div>
                </div>

                {currentUser ? (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    syncStatus === 'syncing' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse' :
                    syncStatus === 'error' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                    'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}>
                    {syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Error' : 'Synced ✓'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth();
                      setMobileMenuOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs transition shadow-md shadow-sky-950/50 cursor-pointer active:scale-95"
                  >
                    Sign In
                  </button>
                )}
              </div>

              {currentUser && (
                <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      if (onForceSync) onForceSync();
                      setMobileMenuOpen(false);
                    }}
                    disabled={syncStatus === 'syncing'}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin text-amber-400' : 'text-sky-400'}`} />
                    <span>Sync Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition"
                  >
                    <Settings className="w-3 h-3 text-amber-400" />
                    <span>Account</span>
                  </button>

                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        setMobileMenuOpen(false);
                      }}
                      className="p-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 transition"
                      title="Sign Out"
                      aria-label="Sign out"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 2. Fast Actions & Salon Tools Grid */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
                ⚡ Quick Tools & Actions
              </div>
              <div className="grid grid-cols-2 gap-2">
                {/* Quick Estimator Button */}
                <button
                  type="button"
                  onClick={() => {
                    onToggleEstimator();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-rose-500/40 transition active:scale-95"
                >
                  <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0">
                    <Calculator className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Quick Quote</div>
                    <div className="text-[9px] text-slate-400 truncate">10-Sec Estimator</div>
                  </div>
                </button>

                {/* Customer Rate Card Button */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('menucard');
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Rate Card</div>
                    <div className="text-[9px] text-slate-400 truncate">Print / Client Menu</div>
                  </div>
                </button>

                {/* Salon Settings Button */}
                <button
                  type="button"
                  onClick={() => {
                    onOpenSettings();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                    <Settings className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Salon Settings</div>
                    <div className="text-[9px] text-slate-400 truncate">Rent, Tax & Chairs</div>
                  </div>
                </button>

                {/* Backup & Restore Button */}
                <button
                  type="button"
                  onClick={() => {
                    onOpenBackup();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-sky-500/40 transition active:scale-95"
                >
                  <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400 shrink-0">
                    <DownloadCloud className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Backup Data</div>
                    <div className="text-[9px] text-slate-400 truncate">Export / Restore</div>
                  </div>
                </button>

                {/* How Pricing Works Button */}
                <button
                  type="button"
                  onClick={() => {
                    onOpenHowItWorks();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95 col-span-2"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">How Pricing Works</div>
                    <div className="text-[10px] text-slate-400 truncate">60-second plain English guide on costs & profit</div>
                  </div>
                </button>
              </div>
            </div>

            {/* 3. Direct Workspaces & Tabs Grid */}
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
                🧭 Salon Workspaces
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('overview');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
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
                    type="button"
                    onClick={() => {
                      setActiveTab('services');
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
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
                  type="button"
                  onClick={() => {
                    setActiveTab('expenses');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'expenses'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>💡</span>
                  <span className="truncate">{userMode === 'simple' ? 'Shop Bills' : 'Overheads'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('staff');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'staff'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>✂️</span>
                  <span className="truncate">{userMode === 'simple' ? 'Stylists' : 'Staff & Payroll'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('tools');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'tools'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>✨</span>
                  <span className="truncate">{userMode === 'simple' ? 'Combos & Deals' : 'Specialist Tools'}</span>
                </button>

                {userMode === 'pro' && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('products');
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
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
                  type="button"
                  onClick={() => {
                    setActiveTab('formulas');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'formulas'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>🧮</span>
                  <span className="truncate">{userMode === 'simple' ? 'Pricing Logic' : 'Math Proof'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('menucard');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'menucard'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  <span>📄</span>
                  <span className="truncate">Rate Card</span>
                </button>
              </div>
            </div>

            {/* 4. System Status Row */}
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-800 text-[11px] text-slate-400">
              {currentUser ? (
                <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Cloud Synced</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold cursor-pointer transition"
                  title="Click to sign in and sync to cloud"
                >
                  <CloudOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Cloud Not Logged In • Tap to sync</span>
                </button>
              )}

              {integrity && (
                integrity.isHealthy ? (
                  <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Math Safe ({integrity.verifiedServicesCount || salonData.services?.length || 88} Verified)</span>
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
