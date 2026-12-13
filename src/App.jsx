import React, { useState, useEffect, useLayoutEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { ArrowRight, FileUp, Store } from 'lucide-react';
import confetti from 'canvas-confetti';
import { THEME_COLORS, confettiPalette } from './design/tokens';
import { createSampleSalon, newSalon } from './data/sampleSalon';
import { defaultSalonData } from './data/defaultSalonData';
import {
  calculateSalonAnalytics,
  calculateServiceEconomics,
  calculatePortfolioPricePlan,
  verifyMathematicalIntegrity,
  calculateServiceLengthMatrix,
  getServiceLengthTiers,
  splitStylistCommission,
  saleTenderAmounts,
} from './utils/pricingCalculations';
import { DESTINATIONS, resolveDestination, resolveRoute, getDestinationMeta } from './navigation/destinations.js';

import Navbar from './components/Navbar';
// Five v2 workspace destinations + large ServiceEditorDrawer are code-split (ADR-0005).
// Guarded by src/utils/test-guards.js and scripts/check-bundle-budget.js.
const TodayDestination = lazy(() => import('./components/destinations/TodayDestination'));
const MenuDestination = lazy(() => import('./components/destinations/MenuDestination'));
const MoneyDestination = lazy(() => import('./components/destinations/MoneyDestination'));
const ClientsDestination = lazy(() => import('./components/destinations/ClientsDestination'));
const TeamDestination = lazy(() => import('./components/destinations/TeamDestination'));
const ServiceEditorDrawer = lazy(() => import('./components/modals/ServiceEditorDrawer'));

import ServiceDetailModal from './components/modals/ServiceDetailModal';
import AddEditProductModal from './components/modals/AddEditProductModal';
import AddEditExpenseModal from './components/modals/AddEditExpenseModal';
import AddEditStaffModal from './components/modals/AddEditStaffModal';
import SettingsModal from './components/modals/SettingsModal';
import BackupModal from './components/modals/BackupModal';
const HowItWorksModal = lazy(() => import('./components/modals/HowItWorksModal'));
import AuthModal from './components/modals/AuthModal';
import ConfirmDeleteModal from './components/modals/ConfirmDeleteModal';
import HairLengthMatrixModal from './components/modals/HairLengthMatrixModal';
import MenuPresetsModal from './components/modals/MenuPresetsModal';
import ShortcutsModal from './components/modals/ShortcutsModal';
import { ToastProvider, useToast } from './components/Toast';
import { ModalDialog, Button, ConfirmDialog } from './components/kit';
import { watchAppUpdates } from './services/appUpdates';
import QuickPriceEstimator from './components/QuickPriceEstimator';
import MobileBottomNav from './components/MobileBottomNav';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import { useSalonCloudSync } from './services/useSalonCloudSync';
import { checkoutProblem, deductSaleStock, loyaltyPaymentChange, restoreSaleStock, undoLinkedBenefits, voidProblem } from './utils/billEffects';
import {
  loadSalonData,
  createInvoiceRegister,
  saveSalonData,
  mergeWithDefaultSalonData,
  mergeRemoteSalonData,
  stampLocalSalonChanges,
  recoverDeviceData,
  downloadDeviceCopy,
  readLastGoodSnapshot,
  parseBackupFile,
  clampStockQty,
  archiveCandidates,
  jsonParseSecure,
  SYNC_CHANNEL,
  STORAGE_KEY,
} from './services/dataAccess';
import { appendLog, makeUniqueId, localDayKey, giftExpiryStatus, toCSV, downloadCSV, normalizePhoneKey, getLoyaltyConfig } from './utils/opsExtended';

// Stable per-tab identity for cross-tab sync (T-102)
let _safeConfettiShoot = null;
function fireSafeConfetti(options) {
  try {
    if (typeof document === 'undefined' || typeof CanvasRenderingContext2D === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const canvasCheck = document.createElement('canvas');
    if (!canvasCheck?.getContext?.('2d')) return;
    if (!_safeConfettiShoot && typeof confetti?.create === 'function') {
      // Main-thread confetti avoids CSP blob: worker console errors under strict script-src.
      _safeConfettiShoot = confetti.create(null, { useWorker: false, resize: true });
    }
    (_safeConfettiShoot || confetti)?.(options);
  } catch {
    // Non-fatal visual flair fallback
  }
}
const TAB_ID = makeUniqueId('tab');

function TabLoadFallback() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading view">
      <div className="h-28 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-20 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] sm:col-span-2" />
        <div className="h-20 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]" />
      </div>
      <div className="h-64 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]" />
    </div>
  );
}

function SalonStudioProApp({ initialData, sample, openSetup, openOwner, updateReady }) {
  const [confirmRefresh, setConfirmRefresh] = useState(false);
  const { success: toastSuccess, warning: toastWarning } = useToast();
  useEffect(() => {
    const warn = () => toastWarning('Offline setup failed. Keep this tab open until your connection returns.');
    window.addEventListener('salon-offline-unavailable', warn);
    return () => window.removeEventListener('salon-offline-unavailable', warn);
  }, [toastWarning]);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // One-time cleanup of obsolete userMode preference
  useEffect(() => {
    try {
      localStorage.removeItem('salon_pricing_user_mode');
    } catch (e) {}
  }, []);

  // 1. Core Persistent State
  const [salonData, acceptSalonSnapshot] = useState(initialData);
  const setSalonData = useCallback(update => {
    const now = Date.now();
    acceptSalonSnapshot(previous => stampLocalSalonChanges(previous, update(previous), now, TAB_ID));
  }, []);
  const [lastSaved, setLastSaved] = useState(Date.now());

  // Keep salon identity inside the workspace, out of browser history and tab previews.
  const workspaceName = salonData?.salonInfo?.name || defaultSalonData.salonInfo.name;

  // 2. Active Destination Navigation (v2 IA: Today / Menu / Money / Clients / Team)
  const [activeTab, setActiveTab] = useState('today');
  const [subTabHint, setSubTabHint] = useState(null);
  const [servicesHealthFilter, setServicesHealthFilter] = useState('all');
  const [pendingQuoteDraft, setPendingQuoteDraft] = useState(null);

  const handleTabChange = useCallback((tab) => {
    const resolved = resolveRoute(sample && tab === 'today' ? 'overview' : tab);
    setServicesHealthFilter('all');
    setActiveTab(resolved.destination);
    setSubTabHint(resolved.subTab || null);
    setIsEstimatorOpen(false);
  }, [sample]);

  // 3. Modals State
  const [selectedServiceDetail, setSelectedServiceDetail] = useState(null);
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  const [productToEdit, setProductToEdit] = useState(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const [staffToEdit, setStaffToEdit] = useState(null);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [guideView, setGuideView] = useState(null);
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isMenuPresetsOpen, setIsMenuPresetsOpen] = useState(false);

  // Phase 1 shell: collapsible desktop sidebar + command palette (presentation only).
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('salon_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('salon_sidebar_collapsed', sidebarCollapsed ? '1' : '0');
    } catch (e) {
      // ignore — collapse preference is non-critical
    }
  }, [sidebarCollapsed]);

  // Light / Dark theme (presentation only — match the pre-paint script).
  const [themePreference, setThemePreference] = useState(() => {
    try {
      const saved = localStorage.getItem('salon_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return null;
  });
  const systemDark = useMemo(() => window.matchMedia?.('(prefers-color-scheme: dark)'), []);
  const [systemTheme, setSystemTheme] = useState(() => systemDark?.matches ? 'dark' : 'light');
  const theme = themePreference ?? systemTheme;

  useEffect(() => {
    if (themePreference || !systemDark) return;
    const sync = () => setSystemTheme(systemDark.matches ? 'dark' : 'light');
    systemDark.addEventListener('change', sync);
    sync();
    return () => systemDark.removeEventListener('change', sync);
  }, [systemDark, themePreference]);

  // Commit the root palette before the new toolbar state is painted.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const meta = document.getElementById('theme-color-meta') || document.querySelector('meta[name="theme-color"]');
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      if (meta) meta.setAttribute('content', THEME_COLORS.light);
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
      if (meta) meta.setAttribute('content', THEME_COLORS.dark);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setThemePreference(nextTheme);
    try { localStorage.setItem('salon_theme', nextTheme); } catch {}
  }, [theme]);

  const handleSidebarSelect = handleTabChange;

  const shellBreadcrumb = useMemo(() => {
    const meta = getDestinationMeta(resolveDestination(activeTab));
    return { group: 'Studio', label: meta.label };
  }, [activeTab]);

  // When the Quote overlay opens (any device), bring it into view below the
  // sticky header + tab strip so phone users never miss it behind old content.
  // NOTE: must stay below the isEstimatorOpen useState above (TDZ crash risk).
  useEffect(() => {
    if (!isEstimatorOpen) return;
    const timer = setTimeout(() => {
      try {
        let behavior = 'smooth';
        try {
          if (window.matchMedia && (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
            behavior = 'auto';
          }
        } catch (e) {
          // Keep smooth scrolling on desktop browsers.
        }
        document.getElementById('quick-estimator')?.scrollIntoView({ behavior, block: 'start' });
      } catch (e) {
        // Non-critical: panel is still rendered inline above the tab content.
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [isEstimatorOpen]);

  const [isHairLengthModalOpen, setIsHairLengthModalOpen] = useState(false);
  const [hairLengthModalService, setHairLengthModalService] = useState(null);

  // In-App Accessible Confirm Delete Modal State (Prevents browser dialog blocking)
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    type: null, // 'expense' | 'service' | 'staff' | 'product'
    id: null,
    name: '',
  });

  const salonDataRef = React.useRef(salonData);
  salonDataRef.current = salonData;
  const lastSavedLocalStrRef = React.useRef('');

  // 4. Continuous Auto-Save to LocalStorage (debounced; longer on touch
  // phones so typing a price or bill never stutters on iPhone/Android).
  const [storageFull, setStorageFull] = useState(false);

  // Cross-tab sync plumbing (T-102), declared before the auto-save effect that
  // broadcasts from it: refs for the channel, the last payload we received
  // (echo guard) and the last we broadcast (dedupe), plus the debounced
  // broadcaster itself.
  const syncChannelRef = React.useRef(null);
  const lastReceivedSyncStrRef = React.useRef(null);
  const lastBroadcastStrRef = React.useRef(null);
  const broadcastTimerRef = React.useRef(null);

  const scheduleCrossTabBroadcast = useCallback((salonDataSnapshot, serialized) => {
    if (typeof BroadcastChannel === 'undefined') return; // storage events still carry the save to other tabs
    if (serialized === lastReceivedSyncStrRef.current) return; // never echo back what we just applied
    if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
    broadcastTimerRef.current = setTimeout(() => {
      broadcastTimerRef.current = null;
      if (serialized === lastBroadcastStrRef.current) return; // dedupe
      lastBroadcastStrRef.current = serialized;
      try {
        syncChannelRef.current?.postMessage({
          type: 'salon-changed',
          tabId: TAB_ID,
          updatedAt: new Date().toISOString(),
          origin: 'local-save',
          salonData: salonDataSnapshot,
        });
      } catch {}
    }, 400);
  }, []);

  const persistLocal = useCallback((snapshot) => {
    if (sample) return true;
    try {
      const serialized = JSON.stringify(snapshot);
      if (serialized === lastSavedLocalStrRef.current) return true;
      if (saveSalonData(snapshot)) {
        lastSavedLocalStrRef.current = serialized;
        scheduleCrossTabBroadcast(snapshot, serialized);
        setLastSaved(Date.now());
        setStorageFull(false);
        return true;
      }
    } catch { /* Show a storage warning on quota and serialization failures. */ }
    setStorageFull(true);
    return false;
  }, [sample, scheduleCrossTabBroadcast]);

  useEffect(() => {
    // Opening a tab is a read. Flushing the initial copy on a timer or on
    // pagehide can otherwise erase a bill saved by another tab in the meantime.
    if (sample || salonData === initialData) return;
    let live = true;
    const flush = () => {
      const current = salonDataRef.current;
      if (!live || current !== salonData) return;
      try {
        const serialized = JSON.stringify(current);
        if (serialized === lastSavedLocalStrRef.current) return;
        const disk = localStorage.getItem(STORAGE_KEY);
        if (disk && disk !== lastSavedLocalStrRef.current && disk !== serialized) {
          const stored = loadSalonData();
          if (lastSavedLocalStrRef.current || JSON.stringify(stored) !== JSON.stringify(initialData)) {
            const merged = mergeRemoteSalonData(current, stored);
            if (JSON.stringify(merged) !== serialized) {
              if (persistLocal(merged)) {
                salonDataRef.current = merged;
                acceptSalonSnapshot(merged);
              }
              return;
            }
          }
        }
        persistLocal(current);
      } catch { setStorageFull(true); }
    };
    const hidden = () => { if (document.visibilityState === 'hidden') flush(); };
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const timer = setTimeout(() => {
      if (navigator.locks?.request) {
        navigator.locks.request('salon-local-checkout', flush).catch(() => { if (live) setStorageFull(true); });
      } else flush();
    }, coarse ? 1000 : 300);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      live = false;
      clearTimeout(timer);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [sample, salonData, initialData, persistLocal]);

  const {
    currentUser, billingSalonId, syncStatus, syncConflict, chooseCopy, dismissConflict, handleForceSync,
    recoveryPending, recoveryVerified, finishPasswordRecovery, cancelPasswordRecovery,
    handleCloudBackupNow, handleCloudRestoreNow, handleRetryOutbox, handleSignOut: signOut,
  } = useSalonCloudSync(salonData, acceptSalonSnapshot, persistLocal, toastWarning, sample);
  useEffect(() => {
    if (sample && (currentUser || recoveryPending)) openOwner();
  }, [sample, currentUser, recoveryPending, openOwner]);
  const handleSignOut = async () => { if (await signOut()) setIsAuthOpen(false); };

  // 4.05 Cross-tab sync (T-102): broadcast every persisted local save
  // (whole-blob transport, debounced) and merge every OTHER tab's save
  // per-entity so two open tabs never overwrite each other's work.
  // Loop guards: own-tab echoes ignored by TAB_ID; converged merges return the
  // same state object so React skips the re-render (no re-save, no
  // re-broadcast); a payload we just received is never echoed back out.
  useEffect(() => {
    if (sample || typeof window === 'undefined') return undefined;

    const applyRemoteSalonData = (remoteSalonData, rawReceivedStr) => {
      if (!remoteSalonData || typeof remoteSalonData !== 'object' || Array.isArray(remoteSalonData)) return;
      if (rawReceivedStr) lastReceivedSyncStrRef.current = rawReceivedStr;
      acceptSalonSnapshot((prev) => {
        try {
          const merged = mergeRemoteSalonData(prev, remoteSalonData);
          return JSON.stringify(merged) === JSON.stringify(prev) ? prev : merged;
        } catch {
          return prev;
        }
      });
    };

    // Primary transport: BroadcastChannel listener (the audit defect was a tab
    // that POSTED on cloud errors but never LISTENED).
    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(SYNC_CHANNEL);
        channel.onmessage = (event) => {
          const msg = event?.data;
          if (!msg || msg.type !== 'salon-changed' || !msg.salonData) return; // cloud-error pings carry no payload
          if (msg.tabId === TAB_ID) return; // our own echo — never apply it
          applyRemoteSalonData(msg.salonData, JSON.stringify(msg.salonData));
        };
      }
    } catch {}
    syncChannelRef.current = channel;

    // Fallback for browsers without BroadcastChannel (e.g. private modes):
    // localStorage writes fire 'storage' in every OTHER tab — same whole blob.
    const onStorage = (event) => {
      if (event?.key !== STORAGE_KEY || !event.newValue) return;
      const parsed = jsonParseSecure(event.newValue);
      if (!parsed) return;
      applyRemoteSalonData(parsed, event.newValue);
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      if (broadcastTimerRef.current) {
        clearTimeout(broadcastTimerRef.current);
        broadcastTimerRef.current = null;
      }
      try {
        if (channel) {
          channel.onmessage = null;
          channel.close();
        }
      } catch {}
      syncChannelRef.current = null;
    };
  }, [sample]);

  // 5. Global Mathematical Analytics & Invariant Verification
  const analytics = useMemo(() => {
    return calculateSalonAnalytics(salonData);
  }, [salonData]);

  const integrity = useMemo(() => {
    return verifyMathematicalIntegrity(salonData);
  }, [salonData]);

  // --- Handlers for Services ---
  const handleUpdateServicePrice = useCallback((serviceId, newPrice) => {
    const numeric = typeof newPrice === 'number' ? newPrice : Number(newPrice);
    if (isNaN(numeric) || numeric < 0) return;
    setSalonData((prev) => ({
      ...prev,
      services: prev.services.map((s) => {
        if (s.id !== serviceId) return s;
        const updated = { ...s, currentMenuPrice: numeric };
        if (s.hasHairLengthMatrix) {
          updated.lengthTiers = getServiceLengthTiers(s, numeric, prev);
        }
        return updated;
      }),
    }));
  }, []);

  const handleUpdateServiceLengthTiers = useCallback((serviceId, newTiers) => {
    if (!serviceId || !newTiers) return;
    setSalonData((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              hasHairLengthMatrix: true,
              lengthTiers: {
                short: Number(newTiers.short) || 0,
                medium: Number(newTiers.medium) || 0,
                long: Number(newTiers.long) || 0,
                extraLong: Number(newTiers.extraLong) || 0,
              },
            }
          : s
      ),
    }));
    toastSuccess?.('Updated hair length pricing tiers.');
  }, [toastSuccess]);

  const handleApplyAllRecommendedPrices = useCallback(() => {
    const currentData = salonDataRef.current;
    let fixedCount = 0;
    let skippedCount = 0;
    for (const s of currentData?.services || []) {
      const eco = calculateServiceEconomics(s, currentData);
      if (eco.healthStatus === 'loss' && eco.recommendedPrice > 0) {
        if (eco.priceWarning === 'margin-commission-degenerate') skippedCount += 1;
        else fixedCount += 1;
      }
    }

    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Safeguard existing profits: only raise prices for services that are loss-making.
        // T-107: skip services hitting the 95% degenerate margin+commission floor.
        if (
          eco.healthStatus === 'loss' &&
          eco.recommendedPrice > 0 &&
          eco.priceWarning !== 'margin-commission-degenerate'
        ) {
          const updated = {
            ...s,
            currentMenuPrice: eco.recommendedPrice,
          };
          if (s.hasHairLengthMatrix) {
            updated.lengthTiers = getServiceLengthTiers(s, eco.recommendedPrice, prev);
          }
          return updated;
        }
        return s;
      });
      return {
        ...prev,
        services: updatedServices,
      };
    });

    if (fixedCount > 0) {
      toastSuccess?.(`Safeguarded ${fixedCount} below-cost ${fixedCount === 1 ? 'service' : 'services'} to safe target margins!`);
    } else if (skippedCount === 0) {
      toastSuccess?.('All services are already protected above cost!');
    }
    if (skippedCount > 0) {
      toastWarning?.(`Skipped ${skippedCount} ${skippedCount === 1 ? 'service' : 'services'} where target margin + commission reaches 95%+.`);
    }

    fireSafeConfetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
      colors: confettiPalette(),
    });
  }, [toastSuccess, toastWarning]);

  const handleApplyThinRecommendedPrices = useCallback(() => {
    const currentData = salonDataRef.current;
    let calibratedCount = 0;
    let skippedCount = 0;
    for (const s of currentData?.services || []) {
      const eco = calculateServiceEconomics(s, currentData);
      if (eco.healthStatus === 'low-margin' && eco.recommendedPrice > 0) {
        if (eco.priceWarning === 'margin-commission-degenerate') skippedCount += 1;
        else calibratedCount += 1;
      }
    }

    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Only raise prices for services that are thin margin (low-margin).
        // T-107: skip services hitting the 95% degenerate margin+commission floor.
        if (
          eco.healthStatus === 'low-margin' &&
          eco.recommendedPrice > 0 &&
          eco.priceWarning !== 'margin-commission-degenerate'
        ) {
          const updated = {
            ...s,
            currentMenuPrice: eco.recommendedPrice,
          };
          if (s.hasHairLengthMatrix) {
            updated.lengthTiers = getServiceLengthTiers(s, eco.recommendedPrice, prev);
          }
          return updated;
        }
        return s;
      });
      return {
        ...prev,
        services: updatedServices,
      };
    });

    if (calibratedCount > 0) {
      toastSuccess?.(`Calibrated ${calibratedCount} narrow-margin ${calibratedCount === 1 ? 'service' : 'services'} to target margins!`);
    }
    if (skippedCount > 0) {
      toastWarning?.(`Skipped ${skippedCount} ${skippedCount === 1 ? 'service' : 'services'} where target margin + commission reaches 95%+.`);
    }

    fireSafeConfetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: confettiPalette(),
    });
  }, [toastSuccess, toastWarning]);

  const handleApplyPortfolioPlan = useCallback((opts = {}) => {
    const currentData = salonDataRef.current;
    const plan = calculatePortfolioPricePlan(currentData);
    const targetById = new Map(
      (plan.items || [])
        .filter((it) => it?.serviceId && Number(it.targetPrice) > 0)
        .map((it) => [it.serviceId, Math.round(Number(it.targetPrice))])
    );
    const appliedCount = targetById.size;
    const skippedCount = plan.skippedDegenerateCount || 0;

    if (appliedCount > 0) {
      setSalonData((prev) => {
        const latestPlan = calculatePortfolioPricePlan(prev);
        const latestTargets = new Map(
          (latestPlan.items || [])
            .filter((it) => it?.serviceId && Number(it.targetPrice) > 0)
            .map((it) => [it.serviceId, Math.round(Number(it.targetPrice))])
        );
        const mapToUse = latestTargets.size > 0 ? latestTargets : targetById;
        const updatedServices = (prev.services || []).map((s) => {
          const nextPrice = mapToUse.get(s.id);
          if (!(nextPrice > 0) || nextPrice === Number(s.currentMenuPrice)) return s;
          const updated = {
            ...s,
            currentMenuPrice: nextPrice,
          };
          if (s.hasHairLengthMatrix) {
            updated.lengthTiers = getServiceLengthTiers(s, nextPrice, prev);
          }
          return updated;
        });
        return {
          ...prev,
          services: updatedServices,
        };
      });
    }

    if (!opts?.silentToast) {
      if (appliedCount > 0) {
        toastSuccess?.(`Updated ${appliedCount} underpriced ${appliedCount === 1 ? 'service' : 'services'} to target safe margins!`);
      } else if (skippedCount === 0) {
        toastSuccess?.('All menu services are already at target safe prices.');
      }
      if (skippedCount > 0) {
        toastWarning?.(`Skipped ${skippedCount} ${skippedCount === 1 ? 'service' : 'services'} where target margin + commission reaches 95%+.`);
      }
    }

    if (appliedCount > 0) {
      fireSafeConfetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: confettiPalette(),
      });
    }

    return { appliedCount, skippedCount };
  }, [toastSuccess, toastWarning]);

  const handleRestoreServicesSnapshot = useCallback((servicesSnapshot) => {
    if (!Array.isArray(servicesSnapshot)) return;
    setSalonData((prev) => ({
      ...prev,
      services: servicesSnapshot,
    }));
  }, []);

  const handleSaveService = useCallback((serviceObj) => {
    setSalonData((prev) => {
      const sanitized = {
        ...serviceObj,
        preferredStaffId: serviceObj.preferredStaffId || prev.salonInfo?.defaultCostingStaffId || 'blended',
      };
      const exists = prev.services.some((s) => s.id === sanitized.id);
      let newServices;
      if (exists) {
        newServices = prev.services.map((s) => (s.id === sanitized.id ? sanitized : s));
      } else {
        newServices = [sanitized, ...prev.services];
      }
      return { ...prev, services: newServices };
    });
  }, []);

  const handleDeleteService = useCallback((serviceId, serviceName = '') => {
    setDeleteConfirmation({
      isOpen: true,
      type: 'service',
      id: serviceId,
      name: serviceName || 'Selected Service',
    });
    return true;
  }, []);

  const handleOpenHairLengthModal = useCallback((service = null) => {
    setHairLengthModalService(service);
    setIsHairLengthModalOpen(true);
  }, []);

  const handleToggleHairLengthMatrix = useCallback((serviceId) => {
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        if (s.id !== serviceId) return s;
        const willEnable = !s.hasHairLengthMatrix;
        let newTiers = s.lengthTiers;
        if (willEnable) {
          const matrixResult = calculateServiceLengthMatrix(s, prev);
          newTiers = matrixResult.tiers;
        }
        return {
          ...s,
          hasHairLengthMatrix: willEnable,
          lengthTiers: newTiers,
        };
      });
      return { ...prev, services: updatedServices };
    });
  }, []);

  const handleLoadMenuPreset = useCallback((preset) => {
    if (!preset || !Array.isArray(preset.services)) return;
    setSalonData((prev) => ({
      ...prev,
      services: preset.services,
      salonInfo: {
        ...prev.salonInfo,
        activePresetId: preset.id,
        activePresetTitle: preset.title,
      },
    }));
    toastSuccess?.(`Loaded "${preset.title}" menu preset (${preset.services.length} services)`);
    fireSafeConfetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: confettiPalette(),
    });
  }, [toastSuccess]);

  const handleClearMenu = useCallback(() => {
    setSalonData((prev) => ({
      ...prev,
      services: [],
      salonInfo: {
        ...prev.salonInfo,
        activePresetId: 'blank-canvas',
        activePresetTitle: 'Fresh Blank Menu',
      },
    }));
    toastSuccess?.('Service menu cleared! Your catalog is now a fresh, blank canvas.');
  }, [toastSuccess]);

  const handleAddLengthVariantsToMenu = useCallback((newVariants) => {
    if (!Array.isArray(newVariants) || newVariants.length === 0) return;
    setSalonData((prev) => ({
      ...prev,
      services: [...newVariants, ...prev.services],
    }));
    fireSafeConfetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
      colors: confettiPalette(),
    });
  }, []);

  // --- Handlers for Expenses ---
  const handleSaveExpense = useCallback((expenseObj) => {
    setSalonData((prev) => {
      const exists = prev.expenses.some((e) => e.id === expenseObj.id);
      let newExpenses;
      if (exists) {
        newExpenses = prev.expenses.map((e) => (e.id === expenseObj.id ? { ...e, ...expenseObj } : e));
      } else {
        newExpenses = [...prev.expenses, expenseObj];
      }
      return { ...prev, expenses: newExpenses };
    });
  }, []);

  const handleDeleteExpense = useCallback((expenseId, expenseName = '') => {
    setDeleteConfirmation({
      isOpen: true,
      type: 'expense',
      id: expenseId,
      name: expenseName || 'Selected Expense',
    });
  }, []);

  // --- Handlers for Staff ---
  const handleSaveStaff = useCallback((staffObj) => {
    setSalonData((prev) => {
      const exists = prev.staff.some((s) => s.id === staffObj.id);
      let newStaff;
      if (exists) {
        newStaff = prev.staff.map((s) => (s.id === staffObj.id ? { ...s, ...staffObj } : s));
      } else {
        newStaff = [...prev.staff, staffObj];
      }
      return { ...prev, staff: newStaff };
    });
  }, []);

  const handleDeleteStaff = useCallback((staffId, staffName = '') => {
    setDeleteConfirmation({
      isOpen: true,
      type: 'staff',
      id: staffId,
      name: staffName || 'Selected Stylist',
    });
  }, []);

  // --- Handlers for Products ---
  const handleSaveProduct = useCallback((productObj) => {
    setSalonData((prev) => {
      const exists = prev.products.some((p) => p.id === productObj.id);
      let newProducts;
      if (exists) {
        newProducts = prev.products.map((p) => (p.id === productObj.id ? { ...p, ...productObj } : p));
      } else {
        newProducts = [...prev.products, productObj];
      }
      return { ...prev, products: newProducts };
    });
  }, []);

  const handleDeleteProduct = useCallback((productId, productName = '') => {
    setDeleteConfirmation({
      isOpen: true,
      type: 'product',
      id: productId,
      name: productName || 'Selected Product',
    });
  }, []);

  // --- Daily Business Hub: sales / clients / appointments / stock ---
  const findClientIndexForSale = (clients, sale) => {
    const list = Array.isArray(clients) ? clients : [];
    if (sale?.selectedClientId) {
      const byId = list.findIndex((c) => c?.id === sale.selectedClientId);
      if (byId >= 0) return byId;
    }
    const name = (sale?.clientName || 'Walk-in').trim() || 'Walk-in';
    const nameLower = name.toLowerCase();
    const phone = normalizePhoneKey(sale?.clientPhone);
    if (phone.length >= 7) {
      const phoneMatches = list
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => normalizePhoneKey(c?.phone) === phone);
      if (sale?.clientResolution === 'separate') {
        const samePerson = phoneMatches.find(({ c }) => (c?.name || '').trim().toLowerCase() === nameLower);
        return samePerson ? samePerson.idx : -1;
      }
      if (phoneMatches.length > 0) {
        const sameName = phoneMatches.find(({ c }) => (c?.name || '').trim().toLowerCase() === nameLower);
        return sameName ? sameName.idx : phoneMatches[0].idx;
      }
    }
    if (nameLower && nameLower !== 'walk-in') {
      return list.findIndex((c) => (c?.name || '').trim().toLowerCase() === nameLower && !normalizePhoneKey(c?.phone));
    }
    return -1;
  };

  const upsertClientFromSale = (clients, sale) => {
    const list = Array.isArray(clients) ? [...clients] : [];
    const name = (sale?.clientName || 'Walk-in').trim() || 'Walk-in';
    if (/^walk-in$/i.test(name) && !sale?.clientPhone) return list; // don't clutter CRM with anonymous walk-ins
    const idx = findClientIndexForSale(list, sale);
    const spend = Number(sale?.total) || 0;
    const profit = Number(sale?.profit) || 0;
    if (idx >= 0) {
      const c = list[idx];
      list[idx] = {
        ...c,
        name: sale?.clientResolution === 'rename' && name && !/^walk-in$/i.test(name) ? name : c.name,
        visits: (Number(c.visits) || 0) + 1,
        totalSpend: (Number(c.totalSpend) || 0) + spend,
        totalProfit: (Number(c.totalProfit) || 0) + profit,
        lastVisitISO: sale?.dateISO || new Date().toISOString(),
        phone: c.phone || sale?.clientPhone || '',
      };
    } else {
      list.push({
        id: makeUniqueId('client'),
        name,
        phone: sale?.clientPhone || '',
        visits: 1,
        totalSpend: spend,
        totalProfit: profit,
        lastVisitISO: sale?.dateISO || new Date().toISOString(),
        notes: '',
      });
    }
    return list;
  };

  const [invoiceRegister] = useState(() => sample ? {
    checkout: commit => commit(null, false),
    issue: () => 'SAMPLE-' + makeUniqueId('bill').slice(-8),
  } : createInvoiceRegister());

  const handleCreateSale = useCallback((sale, opts = {}) => {
    if (!sale?.id) throw new Error('Missing bill details. Please review this sale.');
    return invoiceRegister.checkout((storage, locked) => {
      // Another register may have saved before its storage event reached us.
      const local = salonDataRef.current;
      const disk = storage?.getItem(STORAGE_KEY);
      const prev = disk && disk !== lastSavedLocalStrRef.current
        ? mergeRemoteSalonData(local, loadSalonData()) : local;
      const existing = prev.sales.find(row => row.id === sale.id);
      if (existing) return existing.billNo;
      const problem = checkoutProblem(prev, sale, prev.clients[findClientIndexForSale(prev.clients, sale)]);
      if (problem) {
        if (prev !== local) acceptSalonSnapshot(prev);
        throw new Error(problem);
      }
      const billNo = invoiceRegister.issue(prev, Boolean(billingSalonId), locked ? storage : null);
      const stamped = { ...sale, billNo, ...(billingSalonId ? { invoiceSalonId: billingSalonId } : {}) };
      const appointment = sale.linkedAppointmentId && prev.appointments.find(a => a.id === sale.linkedAppointmentId);
      if (appointment) stamped.previousAppointmentStatus = appointment.status || 'booked';
      // Sprint 2 side effects: gift-card debit + loyalty redeem/earn, then client upsert.
      let giftCards = Array.isArray(prev.giftCards) ? [...prev.giftCards] : [];
      const gCode = String(stamped?.giftCardCode || '').trim().toUpperCase();
      const gAmt = Math.max(0, Number(stamped?.giftAmount) || 0);
      if (gCode && gAmt > 0) {
        giftCards = giftCards.map((g) =>
          String(g?.code || '').trim().toUpperCase() === gCode
            ? { ...g, balance: Math.max(0, (Number(g?.balance) || 0) - gAmt), status: (Number(g?.balance) || 0) - gAmt <= 0 ? 'used' : g?.status || 'active' }
            : g
        );
      }
      // Sprint 3: prepaid package debit (top pack already chosen at POS).
      let clientPackages = Array.isArray(prev.clientPackages) ? [...prev.clientPackages] : [];
      const packId = stamped?.packageId || '';
      const packAmt = Math.max(0, Math.floor(Number(stamped?.packageRedeemed) || 0));
      if (packId && packAmt > 0) {
        clientPackages = clientPackages.map((p) =>
          p?.id === packId
            ? { ...p, balance: Math.max(0, (Number(p?.balance) || 0) - packAmt), status: (Number(p?.balance) || 0) - packAmt <= 0 ? 'used' : p?.status || 'active' }
            : p
        );
      }
      const isPendingBill = String(stamped?.paymentMode || '').toLowerCase() === 'pending';
      const lCfg = getLoyaltyConfig(prev.salonInfo);
      const rawEarn = lCfg.enabled ? Math.max(0, Math.floor(Number(stamped?.loyaltyEarned) || 0)) : 0;
      const finalStamped = {
        ...stamped,
        loyaltyEarned: isPendingBill ? 0 : rawEarn,
        ...(isPendingBill && rawEarn > 0 ? { pendingLoyaltyEarned: rawEarn } : {}),
      };
      if (finalStamped.clientResolution === 'use-existing') {
        const preIdx = findClientIndexForSale(prev.clients, finalStamped);
        if (preIdx >= 0 && prev.clients[preIdx]?.name) {
          finalStamped.clientName = prev.clients[preIdx].name;
          finalStamped.selectedClientId = prev.clients[preIdx].id;
        }
      }
      let clients = upsertClientFromSale(prev.clients, finalStamped);
      const saleClient = clients[findClientIndexForSale(clients, finalStamped)];
      if (saleClient?.id) finalStamped.selectedClientId = saleClient.id;
      // Loyalty: deduct redeemed, add earned — matched on phone first, then name.
      const redeemPts = Math.max(0, Math.floor(Number(finalStamped?.loyaltyPointsUsed ?? finalStamped?.loyaltyRedeemed) || 0));
      const redeem = Math.max(0, Math.floor(Number(finalStamped?.loyaltyRedeemed) || 0));
      const earn = Math.max(0, Math.floor(Number(finalStamped?.loyaltyEarned) || 0));
      if ((redeem > 0 || earn > 0) && Array.isArray(clients)) {
        const idx = findClientIndexForSale(clients, finalStamped);
        if (idx >= 0) {
          const c = clients[idx];
          const next = [...clients];
          next[idx] = { ...c, points: Math.max(0, Math.floor(Number(c?.points) || 0) - redeemPts + earn) };
          clients = next;
        }
      }
      const { products, stockDebits } = deductSaleStock(prev, finalStamped);
      if (sale.kind === 'service') finalStamped.stockDebits = stockDebits;
      // The benefit and its payment must reach device storage in one write.
      let clientMemberships = prev.clientMemberships;
      const benefit = opts.prepaid;
      let history = prev.activityLog;
      if (benefit && benefit.id === sale.linkedPrepaidId) {
        if (sale.linkedPrepaidType === 'membership') clientMemberships = [...clientMemberships, benefit];
        if (sale.linkedPrepaidType === 'package') clientPackages.push(benefit);
        if (sale.linkedPrepaidType === 'giftCard') {
          if (giftCards.some(g => g.code === benefit.code)) throw new Error('Gift code already issued. Please try again.');
          giftCards.push(benefit);
          history = appendLog(history, { kind: 'gift', text: `Gift ${benefit.code} issued to ${benefit.issuedTo}`, amount: benefit.amount });
        }
      }
      const tenderBits = [];
      if (gAmt > 0) tenderBits.push(`gift ${Math.round(gAmt)}`);
      if (packAmt > 0) tenderBits.push(`pack ${Math.round(packAmt)}`);
      if (redeem > 0) tenderBits.push(`loyalty ${redeem}`);
      const activityLog = appendLog(history, {
        kind: 'sale',
        text: `Bill ${finalStamped.billNo} • ${finalStamped.clientName || 'Walk-in'} • Rs.${Math.round(Number(finalStamped.total) || 0)} (${finalStamped.paymentMode || 'Cash'})${tenderBits.length ? ` [${tenderBits.join(', ')}]` : ''}`,
        amount: Math.round(Number(finalStamped.total) || 0),
      });
      const appointments = finalStamped?.linkedAppointmentId
        ? (Array.isArray(prev.appointments) ? prev.appointments : []).map((a) =>
            a?.id === finalStamped.linkedAppointmentId ? { ...a, status: 'done' } : a
          )
        : prev.appointments;
      const snapshot = stampLocalSalonChanges(prev, {
        ...prev,
        sales: [...prev.sales, finalStamped],
        appointments, clients, giftCards, clientPackages, clientMemberships, products, activityLog,
      }, Date.now(), TAB_ID);
      if (!persistLocal(snapshot)) throw new Error('Bill was not saved. Free some device storage, then retry this sale.');
      salonDataRef.current = snapshot;
      acceptSalonSnapshot(snapshot);
      if (!opts?.silentToast) {
        toastSuccess?.(`${billingSalonId ? 'Provisional receipt' : 'Bill'} #${billNo} for ${sale.clientName || 'Walk-in'} (₹${Math.round(Number(sale.total) || 0).toLocaleString('en-IN')})`);
      }
      return billNo;
    });
  }, [billingSalonId, invoiceRegister, persistLocal, toastSuccess]);

  const handleUpdateSalePayment = useCallback((saleId, mode) => {
    // Front-desk reality: "Pending" clients pay on the next visit. Flipping the
    // mode keeps history (no delete/re-bill) and instantly shrinks "still owed".
    if (!saleId || !mode) return;
    const clean = String(mode).trim() || 'Cash';
    const current = salonDataRef.current;
    const bill = current.sales.find(s => s.id === saleId);
    if (!bill) return;
    const change = loyaltyPaymentChange(bill, clean);
    const client = current.clients[findClientIndexForSale(current.clients, bill)];
    if (change < 0 && client && (Number(client.points) || 0) < -change) {
      toastWarning('These loyalty points have already been spent. Reverse the redemption before marking this bill pending.');
      return;
    }
    const changedAt = new Date();
    setSalonData((prev) => {
      const target = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      if (!target || target.paymentMode === clean || target.voided || target.kind === 'void') return prev;
      const wasPending = String(target?.paymentMode || '').toLowerCase() === 'pending';
      const nowPaid = clean.toLowerCase() !== 'pending';
      const deferredPts = loyaltyPaymentChange(target, clean);
      let nextClients = prev.clients;
      if (deferredPts !== 0 && Array.isArray(prev.clients)) {
        const cIdx = findClientIndexForSale(prev.clients, target);
        if (cIdx >= 0) {
          nextClients = [...prev.clients];
          nextClients[cIdx] = { ...nextClients[cIdx], points: Math.max(0, Math.floor(Number(nextClients[cIdx]?.points) || 0) + deferredPts) };
        }
      }
      const tender = saleTenderAmounts(target);
      const changedAmount = Math.round(tender.pending + tender.received);
      const activityLog = appendLog(prev.activityLog, {
        kind: 'pay',
        text: `${target.billNo || target.id} • ${prev.salonInfo?.currency || '₹'}${changedAmount} → ${clean}`,
        amount: changedAmount,
      });
      return {
        ...prev,
        clients: nextClients,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).map((s) =>
          s.id === saleId
            ? {
                ...s,
                paymentMode: clean,
                updatedAt: changedAt.toISOString(),
                ...(wasPending && nowPaid ? { paymentReceivedAt: changedAt.toISOString(), paymentReceivedDate: localDayKey(changedAt) } : {}),
                ...(!nowPaid ? { paymentReceivedAt: null, paymentReceivedDate: null } : {}),
                ...(deferredPts > 0 ? { loyaltyEarned: Math.max(0, Math.floor(Number(s.loyaltyEarned) || 0) + deferredPts), pendingLoyaltyEarned: 0 } : {}),
                ...(deferredPts < 0 ? { loyaltyEarned: 0, pendingLoyaltyEarned: -deferredPts } : {}),
              }
            : s
        ),
        activityLog,
      };
    });
  }, [toastWarning]);

  const handleUpdateSaleStaff = useCallback((saleId, staffId, splitConfig = null) => {
    // Wrong stylist on a bill = wrong commission in the payout. Reassigning
    // keeps the bill (and its invoice number) intact and logs the change.
    if (!saleId) return;
    const clean = staffId || 'blended';
    setSalonData((prev) => {
      const target = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      if (!target) return prev;
      const hasSplitUpdate = Boolean(splitConfig && Array.isArray(splitConfig.staffIds) && splitConfig.staffIds.length > 0);
      const prevSplitsKey = JSON.stringify(target.staffSplits || []);
      if ((target.staffId || 'blended') === clean && !hasSplitUpdate && prevSplitsKey === '[]') return prev;
      const st = (Array.isArray(prev.staff) ? prev.staff : []).find((x) => x.id === clean);
      const servicesList = Array.isArray(prev.services) ? prev.services : [];
      const netRev = Math.max(0, (Number(target.total) || 0) - (Number(target.taxAmount) || 0));
      const subtotalVal = Math.max(0, Number(target.subtotal) || Number(target.total) || 0);
      const mappedItems = (Array.isArray(target.items) ? target.items : []).map((it) => ({
        svc: servicesList.find((x) => x?.id === it?.serviceId) || { id: it?.serviceId, name: it?.name, currentMenuPrice: it?.price, durationMinutes: 30, materials: [] },
        qty: Math.max(1, Number(it?.qty) || 1),
        unitPrice: Math.max(0, Number(it?.price) || 0),
        lengthKey: it?.lengthKey || null,
        densityKey: it?.densityKey || null,
      }));
      const splitRes = mappedItems.length > 0
        ? splitStylistCommission(mappedItems, netRev, subtotalVal, 0, prev, clean, hasSplitUpdate ? splitConfig : null)
        : { productCostSum: 0, commissionSum: 0, estimatedProfit: target.profit || 0, staffSplits: [] };
      const name = hasSplitUpdate && splitRes.staffSplits.length > 1
        ? `Team (${splitRes.staffSplits.map((sp) => `${sp.staffName} ${Math.round(sp.sharePercent)}%`).join(' + ')})`
        : clean === 'blended'
          ? 'Team'
          : (st?.name || 'Team');
      return {
        ...prev,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).map((s) =>
          s.id === saleId
            ? {
                ...s,
                staffId: clean,
                staffName: name,
                staffSplits: splitRes.staffSplits,
                productCost: Math.round((splitRes.productCostSum || 0) * 100) / 100,
                commissionAmount: Math.round(splitRes.commissionSum || 0),
                profit: String(s?.kind || '') === 'prepaid-sale' ? 0 : splitRes.estimatedProfit,
              }
            : s
        ),
        activityLog: appendLog(prev.activityLog, { kind: 'reassign', text: `Bill ${target.billNo || target.id} moved to ${name}`, amount: 0 }),
      };
    });
  }, []);

  const handleMergeClients = useCallback((keepId, dropIds) => {
    // CRM reality: "Priya" + "Priya Sharma" + same phone = one person. Keep the
    // chosen record, roll visits/spend/profit/points into it, keep the newest
    // visit date and both notes. Memberships/packages stay untouched on purpose
    // (they reference names, and auto-merging money wallets would be unsafe).
    if (!keepId || !Array.isArray(dropIds) || dropIds.length === 0) return;
    setSalonData((prev) => {
      const list = Array.isArray(prev.clients) ? [...prev.clients] : [];
      const keep = list.find((c) => c.id === keepId);
      if (!keep) return prev;
      const drops = list.filter((c) => dropIds.includes(c.id));
      if (drops.length === 0) return prev;
      let last = keep.lastVisitISO || '';
      let notes = keep.notes || '';
      const merged = {
        ...keep,
        visits: (Number(keep.visits) || 0) + drops.reduce((s, c) => s + (Number(c.visits) || 0), 0),
        totalSpend: (Number(keep.totalSpend) || 0) + drops.reduce((s, c) => s + (Number(c.totalSpend) || 0), 0),
        totalProfit: (Number(keep.totalProfit) || 0) + drops.reduce((s, c) => s + (Number(c.totalProfit) || 0), 0),
        points: Math.floor(Number(keep.points) || 0) + drops.reduce((s, c) => s + Math.floor(Number(c.points) || 0), 0),
      };
      for (const d of drops) {
        if ((d.lastVisitISO || '') > last) last = d.lastVisitISO;
        if (d.notes && !notes.includes(d.notes)) notes = notes ? `${notes} | ${d.notes}` : d.notes;
        if (!merged.phone && d.phone) merged.phone = d.phone;
      }
      merged.lastVisitISO = last;
      merged.notes = notes;
      if (doomed?.linkedPrepaidType === 'giftCard' && doomed?.linkedPrepaidId) {
        giftCards = giftCards.map((g) => (g?.id === doomed.linkedPrepaidId && Number(g?.balance) === Number(g?.amount)) ? { ...g, status: 'void', balance: 0 } : g);
      }
      if (doomed?.linkedPrepaidType === 'package' && doomed?.linkedPrepaidId) {
        clientPackages = clientPackages.map((p) => (p?.id === doomed.linkedPrepaidId && Number(p?.balance) === Number(p?.initialValue)) ? { ...p, status: 'void', balance: 0 } : p);
      }
      const activityLog = appendLog(prev.activityLog, { kind: 'merge', text: `Merged ${drops.length} duplicate${drops.length === 1 ? '' : 's'} into ${keep.name || 'client'}`, amount: 0 });
      return {
        ...prev,
        clients: list.filter((c) => !dropIds.includes(c.id)).map((c) => (c.id === keepId ? merged : c)),
        activityLog,
      };
    });
  }, []);

  const handleArchiveOldSales = useCallback((exportedSales) => {
    // Keep any bill that changed while the download was starting.
    const exported = new Set(exportedSales);
    setSalonData((prev) => {
      const sales = prev.sales.filter((sale) => !exported.has(sale));
      const count = prev.sales.length - sales.length;
      if (!count) return prev;
      return { ...prev, sales, activityLog: appendLog(prev.activityLog, {
        kind: 'archive', text: `Archived ${count} bills after CSV download`, amount: 0,
      }) };
    });
  }, []);

  const handleDeleteSale = useCallback((saleId) => {
    if (!saleId) return;
    const current = salonDataRef.current;
    const warning = voidProblem(current, current.sales.find(s => s.id === saleId));
    if (warning) { toastWarning(warning); return; }
    // Deleting a bill must undo everything its save did — otherwise gift
    // balances, package wallets, loyalty points and client lifetime stats
    // silently drift from reality every time staff fix a wrong bill.
    setSalonData((prev) => {
      const doomed = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      if (!doomed || voidProblem(prev, doomed)) return prev;
      const sales = (Array.isArray(prev.sales) ? prev.sales : []).filter((s) => s.id !== saleId);

      let giftCards = Array.isArray(prev.giftCards) ? [...prev.giftCards] : [];
      const gCode = String(doomed?.giftCardCode || '').trim().toUpperCase();
      const gAmt = Math.max(0, Number(doomed?.giftAmount) || 0);
      if (gCode && gAmt > 0) {
        giftCards = giftCards.map((g) => {
          if (String(g?.code || '').trim().toUpperCase() !== gCode) return g;
          const isExpired = giftExpiryStatus(g).expired || g?.status === 'expired';
          return {
            ...g,
            balance: (Number(g?.balance) || 0) + gAmt,
            status: isExpired ? 'expired' : 'active',
          };
        });
      }

      let clientPackages = Array.isArray(prev.clientPackages) ? [...prev.clientPackages] : [];
      const packId = doomed?.packageId || '';
      const packAmt = Math.max(0, Math.floor(Number(doomed?.packageRedeemed) || 0));
      if (packId && packAmt > 0) {
        const nowDay = localDayKey(new Date());
        clientPackages = clientPackages.map((p) => {
          if (p?.id !== packId) return p;
          const packExpired =
            p?.status === 'expired' ||
            Boolean(p?.endsISO && localDayKey(p.endsISO) < nowDay);
          return {
            ...p,
            balance: (Number(p?.balance) || 0) + packAmt,
            status: packExpired ? 'expired' : 'active',
          };
        });
      }

      let clients = Array.isArray(prev.clients) ? [...prev.clients] : [];
      const idx = findClientIndexForSale(clients, doomed);
      if (idx >= 0) {
        const c = clients[idx];
        const redeem = Math.max(0, Math.floor(Number(doomed?.loyaltyPointsUsed ?? doomed?.loyaltyRedeemed) || 0));
        const earn = Math.max(0, Math.floor(Number(doomed?.loyaltyEarned) || 0));
        clients[idx] = {
          ...c,
          visits: Math.max(0, (Number(c.visits) || 0) - 1),
          totalSpend: Math.max(0, (Number(c.totalSpend) || 0) - (Number(doomed?.total) || 0)),
          totalProfit: (Number(c.totalProfit) || 0) - (Number(doomed?.profit) || 0),
          points: Math.max(0, Math.floor(Number(c?.points) || 0) + redeem - earn),
        };
      }

      const products = restoreSaleStock(prev, doomed);

      if (doomed?.linkedPrepaidType === 'giftCard' && doomed?.linkedPrepaidId) {
        giftCards = giftCards.map((g) => (g?.id === doomed.linkedPrepaidId && Number(g?.balance) === Number(g?.amount)) ? { ...g, status: 'void', balance: 0 } : g);
      }
      if (doomed?.linkedPrepaidType === 'package' && doomed?.linkedPrepaidId) {
        clientPackages = clientPackages.map((p) => (p?.id === doomed.linkedPrepaidId && Number(p?.balance) === Number(p?.initialValue)) ? { ...p, status: 'void', balance: 0 } : p);
      }
      const activityLog = appendLog(prev.activityLog, {
        kind: 'void',
        text: `VOID ${doomed.billNo || doomed.id} • ${doomed.clientName || ''} • Rs.${Math.round(Number(doomed.total) || 0)} was removed (balances restored)`,
        amount: Math.round(Number(doomed.total) || 0),
      });

      return { ...prev, ...undoLinkedBenefits(prev, doomed), sales, giftCards, clientPackages, clients, products, activityLog };
    });
  }, [toastWarning]);

  const handleSaveClient = useCallback((clientObj) => {
    if (!clientObj || typeof clientObj !== 'object') return;
    setSalonData((prev) => {
      const list = Array.isArray(prev.clients) ? [...prev.clients] : [];
      const targetPhone = normalizePhoneKey(clientObj.phone);
      const targetName = String(clientObj.name || '').trim().toLowerCase();
      let idx = clientObj.id ? list.findIndex((c) => c.id === clientObj.id) : -1;
      if (idx < 0 && targetPhone.length >= 7 && !clientObj.allowSharedPhone) {
        idx = list.findIndex((c) => normalizePhoneKey(c?.phone) === targetPhone);
      }
      if (idx < 0 && targetName && !targetPhone) {
        idx = list.findIndex((c) => (c?.name || '').trim().toLowerCase() === targetName && !String(c?.phone || '').replace(/\D/g, ''));
      }
      if (idx >= 0) list[idx] = { ...list[idx], ...clientObj, id: list[idx].id || clientObj.id || makeUniqueId('client') };
      else list.push({ ...clientObj, id: clientObj.id || makeUniqueId('client') });
      return { ...prev, clients: list };
    });
  }, []);

  const handleDeleteClient = useCallback((clientId) => {
    if (!clientId) return;
    setSalonData((prev) => ({
      ...prev,
      clients: (Array.isArray(prev.clients) ? prev.clients : []).filter((c) => c.id !== clientId),
    }));
  }, []);

  const handleSaveAppointment = useCallback((appt) => {
    if (!appt || typeof appt !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      appointments: [...(Array.isArray(prev.appointments) ? prev.appointments : []), appt],
    }));
  }, []);

  const handleUpdateAppointmentStatus = useCallback((apptId, status) => {
    if (!apptId || !status) return;
    setSalonData((prev) => ({
      ...prev,
      appointments: (Array.isArray(prev.appointments) ? prev.appointments : []).map((a) =>
        a.id === apptId ? { ...a, status } : a
      ),
    }));
  }, []);

  const handleDeleteAppointment = useCallback((apptId) => {
    if (!apptId) return;
    setSalonData((prev) => ({
      ...prev,
      appointments: (Array.isArray(prev.appointments) ? prev.appointments : []).filter((a) => a.id !== apptId),
    }));
  }, []);

  const handleUpdateProductStock = useCallback((productId, patch) => {
    if (!productId || !patch) return;
    // T-111: bound shelf stock safely between 0 and 1,000,000.
    const clean = { ...patch };
    if (clean.stockQty !== undefined && clean.stockQty !== null && clean.stockQty !== '') {
      clean.stockQty = clampStockQty(clean.stockQty);
    }
    if (clean.reorderLevel !== undefined && clean.reorderLevel !== null && clean.reorderLevel !== '') {
      clean.reorderLevel = clampStockQty(clean.reorderLevel);
    }
    setSalonData((prev) => ({
      ...prev,
      products: (Array.isArray(prev.products) ? prev.products : []).map((p) =>
        p.id === productId ? { ...p, ...clean } : p
      ),
    }));
  }, []);

  // --- Sprint 2: Grow & Team handlers ---
  const handleSaveMembershipPlan = useCallback((plan) => {
    if (!plan || typeof plan !== 'object') return;
    setSalonData((prev) => {
      const list = Array.isArray(prev.membershipPlans) ? [...prev.membershipPlans] : [];
      const idx = list.findIndex((p) => p.id === plan.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...plan };
      else list.push({ ...plan, id: plan.id || makeUniqueId('mem') });
      return { ...prev, membershipPlans: list };
    });
  }, []);

  const handleDeleteMembershipPlan = useCallback((planId) => {
    if (!planId) return;
    setSalonData((prev) => ({
      ...prev,
      membershipPlans: (Array.isArray(prev.membershipPlans) ? prev.membershipPlans : []).filter((p) => p.id !== planId),
    }));
  }, []);

  const handleAssignMembership = useCallback((m) => {
    if (!m || typeof m !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      clientMemberships: [...(Array.isArray(prev.clientMemberships) ? prev.clientMemberships : []), { ...m, id: m.id || makeUniqueId('cm') }],
    }));
  }, []);

  const handleDeleteClientMembership = useCallback((id) => {
    if (!id) return;
    setSalonData((prev) => ({
      ...prev,
      clientMemberships: (Array.isArray(prev.clientMemberships) ? prev.clientMemberships : []).filter((m) => m.id !== id),
    }));
  }, []);

  const handleIssueGiftCard = useCallback((g) => {
    if (!g || typeof g !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      giftCards: [...(Array.isArray(prev.giftCards) ? prev.giftCards : []), { ...g, id: g.id || makeUniqueId('gc') }],
      activityLog: appendLog(prev.activityLog, { kind: 'gift', text: `Gift ${g.code} Rs.${Math.round(Number(g.amount) || 0)} issued to ${g.issuedTo || ''}`, amount: Math.round(Number(g.amount) || 0) }),
    }));
  }, []);

  const handleDeleteGiftCard = useCallback((id) => {
    if (!id) return;
    setSalonData((prev) => ({
      ...prev,
      giftCards: (Array.isArray(prev.giftCards) ? prev.giftCards : []).filter((g) => g.id !== id),
    }));
  }, []);

  const handleSaveCoupon = useCallback((c) => {
    if (!c || typeof c !== 'object') return;
    setSalonData((prev) => {
      const list = Array.isArray(prev.coupons) ? [...prev.coupons] : [];
      const idx = list.findIndex((x) => x.id === c.id || String(x?.code || '').toUpperCase() === String(c?.code || '').toUpperCase());
      if (idx >= 0) list[idx] = { ...list[idx], ...c };
      else list.push({ ...c, id: c.id || makeUniqueId('cpn') });
      return { ...prev, coupons: list };
    });
  }, []);

  const handleDeleteCoupon = useCallback((id) => {
    if (!id) return;
    setSalonData((prev) => ({
      ...prev,
      coupons: (Array.isArray(prev.coupons) ? prev.coupons : []).filter((c) => c.id !== id),
    }));
  }, []);

  const handleMarkAttendance = useCallback((mark) => {
    const marks = Array.isArray(mark) ? mark : [mark];
    setSalonData((prev) => {
      let list = Array.isArray(prev.attendance) ? [...prev.attendance] : [];
      for (const m of marks) {
        if (!m || typeof m !== 'object' || !m.staffId || !m.dateISO) continue;
        const day = String(m.dateISO).slice(0, 10);
        const idx = list.findIndex((a) => a.staffId === m.staffId && String(a?.dateISO || '').slice(0, 10) === day);
        if (m.status === null || m.status === 'clear') {
          if (idx >= 0) list.splice(idx, 1);
          continue;
        }
        const row = { id: m.id || `att-${m.staffId}-${day}`, dateISO: day, staffId: m.staffId, status: m.status || 'present' };
        if (idx >= 0) list[idx] = { ...list[idx], ...row };
        else list.push(row);
      }
      return { ...prev, attendance: list };
    });
  }, []);

  const handleSavePurchase = useCallback((po) => {
    if (!po || typeof po !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      purchases: [...(Array.isArray(prev.purchases) ? prev.purchases : []), { ...po, id: po.id || makeUniqueId('po') }],
      products: (Array.isArray(prev.products) ? prev.products : []).map((p) =>
        p.id === po.productId ? { ...p, stockQty: clampStockQty((Number(p?.stockQty) || 0) + (Number(po?.qty) || 0)) } : p
      ),
      activityLog: appendLog(prev.activityLog, { kind: 'stock', text: `Stock order ${po.productName || ''} x${po.qty || 0} Rs.${Math.round(Number(po.totalCost) || 0)} (${po.supplier || ''})`, amount: Math.round(Number(po.totalCost) || 0) }),
    }));
  }, []);

  // --- Sprint 3: prepaid packages ---
  const handleSavePackagePlan = useCallback((plan) => {
    if (!plan || typeof plan !== 'object') return;
    setSalonData((prev) => {
      const list = Array.isArray(prev.packagePlans) ? [...prev.packagePlans] : [];
      const idx = list.findIndex((p) => p.id === plan.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...plan };
      else list.push({ ...plan, id: plan.id || makeUniqueId('pack') });
      return { ...prev, packagePlans: list };
    });
  }, []);

  const handleDeletePackagePlan = useCallback((planId) => {
    if (!planId) return;
    setSalonData((prev) => ({
      ...prev,
      packagePlans: (Array.isArray(prev.packagePlans) ? prev.packagePlans : []).filter((p) => p.id !== planId),
    }));
  }, []);

  const handleSellPackage = useCallback((cp) => {
    if (!cp || typeof cp !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      clientPackages: [...(Array.isArray(prev.clientPackages) ? prev.clientPackages : []), { ...cp, id: cp.id || makeUniqueId('cp') }],
    }));
  }, []);

  const handleDeleteClientPackage = useCallback((id) => {
    if (!id) return;
    setSalonData((prev) => ({
      ...prev,
      clientPackages: (Array.isArray(prev.clientPackages) ? prev.clientPackages : []).filter((p) => p.id !== id),
    }));
  }, []);

  const handleDeletePurchase = useCallback((id) => {
    if (!id) return;
    setSalonData((prev) => {
      const po = (Array.isArray(prev.purchases) ? prev.purchases : []).find((x) => x.id === id);
      return {
        ...prev,
        purchases: (Array.isArray(prev.purchases) ? prev.purchases : []).filter((x) => x.id !== id),
        products: po ? (Array.isArray(prev.products) ? prev.products : []).map((p) =>
          p.id === po.productId && p?.stockQty !== undefined && p?.stockQty !== null && p?.stockQty !== ''
            ? { ...p, stockQty: Math.max(0, (Number(p?.stockQty) || 0) - (Number(po?.qty) || 0)) }
            : p
        ) : prev.products,
      };
    });
  }, []);

  // --- Staff Payroll Settlement (Issue #2: Mark Paid, Partial Payout, Undo) ---
  const handleSavePayout = useCallback((payout) => {
    if (!payout || typeof payout !== 'object' || !payout.staffId) return;
    const amt = Math.max(0, Math.round(Number(payout.amount) || 0));
    if (amt <= 0) return;
    const nowDay = localDayKey(new Date());
    const row = {
      ...payout,
      id: payout.id || makeUniqueId('pay'),
      amount: amt,
      paymentMode: payout.paymentMode || 'UPI',
      dateISO: payout.dateISO || new Date().toISOString(),
      localDate: payout.localDate || nowDay,
      monthKey: payout.monthKey || String(payout.localDate || nowDay).slice(0, 7),
    };
    setSalonData((prev) => ({
      ...prev,
      payouts: [...(Array.isArray(prev.payouts) ? prev.payouts : []), row],
      activityLog: appendLog(prev.activityLog, {
        kind: 'payout',
        text: `Payout ${row.staffName || row.staffId} • Rs.${amt} (${row.paymentMode}) [${row.monthKey}]`,
        amount: amt,
      }),
    }));
  }, []);

  const handleDeletePayout = useCallback((payoutId) => {
    if (!payoutId) return;
    setSalonData((prev) => {
      const doomed = (Array.isArray(prev.payouts) ? prev.payouts : []).find((p) => p.id === payoutId);
      return {
        ...prev,
        payouts: (Array.isArray(prev.payouts) ? prev.payouts : []).filter((p) => p.id !== payoutId),
        activityLog: doomed
          ? appendLog(prev.activityLog, {
              kind: 'payout-undo',
              text: `Reversed payout ${doomed.staffName || doomed.staffId} • Rs.${Math.round(Number(doomed.amount) || 0)}`,
              amount: Math.round(Number(doomed.amount) || 0),
            })
          : prev.activityLog,
      };
    });
  }, []);

  // --- Unified Delete Action Confirmer (Non-blocking, never suppressed by browser) ---
  const handleConfirmDelete = useCallback(() => {
    const { type, id } = deleteConfirmation;
    if (!type || !id) return;

    if (type === 'expense') {
      setSalonData((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
    } else if (type === 'service') {
      setSalonData((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
    } else if (type === 'staff') {
      setSalonData((prev) => {
        const remainingStaff = prev.staff.filter((s) => s.id !== id);
        const nextDefaultStaff =
          prev.salonInfo?.defaultCostingStaffId === id ? 'blended' : prev.salonInfo?.defaultCostingStaffId;
        const updatedServices = prev.services.map((srv) =>
          srv.preferredStaffId === id ? { ...srv, preferredStaffId: 'blended' } : srv
        );
        return {
          ...prev,
          staff: remainingStaff,
          salonInfo: {
            ...prev.salonInfo,
            defaultCostingStaffId: nextDefaultStaff,
          },
          services: updatedServices,
        };
      });
    } else if (type === 'product') {
      setSalonData((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        services: prev.services.map((srv) => ({
          ...srv,
          materials: (srv.materials || []).filter((m) => m.productId !== id),
        })),
      }));
    }

    setDeleteConfirmation({ isOpen: false, type: null, id: null, name: '' });
  }, [deleteConfirmation]);

  // --- Global Settings & Backup Handlers ---
  const handleSaveSettings = useCallback((updatedConfig) => {
    setSalonData((prev) => {
      const { applyStaffToAllServices, ...cleanConfig } = updatedConfig;
      let updatedServices = prev.services;
      if (applyStaffToAllServices) {
        updatedServices = prev.services.map((s) => ({
          ...s,
          preferredStaffId: applyStaffToAllServices,
        }));
      }
      return {
        ...prev,
        ...cleanConfig,
        ...(cleanConfig.salonInfo ? { salonInfo: { ...prev.salonInfo, ...cleanConfig.salonInfo } } : {}),
        ...(cleanConfig.capacity ? { capacity: { ...prev.capacity, ...cleanConfig.capacity } } : {}),
        services: updatedServices,
      };
    });
  }, []);

  const handleRestoreData = useCallback((importedData) => {
    const snapshot = stampLocalSalonChanges(salonDataRef.current, mergeWithDefaultSalonData(importedData), Date.now(), TAB_ID);
    if (!persistLocal(snapshot)) throw new Error('The replacement could not be saved. Free some device storage and try again.');
    acceptSalonSnapshot(snapshot);
  }, [persistLocal]);

  const handleResetDefaults = useCallback(() => {
    // Clone via merge helper so edits can never mutate the canonical imported default.
    handleRestoreData(defaultSalonData);
  }, [handleRestoreData]);

  const handleNavigateToServices = useCallback((filter = 'all', destOverride = 'menu') => {
    setServicesHealthFilter(filter || 'all');
    const resolved = resolveRoute(destOverride || 'menu');
    setActiveTab(resolved.destination);
    setSubTabHint(resolved.subTab || 'services');
  }, []);

  const handleApplyComboAsService = useCallback((newComboService) => {
    const comboId = makeUniqueId('combo');
    const comboWithId = {
      ...newComboService,
      id: comboId,
    };
    setSalonData((prev) => ({
      ...prev,
      services: [comboWithId, ...prev.services],
    }));
    setActiveTab('menu');
    setSubTabHint('services');
    toastSuccess?.('Saved combo package to your service menu.');
  }, [toastSuccess]);

  // Palette data — computed late so all existing handlers are in scope.
  const paletteTabs = useMemo(() => {
    const quickRoutes = [
      ...DESTINATIONS.map((d) => ({ id: d.id, label: d.label, hint: d.hint, shortcut: d.shortcut })),
      { id: 'menucard', label: 'Open Client Rate Card', hint: 'Printable reception menu & audit' },
      { id: 'tools', label: 'Pricing Tools', hint: 'Length matrix, combos & discount check' },
      { id: 'planner', label: 'Monthly Profit Planner', hint: 'Daily & monthly sales goal for target profit' },
      { id: 'products', label: 'Products & Stock', hint: 'Chemicals, jars, and purchase orders' },
      { id: 'expenses', label: 'Operating Expenses', hint: 'Rent, utilities, and monthly overheads' },
      { id: 'daily', label: 'New POS Bill', hint: 'Fast client billing & receipts' },
      { id: 'staff', label: 'Staff & Payroll', hint: 'Stylists, attendance & payouts' },
    ];
    return quickRoutes.map((t) => ({ ...t, onSelect: handleSidebarSelect }));
  }, [handleSidebarSelect]);

  // Memoized evaluated services with costing for Command Palette instant search
  const evaluatedPaletteServices = useMemo(() => {
    return (salonData?.services || []).map((srv) => {
      try {
        const eco = calculateServiceEconomics(srv, salonData);
        return { ...srv, eco };
      } catch {
        return srv;
      }
    });
  }, [salonData]);

  const paletteActions = useMemo(() => [
    { id: 'quote', label: isEstimatorOpen ? 'Close Quick Quote' : 'New Quick Quote (Q)', hint: '10-second chair-side estimator', run: () => setIsEstimatorOpen((v) => !v) },
    { id: 'shortcuts', label: 'Keyboard Shortcuts (?)', hint: 'View quick navigation keys', run: () => setIsShortcutsOpen(true) },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'Paper (Light)' : 'Graphite (Dark)'} (T)`, hint: 'Toggle light and dark theme', run: toggleTheme },
    { id: 'new-service', label: 'Add New Salon Service', hint: 'Create custom service or chemical treatment', run: () => { setServiceToEdit(null); setIsServiceModalOpen(true); } },
    { id: 'new-expense', label: 'Add Operating Expense', hint: 'Log rent, utilities, or overhead bills', run: () => { setExpenseToEdit(null); setIsExpenseModalOpen(true); } },
    { id: 'new-staff', label: 'Add Salon Stylist', hint: 'Set salary and commission tier', run: () => { setStaffToEdit(null); setIsStaffModalOpen(true); } },
    { id: 'settings', label: 'Salon Settings', hint: 'Margins, GST, loyalty & chairs', run: () => setIsSettingsOpen(true) },
    { id: 'backup', label: sample ? 'Restore from backup' : 'Backup & Recovery', hint: sample ? 'Open a saved salon from a file' : 'Export JSON archive or restore snapshot', run: sample ? openSetup : () => setIsBackupOpen(true) },
  ], [isEstimatorOpen, theme, toggleTheme, sample, openSetup]);

  // Global keyboard shortcuts (1–5 destinations, Q, T, /, ?)
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.isComposing || e.altKey) return;
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || document.activeElement?.isContentEditable;

      const isMod = e.metaKey || e.ctrlKey;

      const isAnyModalOpen = Boolean(
        isPaletteOpen ||
        isShortcutsOpen ||
        isServiceModalOpen ||
        isProductModalOpen ||
        isExpenseModalOpen ||
        isStaffModalOpen ||
        isSettingsOpen ||
        isBackupOpen ||
        guideView ||
        isAuthOpen ||
        selectedServiceDetail ||
        isHairLengthModalOpen ||
        deleteConfirmation?.isOpen ||
        document.querySelector('dialog[open], div[role="dialog"]')
      );
      if (isMod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (isPaletteOpen || !isAnyModalOpen) setIsPaletteOpen((v) => !v);
        return;
      }

      if (isInput || isAnyModalOpen) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setIsShortcutsOpen(true);
        return;
      }

      if (e.key === '/' && !isMod) {
        e.preventDefault();
        setIsPaletteOpen(true);
        return;
      }

      if ((e.key === 'q' || e.key === 'Q') && !isMod) {
        e.preventDefault();
        setIsEstimatorOpen((v) => !v);
        return;
      }

      if ((e.key === 't' || e.key === 'T') && !isMod) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      const destKeyMap = {
        '1': 'today',
        '2': 'menu',
        '3': 'money',
        '4': 'clients',
        '5': 'team',
      };
      if (destKeyMap[e.key] && !isMod) {
        e.preventDefault();
        handleTabChange(destKeyMap[e.key]);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    handleTabChange,
    toggleTheme,
    activeTab,
    isPaletteOpen,
    isShortcutsOpen,
    isServiceModalOpen,
    isProductModalOpen,
    isExpenseModalOpen,
    isStaffModalOpen,
    isSettingsOpen,
    isBackupOpen,
    guideView,
    isAuthOpen,
    selectedServiceDetail,
    isHairLengthModalOpen,
    deleteConfirmation
  ]);

  return (
    <div className="studio-shell h-[100dvh] w-full max-w-full flex overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]" style={{ height: '100dvh' }}>
      <Sidebar
        activeTab={activeTab}
        onSelect={handleSidebarSelect}
        collapsed={sidebarCollapsed}
        lossCount={analytics.lossCount}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        salonName={workspaceName}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
      <Navbar
        sample={sample}
        salonData={salonData}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBackup={sample ? openSetup : () => setIsBackupOpen(true)}
        onOpenHowItWorks={() => setGuideView('Pricing')}
        onToggleEstimator={() => setIsEstimatorOpen(!isEstimatorOpen)}
        isEstimatorOpen={isEstimatorOpen}
        lastSavedTime={lastSaved}
        integrity={integrity}
        currentUser={currentUser}
        syncStatus={syncStatus}
        storageFull={storageFull}
        onOpenAuth={() => setIsAuthOpen(true)}
        mobileMenuOpen={isMobileDrawerOpen}
        onToggleMobileMenu={setIsMobileDrawerOpen}
        onForceSync={handleForceSync}
        onSignOut={handleSignOut}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
        sidebarCollapsed={sidebarCollapsed}
        onOpenPalette={() => setIsPaletteOpen(true)}
        breadcrumb={shellBreadcrumb}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />

      {updateReady && !storageFull && (
        <aside className="sample-ribbon no-print" aria-label="App update">
          <strong role="status">Update ready</strong>
          <button type="button" aria-haspopup="dialog" className="focus-ring" onClick={() => setConfirmRefresh(true)}>
            Refresh app <ArrowRight size={16} />
          </button>
          <ConfirmDialog isOpen={confirmRefresh} title="Refresh this tab?"
            description="Saved records will stay here. Finish any open bill or unsaved edits first. Other tabs will stay open."
            tone="brand" confirmLabel="Refresh now" cancelLabel="Keep working"
            onClose={() => setConfirmRefresh(false)} onConfirm={() => window.location.reload()} />
        </aside>
      )}
      {sample && (
        <aside className="sample-ribbon no-print" aria-label="Fictional sample salon">
          <span><strong><Store size={15} aria-hidden="true" /> Sample salon</strong> <span>Edits reset on reload.</span></span>
          <button className="focus-ring" type="button" aria-haspopup="dialog" onClick={openSetup}>Start my salon <ArrowRight size={16} /></button>
        </aside>
      )}

      {/* Sole content scroll container — footer sits cleanly at bottom of scroll flow */}
      <main key={activeTab} className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch]">
        <div className="max-w-7xl w-full mx-auto px-3 py-4 md:px-8 md:py-7 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:pb-8 flex flex-col min-h-full">
        {storageFull && (
          <div role="alert" className="mb-4 p-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-line)] text-sm text-[var(--text-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong>Browser storage is full — latest changes may not save.</strong> Export a JSON backup and archive bills older than 6 months to free space.
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {archiveCandidates(salonData.sales, 6).length > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const old = archiveCandidates(salonData.sales, 6);
                    const rows = old.map((s) => [
                      s?.billNo || s?.id || '',
                      s?.provisionalBillNo || '',
                      s?.id || '',
                      s?.localDate || String(s?.dateISO || '').slice(0, 10),
                      s?.clientName || 'Walk-in',
                      Math.round(Number(s?.total) || 0),
                      Math.round(Number(s?.profit) || 0),
                      s?.paymentMode || '',
                    ]);
                    const ok = downloadCSV(
                      `salon_archive_before_cleanup_${localDayKey(new Date())}.csv`,
                      toCSV(rows, ['Bill No', 'Original receipt', 'Sale ID', 'Date', 'Client', 'Total', 'Profit', 'Payment'])
                    );
                    if (ok) {
                      handleArchiveOldSales(old);
                      toastSuccess?.(`Downloaded CSV & archived ${old.length} old bills to free storage.`);
                    }
                  }}
                >
                  Free up space ({archiveCandidates(salonData.sales, 6).length} old bills)
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={sample ? openSetup : () => setIsBackupOpen(true)}>
                Open Backup &amp; Recovery
              </Button>
            </div>
          </div>
        )}

        {isEstimatorOpen && (
          <div id="quick-estimator" className="mb-6 no-print scroll-mt-24">
            <QuickPriceEstimator
              salonData={salonData}
              onClose={() => setIsEstimatorOpen(false)}
              onConvertToBill={(draft) => {
                setPendingQuoteDraft(draft);
                setIsEstimatorOpen(false);
                setActiveTab('today');
                setSubTabHint('bill');
              }}
            />
          </div>
        )}

        <div key={activeTab} className="animate-fade-up flex-1" role="tabpanel" id={`panel-${activeTab}`} aria-label={getDestinationMeta(resolveDestination(activeTab)).label} tabIndex={0}>
          <Suspense fallback={<TabLoadFallback />}>
          {resolveDestination(activeTab) === 'today' && (
            <TodayDestination
              salonData={salonData}
              analytics={analytics}
              onSectionChange={setSubTabHint}
              initialSubTab={subTabHint || (sample ? 'overview' : 'bill')}
              pendingQuoteDraft={pendingQuoteDraft}
              onClearQuoteDraft={() => setPendingQuoteDraft(null)}
              onCreateSale={handleCreateSale}
              onDeleteSale={handleDeleteSale}
              onSaveAppointment={handleSaveAppointment}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onDeleteAppointment={handleDeleteAppointment}
              onUpdateSalePayment={handleUpdateSalePayment}
              onSaveSettings={handleSaveSettings}
              onArchiveOldSales={handleArchiveOldSales}
              onUpdateSaleStaff={handleUpdateSaleStaff}
              onFirstService={() => { setServiceToEdit(null); setIsServiceModalOpen(true); }}
              onNavigateToMenu={() => handleNavigateToServices('loss', 'menu')}
            />
          )}

          {resolveDestination(activeTab) === 'menu' && (
            <MenuDestination
              salonData={salonData}
              analytics={analytics}
              onSectionChange={setSubTabHint}
              initialSubTab={subTabHint}
              initialHealthFilter={servicesHealthFilter}
              onUpdateServicePrice={handleUpdateServicePrice}
              onApplyPortfolioPlan={handleApplyPortfolioPlan}
              onApplyAllRecommendedPrices={handleApplyAllRecommendedPrices}
              onApplyThinRecommendedPrices={handleApplyThinRecommendedPrices}
              onRestoreServicesSnapshot={handleRestoreServicesSnapshot}
              onSelectServiceDetail={(srv) => setSelectedServiceDetail(srv)}
              onOpenHairLengthModal={handleOpenHairLengthModal}
              onAddNewService={() => {
                setServiceToEdit(null);
                setIsServiceModalOpen(true);
              }}
              onEditService={(srv) => {
                setServiceToEdit(srv);
                setIsServiceModalOpen(true);
              }}
              onDeleteService={handleDeleteService}
              onOpenMenuPresetsModal={sample ? undefined : () => setIsMenuPresetsOpen(true)}
              onApplyComboAsService={handleApplyComboAsService}
              onRestoreSnapshot={handleRestoreData}
            />
          )}

          {resolveDestination(activeTab) === 'money' && (
            <MoneyDestination
              salonData={salonData}
              analytics={analytics}
              onSectionChange={setSubTabHint}
              initialSubTab={subTabHint}
              onAddExpense={() => {
                setExpenseToEdit(null);
                setIsExpenseModalOpen(true);
              }}
              onEditExpense={(exp) => {
                setExpenseToEdit(exp);
                setIsExpenseModalOpen(true);
              }}
              onDeleteExpense={handleDeleteExpense}
              onAddProduct={() => {
                setProductToEdit(null);
                setIsProductModalOpen(true);
              }}
              onEditProduct={(prod) => {
                setProductToEdit(prod);
                setIsProductModalOpen(true);
              }}
              onDeleteProduct={handleDeleteProduct}
              onUpdateProductStock={handleUpdateProductStock}
              onSavePurchase={handleSavePurchase}
              onDeletePurchase={handleDeletePurchase}
            />
          )}

          {resolveDestination(activeTab) === 'clients' && (
            <ClientsDestination
              salonData={salonData}
              onSectionChange={setSubTabHint}
              initialSubTab={subTabHint}
              onCreateSale={handleCreateSale}
              onSaveClient={handleSaveClient}
              onDeleteClient={handleDeleteClient}
              onMergeClients={handleMergeClients}
              onSaveMembershipPlan={handleSaveMembershipPlan}
              onDeleteMembershipPlan={handleDeleteMembershipPlan}
              onAssignMembership={handleAssignMembership}
              onDeleteClientMembership={handleDeleteClientMembership}
              onIssueGiftCard={handleIssueGiftCard}
              onDeleteGiftCard={handleDeleteGiftCard}
              onSaveCoupon={handleSaveCoupon}
              onDeleteCoupon={handleDeleteCoupon}
              onSavePackagePlan={handleSavePackagePlan}
              onDeletePackagePlan={handleDeletePackagePlan}
              onSellPackage={handleSellPackage}
              onDeleteClientPackage={handleDeleteClientPackage}
              onUpdateSalePayment={handleUpdateSalePayment}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {resolveDestination(activeTab) === 'team' && (
            <TeamDestination
              salonData={salonData}
              onSectionChange={setSubTabHint}
              initialSubTab={subTabHint}
              onAddStaff={() => {
                setStaffToEdit(null);
                setIsStaffModalOpen(true);
              }}
              onEditStaff={(st) => {
                setStaffToEdit(st);
                setIsStaffModalOpen(true);
              }}
              onDeleteStaff={handleDeleteStaff}
              onMarkAttendance={handleMarkAttendance}
              onSavePayout={handleSavePayout}
              onDeletePayout={handleDeletePayout}
            />
          )}
          </Suspense>
        </div>

        {/* Calm non-overlapping footer inside scroll flow */}
        <footer className="mt-10 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex flex-col sm:flex-row items-center justify-between gap-1.5 no-print">
          <span>
            Salon Studio Pro · {workspaceName}
          </span>
          <span>
            Service pricing and billing
          </span>
        </footer>
        </div>
      </main>

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        lossCount={analytics.lossCount}
      />
      </div>

      <CommandPalette
        open={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        tabs={paletteTabs}
        actions={paletteActions}
        services={evaluatedPaletteServices}
        onSelectService={(srv) => {
          setSelectedServiceDetail(srv);
          setIsPaletteOpen(false);
        }}
        onNavigateToServices={handleNavigateToServices}
        currency={salonData?.salonInfo?.currency || '₹'}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {selectedServiceDetail && (
        <ServiceDetailModal
          service={selectedServiceDetail}
          salonData={salonData}
          isOpen={Boolean(selectedServiceDetail)}
          onClose={() => setSelectedServiceDetail(null)}
          onSaveService={handleSaveService}
          onEditService={(srv) => {
            setSelectedServiceDetail(null);
            setServiceToEdit(srv);
            setIsServiceModalOpen(true);
          }}
          onDeleteService={(srvId, srvName) => {
            const deleted = handleDeleteService(srvId, srvName);
            if (deleted) {
              setSelectedServiceDetail(null);
            }
          }}
        />
      )}

      {isServiceModalOpen && (
        <Suspense fallback={null}>
          <ServiceEditorDrawer
            isOpen={isServiceModalOpen}
            onClose={() => {
              setIsServiceModalOpen(false);
              setServiceToEdit(null);
            }}
            onSave={handleSaveService}
            onSaveProduct={handleSaveProduct}
            serviceToEdit={serviceToEdit}
            salonData={salonData}
          />
        </Suspense>
      )}

      {isProductModalOpen && (
        <AddEditProductModal
          isOpen={isProductModalOpen}
          onClose={() => {
            setIsProductModalOpen(false);
            setProductToEdit(null);
          }}
          onSave={handleSaveProduct}
          productToEdit={productToEdit}
          currency={salonData.salonInfo.currency}
          existingProducts={salonData.products}
        />
      )}

      {isExpenseModalOpen && (
        <AddEditExpenseModal
          isOpen={isExpenseModalOpen}
          onClose={() => {
            setIsExpenseModalOpen(false);
            setExpenseToEdit(null);
          }}
          onSave={handleSaveExpense}
          expenseToEdit={expenseToEdit}
          currency={salonData.salonInfo.currency}
        />
      )}

      {isStaffModalOpen && (
        <AddEditStaffModal
          isOpen={isStaffModalOpen}
          onClose={() => {
            setIsStaffModalOpen(false);
            setStaffToEdit(null);
          }}
          onSave={handleSaveStaff}
          staffToEdit={staffToEdit}
          capacity={salonData.capacity}
          currency={salonData.salonInfo.currency}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          salonData={salonData}
          onSaveSettings={handleSaveSettings}
          currentUser={currentUser}
          onRetryOutbox={handleRetryOutbox}
        />
      )}

      {isBackupOpen && (
        <BackupModal
          isOpen={isBackupOpen}
          storageFull={storageFull}
          onClose={() => setIsBackupOpen(false)}
          salonData={salonData}
          onRestoreData={handleRestoreData}
          onResetDefaults={handleResetDefaults}
          currentUser={currentUser}
          syncStatus={syncStatus}
          onCloudBackupNow={handleCloudBackupNow}
          onCloudRestoreNow={handleCloudRestoreNow}
          onRetryOutbox={handleRetryOutbox}
          onOpenAuth={() => {
            setIsBackupOpen(false);
            setIsAuthOpen(true);
          }}
        />
      )}

      {guideView && (
        <Suspense fallback={<span role="status" className="sr-only">Opening the pricing guide</span>}>
          <HowItWorksModal isOpen salonData={salonData} onClose={() => setGuideView(null)} />
        </Suspense>
      )}

      {(isAuthOpen || recoveryPending) && (
        <AuthModal
          key={recoveryPending ? 'recovery' : 'account'}
          isOpen={isAuthOpen || recoveryPending}
          recoveryPending={recoveryPending}
          recoveryVerified={recoveryVerified}
          onSaveNewPassword={finishPasswordRecovery}
          onCancelRecovery={cancelPasswordRecovery}
          onClose={() => setIsAuthOpen(false)}
          currentUser={currentUser}
          syncStatus={syncStatus}
          onForceSync={handleForceSync}
          onSignOut={handleSignOut}
        />
      )}

      {isHairLengthModalOpen && (
        <HairLengthMatrixModal
          isOpen={isHairLengthModalOpen}
          onClose={() => {
            setIsHairLengthModalOpen(false);
            setHairLengthModalService(null);
          }}
          service={hairLengthModalService}
          salonData={salonData}
          onAddLengthVariantsToMenu={handleAddLengthVariantsToMenu}
          onUpdateServicePrice={handleUpdateServicePrice}
          onUpdateServiceLengthTiers={handleUpdateServiceLengthTiers}
        />
      )}

      {isMenuPresetsOpen && (
        <MenuPresetsModal
          isOpen={isMenuPresetsOpen}
          onClose={() => setIsMenuPresetsOpen(false)}
          salonData={salonData}
          onLoadPreset={handleLoadMenuPreset}
          onClearMenu={handleClearMenu}
        />
      )}

      {/* T-103: Sync Conflict Choice Modal (never silently overwrites offline local edits) */}
      <ModalDialog
        isOpen={Boolean(syncConflict)}
        onClose={dismissConflict}
        title="Resolve sync difference"
        subtitle={syncConflict?.otherAccount
          ? 'This device was backed up with another account. Choose whether to copy its salon into the signed-in account.'
          : syncConflict?.cloudRecord ? 'Changes exist both on this device and in your cloud backup.'
          : 'First backup for this account. Choose whether to upload the salon stored on this device.'}
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button
              variant="secondary"
              onClick={async () => {
                if (!syncConflict?.cloudRecord) { dismissConflict(); return; }
                if (await chooseCopy(true)) toastSuccess?.('Cloud copy restored. Your previous device copy was saved.');
              }}
            >
              {syncConflict?.cloudRecord ? 'Use cloud copy' : 'Continue locally'}
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                if (await chooseCopy(false)) toastSuccess?.('This device’s salon is backed up.');
                else toastWarning?.('The upload did not complete. You can try again.');
              }}
            >
              Keep this device&apos;s data
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-xs text-[var(--text-secondary)]">
          <p>
            {syncConflict?.cloudRecord
              ? 'Choose which version to keep. Before restoring the cloud copy, this device saves a recovery copy.'
              : 'Continuing locally keeps your records on this device. You can start cloud backup again from the account menu.'}
          </p>
          <div className="grid grid-cols-2 gap-3 pro-panel p-3">
            <div>
              <div className="font-semibold text-[var(--text-primary)]">This device</div>
              <div>{(salonData?.services || []).length} services</div>
              <div>{(salonData?.sales || []).length} bills logged</div>
            </div>
            <div>
              <div className="font-semibold text-[var(--text-primary)]">Cloud copy</div>
              <div>{(syncConflict?.cloudRecord?.salonData?.services || []).length} services</div>
              <div>{(syncConflict?.cloudRecord?.salonData?.sales || []).length} bills logged</div>
            </div>
          </div>
        </div>
      </ModalDialog>

      {/* In-App Accessible & Browser-Safe Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, type: null, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
        title={
          deleteConfirmation.type === 'expense'
            ? 'Remove Overhead Expense'
            : deleteConfirmation.type === 'staff'
            ? 'Remove Team Stylist'
            : deleteConfirmation.type === 'product'
            ? 'Delete Product / Material'
            : 'Delete Salon Service'
        }
        itemType={deleteConfirmation.type}
        itemName={deleteConfirmation.name}
        message={
          deleteConfirmation.type === 'expense'
            ? 'Are you sure you want to remove this overhead expense from your monthly salon budget?'
            : deleteConfirmation.type === 'staff'
            ? 'Are you sure you want to remove this stylist? Services mapped to them will default to team blended labor rate.'
            : deleteConfirmation.type === 'product'
            ? 'Are you sure you want to delete this product? It will be removed from all service material recipes.'
            : 'Are you sure you want to remove this service from your salon menu?'
        }
        confirmText="Yes, Delete"
      />
    </div>
  );
}

export default function App() {
  const [updateReady, setUpdateReady] = useState(false);
  useLayoutEffect(() => {
    if (import.meta.env.PROD) return watchAppUpdates(setUpdateReady);
  }, []);
  const [boot, setBoot] = useState(() => {
    try {
      const data = loadSalonData();
      return localStorage.getItem(STORAGE_KEY) === null ? { sample: true, data: createSampleSalon() } : { data };
    }
    catch (error) { return { error: error.message }; }
  });
  const [message, setMessage] = useState('');
  const [setup, setSetup] = useState(false);
  const [name, setName] = useState('');
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const openOwner = useCallback(() => {
    setSetup(false);
    setMessage('');
    try { setBoot({ data: loadSalonData() }); }
    catch (error) { setBoot({ error: error.message }); }
  }, []);
  useEffect(() => {
    if (!boot.sample) return;
    const changed = event => {
      if (event.key === STORAGE_KEY && event.newValue) openOwner();
    };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [boot.sample, openOwner]);
  const begin = async file => {
    if (busy || (!file && !name.trim())) return;
    setBusy(true);
    setMessage('');
    try {
      const data = file ? await parseBackupFile(file) : newSalon(name, menu);
      const create = () => {
        if (localStorage.getItem(STORAGE_KEY) === null && !saveSalonData(data)) {
          throw new Error('Could not save your salon. Check browser storage and try again.');
        }
        openOwner();
      };
      if (navigator.locks?.request) await navigator.locks.request('salon-local-checkout', create);
      else create();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  if (boot.data) return <ToastProvider>
    <SalonStudioProApp key={boot.sample ? 'sample' : 'owner'} initialData={boot.data} sample={!!boot.sample} updateReady={updateReady}
      openOwner={openOwner} openSetup={() => { setMessage(''); setSetup(true); }} />
    {boot.sample && setup && (
      <ModalDialog isOpen title="Start my salon" icon={Store} className="salon-setup"
        onClose={busy ? undefined : () => setSetup(false)} closeOnBackdrop={!busy} size="md"
        subtitle="Your salon is saved in this browser. Sample clients, staff and transactions stay separate.">
        <form className="space-y-5 text-sm" onSubmit={e => { e.preventDefault(); begin(); }}>
          <label className="block font-medium">Salon name
            <input required autoComplete="organization" maxLength={80} value={name} disabled={busy}
              onChange={e => setName(e.target.value)} placeholder="Name as it should appear on bills"
              className="focus-ring w-full min-h-11 block px-3 mt-2 font-normal" />
          </label>
          <fieldset disabled={busy} className="space-y-2">
            <legend className="font-medium mb-1">Service menu</legend>
            {[false, true].map(keep => (
              <label className="menu-choice" key={String(keep)}>
                <input type="radio" className="focus-ring" name="menu" checked={menu === keep} onChange={() => setMenu(keep)} />
                <span>
                  <strong>{keep ? 'Keep 16 editable services' : 'Start with an empty menu'}</strong>
                  <small>{keep ? 'Use the sample prices and product costs as a starting point.' : 'Add your own services and prices as you go.'}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="text-[13px] text-[var(--text-secondary)]">For accurate margins, add your team, overheads and opening stock after setup.</p>
          {message && <p role="alert" className="text-[var(--danger)]">{message}</p>}
          <Button className="w-full" type="submit" variant="primary" disabled={!name.trim() || busy}>
            {busy ? 'Opening salon…' : 'Create salon'} <ArrowRight size={16} />
          </Button>
          <label className="backup-link">
            <FileUp size={17} /> Restore from a backup
            <input type="file" accept=".json,application/json" disabled={busy} className="sr-only"
              onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) begin(file); }} />
          </label>
        </form>
      </ModalDialog>
    )}
  </ToastProvider>;

  const recover = (data) => {
    try { setBoot({ data: recoverDeviceData(data) }); }
    catch (error) { setMessage(error.message); }
  };
  const saved = readLastGoodSnapshot();
  return (
    <main className="max-w-lg mx-auto max-h-dvh overflow-auto p-6 space-y-4 text-[var(--text-primary)]">
      <h1 className="text-xl font-semibold">Recover your salon</h1>
      <p role="alert">{message || boot.error}</p>
      <p>Automatic saves are paused. You can download the original device copy or open a saved backup to resume.</p>
      <Button variant="secondary" onClick={() => {
        try { downloadDeviceCopy(); } catch (error) { setMessage(error.message); }
      }}>Download device copy</Button>
      {saved.status === 'ok' && <Button onClick={() => recover(saved.salonData)}>Use saved recovery copy</Button>}
      <label className="block">Restore from a backup file
        <input className="block min-h-[44px] focus-ring" type="file" accept=".json,application/json" onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          try { recover(await parseBackupFile(file)); } catch (error) { setMessage(error.message); }
        }} />
      </label>
    </main>
  );
}
