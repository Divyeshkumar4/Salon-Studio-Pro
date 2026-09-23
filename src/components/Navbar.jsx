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
  PanelLeft,
  Search,
  LayoutDashboard,
  Wallet,
  Tag,
  Building2,
  Users,
  FlaskConical,
  Crown,
  Printer,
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
  onToggleSidebar,
  sidebarCollapsed = false,
  onOpenPalette,
  breadcrumb,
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
      style={{ backgroundColor: '#0c0a09' }}
      className="shrink-0 z-30 pt-[env(safe-area-inset-top,0px)] bg-[#0c0a09] md:bg-[#0c0a09]/95 md:backdrop-blur-xl border-b border-white/[0.06] text-slate-100 no-print transition-all w-full overflow-visible"
    >
      {/* Subtle professional top hairline */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-gold-500/40 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-2 min-[380px]:px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 md:h-14 gap-1.5 min-[380px]:gap-2 sm:gap-3 w-full flex-nowrap" style={{ minHeight: 'auto' }}>
          {/* Phase 1: sidebar collapse toggle (desktop only) */}
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] shell-transition shrink-0"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}
          {/* Phase 1: breadcrumb trail (desktop only) */}
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-1.5 text-[12px] shrink-0 min-w-0">
              <span className="text-slate-500 font-medium whitespace-nowrap">{breadcrumb.group}</span>
              <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" aria-hidden="true" />
              <span className="text-slate-200 font-semibold whitespace-nowrap">{breadcrumb.label}</span>
            </nav>
          )}

          {/* Phase 3: brand lives in Sidebar header on desktop — Navbar brand is
              mobile-only to stop collision with the centered search pill. */}
          <div className="flex md:hidden items-center gap-1 min-[380px]:gap-1.5 sm:gap-2.5 min-w-0 flex-1 basis-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-3 text-left cursor-pointer group border-none bg-transparent p-0 min-w-0 flex-1 transition active:scale-[0.98]"
              title="Salon Studio Pro — Return to Home Overview"
              aria-label="Salon Studio Pro Home Overview"
            >
              {/* Compact workspace branding — short name only, details live in drawer */}
              <div className="relative shrink-0 flex items-center justify-center">
                <SalonLogo size={26} />
              </div>
              <div className="min-w-0 flex-1 truncate">
                <span className="block font-semibold text-sm tracking-tight text-white whitespace-nowrap truncate min-w-0">
                  SHIV SALON
                </span>
              </div>
            </button>
          </div>

          {/* Phase 3: centered ⌘K pill — proper min/max so text never clips */}
          {onOpenPalette && (
            <div className="hidden md:flex flex-1 justify-center min-w-0">
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open command palette (Control K)"
                title="Search or jump to… (Ctrl/⌘ + K)"
                className="flex items-center gap-2 px-3 h-9 rounded-lg text-[12px] text-neutral-400 hover:text-neutral-200 shell-transition w-full max-w-[320px] mx-4"
                style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)' }}
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="text-neutral-500 flex-1 text-left truncate">Search or jump to…</span>
                <kbd className="text-[10px] font-bold text-neutral-400 rounded px-1.5 py-0.5 ml-auto shrink-0" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'rgba(255,255,255,0.04)' }}>
                  ⌘K
                </kbd>
              </button>
            </div>
          )}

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
                    ? 'bg-gold-500'
                    : 'bg-gold-500'
                }`}
              />

              {/* Simple Mode Button */}
              <button
                type="button"
                role="radio"
                aria-checked={userMode === 'simple'}
                onClick={() => setUserMode('simple')}
                className={`relative z-10 flex items-center justify-center gap-0.5 sm:gap-1 w-full min-w-0 md:min-w-[68px] xl:min-w-[84px] px-1.5 min-[380px]:px-2 xl:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs md:text-[13px] font-extrabold whitespace-nowrap select-none transition-colors duration-150 min-h-[36px] sm:min-h-[40px] cursor-pointer active:scale-95 ${
                  userMode === 'simple'
                    ? 'text-[#1a1408] font-black'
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
                className={`relative z-10 flex items-center justify-center gap-0.5 sm:gap-1 w-full min-w-0 md:min-w-[68px] xl:min-w-[84px] px-1.5 min-[380px]:px-2 xl:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs md:text-[13px] font-extrabold whitespace-nowrap select-none transition-colors duration-150 min-h-[36px] sm:min-h-[40px] cursor-pointer active:scale-95 ${
                  userMode === 'pro'
                    ? 'text-[#1a1408] font-black'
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
              /* Phase 3: compact 28px avatar — no truncated email pill. */
              <button
                type="button"
                onClick={onOpenAuth}
                aria-label={syncStatus === 'syncing' ? 'Cloud syncing — open account' : `Signed in — open account`}
                className="group relative flex items-center justify-center w-9 h-9 rounded-full shell-transition shrink-0 text-xs font-black"
                style={{ backgroundColor: 'rgba(61,163,113,0.12)', border: '1px solid var(--border-subtle)', color: '#6ee7b7' }}
                title={`Signed in as ${currentUser.email}. Click to manage account.`}
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <span aria-hidden="true">{(currentUser.email?.[0] || 'U').toUpperCase()}</span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0 -right-0 w-2.5 h-2.5 rounded-full ${syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}
                  style={{ boxShadow: '0 0 0 2px #0c0a09' }}
                />
              </button>
            ) : (
              /* Guest: compact icon + dot. Text only on xl so bar never crowds. */
              <button
                type="button"
                onClick={onOpenAuth}
                className="group relative flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 hover:border-gold-500/60 text-gold-200 text-xs font-bold transition min-h-[36px] active:scale-95 cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
                title="Salon data is saved locally on this device. Click to connect cloud sync."
                aria-label="Cloud sync not connected. Click to sign in."
              >
                <span className="relative shrink-0">
                  <CloudOff className="w-3.5 h-3.5 text-gold-300" />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border-2 border-[#0c0a09]" />
                </span>
                <span className="hidden xl:inline text-gold-200 font-bold">Sync</span>

                {/* Popover Audit Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] p-3.5 bg-slate-900/98 backdrop-blur-xl border border-gold-500/40 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] text-left pointer-events-none">
                  <div className="font-bold text-gold-200 mb-1.5 flex items-center gap-1.5">
                    <CloudOff className="w-4 h-4 text-gold-300 shrink-0" />
                    <span>Cloud Backup</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                    Your salon prices are saved <strong>locally in this browser</strong>. Sign in free to sync across your phones and laptops.
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-gold-200 font-bold flex items-center justify-between">
                    <span>Sign In & Sync</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-400 text-[#1a1408] font-black">
                      Free
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* Phase 2: unified status — critical warning stays visible, healthy
                Safe lives inside Settings dropdown to declutter the rail. */}
            {integrity && !integrity.isHealthy && (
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
            )}

            {/* Phase 2: ghost utilities — solid gold reserved for in-canvas primary */}
            <button
              type="button"
              onClick={onToggleEstimator}
              aria-expanded={isEstimatorOpen}
              className="flex items-center gap-1.5 min-h-[36px] py-1.5 px-2 xl:px-3 text-xs font-semibold rounded-lg shrink-0 shell-transition text-neutral-300 hover:text-white hover:bg-white/5"
              style={{ border: '1px solid var(--border-subtle)', backgroundColor: isEstimatorOpen ? 'rgba(212,168,83,0.12)' : 'transparent' }}
              title="Quick price quote (10-second estimator while client waits)"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Quick Quote</span>
              <span className="xl:hidden">Quote</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('menucard')}
              aria-current={activeTab === 'menucard' ? 'page' : undefined}
              className="flex items-center gap-1.5 min-h-[36px] py-1.5 px-2 xl:px-3.5 text-xs font-semibold rounded-lg shrink-0 shell-transition text-neutral-300 hover:text-white hover:bg-white/5"
              style={{ border: '1px solid var(--border-subtle)', backgroundColor: activeTab === 'menucard' ? 'rgba(255,255,255,0.08)' : 'transparent' }}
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
                    ? 'bg-slate-800 text-white border-gold-500/50'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
                title="Salon settings & data"
                aria-label="Open salon settings and tools"
                aria-expanded={settingsMenuOpen}
                aria-haspopup="true"
              >
                <Settings className={`w-3.5 h-3.5 text-gold-300 shrink-0 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-90' : ''}`} />
                <span className="hidden xl:inline">Settings</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform duration-200 ${settingsMenuOpen ? 'rotate-180 text-gold-200' : ''}`} />
              </button>

              {/* Dropdown Menu Popover */}
              {settingsMenuOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{ backgroundColor: 'var(--surface-overlay-hex)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.65)' }}
                >
                  <div className="px-3.5 py-2 border-b border-slate-800/80">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                      Salon Controls &amp; Data
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate">
                      {salonInfo.name || 'Shiv Unisex Salon'} • Admin
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>
                        {integrity && !integrity.isHealthy
                          ? `Math needs review (${integrity.errors.length})`
                          : `Math Safe • ${verifiedServicesCount} verified`}
                      </span>
                      <span aria-hidden="true" className="text-neutral-600">•</span>
                      <span className="truncate">{currentUser?.email || 'Local save'}</span>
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
                      <div className="w-8 h-8 rounded-xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-200 shrink-0 group-hover:scale-105 transition">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-gold-200 transition">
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
                      <div className="w-8 h-8 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-300 shrink-0 group-hover:scale-105 transition">
                        <DownloadCloud className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-gold-200 transition">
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
                          : 'bg-gold-500/10 border-gold-500/20 text-gold-300'
                      }`}>
                        {currentUser ? <User className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-white transition flex items-center justify-between">
                          <span>{currentUser ? 'Cloud Account' : 'Cloud Sync Login'}</span>
                          {currentUser && (
                            <span className="text-[9px] text-emerald-300 px-1.5 py-0.2 rounded bg-emerald-950/60 border border-emerald-500/30">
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
                      <div className="w-8 h-8 rounded-xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-200 shrink-0 group-hover:scale-105 transition">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-gold-200 transition">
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
                          <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin text-gold-300' : 'text-gold-300'}`} />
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
              Single avatar opens the Account + Workspaces drawer. Bottom dock
              owns Quote/More — no duplicate text buttons up here. */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-haspopup="dialog"
              aria-controls="mobile-nav-drawer"
              className="relative flex items-center justify-center min-h-[44px] min-w-[44px] shrink-0 active:scale-95 cursor-pointer"
              aria-label={currentUser ? `Open account and workspaces menu (signed in as ${currentUser.email})` : 'Open account and workspaces menu'}
              title="Account, tools & workspaces"
            >
              <span
                className="relative flex items-center justify-center w-8 h-8 rounded-full text-xs font-black"
                style={{ backgroundColor: currentUser ? 'rgba(61,163,113,0.12)' : 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: currentUser ? '#6ee7b7' : '#a8a29e' }}
                aria-hidden="true"
              >
                {currentUser ? (currentUser.email?.[0] || 'U').toUpperCase() : <User className="w-4 h-4" />}
              </span>
              {currentUser && (
                <span
                  className={`absolute bottom-1 right-1 w-2 h-2 rounded-full ${
                    syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' :
                    syncStatus === 'error' ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'
                  }`}
                  style={{ boxShadow: '0 0 0 2px #0c0a09' }}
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
            style={{ backgroundColor: '#0c0a09' }}
            className="relative z-10 w-full h-[100dvh] max-h-[100dvh] bg-[#0c0a09] border-b border-white/[0.06] shadow-2xl shadow-black flex flex-col pt-[env(safe-area-inset-top,0px)]"
          >
            {/* Drawer Header Bar */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06] shrink-0 bg-[#0c0a09]">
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
            <div className="p-4 space-y-4 overflow-y-auto touch-scroll pb-28 flex-1 bg-[#0c0a09]">
              
              {/* 1. Cloud Account & Sync Status Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 shadow-md space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      currentUser ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gold-500/15 text-gold-300'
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
                      'bg-gold-500/20 text-gold-200 border-gold-500/40'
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
                      className="px-3 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-black text-xs transition shadow-md shadow-black/50 cursor-pointer active:scale-95"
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
                      <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin text-gold-300' : 'text-gold-300'}`} />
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
                      <Settings className="w-3 h-3 text-gold-300" />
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
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2 px-1">
                  Quick Tools
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {/* Quick Estimator Button */}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleEstimator();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-gold-500/30 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-gold-500/30 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-gold-500/30 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-300 shrink-0">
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
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-left hover:border-gold-500/40 transition active:scale-95 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-300 shrink-0">
                      <DownloadCloud className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">Backup Data</div>
                      <div className="text-[9px] text-slate-400 truncate">Export / Restore</div>
                    </div>
                  </button>

                  {/* How Pricing Works — subtle ghost row under the 2x2 grid */}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenHowItWorks();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold text-neutral-500 hover:text-neutral-200 hover:bg-white/[0.04] transition col-span-2 cursor-pointer min-h-[40px]"
                  >
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>How pricing works — 60-second guide</span>
                  </button>
                </div>
              </div>

              {/* 3. All Workspaces — iOS inset grouped list (matches desktop sidebar) */}
              <div className="pt-2 border-t border-slate-800/80">
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2 px-1">
                  All Workspaces
                </div>
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl divide-y divide-white/[0.06] overflow-hidden" role="list" aria-label="All salon workspaces">
                  {[
                    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
                    { id: 'daily', label: 'Daily Business (POS)', Icon: Wallet },
                    { id: 'services', label: 'Services', Icon: Tag },
                    { id: 'expenses', label: 'Expenses', Icon: Building2 },
                    { id: 'staff', label: 'Staff', Icon: Users },
                    { id: 'products', label: 'Products', Icon: FlaskConical },
                    { id: 'grow', label: 'Grow & Team', Icon: Crown },
                    { id: 'menucard', label: 'Menu Card', Icon: Printer },
                    { id: 'formulas', label: 'Formulas', Icon: Calculator },
                    { id: 'tools', label: 'Business Tools', Icon: Sparkles },
                  ].map(({ id, label, Icon }) => {
                    const selected = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setActiveTab(id);
                          setMobileMenuOpen(false);
                        }}
                        aria-current={selected ? 'page' : undefined}
                        className={`w-full h-12 px-4 flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer min-h-[48px] ${selected ? 'bg-gold-500/10' : 'hover:bg-white/[0.04] active:bg-white/[0.06]'}`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${selected ? 'text-gold-200' : 'text-neutral-500'}`} aria-hidden="true" />
                          <span className={`text-sm truncate ${selected ? 'font-semibold text-white' : 'font-medium text-neutral-200'}`}>{label}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
                      </button>
                    );
                  })}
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
                    className="flex items-center gap-1.5 text-gold-200 hover:text-gold-100 font-semibold cursor-pointer transition"
                    title="Click to sign in and sync to cloud"
                  >
                    <CloudOff className="w-3.5 h-3.5 text-gold-300 shrink-0" />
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
