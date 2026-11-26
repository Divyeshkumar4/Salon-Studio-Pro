import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import confetti from 'canvas-confetti';
import { THEME_COLORS, confettiPalette } from './design/tokens';
import { defaultSalonData } from './data/defaultSalonData';
import {
  calculateSalonAnalytics,
  calculateServiceEconomics,
  calculatePortfolioPricePlan,
  verifyMathematicalIntegrity,
  calculateServiceLengthMatrix,
  getServiceLengthTiers,
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  splitStylistCommission,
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
import HowItWorksModal from './components/modals/HowItWorksModal';
import AuthModal from './components/modals/AuthModal';
import ConfirmDeleteModal from './components/modals/ConfirmDeleteModal';
import HairLengthMatrixModal from './components/modals/HairLengthMatrixModal';
import MenuPresetsModal from './components/modals/MenuPresetsModal';
import ShortcutsModal from './components/modals/ShortcutsModal';
import { ToastProvider, useToast } from './components/Toast';
import { ModalDialog, Button } from './components/kit';
import QuickPriceEstimator from './components/QuickPriceEstimator';
import MobileBottomNav from './components/MobileBottomNav';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import { supabase, isSupabaseConfigured } from './utils/supabaseClient';
import {
  loadSalonData,
  saveSalonData,
  mergeWithDefaultSalonData,
  loadCloudSalonData,
  saveCloudSalonData,
  getLastCloudWriteUpdatedAt,
  mergeRemoteSalonData,
  enqueueOp,
  drainOutbox,
  insertHotRow,
  loadLastCloudSync,
  saveLastCloudSync,
  stableSalonFingerprint,
  resolveHydration,
  clampStockQty,
  archiveCandidates,
  jsonParseSecure,
  saveLastGoodSnapshot,
  clearPendingWholeBlobOps,
  retryDeadLetterOps,
  SYNC_CHANNEL,
  STORAGE_KEY,
} from './services/dataAccess';
import { appendLog, nextBillNo, makeUniqueId, localDayKey, giftExpiryStatus, toCSV, downloadCSV, normalizePhoneKey, getLoyaltyConfig } from './utils/opsExtended';

// Stable per-tab identity for cross-tab sync (T-102)
let _safeConfettiShoot = null;
function fireSafeConfetti(options) {
  try {
    if (typeof document === 'undefined') return;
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

function SalonStudioProApp() {
  const { success: toastSuccess, info: toastInfo, warning: toastWarning } = useToast();
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // One-time cleanup of obsolete userMode preference
  useEffect(() => {
    try {
      localStorage.removeItem('salon_pricing_user_mode');
    } catch (e) {}
  }, []);

  // 1. Core Persistent State
  const [salonData, setSalonData] = useState(() => loadSalonData());
  const [lastSaved, setLastSaved] = useState(Date.now());

  // Single product brand across every device surface (browser tab, PWA,
  // history, screenshots): "Salon Studio Pro — {Salon} | Pricing & Profitability".
  // NOTE: must stay AFTER the salonData useState above — referencing salonData
  // in the deps before its declaration throws a TDZ ReferenceError and blanks the app.
  const salonNameForTitle = salonData?.salonInfo?.name || 'Shiv Unisex Salon';
  useEffect(() => {
    try {
      document.title = `Salon Studio Pro — ${salonNameForTitle} | Pricing & Profitability`;
    } catch (e) {
      // Non-critical: static index.html title remains as fallback.
    }
  }, [salonNameForTitle]);

  // 2. Active Destination Navigation (v2 IA: Today / Menu / Money / Clients / Team)
  const [activeTab, setActiveTab] = useState('today');
  const [subTabHint, setSubTabHint] = useState(null);
  const [servicesHealthFilter, setServicesHealthFilter] = useState('all');
  const [pendingQuoteDraft, setPendingQuoteDraft] = useState(null);

  const handleTabChange = useCallback((tab) => {
    const resolved = resolveRoute(tab);
    setActiveTab(resolved.destination);
    setSubTabHint(resolved.subTab || null);
    setIsEstimatorOpen(false);
  }, []);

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
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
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

  // Light / Dark theme (presentation only — default obsidian dark).
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('salon_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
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
    try {
      localStorage.setItem('salon_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    toastInfo?.(`Switched to ${nextTheme === 'light' ? 'Paper (Light)' : 'Graphite (Dark)'} theme`);
  }, [toastInfo, theme]);

  const handleSidebarSelect = useCallback((tabId) => {
    const resolved = resolveRoute(tabId);
    setActiveTab(resolved.destination);
    setSubTabHint(resolved.subTab || null);
    setIsEstimatorOpen(false);
  }, []);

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

  // 3.1 Supabase Cloud Auth & Sync State
  const [currentUser, setCurrentUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('synced'); // 'synced' | 'syncing' | 'error'
  const [syncConflict, setSyncConflict] = useState(null);
  const isSyncingFromCloudRef = React.useRef(false);
  const lastSavedLocalStrRef = React.useRef('');
  const lastSyncedCloudStrRef = React.useRef('');
  const salonDataRef = React.useRef(salonData);
  salonDataRef.current = salonData;

  const flushOutbox = useCallback(async (userId) => {
    if (!userId || !isSupabaseConfigured || typeof localStorage === 'undefined') return null;
    return drainOutbox(localStorage, async (op) => {
      if (!op || !op.table) return;
      if (op.table === 'user_salons') {
        const ok = await saveCloudSalonData(userId, salonDataRef.current);
        if (!ok) throw new Error('Cloud sync deferred');
      } else {
        const res = await insertHotRow(op.table, op.row, userId);
        if (res?.queued) throw new Error('Offline');
      }
    });
  }, []);

  // 3.2 Listen to Supabase Auth State Changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user || null);
    }).catch((err) => {
      console.error('Error fetching Supabase session:', err);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // 3.3 When user logs in: T-103 three-way hydration (never silently overwrite offline edits)
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    let isMounted = true;

    async function syncOnLogin() {
      setSyncStatus('syncing');
      try {
        const cloudRecord = await loadCloudSalonData(currentUser.id);
        if (!isMounted) return;

        if (cloudRecord?.capWarnings?.length > 0) {
          toastWarning?.(
            `Some oversized synced lists were capped for stability (${cloudRecord.capWarnings.map((w) => w.key).join(', ')}).`
          );
        }

        const localSnapshot = salonDataRef.current;
        const lastSync = loadLastCloudSync(
          typeof localStorage !== 'undefined' ? localStorage : null,
          currentUser.id
        );
        const decision = resolveHydration({
          localData: localSnapshot,
          defaultData: defaultSalonData,
          lastSync,
          cloudRecord,
        });

        if (decision.action === 'in-sync') {
          lastSyncedCloudStrRef.current = JSON.stringify({ salonData: localSnapshot });
          saveLastCloudSync(null, {
            userId: currentUser.id,
            updatedAt: cloudRecord.updatedAt || new Date().toISOString(),
            fingerprint: decision.cloudFingerprint,
          });
          await flushOutbox(currentUser.id);
          if (isMounted) setSyncStatus('synced');
        } else if (decision.action === 'accept-cloud' && cloudRecord?.salonData) {
          saveLastGoodSnapshot(null, localSnapshot);
          isSyncingFromCloudRef.current = true;
          setSalonData(cloudRecord.salonData);
          lastSyncedCloudStrRef.current = JSON.stringify({ salonData: cloudRecord.salonData });
          saveLastCloudSync(null, {
            userId: currentUser.id,
            updatedAt: cloudRecord.updatedAt || new Date().toISOString(),
            fingerprint: decision.cloudFingerprint,
          });
          await flushOutbox(currentUser.id);
          if (isMounted) setSyncStatus('synced');
        } else if (decision.action === 'push-local') {
          const ok = await saveCloudSalonData(currentUser.id, localSnapshot);
          if (ok) {
            clearPendingWholeBlobOps();
            lastSyncedCloudStrRef.current = JSON.stringify({ salonData: localSnapshot });
            saveLastCloudSync(null, {
              userId: currentUser.id,
              updatedAt: getLastCloudWriteUpdatedAt() || new Date().toISOString(),
              fingerprint: decision.localFingerprint,
            });
            await flushOutbox(currentUser.id);
          }
          if (isMounted) setSyncStatus(ok ? 'synced' : 'error');
        } else if (decision.action === 'conflict' && cloudRecord?.salonData) {
          saveLastGoodSnapshot(null, localSnapshot);
          setSyncConflict({ cloudRecord, reason: decision.reason });
          if (isMounted) setSyncStatus('synced');
        }
      } catch (err) {
        console.error('Cloud synchronization error on login:', err);
        if (isMounted) setSyncStatus('error');
      }
    }

    syncOnLogin();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, flushOutbox, toastWarning]);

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

  useEffect(() => {
    const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const timer = setTimeout(() => {
      try {
        const serialized = JSON.stringify(salonData);
        if (serialized !== lastSavedLocalStrRef.current) {
          const ok = saveSalonData(salonData);
          if (ok) {
            lastSavedLocalStrRef.current = serialized;
            scheduleCrossTabBroadcast(salonData, serialized);
            setLastSaved(Date.now());
            setStorageFull(false);
          } else {
            // Quota failure: keep in-memory state, warn loudly, never pretend data is safe.
            setStorageFull(true);
          }
        }
      } catch (err) {
        console.error('Local auto-save error:', err);
        setStorageFull(true);
      }
    }, isCoarsePointer ? 1000 : 300);

    return () => clearTimeout(timer);
  }, [salonData, scheduleCrossTabBroadcast]);

  // 4.05 Cross-tab sync (T-102): broadcast every persisted local save
  // (whole-blob transport, debounced) and merge every OTHER tab's save
  // per-entity so two open tabs never overwrite each other's work.
  // Loop guards: own-tab echoes ignored by TAB_ID; converged merges return the
  // same state object so React skips the re-render (no re-save, no
  // re-broadcast); a payload we just received is never echoed back out.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const applyRemoteSalonData = (remoteSalonData, rawReceivedStr) => {
      if (!remoteSalonData || typeof remoteSalonData !== 'object' || Array.isArray(remoteSalonData)) return;
      if (rawReceivedStr) lastReceivedSyncStrRef.current = rawReceivedStr;
      setSalonData((prev) => {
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
  }, []);

  // 4.1 Debounced Cloud Sync (Debounced 2000ms with dirty payload check to prevent UI jank & network storms)
  // Phase 2: offline errors enqueue to salon_outbox_v1 + BroadcastChannel salon-sync notifies tabs.
  useEffect(() => {
    // If hydrated from cloud just now, skip redundant re-upload
    if (isSyncingFromCloudRef.current) {
      isSyncingFromCloudRef.current = false;
      return;
    }

    if (!currentUser?.id || !isSupabaseConfigured) return;

    const timer = setTimeout(async () => {
      try {
        const currentPayload = JSON.stringify({ salonData });
        if (currentPayload === lastSyncedCloudStrRef.current) {
          return;
        }

        setSyncStatus('syncing');
        const ok = await saveCloudSalonData(currentUser.id, salonData);
        if (ok) {
          clearPendingWholeBlobOps();
          lastSyncedCloudStrRef.current = currentPayload;
          saveLastCloudSync(null, {
            userId: currentUser.id,
            updatedAt: getLastCloudWriteUpdatedAt() || new Date().toISOString(),
            fingerprint: stableSalonFingerprint(salonData),
          });
          await flushOutbox(currentUser.id);
          setSyncStatus('synced');
        } else {
          setSyncStatus('error');
        }
      } catch (err) {
        console.error('Cloud auto-save error:', err);
        try {
          enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, {
            opId: `whole-blob-${currentUser.id}`,
            table: 'user_salons',
            row: { updatedAt: new Date().toISOString() },
            userId: currentUser.id,
          });
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel(SYNC_CHANNEL);
            ch.postMessage({ type: 'salon-changed', tabId: TAB_ID, updatedAt: new Date().toISOString(), origin: 'cloud-error' });
            ch.close();
          }
        } catch {}
        setSyncStatus('error');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [salonData, currentUser?.id, flushOutbox]);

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
    const phone = normalizePhoneKey(sale?.clientPhone);
    const resolvedIdx = findClientIndexForSale(list, sale);
    const idx = list.findIndex((c) => {
      return list.indexOf(c) === resolvedIdx;
      return false;
    });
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

  // Synchronous invoice counter: assigned BEFORE setState so the receipt can
  // print the bill number instantly, and two fast bills can never share one.
  const invoiceSeqRef = React.useRef(0);
  useEffect(() => {
    invoiceSeqRef.current = Math.max(0, Math.floor(Number(salonData.invoiceSeq) || 0));
  }, [salonData.invoiceSeq]);

  const handleCreateSale = useCallback((sale, opts = {}) => {
    if (!sale || typeof sale !== 'object') return '';
    const seq = invoiceSeqRef.current + 1;
    invoiceSeqRef.current = seq;
    const stamped = { ...sale, billNo: sale.billNo || nextBillNo(seq) };
    setSalonData((prev) => {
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
      // Loyalty: deduct redeemed, add earned — matched on phone first, then name.
      const redeemPts = Math.max(0, Math.floor(Number(finalStamped?.loyaltyPointsUsed ?? finalStamped?.loyaltyRedeemed) || 0));
      const redeem = Math.max(0, Math.floor(Number(finalStamped?.loyaltyRedeemed) || 0));
      const earn = Math.max(0, Math.floor(Number(finalStamped?.loyaltyEarned) || 0));
      if ((redeem > 0 || earn > 0) && Array.isArray(clients)) {
        const createLoyaltyIdx = findClientIndexForSale(clients, finalStamped);
        const name = String(stamped?.clientName || '').trim().toLowerCase();
        const idx = clients.findIndex((c) => {
          return clients.indexOf(c) === createLoyaltyIdx;
          return false;
        });
        if (idx >= 0) {
          const c = clients[idx];
          const next = [...clients];
          next[idx] = { ...c, points: Math.max(0, Math.floor(Number(c?.points) || 0) - redeemPts + earn) };
          clients = next;
        }
      }
      // Inventory accountant: every billed service consumes its recipe from the
      // shelf (purchases go IN, bills go OUT). Untracked products are skipped,
      // shelf never drops below zero — the low-stock alert fires instead.
      let products = Array.isArray(prev.products) ? [...prev.products] : [];
      const services = Array.isArray(prev.services) ? prev.services : [];
      const usage = new Map();
      for (const it of Array.isArray(stamped?.items) ? stamped.items : []) {
        const svc = services.find((s) => s?.id === it?.serviceId);
        if (!svc || !Array.isArray(svc.materials)) continue;
        const q = Math.max(0, Number(it?.qty) || 0);
        if (q <= 0) continue;
        const lenMult = (it?.lengthKey && HAIR_LENGTH_TIERS[it.lengthKey]?.productMultiplier ? HAIR_LENGTH_TIERS[it.lengthKey].productMultiplier : 1) * (it?.densityKey && HAIR_DENSITY_TIERS[it.densityKey]?.productMultiplier ? HAIR_DENSITY_TIERS[it.densityKey].productMultiplier : 1);
        for (const m of svc.materials) {
          if (!m?.productId) continue;
          usage.set(m.productId, (usage.get(m.productId) || 0) + Math.max(0, Number(m?.quantity) || 0) * q * lenMult);
        }
      }
      if (usage.size > 0) {
        products = products.map((p) => {
          const used = usage.get(p?.id);
          if (!used) return p;
          if (p?.stockQty === undefined || p?.stockQty === null || p?.stockQty === '') return p;
          return { ...p, stockQty: Math.max(0, (Number(p?.stockQty) || 0) - used) };
        });
      }
      const tenderBits = [];
      if (gAmt > 0) tenderBits.push(`gift ${Math.round(gAmt)}`);
      if (packAmt > 0) tenderBits.push(`pack ${Math.round(packAmt)}`);
      if (redeem > 0) tenderBits.push(`loyalty ${redeem}`);
      const activityLog = appendLog(prev.activityLog, {
        kind: 'sale',
        text: `Bill ${finalStamped.billNo} • ${finalStamped.clientName || 'Walk-in'} • Rs.${Math.round(Number(finalStamped.total) || 0)} (${finalStamped.paymentMode || 'Cash'})${tenderBits.length ? ` [${tenderBits.join(', ')}]` : ''}`,
        amount: Math.round(Number(finalStamped.total) || 0),
      });
      const appointments = finalStamped?.linkedAppointmentId
        ? (Array.isArray(prev.appointments) ? prev.appointments : []).map((a) =>
            a?.id === finalStamped.linkedAppointmentId ? { ...a, status: 'done' } : a
          )
        : prev.appointments;
      return {
        ...prev,
        invoiceSeq: Math.max(seq, Math.floor(Number(prev.invoiceSeq) || 0)),
        sales: [...(Array.isArray(prev.sales) ? prev.sales : []), finalStamped],
        appointments,
        clients,
        giftCards,
        clientPackages,
        products,
        activityLog,
      };
    });
    if (!opts?.silentToast) {
      toastSuccess?.(`Generated Bill #${stamped.billNo} for ${stamped.clientName || 'Walk-in'} (₹${Math.round(Number(stamped.total) || 0).toLocaleString('en-IN')})`);
    }
    return stamped.billNo;
  }, [toastSuccess]);

  const handleUpdateSalePayment = useCallback((saleId, mode) => {
    // Front-desk reality: "Pending" clients pay on the next visit. Flipping the
    // mode keeps history (no delete/re-bill) and instantly shrinks "still owed".
    if (!saleId || !mode) return;
    const clean = String(mode).trim() || 'Cash';
    setSalonData((prev) => {
      const target = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      const wasPending = String(target?.paymentMode || '').toLowerCase() === 'pending';
      const nowPaid = clean.toLowerCase() !== 'pending';
      const deferredPts = (wasPending && nowPaid && getLoyaltyConfig(prev.salonInfo).enabled)
        ? Math.max(0, Math.floor(Number(target?.pendingLoyaltyEarned) || 0))
        : 0;
      let nextClients = prev.clients;
      if (deferredPts > 0 && Array.isArray(prev.clients)) {
        const cIdx = findClientIndexForSale(prev.clients, target);
        if (cIdx >= 0) {
          nextClients = [...prev.clients];
          nextClients[cIdx] = { ...nextClients[cIdx], points: Math.max(0, Math.floor(Number(nextClients[cIdx]?.points) || 0) + deferredPts) };
        }
      }
      const activityLog = target
        ? appendLog(prev.activityLog, { kind: 'pay', text: `Marked paid ${target.billNo || target.id} • Rs.${Math.round(Number(target.total) || 0)} → ${clean}`, amount: Math.round(Number(target.total) || 0) })
        : prev.activityLog;
      return {
        ...prev,
        clients: nextClients,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).map((s) =>
          s.id === saleId
            ? {
                ...s,
                paymentMode: clean,
                ...(deferredPts > 0 ? { loyaltyEarned: Math.max(0, Math.floor(Number(s.loyaltyEarned) || 0) + deferredPts), pendingLoyaltyEarned: 0 } : {}),
              }
            : s
        ),
        activityLog,
      };
    });
  }, []);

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

  const handleArchiveOldSales = useCallback((months = 6) => {
    // The CSV is downloaded by the caller BEFORE this runs. Archive only
    // removes bills; clients/notes/loyalty/memberships are never touched.
    const m = Math.max(1, Number(months) || 6);
    const cut = new Date();
    cut.setMonth(cut.getMonth() - m);
    const y = cut.getFullYear();
    const mo = String(cut.getMonth() + 1).padStart(2, '0');
    const d = String(cut.getDate()).padStart(2, '0');
    const cutKey = `${y}-${mo}-${d}`;
    setSalonData((prev) => {
      const old = (Array.isArray(prev.sales) ? prev.sales : []).filter((s) => {
        const k = typeof s?.localDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s.localDate)
          ? s.localDate.slice(0, 10)
          : String(s?.dateISO || '').slice(0, 10);
        return k < cutKey;
      });
      if (old.length === 0) return prev;
      return {
        ...prev,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).filter((s) => !old.includes(s)),
        activityLog: appendLog(prev.activityLog, { kind: 'archive', text: `Archived ${old.length} bills older than ${cutKey} (CSV downloaded first)`, amount: 0 }),
      };
    });
  }, []);

  const handleDeleteSale = useCallback((saleId) => {
    if (!saleId) return;
    // Deleting a bill must undo everything its save did — otherwise gift
    // balances, package wallets, loyalty points and client lifetime stats
    // silently drift from reality every time staff fix a wrong bill.
    setSalonData((prev) => {
      const doomed = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      if (!doomed) return prev;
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
            Boolean(p?.endsISO && localDayKey(new Date(p.endsISO)) < nowDay);
          return {
            ...p,
            balance: (Number(p?.balance) || 0) + packAmt,
            status: packExpired ? 'expired' : 'active',
          };
        });
      }

      let clients = Array.isArray(prev.clients) ? [...prev.clients] : [];
      const doomedClientIdx = findClientIndexForSale(clients, doomed);
      const name = String(doomed?.clientName || '').trim().toLowerCase();
      const idx = clients.findIndex((c) => {
        return clients.indexOf(c) === doomedClientIdx;
        return false;
      });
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

      // Inventory restore: putting the recipe back on the shelf mirrors the
      // deduction made at billing time. Manual stock edits are separate.
      let products = Array.isArray(prev.products) ? [...prev.products] : [];
      const services = Array.isArray(prev.services) ? prev.services : [];
      const giveBack = new Map();
      for (const it of Array.isArray(doomed?.items) ? doomed.items : []) {
        const svc = services.find((s) => s?.id === it?.serviceId);
        if (!svc || !Array.isArray(svc.materials)) continue;
        const q = Math.max(0, Number(it?.qty) || 0);
        if (q <= 0) continue;
        const lenMult = (it?.lengthKey && HAIR_LENGTH_TIERS[it.lengthKey]?.productMultiplier ? HAIR_LENGTH_TIERS[it.lengthKey].productMultiplier : 1) * (it?.densityKey && HAIR_DENSITY_TIERS[it.densityKey]?.productMultiplier ? HAIR_DENSITY_TIERS[it.densityKey].productMultiplier : 1);
        for (const m of svc.materials) {
          if (!m?.productId) continue;
          giveBack.set(m.productId, (giveBack.get(m.productId) || 0) + Math.max(0, Number(m?.quantity) || 0) * q * lenMult);
        }
      }
      if (giveBack.size > 0) {
        products = products.map((p) => {
          const back = giveBack.get(p?.id);
          if (!back) return p;
          if (p?.stockQty === undefined || p?.stockQty === null || p?.stockQty === '') return p;
          return { ...p, stockQty: clampStockQty((Number(p?.stockQty) || 0) + back) };
        });
      }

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

      return { ...prev, sales, giftCards, clientPackages, clients, products, activityLog };
    });
  }, []);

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
    const merged = mergeWithDefaultSalonData(importedData);
    setSalonData(merged);
    saveSalonData(merged);
  }, []);

  const handleResetDefaults = useCallback(() => {
    // Clone via merge helper so edits can never mutate the canonical imported default.
    setSalonData(mergeWithDefaultSalonData(defaultSalonData));
  }, []);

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

  const handleForceSync = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      const snapshot = salonDataRef.current;
      const ok = await saveCloudSalonData(currentUser.id, snapshot);
      if (ok) {
        clearPendingWholeBlobOps();
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData: snapshot });
        saveLastCloudSync(null, {
          userId: currentUser.id,
          updatedAt: getLastCloudWriteUpdatedAt() || new Date().toISOString(),
          fingerprint: stableSalonFingerprint(snapshot),
        });
        await flushOutbox(currentUser.id);
      }
      setSyncStatus(ok ? 'synced' : 'error');
    } catch (err) {
      console.error('Manual force sync error:', err);
      setSyncStatus('error');
    }
  }, [currentUser, flushOutbox]);

  const handleRetryOutbox = useCallback(async () => {
    retryDeadLetterOps();
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    await flushOutbox(currentUser.id);
    await handleForceSync();
    return true;
  }, [currentUser?.id, flushOutbox, handleForceSync]);

  // Offline-network realist: salon WiFi dies mid-day and the debounced cloud
  // save fails with no retry — those bills would sit unsynced until the NEXT
  // edit. The moment the browser reports connectivity back, push everything.
  useEffect(() => {
    const pushOnReconnect = () => {
      if (currentUser?.id && isSupabaseConfigured) {
        flushOutbox(currentUser.id).catch(() => {});
        handleForceSync();
      }
    };
    window.addEventListener('online', pushOnReconnect);
    return () => window.removeEventListener('online', pushOnReconnect);
  }, [currentUser?.id, handleForceSync, flushOutbox]);

  const handleCloudBackupNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const snapshot = salonDataRef.current;
      const ok = await saveCloudSalonData(currentUser.id, snapshot);
      if (ok) {
        clearPendingWholeBlobOps();
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData: snapshot });
        saveLastCloudSync(null, {
          userId: currentUser.id,
          updatedAt: getLastCloudWriteUpdatedAt() || new Date().toISOString(),
          fingerprint: stableSalonFingerprint(snapshot),
        });
        await flushOutbox(currentUser.id);
        setSyncStatus('synced');
        return true;
      }
      setSyncStatus('error');
      return false;
    } catch (err) {
      console.error('Manual cloud backup error:', err);
      setSyncStatus('error');
      return false;
    }
  }, [currentUser?.id, flushOutbox]);

  const handleCloudRestoreNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const cloudRecord = await loadCloudSalonData(currentUser.id);
      if (cloudRecord && cloudRecord.salonData) {
        saveLastGoodSnapshot(null, salonDataRef.current);
        isSyncingFromCloudRef.current = true;
        setSalonData(cloudRecord.salonData);
        lastSyncedCloudStrRef.current = JSON.stringify({
          salonData: cloudRecord.salonData,
        });
        saveLastCloudSync(null, {
          userId: currentUser.id,
          updatedAt: cloudRecord.updatedAt || new Date().toISOString(),
          fingerprint: stableSalonFingerprint(cloudRecord.salonData),
        });
        setSyncStatus('synced');
        return true;
      }
      setSyncStatus('synced');
      return false;
    } catch (err) {
      console.error('Manual cloud restore error:', err);
      setSyncStatus('error');
      return false;
    }
  }, [currentUser?.id]);

  const handleSignOut = useCallback(async () => {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
      setCurrentUser(null);
      setSyncConflict(null);
      setSyncStatus('synced');
      setIsAuthOpen(false);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  }, []);

  // Palette data — computed late so all existing handlers are in scope.
  const paletteTabs = useMemo(() => {
    const quickRoutes = [
      ...DESTINATIONS.map((d) => ({ id: d.id, label: d.label, hint: d.hint, shortcut: d.shortcut })),
      { id: 'menucard', label: 'Client Rate Card', hint: 'Printable reception menu & audit' },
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
    { id: 'ratecard', label: 'Open Client Rate Card', hint: 'Printable reception menu', run: () => handleSidebarSelect('menucard') },
    { id: 'shortcuts', label: 'Keyboard Shortcuts (?)', hint: 'View quick navigation keys', run: () => setIsShortcutsOpen(true) },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'Paper (Light)' : 'Graphite (Dark)'} (T)`, hint: 'Toggle light and dark theme', run: toggleTheme },
    { id: 'new-service', label: 'Add New Salon Service', hint: 'Create custom service or chemical treatment', run: () => { setServiceToEdit(null); setIsServiceModalOpen(true); } },
    { id: 'new-expense', label: 'Add Operating Expense', hint: 'Log rent, utilities, or overhead bills', run: () => { setExpenseToEdit(null); setIsExpenseModalOpen(true); } },
    { id: 'new-staff', label: 'Add Salon Stylist', hint: 'Set salary and commission tier', run: () => { setStaffToEdit(null); setIsStaffModalOpen(true); } },
    { id: 'settings', label: 'Salon Settings', hint: 'Margins, GST, loyalty & chairs', run: () => setIsSettingsOpen(true) },
    { id: 'backup', label: 'Backup & Recovery', hint: 'Export JSON archive or restore snapshot', run: () => setIsBackupOpen(true) },
  ], [isEstimatorOpen, handleSidebarSelect, theme, toggleTheme]);

  // Global keyboard shortcuts (1–5 destinations, Q, T, /, ?)
  useEffect(() => {
    const onKey = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || document.activeElement?.isContentEditable;

      const isMod = e.metaKey || e.ctrlKey;

      if (isMod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsPaletteOpen((v) => !v);
        return;
      }

      if (isInput) return;

      const isAnyModalOpen = Boolean(
        isPaletteOpen ||
        isShortcutsOpen ||
        isServiceModalOpen ||
        isProductModalOpen ||
        isExpenseModalOpen ||
        isStaffModalOpen ||
        isSettingsOpen ||
        isBackupOpen ||
        isHowItWorksOpen ||
        isAuthOpen ||
        selectedServiceDetail ||
        isHairLengthModalOpen ||
        deleteConfirmation?.isOpen ||
        document.querySelector('dialog[open], div[role="dialog"]')
      );
      if (isAnyModalOpen) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setIsShortcutsOpen(true);
        return;
      }

      if (e.key === '/' && !isMod) {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][aria-label*="Search"]') || document.querySelector('input[type="text"]');
        searchInput?.focus();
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
    isHowItWorksOpen,
    isAuthOpen,
    selectedServiceDetail,
    isHairLengthModalOpen,
    deleteConfirmation
  ]);

  return (
    <div className="h-[100dvh] w-full max-w-full flex overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]" style={{ height: '100dvh' }}>
      <Sidebar
        activeTab={activeTab}
        onSelect={handleSidebarSelect}
        collapsed={sidebarCollapsed}
        lossCount={analytics.lossCount}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenPalette={() => setIsPaletteOpen(true)}
        salonName={salonNameForTitle}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
      <Navbar
        salonData={salonData}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBackup={() => setIsBackupOpen(true)}
        onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
        onToggleEstimator={() => setIsEstimatorOpen(!isEstimatorOpen)}
        isEstimatorOpen={isEstimatorOpen}
        lastSavedTime={lastSaved}
        integrity={integrity}
        currentUser={currentUser}
        syncStatus={syncStatus}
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

      {/* Sole content scroll container — footer sits cleanly at bottom of scroll flow */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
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
                      s?.localDate || String(s?.dateISO || '').slice(0, 10),
                      s?.clientName || 'Walk-in',
                      Math.round(Number(s?.total) || 0),
                      Math.round(Number(s?.profit) || 0),
                      s?.paymentMode || '',
                    ]);
                    const ok = downloadCSV(
                      `salon_archive_before_cleanup_${localDayKey(new Date())}.csv`,
                      toCSV(rows, ['Bill No', 'Date', 'Client', 'Total', 'Profit', 'Payment'])
                    );
                    if (ok) {
                      handleArchiveOldSales(6);
                      toastSuccess?.(`Downloaded CSV & archived ${old.length} old bills to free storage.`);
                    }
                  }}
                >
                  Free up space ({archiveCandidates(salonData.sales, 6).length} old bills)
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => setIsBackupOpen(true)}>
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

        <div key={activeTab} className="animate-fade-up flex-1" role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} tabIndex={0}>
          <Suspense fallback={<TabLoadFallback />}>
          {resolveDestination(activeTab) === 'today' && (
            <TodayDestination
              salonData={salonData}
              analytics={analytics}
              initialSubTab={subTabHint}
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
              onNavigateToMenu={() => handleNavigateToServices('loss', 'menu')}
            />
          )}

          {resolveDestination(activeTab) === 'menu' && (
            <MenuDestination
              salonData={salonData}
              analytics={analytics}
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
              onOpenMenuPresetsModal={() => setIsMenuPresetsOpen(true)}
              onApplyComboAsService={handleApplyComboAsService}
              onRestoreSnapshot={handleRestoreData}
            />
          )}

          {resolveDestination(activeTab) === 'money' && (
            <MoneyDestination
              salonData={salonData}
              analytics={analytics}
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
            Salon Studio Pro · {salonNameForTitle}
          </span>
          <span>
            Unit Economics &amp; Profit Protection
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
          onRetryOutbox={handleRetryOutbox}
        />
      )}

      {isBackupOpen && (
        <BackupModal
          isOpen={isBackupOpen}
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

      {isHowItWorksOpen && (
        <HowItWorksModal
          isOpen={isHowItWorksOpen}
          onClose={() => setIsHowItWorksOpen(false)}
          currency={salonData.salonInfo.currency}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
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
        onClose={() => setSyncConflict(null)}
        title="Resolve sync difference"
        subtitle="Changes exist both on this device and in your cloud backup."
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                const cloudRecord = syncConflict?.cloudRecord;
                if (!cloudRecord?.salonData) {
                  setSyncConflict(null);
                  return;
                }
                saveLastGoodSnapshot(null, salonDataRef.current);
                isSyncingFromCloudRef.current = true;
                setSalonData(cloudRecord.salonData);
                lastSyncedCloudStrRef.current = JSON.stringify({ salonData: cloudRecord.salonData });
                if (currentUser?.id) {
                  saveLastCloudSync(null, {
                    userId: currentUser.id,
                    updatedAt: cloudRecord.updatedAt || new Date().toISOString(),
                    fingerprint: stableSalonFingerprint(cloudRecord.salonData),
                  });
                }
                setSyncConflict(null);
                toastSuccess?.('Restored cloud copy (this device copy saved to local backup).');
              }}
            >
              Use cloud copy
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                setSyncConflict(null);
                if (currentUser?.id) {
                  await handleForceSync();
                  toastSuccess?.('Kept this device data and updated cloud backup.');
                }
              }}
            >
              Keep this device&apos;s data
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-xs text-[var(--text-secondary)]">
          <p>
            Choose which version to keep. Before switching, a safety snapshot of this device is stored locally.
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
  return (
    <ToastProvider>
      <SalonStudioProApp />
    </ToastProvider>
  );
}
