import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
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
  Check,
  ExternalLink,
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
  isEstimatorOpen = false,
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
  const { salonInfo = {} } = salonData || {};
  const [internalMobileMenuOpen, setInternalMobileMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const settingsMenuRef = useRef(null);
  const drawerRef = useRef(null);

  const mobileMenuOpen = controlledMobileMenuOpen !== undefined ? controlledMobileMenuOpen : internalMobileMenuOpen;
  const setMobileMenuOpen = useCallback((val) => {
    if (controlledToggleMobileMenu) {
      controlledToggleMobileMenu(val);
    } else {
      setInternalMobileMenuOpen(val);
    }
  }, [controlledToggleMobileMenu]);

  // Lock body scroll when mobile drawer is open to prevent background viewport jank
  useEffect(() => {
    if (mobileMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [mobileMenuOpen]);

  // Close menus on Escape key or on window resize to desktop (>= 768px)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSettingsMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
      if (window.innerWidth < 768) {
        setSettingsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [setMobileMenuOpen]);

  // Click outside listener for Settings dropdown
  useEffect(() => {
    if (!settingsMenuOpen) return;
    const handleClickOutside = (e) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target)) {
        setSettingsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [settingsMenuOpen]);

  const verifiedServicesCount = integrity?.verifiedServicesCount || salonData?.services?.length || 88;

  return (
    <header
      style={{ backgroundColor: '#060b16' }}
      className="sticky top-0 z-40 pt-[env(safe-area-inset-top,0px)] bg-[#060b16] md:bg-[#060b16]/95 md:backdrop-blur-xl border-b border-white/[0.06] text-slate-100 no-print transition-all w-full overflow-visible"
    >
      {/* Subtle professional top hairline */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-2 min-[380px]:px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1.5 min-[380px]:gap-2 sm:gap-3 w-full flex-nowrap">
          
          {/* ============================================================ */}
          {/* ZONE 1: BRAND IDENTITY & EMBLEM */}
          {/* ============================================================ */}
          <div className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2.5 min-w-0 flex-1 basis-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-3 text-left cursor-pointer group border-none bg-transparent p-0 min-w-0 flex-1 transition active:scale-[0.98]"
              title="Salon Studio Pro — Return to Home Overview"
              aria-label="Salon Studio Pro Home Overview"
            >
              {/* Professional Emblem Icon — shrinks on 320px phones so the
                  salon name is never squeezed out of the bar */}
              <div className="relative shrink-0 flex items-center justify-center">
                <div className="scale-[0.78] min-[380px]:scale-[0.85] sm:scale-100 origin-left transition-transform duration-300 group-hover:scale-105">
                  <SalonLogo size={34} />
                </div>
              </div>

              {/* Salon Name & Stylist Subtext.
                  Phones: app badge is hidden (it lives in the drawer header,
                  footer + document title) so the SALON name owns the row.
                  Full name from 380px, compact "SHIV SALON" below that. */}
              <div className="min-w-0 flex-1 truncate sm:overflow-visible">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="hidden min-[380px]:block font-bold text-xs xs:text-sm sm:text-base lg:text-lg tracking-wide text-white whitespace-nowrap truncate sm:overflow-visible min-w-0">
                    {salonInfo.name || 'SHIV UNISEX SALON'}
                  </span>
                  <span className="min-[380px]:hidden font-bold text-xs tracking-wide text-white whitespace-nowrap truncate min-w-0">
                    SHIV SALON
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 uppercase tracking-widest shrink-0">
                    <Sparkles className="w-2.5 h-2.5 text-indigo-300" />
                    <span>Salon Studio Pro</span>
                  </span>
                </div>
                {/* Stylist subtext visible on medium+ screens */}
                <p className="text-[10px] sm:text-[11px] text-slate-400 hidden md:block tracking-wide whitespace-nowrap truncate sm:overflow-visible mt-0.5">
                  <span className="text-slate-200 font-medium">{salonInfo.stylistName || 'Paresh Sharma'}</span> • Pricing Workspace
                </p>
              </div>
            </button>
          </div>

          {/* ============================================================ */}
          {/* ZONE 2: MODE SWITCHER — compact, fixed width so it never squeezes tools */}
          {/* ============================================================ */}
          <div className="shrink-0 flex items-center">
            <div
              role="radiogroup"
              aria-label="Pricing Experience Mode"
              className="relative grid grid-cols-2 p-0.5 sm:p-1 bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl shadow-inner select-none"
            >
              {/* Mathematically Exact Sliding Indicator Pill */}
              <div
                style={{
                  transform: userMode === 'simple' ? 'translateX(0%)' : 'translateX(100%)',
                }}
                className={`absolute top-0.5 sm:top-1 bottom-0.5 sm:bottom-1 left-0.5 sm:left-1 w-[calc(50%-2px)] sm:w-[calc(50%-4px)] rounded-lg sm:rounded-xl transition-transform duration-200 ease-out pointer-events-none ${
                  userMode === 'simple'
                    ? 'bg-emerald-500'
                    : 'bg-indigo-500'
                }`}
              />

              {/* Simple Mode Button */}
              <button
                type="button"
                role="radio"
                aria-checked={userMode === 'simple'}
                onClick={() => setUserMode('simple')}
                className={`relative z-10 flex items-center justify-center gap-0.5 sm:gap-1 w-full min-w-0 md:min-w-[68px] xl:min-w-[84px] px-1.5 min-[380px]:px-2 xl:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs md:text-[13px] font-extrabold whitespace-nowrap select-none transition-colors duration-150 min-h-[40px] cursor-pointer active:scale-95 ${
                  userMode === 'simple'
                    ? 'text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Simple Mode: Clean numbers, zero accounting jargon"
                aria-label="Switch to Simple Everyday Mode"
              >
                <span className="text-xs leading-none">🌿</span>
                <span className="hidden xs:inline tracking-tight">Simple</span>
              </button>

              {/* Pro Mode Button */}
              <button
                type="button"
                role="radio"
                aria-checked={userMode === 'pro'}
                onClick={() => setUserMode('pro')}
                className={`relative z-10 flex items-center justify-center gap-0.5 sm:gap-1 w-full min-w-0 md:min-w-[68px] xl:min-w-[84px] px-1.5 min-[380px]:px-2 xl:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs md:text-[13px] font-extrabold whitespace-nowrap select-none transition-colors duration-150 min-h-[40px] cursor-pointer active:scale-95 ${
                  userMode === 'pro'
                    ? 'text-white font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Pro Mode: Capacity modeling, break-even curves, and full margin matrix"
                aria-label="Switch to Advanced Pro Mode"
              >
                <span className="text-xs leading-none">📊</span>
                <span className="hidden xs:inline tracking-tight">Pro</span>
              </button>
            </div>
          </div>

          {/* ============================================================ */}
          {/* ZONE 3: ADAPTIVE ACTION HUB */}
          {/* ============================================================ */}
          
          {/* --- A. Tablet & Desktop Actions (>= 768px) ---
              Hierarchy: STATUS (quiet, info-only) → PRIMARY (Rate Card) +
              SECONDARY (Quote) → OVERFLOW (Settings). Only ONE primary per bar
              so desk staff never hesitate. Status never competes with money actions. */}
          <div className="hidden md:flex items-center gap-1 lg:gap-1.5 shrink-0 flex-nowrap min-w-0 action-group" role="toolbar" aria-label="Salon actions: status, daily tools, settings">
            
            {/* 1. Account status — compact avatar, full email lives in tooltip/dropdown only */}
            {currentUser && syncStatus === 'error' ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-bold cursor-pointer shadow-sm min-h-[36px] whitespace-nowrap"
                title="Cloud sync issue. Click to inspect account."
              >
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
                <span className="hidden xl:inline">Sync Error</span>
                <span className="xl:hidden">Error</span>
              </button>
            ) : currentUser ? (
              /* Signed-in: initial + dot. No email text in bar — saves ~80px, stops truncation overlap. */
              <button
                type="button"
                onClick={onOpenAuth}
                className="group relative flex items-center gap-1.5 pl-1.5 pr-2 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-slate-300 text-xs font-medium cursor-pointer transition min-h-[36px] shrink-0 active:scale-95 whitespace-nowrap"
                title={`Signed in as ${currentUser.email}. Click to manage account.`}
              >
                {syncStatus === 'syncing' ? (
                  <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                    <RefreshCw className="w-3 h-3 animate-spin shrink-0" />
                    <span className="hidden xl:inline">Syncing…</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-black shrink-0">
                      {(currentUser.email?.[0] || 'U').toUpperCase()}
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#060b16]" />
                    </span>
                    <span className="hidden xl:inline max-w-[90px] truncate font-bold text-slate-200 group-hover:text-emerald-300">
                      {currentUser.email?.split('@')[0]}
                    </span>
                  </span>
                )}

                {/* Popover Cloud Account Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1rem)] p-3 bg-slate-900/98 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] pointer-events-none text-left">
                  <div className="font-bold text-white mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Cloud Sync Active</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Account:</span>
                      <span className="text-emerald-400 font-medium truncate max-w-[130px]">
                        {currentUser.email}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Status:</span>
                      <span className="text-emerald-400 font-medium">
                        {syncStatus === 'syncing' ? 'Syncing...' : 'Connected'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-800">
                      Manage account or sign out.
                    </div>
                  </div>
                </div>
              </button>
            ) : (
              /* Guest: compact icon + dot. Text only on xl so bar never crowds. */
              <button
                type="button"
                onClick={onOpenAuth}
                className="group relative flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/60 text-amber-200 text-xs font-bold transition min-h-[36px] active:scale-95 cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
                title="Salon data is saved locally on this device. Click to connect cloud sync."
                aria-label="Cloud sync not connected. Click to sign in."
              >
                <span className="relative shrink-0">
                  <CloudOff className="w-3.5 h-3.5 text-amber-400" />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border-2 border-[#060b16]" />
                </span>
                <span className="hidden xl:inline text-amber-300 font-bold">Sync</span>

                {/* Popover Audit Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] p-3.5 bg-slate-900/98 backdrop-blur-xl border border-amber-500/40 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] text-left pointer-events-none">
                  <div className="font-bold text-amber-300 mb-1.5 flex items-center gap-1.5">
                    <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Cloud Backup</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                    Your salon prices are saved <strong>locally in this browser</strong>. Sign in free to sync across your phones and laptops.
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-amber-300 font-bold flex items-center justify-between">
                    <span>Sign In & Sync</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                      Free
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* 2. Math status — L0 info-only. Quiet trust badge, never a competing CTA. */}
            {integrity && !integrity.isHealthy ? (
              <button
                type="button"
                onClick={() => alert(`Mathematical Invariant Warning:\n\n${integrity.errors.join('\n')}`)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-bold animate-pulse cursor-pointer shadow-sm min-h-[36px] shrink-0 whitespace-nowrap"
                title="Click to inspect calculation warnings"
              >
                <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="hidden xl:inline">Math Warning ({integrity.errors.length})</span>
                <span className="xl:hidden">Warning</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('formulas')}
                className="group relative flex items-center gap-1 px-2 py-1.5 rounded-xl bg-transparent hover:bg-slate-900 border border-transparent hover:border-slate-800 text-slate-400 hover:text-slate-200 text-xs cursor-pointer transition min-h-[36px] shrink-0 active:scale-95 shadow-none whitespace-nowrap"
                title={`Costing formulas verified for all ${verifiedServicesCount} services. Click to view.`}
                aria-label="Math Safe - 100% Verified"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="hidden xl:inline font-semibold transition text-xs">
                  Safe
                </span>

                {/* Popover Math Audit Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-slate-900/98 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] pointer-events-none text-left">
                  <div className="font-bold text-white mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Costing Engine: Safe</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Services Verified:</span>
                      <span className="text-emerald-400 font-medium">
                        {verifiedServicesCount} Services
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Loss Guard:</span>
                      <span className="text-emerald-400 font-medium">Active</span>
                    </div>
                    <div className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-800">
                      All margins verified against salon costs. Click to view formulas.
                    </div>
                  </div>
                </div>
              </button>
            )}

            {/* Divider: status (info-only) ends here, money actions begin */}
            <div className="action-group__divider" aria-hidden="true" />

            {/* L2 Secondary: Quick Quote — daily tool, never louder than Rate Card */}
            <button
              type="button"
              onClick={onToggleEstimator}
              aria-expanded={isEstimatorOpen}
              className={`action-secondary !min-h-[36px] !py-1.5 !px-2 xl:!px-3 !text-xs shrink-0 ${
                isEstimatorOpen
                  ? '!bg-indigo-600 !text-white !border-indigo-500'
                  : ''
              }`}
              title="Quick price quote (10-second estimator while client waits)"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Quick Quote</span>
              <span className="xl:hidden">Quote</span>
            </button>

            {/* L1 Primary: Customer Rate Card — the ONE solid CTA in this bar */}
            <button
              type="button"
              onClick={() => setActiveTab('menucard')}
              aria-current={activeTab === 'menucard' ? 'page' : undefined}
              className={`action-primary !min-h-[36px] !py-1.5 !px-2 xl:!px-3.5 !text-xs shrink-0 ${
                activeTab === 'menucard'
                  ? '!bg-white !text-slate-950 !border-white'
                  : ''
              }`}
              title="Client rate card — print / show at desk"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Rate Card</span>
              <span className="xl:hidden">Menu</span>
            </button>

            {/* Divider before overflow menu */}
            <div className="action-group__divider" aria-hidden="true" />

            {/* 5. Settings & Salon Controls Dropdown */}
            <div className="relative shrink-0" ref={settingsMenuRef}>
              <button
                type="button"
                onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                className={`flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-lg text-xs font-semibold transition min-h-[36px] cursor-pointer border active:scale-95 whitespace-nowrap ${
                  settingsMenuOpen
                    ? 'bg-slate-800 text-white border-indigo-500/50'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
                title="Salon settings & data"
                aria-label="Open salon settings and tools"
                aria-expanded={settingsMenuOpen}
                aria-haspopup="true"
              >
                <Settings className={`w-3.5 h-3.5 text-indigo-300 shrink-0 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-90' : ''}`} />
                <span className="hidden xl:inline">Settings</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-180 text-indigo-200' : ''}`} />
              </button>

              {/* Dropdown Menu Popover */}
              {settingsMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] bg-[#0d1528]/98 backdrop-blur-2xl border border-white/[0.07] rounded-2xl shadow-2xl shadow-black/80 py-2 z-[60] animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 border-b border-slate-800/80">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Salon Controls &amp; Data
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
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
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-200 shrink-0 group-hover:scale-105 transition">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-indigo-200 transition">
                          Salon Settings
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Rent, power bills, stations &amp; tax mode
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
                          Backup &amp; Restore
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Export JSON file or restore past data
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
                            <span className="text-[9px] text-emerald-400 px-1.5 py-0.2 rounded bg-emerald-950/60 border border-emerald-500/30">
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
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-200 shrink-0 group-hover:scale-105 transition">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-indigo-200 transition">
                          How Pricing Works
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          60-second salon pricing guide
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Logged in User Actions Footer */}
                  {currentUser && (
                    <div className="px-2 pt-2 mt-1 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      {onForceSync && (
                        <button
                          type="button"
                          onClick={() => {
                            onForceSync();
                            setSettingsMenuOpen(false);
                          }}
                          disabled={syncStatus === 'syncing'}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin text-amber-400' : 'text-sky-400'}`} />
                          <span>Sync Now</span>
                        </button>
                      )}

                      {onSignOut && (
                        <button
                          type="button"
                          onClick={() => {
                            onSignOut();
                            setSettingsMenuOpen(false);
                          }}
                          className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-[11px] font-bold transition cursor-pointer"
                          title="Sign Out"
                        >
                          <LogOut className="w-3 h-3 text-rose-400" />
                          <span>Sign Out</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* --- B. Mobile Actions Hub (< 768px) ---
              Account lives in the bottom bar + More drawer, so the header
              keeps only the drawer toggle to stop 320px crowding. */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            {/* Mobile Drawer Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="relative p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 active:scale-95 shadow-sm cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close salon tools menu' : 'Open salon tools menu'}
              title="More options & salon settings"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4 text-rose-400 transition-transform rotate-90" />
              ) : (
                <Menu className="w-4 h-4 text-amber-400" />
              )}
              {currentUser && !mobileMenuOpen && (
                <span
                  className={`absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ring-[#060b16] ${
                    syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' :
                    syncStatus === 'error' ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE NAVIGATION DRAWER & OFF-CANVAS SHEET (< 768px) */}
      {/* Detached fixed overlay to guarantee zero sticky-header layout jank */}
      {/* ============================================================ */}
      {mobileMenuOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 md:hidden overflow-hidden flex flex-col justify-start no-print">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/90 backdrop-blur-md transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer Slide-down Panel */}
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Salon tools menu"
            style={{ backgroundColor: '#060b16' }}
            className="relative z-10 w-full h-[100dvh] max-h-[100dvh] bg-[#060b16] border-b border-white/[0.06] shadow-2xl shadow-black flex flex-col pt-[env(safe-area-inset-top,0px)]"
          >
            {/* Drawer Header Bar */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06] shrink-0 bg-[#060b16]">
              <div className="flex items-center gap-2.5">
                <SalonLogo size={28} />
                <div>
                  <span className="font-semibold text-sm tracking-wide text-white">
                    {salonInfo.name || 'SHIV UNISEX SALON'}
                  </span>
                  <span className="text-[10px] text-slate-400 block -mt-0.5">
                    Salon Studio Pro • Controls & Workspaces
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition active:scale-95 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Close menu"
              >
                <X className="w-5 h-5 text-slate-300" />
              </button>
            </div>

            {/* Scrollable Content inside Drawer */}
            <div className="p-4 space-y-4 overflow-y-auto touch-scroll pb-28 flex-1 bg-[#060b16]">
              
              {/* 1. Cloud Account & Sync Status Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 shadow-md space-y-2.5">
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
                        className="p-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 transition cursor-pointer"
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-rose-500/40 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-sky-500/40 transition active:scale-95 cursor-pointer"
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 transition active:scale-95 col-span-2 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-300 shrink-0">
                      <HelpCircle className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">How Pricing Works</div>
                      <div className="text-[10px] text-slate-400 truncate">60-second plain English guide on costs & profit</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 3. Direct Workspaces Grid */}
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span>🌿</span>
                    <span className="truncate">{userMode === 'simple' ? 'Live Menu' : 'Dashboard'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('daily');
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'daily'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span>💰</span>
                    <span className="truncate">{userMode === 'simple' ? 'Daily Business' : 'Daily Business (POS)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('grow');
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'grow'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span>👑</span>
                    <span className="truncate">{userMode === 'simple' ? 'Grow & Team' : 'Grow & Team Hub'}</span>
                  </button>

                  {userMode === 'pro' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('services');
                        setMobileMenuOpen(false);
                      }}
                      className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        activeTab === 'services'
                          ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'staff'
                        ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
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
                      className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        activeTab === 'products'
                          ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'formulas'
                        ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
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
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeTab === 'menucard'
                        ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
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
                      <span>Math Safe ({verifiedServicesCount} Verified)</span>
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

          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
