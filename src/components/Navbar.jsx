import React, { useEffect, useRef, useState } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Calculator,
  Sun,
  Moon,
  Menu,
  X,
  Settings,
  DatabaseBackup,
  BookOpen,
  Keyboard,
  Cloud,
  CheckCircle2,
  RefreshCw,
  LogOut,
  AlertTriangle,
  ChevronDown,
  HardDrive,
} from 'lucide-react';
import SalonLogo from './SalonLogo.jsx';
import WorkspaceOverlay from './kit/WorkspaceOverlay';
import {
  DESTINATIONS,
  getDestinationMeta,
  resolveDestination,
} from '../navigation/destinations.js';
import { useToast } from './Toast.jsx';

export default function Navbar({
  sample,
  salonData,
  activeTab,
  setActiveTab,
  onOpenSettings,
  onOpenBackup,
  onOpenHowItWorks,
  onToggleEstimator,
  isEstimatorOpen,
  integrity,
  currentUser,
  syncStatus,
  storageFull,
  onOpenAuth,
  mobileMenuOpen,
  onToggleMobileMenu,
  onForceSync,
  onSignOut,
  onToggleSidebar,
  sidebarCollapsed,
  onOpenPalette,
  theme,
  onToggleTheme,
  onOpenShortcuts,
}) {
  const { warning: toastWarning } = useToast();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);

  const destId = resolveDestination(activeTab);
  const destMeta = getDestinationMeta(destId);
  const salonName = salonData?.salonInfo?.name || 'Salon Studio Pro';
  const isLight = theme === 'light';

  useEffect(() => {
    if (!mobileMenuOpen || !window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 48rem)');
    const closeOnDesktop = () => { if (desktop.matches) onToggleMobileMenu?.(false); };
    closeOnDesktop();
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [mobileMenuOpen, onToggleMobileMenu]);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountMenuOpen]);

  const syncLabel = storageFull
    ? 'Device save failed'
    : !currentUser
    ? (sample ? 'Sign in' : 'On this device')
    : syncStatus === 'syncing'
    ? 'Syncing'
    : syncStatus === 'error'
    ? 'Sync paused'
    : 'Cloud synced';

  const SyncIcon = storageFull
    ? AlertTriangle
    : !currentUser
    ? HardDrive
    : syncStatus === 'syncing'
    ? RefreshCw
    : syncStatus === 'error'
    ? AlertTriangle
    : CheckCircle2;

  return (
    <>
      <header className="app-topbar h-[var(--header-height)] px-3 md:px-5 flex items-center justify-between gap-2 shrink-0 no-print">
        {/* Left: Sidebar toggle + Breadcrumb (desktop) OR Compact Brand + Destination (mobile) */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>

          <div className="flex items-center gap-2 min-w-0 md:hidden">
            <SalonLogo size={30} />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
                {destMeta.label}
              </div>
              <div className="text-xs text-[var(--text-muted)] truncate leading-tight">
                {salonName}
              </div>
            </div>
          </div>

          <nav
            aria-label="Breadcrumb"
            className="hidden md:flex items-center gap-2 text-sm min-w-0"
          >
            <span className="text-[var(--text-secondary)] font-medium truncate max-w-[180px]">
              {salonName}
            </span>
            <span className="text-[var(--text-muted)]" aria-hidden="true">
              /
            </span>
            <span className="text-[var(--text-primary)] font-semibold truncate">
              {destMeta.label}
            </span>
          </nav>
        </div>

        {/* Desktop controls */}
        <div className="hidden md:flex items-center gap-1.5 lg:gap-2 shrink-0">
          {integrity && !integrity.isHealthy && (
            <button
              type="button"
              onClick={() =>
                toastWarning(
                  integrity.errors?.[0] ||
                    'One or more service numbers need review in Settings or Menu.'
                )
              }
              className="min-h-[36px] px-2.5 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-line)] text-[var(--warning)] text-xs font-medium inline-flex items-center gap-1.5 focus-ring cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span className="hidden lg:inline">Review math</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Search workspace"
            className="min-h-[36px] px-2.5 lg:px-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-2 focus-ring cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="hidden xl:inline">Search</span>
            <kbd className="pro-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={syncLabel}
            className="min-h-[36px] px-2.5 lg:px-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 focus-ring cursor-pointer"
            title={sample ? 'Sign in to your account' : currentUser?.email ? `Signed in as ${currentUser.email}` : 'Device backup & optional cloud sync'}
          >
            <SyncIcon
              className={`w-3.5 h-3.5 shrink-0 ${
                storageFull ? 'text-[var(--warning)]'
                  : syncStatus === 'syncing'
                  ? 'animate-spin text-[var(--brand-text)]'
                  : currentUser && syncStatus !== 'error'
                  ? 'text-[var(--success)]'
                  : syncStatus === 'error'
                  ? 'text-[var(--warning)]'
                  : 'text-[var(--text-muted)]'
              }`}
              strokeWidth={1.75}
            />
            <span className="hidden lg:inline">{syncLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleEstimator}
            aria-pressed={Boolean(isEstimatorOpen)}
            aria-label="Quick Quote"
            className={`min-h-[36px] px-2.5 lg:px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 focus-ring cursor-pointer transition-colors duration-150 ${
              isEstimatorOpen
                ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="hidden lg:inline">Quick Quote</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Dark mode (T)' : 'Light mode (T)'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring cursor-pointer"
          >
            {isLight ? (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>

          <div className="relative" ref={menuContainerRef}>
            <button
              type="button"
              onClick={() => setAccountMenuOpen((v) => !v)}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              className="min-h-[40px] px-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 focus-ring cursor-pointer"
            >
              <span>Studio</span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
            </button>

            {accountMenuOpen && (
              <div
                role="menu"
                aria-label="Studio settings and tools"
                className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-24px)] rounded-xl bg-[var(--bg-surface-1)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] p-2 z-[var(--z-overlay)]"
              >
                <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {salonName}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate">
                    {currentUser?.email || 'Local device storage'}
                  </div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenSettings?.();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface-2)] flex items-center gap-3 focus-ring cursor-pointer transition-colors"
                >
                  <Settings className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)]">Salon Settings</div>
                    <div className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">Margins, GST, loyalty &amp; chairs</div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenBackup?.();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface-2)] flex items-center gap-3 focus-ring cursor-pointer transition-colors"
                >
                  <DatabaseBackup className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)]">Backup &amp; Recovery</div>
                    <div className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">Export JSON, restore, or reset</div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenHowItWorks?.();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface-2)] flex items-center gap-3 focus-ring cursor-pointer transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)]">How Pricing Works</div>
                    <div className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">See how time and costs affect profit</div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenShortcuts?.();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface-2)] flex items-center gap-3 focus-ring cursor-pointer transition-colors"
                >
                  <Keyboard className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)]">Keyboard Shortcuts</div>
                    <div className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">Keys 1–5, search &amp; theme</div>
                  </div>
                </button>

                <div className="my-1 border-t border-[var(--border-subtle)]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenAuth?.();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left hover:bg-[var(--bg-surface-2)] flex items-center gap-3 focus-ring cursor-pointer transition-colors"
                >
                  <Cloud className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)]">
                      {currentUser ? 'Cloud Account & Sync' : 'Connect Cloud Sync'}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] whitespace-nowrap truncate">
                      {currentUser ? 'Signed in · multi-device sync' : 'Optional multi-device sign-in'}
                    </div>
                  </div>
                </button>

                {currentUser && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onForceSync?.();
                      }}
                      className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] flex items-center gap-2.5 focus-ring cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      <span>Sync now</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSignOut?.();
                      }}
                      className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] flex items-center gap-2.5 focus-ring cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      <span>Sign out<span className="block text-[var(--text-secondary)] font-normal">Records stay in this browser</span></span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile controls (< 768px): clean 3 icons, zero squeeze */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleEstimator}
            aria-label="Toggle Quick Quote"
            aria-pressed={Boolean(isEstimatorOpen)}
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg focus-ring cursor-pointer ${
              isEstimatorOpen
                ? 'bg-[var(--brand-soft)] text-[var(--brand-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Calculator className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-ring cursor-pointer"
          >
            {isLight ? (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleMobileMenu?.(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open studio menu'}
            aria-expanded={Boolean(mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-primary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] focus-ring cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </header>

      {/* Mobile slide-over menu */}
      {mobileMenuOpen && (
        <WorkspaceOverlay
          label="Studio menu"
          className="flex justify-end"
          onClose={() => onToggleMobileMenu?.(false)}
        >
          <div className="w-[86vw] max-w-xs h-full bg-[var(--bg-surface-1)] border-l border-[var(--border-strong)] flex flex-col overflow-hidden">
            <div className="h-[var(--header-height)] px-4 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {salonName}
              </span>
              <button
                type="button"
                onClick={() => onToggleMobileMenu?.(false)}
                aria-label="Close studio menu"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-ring cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              <div className="space-y-1">
                <div className="px-2 text-xs font-medium text-[var(--text-muted)]">
                  Destinations
                </div>
                {DESTINATIONS.map((d) => {
                  const isActive = destId === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveTab?.(d.id);
                        onToggleMobileMenu?.(false);
                      }}
                      className={`w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium flex items-center justify-between cursor-pointer focus-ring ${
                        isActive
                          ? 'bg-[var(--brand-soft)] text-[var(--text-primary)] border border-[var(--brand-line)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
                      }`}
                    >
                      <span>{d.label}</span>
                      <span className="text-xs text-[var(--text-muted)]">{d.hint}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="px-2 text-xs font-medium text-[var(--text-muted)]">
                  Tools &amp; settings
                </div>
                {[
                  { label: 'Search workspace', Icon: Search, fn: onOpenPalette },
                  { label: 'Salon Settings', Icon: Settings, fn: onOpenSettings },
                  { label: 'Backup & Recovery', Icon: DatabaseBackup, fn: onOpenBackup },
                  { label: 'How Pricing Works', Icon: BookOpen, fn: onOpenHowItWorks },
                  {
                    label: currentUser ? 'Cloud Account & Sync' : 'Connect Cloud Sync',
                    Icon: Cloud,
                    fn: onOpenAuth,
                  },
                ].map(({ label, Icon, fn }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      onToggleMobileMenu?.(false);
                      fn?.();
                    }}
                    className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] flex items-center gap-3 cursor-pointer focus-ring"
                  >
                    <Icon className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </WorkspaceOverlay>
      )}
    </>
  );
}
