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
  Sun,
  Moon,
  Keyboard,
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
  theme = 'dark',
  onToggleTheme,
  onOpenShortcuts,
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

  const verifiedServicesCount = integrity?.verifiedServicesCount || salonData?.services?.length || 74;

  return (
    <header
      className="app-topbar shrink-0 z-30 border-b border-[var(--border-subtle)] text-[var(--text-primary)] no-print transition-colors duration-200 w-full max-w-full overflow-visible"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      {/* Subtle professional top hairline — champagne light seam */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-gold-400/35 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[52px] md:h-14 gap-1.5 min-[380px]:gap-2 sm:gap-3 w-full flex-nowrap" style={{ minHeight: 'auto' }}>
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
              <div className="relative shrink-0 flex items-center justify-center rounded-lg overflow-hidden">
                <SalonLogo size={32} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-semibold tracking-tight truncate max-w-[140px] text-white whitespace-nowrap min-w-0">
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
                title="Search salon services, tools, or jump to any view… (Ctrl/⌘ + K)"
                className="flex items-center gap-2 px-3 h-9 rounded-xl text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] shell-transition w-full max-w-[340px] mx-4 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)' }}
              >
                <Search className="w-3.5 h-3.5 text-gold-400 shrink-0" aria-hidden="true" />
                <span className="text-[var(--text-muted)] flex-1 text-left truncate">Search services, tools, or jump to…</span>
                <kbd className="pro-kbd text-[10px] ml-auto shrink-0">
                  ⌘K
                </kbd>
              </button>
            </div>
          )}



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
                title="Cloud synchronization error. Click to inspect account connection."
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
                style={{ backgroundColor: 'rgba(61,163,113,0.12)', border: '1px solid var(--border-subtle)', color: theme === 'light' ? '#047857' : '#6ee7b7' }}
                title={`Signed in as ${currentUser.email}. Click to view account & sync settings.`}
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <span aria-hidden="true">{(currentUser.email?.[0] || 'U').toUpperCase()}</span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0 -right-0 w-2.5 h-2.5 rounded-full ${syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}
                  style={{ boxShadow: '0 0 0 2px var(--bg-surface-1)' }}
                />
              </button>
            ) : (
              /* Guest: compact icon + dot. Text only on xl so bar never crowds. */
              <button
                type="button"
                onClick={onOpenAuth}
                className="group relative flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 hover:border-gold-500/60 text-gold-200 text-xs font-bold transition min-h-[36px] active:scale-95 cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
                title="Salon data is saved locally on this browser. Click to connect cloud synchronization."
                aria-label="Cloud sync not connected. Click to sign in."
              >
                <span className="relative shrink-0">
                  <CloudOff className="w-3.5 h-3.5 text-gold-300" />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border-2 border-[#08090c]" />
                </span>
                <span className="hidden xl:inline text-gold-200 font-bold">Sync</span>

                {/* Popover Audit Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] p-3.5 bg-slate-900/98 backdrop-blur-xl border border-gold-500/40 rounded-2xl shadow-2xl text-slate-200 text-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] text-left pointer-events-none">
                  <div className="font-bold text-gold-200 mb-1.5 flex items-center gap-1.5">
                    <CloudOff className="w-4 h-4 text-gold-300 shrink-0" />
                    <span>Cloud Sync & Multi-Device Access</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                    Your salon catalog and pricing data are currently saved <strong>locally in this browser</strong>. Connect your free account to sync securely across all your salon tablets, phones, and computers.
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-gold-200 font-bold flex items-center justify-between">
                    <span>Connect Cloud Account</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-400 text-[#08090c] font-black">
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
                title="Mathematical Invariant Notice: Calculation engine detected an inconsistency. Click to review."
              >
                <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="hidden xl:inline">Costing Notice ({integrity.errors.length})</span>
                <span className="xl:hidden">Notice</span>
              </button>
            )}

            {/* Phase 2: ghost utilities — solid gold reserved for in-canvas primary */}
            <button
              type="button"
              onClick={onToggleEstimator}
              aria-expanded={isEstimatorOpen}
              className="flex items-center gap-1.5 min-h-[36px] py-1.5 px-2.5 xl:px-3 text-xs font-semibold rounded-[10px] shrink-0 shell-transition text-neutral-300 hover:text-white hover:bg-white/[0.07]"
              style={{ backgroundColor: isEstimatorOpen ? 'rgba(229,184,66,0.12)' : undefined, color: isEstimatorOpen ? '#f7db91' : undefined }}
              title="Instant Chair-Side Quote — Generate a profitable pricing estimate for custom styling in 10 seconds"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Quick Quote</span>
              <span className="xl:hidden">Quote</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('menucard')}
              aria-current={activeTab === 'menucard' ? 'page' : undefined}
              className="flex items-center gap-1.5 min-h-[36px] py-1.5 px-2.5 xl:px-3 text-xs font-semibold rounded-[10px] shrink-0 shell-transition text-neutral-300 hover:text-white hover:bg-white/[0.07]"
              style={{ backgroundColor: activeTab === 'menucard' ? 'rgba(255,255,255,0.09)' : undefined, color: activeTab === 'menucard' ? '#ffffff' : undefined }}
              title="Client Rate Card — Elegant, printable service menu for reception and client consultation"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Rate Card</span>
              <span className="xl:hidden">Menu</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-center w-9 h-9 rounded-[10px] text-slate-400 hover:text-white hover:bg-white/[0.07] border border-white/[0.07] shell-transition shrink-0 cursor-pointer active:scale-95"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode (Press T)`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                className="hidden lg:flex items-center justify-center w-9 h-9 rounded-[10px] text-slate-400 hover:text-white hover:bg-white/[0.07] border border-white/[0.07] shell-transition shrink-0 cursor-pointer active:scale-95"
                aria-label="Keyboard shortcuts"
                title="Keyboard Shortcuts Cheatsheet (Press ?)"
              >
                <Keyboard className="w-4 h-4 text-slate-400 hover:text-gold-300" />
              </button>
            )}

            {/* Divider before overflow menu */}
            <div className="action-group__divider" aria-hidden="true" />

            {/* 5. Settings & Salon Controls Dropdown */}
            <div className="relative shrink-0" ref={settingsMenuRef}>
              <button
                type="button"
                onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                className={`flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-[10px] text-xs font-semibold transition min-h-[36px] cursor-pointer border active:scale-95 whitespace-nowrap ${
                  settingsMenuOpen
                    ? 'bg-white/[0.08] text-white border-white/[0.14]'
                    : 'text-slate-200 border-white/[0.07] hover:bg-white/5 hover:border-white/[0.12]'
                }`}
                title="Salon settings, operating parameters & data backup"
                aria-label="Open salon administration settings and tools"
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
                  className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1rem)] bg-[var(--bg-surface-1)] backdrop-blur-2xl border border-[var(--border-strong)] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{ boxShadow: 'var(--shadow-card), 0 20px 48px -12px rgba(0,0,0,0.5)' }}
                >
                  <div className="px-3.5 py-2 border-b border-[var(--border-subtle)]">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                      Salon Administration &amp; Configuration
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] truncate">
                      {salonInfo.name || 'Shiv Unisex Salon'} • Administrator Workspace
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>
                        {integrity && !integrity.isHealthy
                           ? `Costing engine needs review (${integrity.errors.length})`
                           : `Costing Engine Verified • ${verifiedServicesCount} services`}
                      </span>
                      <span aria-hidden="true" className="text-neutral-600">•</span>
                      <span className="truncate">{currentUser?.email || 'Local offline storage'}</span>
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
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/[0.06] light:hover:bg-slate-100 text-[var(--text-secondary)] transition-all cursor-pointer group"
                    >
                      <div className="w-8 h-8 bg-[var(--brand-soft)] border border-[var(--brand-line)] text-gold-400 rounded-lg p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-gold-300 transition">
                          Salon Configuration
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          Operating hours, chair capacity, target margins &amp; GST preferences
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
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/[0.06] light:hover:bg-slate-100 text-[var(--text-secondary)] transition-all cursor-pointer group"
                    >
                      <div className="w-8 h-8 bg-[var(--brand-soft)] border border-[var(--brand-line)] text-gold-400 rounded-lg p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <DownloadCloud className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-gold-300 transition">
                          Backup &amp; Restore
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          Export offline JSON file or restore previous salon records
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
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/[0.06] light:hover:bg-slate-100 text-[var(--text-secondary)] transition-all cursor-pointer group"
                    >
                      <div className="w-8 h-8 bg-[var(--brand-soft)] border border-[var(--brand-line)] text-gold-400 rounded-lg p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        {currentUser ? <User className="w-4 h-4" /> : <Cloud className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-white transition flex items-center justify-between">
                          <span>{currentUser ? 'Cloud Account' : 'Cloud Sync Login'}</span>
                          {currentUser && (
                            <span className="text-[9px] text-emerald-300 px-1.5 py-0.2 rounded bg-emerald-950/60 border border-emerald-500/30">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          {currentUser ? currentUser.email : 'Synchronize your salon data seamlessly across all devices'}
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
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/[0.06] light:hover:bg-slate-100 text-[var(--text-secondary)] transition-all cursor-pointer group"
                    >
                      <div className="w-8 h-8 bg-[var(--brand-soft)] border border-[var(--brand-line)] text-gold-400 rounded-lg p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-gold-300 transition">
                          Pricing Methodology
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          Interactive 60-second guide to salon unit economics
                        </div>
                      </div>
                    </button>

                    {onOpenShortcuts && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenShortcuts();
                          setSettingsMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/[0.06] light:hover:bg-slate-100 text-[var(--text-secondary)] transition-all cursor-pointer group"
                      >
                        <div className="w-8 h-8 bg-[var(--brand-soft)] border border-[var(--brand-line)] text-gold-400 rounded-lg p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                          <Keyboard className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-gold-300 transition flex items-center justify-between">
                            <span>Keyboard Shortcuts</span>
                            <kbd className="pro-kbd text-[10px]">?</kbd>
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">
                            Linear-style keyboard velocity and navigation shortcuts
                          </div>
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between px-3 py-2 border-t border-[var(--border-subtle)] mt-1 text-xs">
                    <span className="text-[var(--text-muted)] font-medium">Appearance</span>
                    <button
                      type="button"
                      onClick={onToggleTheme}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] hover:bg-white/[0.12] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold cursor-pointer"
                    >
                      {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
                      <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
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
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.12] text-slate-100 text-[11px] font-medium transition disabled:opacity-50"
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
                          className="flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-[11px] font-medium transition cursor-pointer"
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
              Single avatar opens the Account + Workspaces drawer. Dedicated theme switcher. */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-center w-9 h-9 rounded-full text-slate-400 hover:text-[var(--text-primary)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] shell-transition shrink-0 cursor-pointer active:scale-95"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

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
                className="relative flex items-center justify-center w-7 h-7 rounded-full text-xs font-black touch-manipulation"
                style={{ backgroundColor: currentUser ? 'rgba(61,163,113,0.12)' : 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: currentUser ? (theme === 'light' ? '#047857' : '#6ee7b7') : (theme === 'light' ? '#475569' : '#cbd5e1') }}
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
                  style={{ boxShadow: '0 0 0 2px var(--bg-surface-1)' }}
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
        <div className="fixed inset-0 z-50 md:hidden overflow-hidden flex flex-col justify-end no-print">
          {/* Backdrop Overlay — absolute inside the z-50 sheet root so it
              always sits under the panel (z-10) and over the dock (z-30) */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-drawer-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* More Workspaces Drawer — native iOS grouped-inset bottom sheet */}
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Salon tools menu"
            style={{ backgroundColor: 'var(--bg-surface-1)' }}
            className="relative z-10 inset-x-0 bottom-0 w-full max-h-[88vh] max-h-[88dvh] bg-[var(--bg-surface-1)] border-t border-[var(--border-strong)] rounded-t-3xl overflow-y-auto overscroll-contain p-4 shadow-2xl pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] flex flex-col animate-in slide-in-from-bottom duration-200 [-webkit-overflow-scrolling:touch] no-scrollbar"
          >
            {/* Single Apple grab pill */}
            <div className="w-9 h-1 rounded-full bg-slate-500/30 mx-auto my-2.5 shrink-0" aria-hidden="true" />
            {/* Drawer Header — salon identity + Close */}
            <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <SalonLogo size={28} />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-sm tracking-tight text-[var(--text-primary)] truncate block">
                    {salonInfo.name || 'SHIV UNISEX SALON'}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] block truncate">
                    Salon Studio Pro • Operations &amp; Configuration
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="p-2 rounded-full bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition active:scale-95 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 touch-manipulation"
                  aria-label="Toggle theme"
                  title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition active:scale-95 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 touch-manipulation"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Content inside Drawer */}
            <div className="space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0 no-scrollbar">
              
              {/* 1. Account & Cloud Sync Card — compact horizontal row */}
              <div className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-black ${
                    currentUser ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-white/[0.05] text-neutral-300 border border-white/[0.08]'
                  }`} aria-hidden="true">
                    {currentUser ? (currentUser.email?.[0] || 'U').toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">
                      {currentUser ? currentUser.email : 'Cloud Sync & Multi-Device Access'}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentUser ? (syncStatus === 'error' ? 'bg-rose-400' : syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400') : 'bg-neutral-500'}`} aria-hidden="true" />
                      <span className={`text-[10px] font-medium ${currentUser ? 'text-emerald-300' : 'text-neutral-400'}`}>
                        {currentUser ? (syncStatus === 'syncing' ? 'Synchronizing…' : syncStatus === 'error' ? 'Sync error — tap to inspect' : 'All changes synchronized') : 'Local offline mode • Sign in to sync'}
                      </span>
                    </div>
                  </div>
                  {currentUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (onForceSync) onForceSync();
                      }}
                      disabled={syncStatus === 'syncing'}
                      className="shrink-0 px-2.5 h-8 rounded-lg bg-transparent border border-white/[0.10] text-neutral-200 text-[11px] font-semibold hover:bg-white/[0.05] active:scale-95 transition disabled:opacity-50 touch-manipulation flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Sync Now</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuth();
                        setMobileMenuOpen(false);
                      }}
                      className="shrink-0 px-3 h-8 rounded-lg bg-amber-400 text-slate-950 font-semibold text-[11px] active:scale-95 transition touch-manipulation"
                    >
                      Sign In
                    </button>
                  )}
                </div>

                {currentUser && (
                  <div className="flex items-center gap-2 pt-2 mt-2 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuth();
                        setMobileMenuOpen(false);
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 h-9 px-2 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] text-neutral-200 text-[11px] font-semibold transition touch-manipulation"
                    >
                      <Settings className="w-3 h-3 text-amber-400/70" aria-hidden="true" />
                      <span>Account Settings</span>
                    </button>

                    {onSignOut && (
                      <button
                        type="button"
                        onClick={() => {
                          onSignOut();
                          setMobileMenuOpen(false);
                        }}
                        className="h-9 px-3 rounded-lg bg-transparent border border-white/[0.06] text-neutral-400 hover:text-rose-300 text-[11px] font-semibold transition cursor-pointer touch-manipulation flex items-center gap-1"
                        title="Sign Out"
                        aria-label="Sign out"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Quick Utilities (2x2 Grid) */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2 px-1">
                  Quick Tools
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {/* Quick Quote tile */}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleEstimator();
                      setMobileMenuOpen(false);
                    }}
                    className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl flex flex-col gap-1 text-left hover:bg-white/[0.05] active:scale-[0.98] transition cursor-pointer touch-manipulation min-h-[48px]"
                  >
                    <Calculator className="w-4 h-4 text-amber-400/70 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-white truncate">Quick Quote</span>
                    <span className="text-[10px] text-neutral-400 truncate">10-sec chair estimate</span>
                  </button>

                  {/* Rate Card tile */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('menucard');
                      setMobileMenuOpen(false);
                    }}
                    className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl flex flex-col gap-1 text-left hover:bg-white/[0.05] active:scale-[0.98] transition cursor-pointer touch-manipulation min-h-[48px]"
                  >
                    <FileText className="w-4 h-4 text-amber-400/70 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-white truncate">Rate Card</span>
                    <span className="text-[10px] text-neutral-400 truncate">Printable client menu</span>
                  </button>

                  {/* Salon Settings tile */}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenSettings();
                      setMobileMenuOpen(false);
                    }}
                    className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl flex flex-col gap-1 text-left hover:bg-white/[0.05] active:scale-[0.98] transition cursor-pointer touch-manipulation min-h-[48px]"
                  >
                    <Settings className="w-4 h-4 text-amber-400/70 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-white truncate">Salon Settings</span>
                    <span className="text-[10px] text-neutral-400 truncate">Stations, hours &amp; tax</span>
                  </button>

                  {/* Backup Data tile */}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenBackup();
                      setMobileMenuOpen(false);
                    }}
                    className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl flex flex-col gap-1 text-left hover:bg-white/[0.05] active:scale-[0.98] transition cursor-pointer touch-manipulation min-h-[48px]"
                  >
                    <DownloadCloud className="w-4 h-4 text-amber-400/70 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-white truncate">Backup &amp; Restore</span>
                    <span className="text-[10px] text-neutral-400 truncate">Export or restore data</span>
                  </button>

                  {/* How Pricing Works — subtle ghost row under the 2x2 grid */}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenHowItWorks();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] transition col-span-2 cursor-pointer min-h-[40px]"
                  >
                    <HelpCircle className="w-3.5 h-3.5 shrink-0 text-amber-400/70" aria-hidden="true" />
                    <span>How pricing works — 60-second interactive guide</span>
                  </button>
                </div>
              </div>

              {/* 3. All Workspaces — iOS inset group (unified, desktop naming) */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2 px-1">
                  Salon Workspaces
                </div>
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl divide-y divide-white/[0.06] overflow-hidden" role="list" aria-label="All salon workspaces">
                  {[
                    { id: 'overview', label: 'Executive Dashboard', Icon: LayoutDashboard },
                    { id: 'daily', label: 'Daily Business & POS', Icon: Wallet },
                    { id: 'services', label: 'Service Menu & Pricing', Icon: Tag },
                    { id: 'expenses', label: 'Operating Expenses', Icon: Building2 },
                    { id: 'staff', label: 'Stylist Compensation', Icon: Users },
                    { id: 'products', label: 'Chemical & Consumables', Icon: FlaskConical },
                    { id: 'grow', label: 'Client Retention & Team', Icon: Crown },
                    { id: 'menucard', label: 'Client Rate Card', Icon: Printer },
                    { id: 'formulas', label: 'Financial Proofs & Formulas', Icon: Calculator },
                    { id: 'tools', label: 'Business Growth Tools', Icon: Sparkles },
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
                        className={`w-full h-11 px-3.5 flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer touch-manipulation ${selected ? 'bg-amber-400/[0.08]' : 'hover:bg-white/[0.04] active:bg-white/[0.06]'}`}
                      >
                        <span className="flex items-center gap-3 min-w-0 flex-1">
                          <Icon className="w-4 h-4 shrink-0 text-amber-400/70" aria-hidden="true" />
                          <span className="text-sm font-medium text-neutral-200 truncate">{label}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-neutral-600 shrink-0" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. System Status Row — icon + word, never color alone */}
              <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px] text-neutral-400">
                {currentUser ? (
                  <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Cloud Synchronized</span>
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
                    <span>Local Offline Mode • Tap to sync</span>
                  </button>
                )}

                {integrity && (
                  integrity.isHealthy ? (
                    <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Costing Verified ({verifiedServicesCount} Services)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-rose-400 font-bold">
                      <AlertOctagon className="w-3.5 h-3.5" />
                      <span>Costing Notice ({integrity.errors.length})</span>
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
