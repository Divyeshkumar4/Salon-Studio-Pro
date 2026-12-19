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
  UserRound,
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

  const trigger = useRef(null);
  const openAtEnd = useRef(false);
  const studioActions = [
    { Icon: Settings, label: 'Salon Settings', hint: 'Margins, GST, loyalty & chairs', fn: onOpenSettings },
    { Icon: DatabaseBackup, label: sample ? 'Restore from backup' : 'Backup & Recovery',
      hint: sample ? 'Open a saved salon from a file' : 'Export, restore or reset your records', fn: onOpenBackup },
    { Icon: BookOpen, label: 'How Pricing Works', hint: 'See how time and costs affect profit', fn: onOpenHowItWorks },
    { Icon: Keyboard, label: 'Keyboard Shortcuts', hint: 'Keys 1–5, search & theme', fn: onOpenShortcuts, desktopOnly: true },
    { Icon: Cloud, label: currentUser ? 'Cloud Account & Sync' : 'Connect Cloud Sync',
      hint: currentUser ? 'Manage your signed-in account' : 'Optional multi-device sign-in', fn: onOpenAuth, divider: true },
    ...(currentUser ? [
      { Icon: RefreshCw, label: 'Sync now', fn: onForceSync },
      { Icon: LogOut, label: 'Sign out', hint: 'Records stay in this browser', fn: onSignOut, danger: true },
    ] : []),
  ];

  const destId = resolveDestination(activeTab);
  const destMeta = getDestinationMeta(destId);
  const salonName = salonData?.salonInfo?.name || 'Salon Studio Pro';
  const isLight = theme === 'light';

  useEffect(() => {
    if (!mobileMenuOpen || !window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => { if (desktop.matches) onToggleMobileMenu?.(false); };
    closeOnDesktop();
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [mobileMenuOpen, onToggleMobileMenu]);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const container = menuContainerRef.current;
    const items = container.querySelectorAll('[role=menuitem]');
    items[openAtEnd.current ? items.length - 1 : 0]?.focus();
    openAtEnd.current = false;
    const dismissOutside = (e) => {
      if (!container.contains(e.target)) setAccountMenuOpen(false);
    };
    const mobile = window.matchMedia?.('(max-width: 63.999rem)');
    const closeOnMobile = () => { if (mobile?.matches) setAccountMenuOpen(false); };
    mobile?.addEventListener('change', closeOnMobile);
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      mobile?.removeEventListener('change', closeOnMobile);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, [accountMenuOpen]);

  const navigateMenu = (event) => {
    const items = [...event.currentTarget.querySelectorAll('[role=menuitem]')];
    const index = items.indexOf(document.activeElement);
    const next = {
      ArrowDown: (index + 1) % items.length, ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0, End: items.length - 1,
    }[event.key];
    if (event.key === 'Tab' || event.key === 'Escape') {
      trigger.current.focus();
      setAccountMenuOpen(false);
      if (event.key === 'Escape') event.preventDefault();
    } else if (next !== undefined) {
      event.preventDefault();
      items[next].focus();
    }
  };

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
    ? (sample ? UserRound : HardDrive)
    : syncStatus === 'syncing'
    ? RefreshCw
    : syncStatus === 'error'
    ? AlertTriangle
    : CheckCircle2;

  return (
    <>
      <header className="app-topbar h-[var(--header-height)] px-3 lg:px-5 flex items-center justify-between gap-2 shrink-0 no-print">
        {/* Left: Sidebar toggle + Breadcrumb (desktop) OR Compact Brand + Destination (mobile) */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>

          <div className="flex items-center gap-2 min-w-0 lg:hidden">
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

          <span className="hidden lg:block text-sm font-medium truncate">{destMeta.label}</span>
        </div>

        {/* Desktop controls */}
        <div className="studio-tools hidden lg:flex items-center gap-1 min-w-0">
          {integrity && !integrity.isHealthy && (
            <button
              type="button"
              aria-label="Check pricing"
              onClick={() =>
                toastWarning(
                  integrity.errors?.[0] ||
                    'One or more service numbers need review in Settings or Menu.'
                )
              }
              className="min-h-[36px] px-2.5 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-line)] text-[var(--warning)] text-xs font-medium inline-flex items-center gap-1.5 focus-ring cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span className="hidden lg:inline">Check pricing</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Search workspace"
            className="workspace-search focus-ring"
          >
            <Search size={16} strokeWidth={1.7} />
            <span className="hidden lg:inline">Search workspace</span>
            <kbd className="pro-kbd hidden xl:inline-flex">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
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

          <div className="studio-menu relative" ref={menuContainerRef}>
            <button
              type="button"
              ref={trigger}
              onKeyDown={event => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  openAtEnd.current = event.key === 'ArrowUp';
                  setAccountMenuOpen(true);
                }
              }}
              onClick={() => setAccountMenuOpen((v) => !v)}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              className="min-h-[40px] px-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 focus-ring cursor-pointer"
            >
              <Settings size={16} strokeWidth={1.65} /> <span>Studio</span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
            </button>

            {accountMenuOpen && (
              <div
                role="menu"
                onKeyDown={navigateMenu}
                aria-label="Studio settings and tools"
                className="absolute right-0 mt-2 overflow-y-auto max-h-[calc(100dvh-76px)] w-80 max-w-[calc(100vw-24px)] rounded-xl bg-[var(--bg-surface-1)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] p-2 z-[var(--z-overlay)]"
              >
                <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {salonName}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate">
                    {currentUser?.email || (sample ? 'Sample data · Temporary edits' : 'Saved on this device')}
                  </div>
                </div>

                {studioActions.map(({ Icon, label, hint, fn, divider, danger }) => (
                  <React.Fragment key={label}>
                    {divider && <div role="separator" className="my-1 border-t border-[var(--border-subtle)]" />}
                    <button type="button" role="menuitem" tabIndex={-1} className="studio-action focus-ring"
                      data-danger={danger} onClick={() => {
                        trigger.current.focus();
                        setAccountMenuOpen(false);
                        fn?.();
                      }}>
                      <Icon size={18} strokeWidth={1.65} aria-hidden="true" />
                      <span>{label}{hint && <small>{hint}</small>}</span>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile controls (< 1024px): clean 3 icons, zero squeeze */}
        <div className="flex lg:hidden items-center gap-1 shrink-0">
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
            className="touch-target inline-flex items-center justify-center rounded-lg text-[var(--text-primary)] focus-ring"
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
          <div className="studio-drawer w-[90vw] max-w-sm h-full bg-[var(--bg-surface-1)] border-l border-[var(--border-strong)] flex flex-col overflow-hidden">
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

            <div className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-4">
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
                      aria-current={isActive ? 'page' : undefined}
                      className="studio-action focus-ring"
                    >
                      <d.icon size={19} strokeWidth={1.7} aria-hidden="true" />
                      <span>{d.label}<small>{d.hint}</small></span>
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
                  ...studioActions.filter(action => !action.desktopOnly),
                ].map(({ label, Icon, fn, danger }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      onToggleMobileMenu?.(false);
                      fn?.();
                    }}
                    className="studio-action focus-ring"
                    data-danger={danger}
                  >
                    <Icon size={18} strokeWidth={1.65} aria-hidden="true" />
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
