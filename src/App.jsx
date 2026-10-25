import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import confetti from 'canvas-confetti';
import { defaultSalonData } from './data/defaultSalonData';
import { loadSalonData, saveSalonData, mergeWithDefaultSalonData } from './utils/storage';
import { calculateSalonAnalytics, calculateServiceEconomics, verifyMathematicalIntegrity, calculateServiceLengthMatrix, getServiceLengthTiers } from './utils/pricingCalculations';

import Navbar from './components/Navbar';
// Tabs are code-split (ADR-0005): first paint ships only the shell; each tab
// chunk loads on demand and caches. Guarded by src/utils/test-guards.js and
// scripts/check-bundle-budget.js — do not revert to static imports.
const OverviewTab = lazy(() => import('./components/OverviewTab'));
const ServicesTab = lazy(() => import('./components/ServicesTab'));
const ExpensesTab = lazy(() => import('./components/ExpensesTab'));
const StaffTab = lazy(() => import('./components/StaffTab'));
const ProductsTab = lazy(() => import('./components/ProductsTab'));
const FormulasTab = lazy(() => import('./components/FormulasTab'));
const MenuCardTab = lazy(() => import('./components/MenuCardTab'));
const BusinessToolsTab = lazy(() => import('./components/BusinessToolsTab'));
const DailyBusinessTab = lazy(() => import('./components/DailyBusinessTab'));
const GrowTeamTab = lazy(() => import('./components/GrowTeamTab'));

import ServiceDetailModal from './components/modals/ServiceDetailModal';
import AddEditServiceModal from './components/modals/AddEditServiceModal';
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
import QuickPriceEstimator from './components/QuickPriceEstimator';
import MobileBottomNav from './components/MobileBottomNav';
import MobileSalonDock from './components/mobile/MobileSalonDock';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import { supabase, isSupabaseConfigured } from './utils/supabaseClient';
import {
  loadCloudSalonData,
  saveCloudSalonData,
  mergeRemoteSalonData,
  jsonParseSecure,
  SYNC_CHANNEL,
  STORAGE_KEY,
} from './services/dataAccess';
import { appendLog, nextBillNo } from './utils/opsExtended';

// Stable per-tab identity for cross-tab sync (T-102): lets every tab ignore
// its own broadcast echoes. Generated once per page load, never persisted.
const TAB_ID = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Skeleton shown while a code-split tab chunk loads (first visit per tab only;
// cached afterwards). Calm and silent, matches the dark shell.
function TabLoadFallback() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading section">
      <div className="h-24 rounded-2xl bg-slate-800/60" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-20 rounded-xl bg-slate-800/40 sm:col-span-2" />
        <div className="h-20 rounded-xl bg-slate-800/40" />
      </div>
      <div className="h-64 rounded-2xl bg-slate-800/30" />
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

  // 2. Active View Navigation with React 19 startTransition support
  const [activeTab, setActiveTab] = useState('overview');
  const [servicesHealthFilter, setServicesHealthFilter] = useState('all');

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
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
      if (meta) meta.setAttribute('content', '#f8fafc');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
      if (meta) meta.setAttribute('content', '#08090c');
    }
    try {
      localStorage.setItem('salon_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    // Toast lives OUTSIDE the state updater: StrictMode double-invokes
    // updater functions, which duplicated this toast in development.
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    toastInfo?.(`Switched to ${theme === 'dark' ? 'Alabaster Snow' : 'Dark Obsidian'} theme`);
  }, [toastInfo, theme]);

  // Sidebar selection reuses existing navigation primitives — unified routing.
  const handleSidebarSelect = useCallback((tabId) => {
    setActiveTab(tabId);
    setIsEstimatorOpen(false);
  }, []);

  const shellBreadcrumb = useMemo(() => {
    const map = {
      overview: { group: 'Operations', label: 'Executive Dashboard' },
      daily: { group: 'Operations', label: 'Daily Business & POS' },
      services: { group: 'Management', label: 'Services & Pricing' },
      expenses: { group: 'Management', label: 'Operating Expenses' },
      staff: { group: 'Management', label: 'Stylist Compensation' },
      products: { group: 'Management', label: 'Chemical Inventory' },
      grow: { group: 'Management', label: 'Client Retention & Team' },
      menucard: { group: 'Strategy & Tools', label: 'Client Rate Card' },
      formulas: { group: 'Strategy & Tools', label: 'Financial Proofs' },
      tools: { group: 'Strategy & Tools', label: 'Business Growth Tools' },
    };
    return map[activeTab] || { group: 'Operations', label: activeTab };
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
  const isSyncingFromCloudRef = React.useRef(false);
  const lastSavedLocalStrRef = React.useRef('');
  const lastSyncedCloudStrRef = React.useRef('');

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

  // 3.3 When user logs in: fetch their cloud salon data or migrate local data to cloud
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    let isMounted = true;

    async function syncOnLogin() {
      setSyncStatus('syncing');
      try {
        const cloudRecord = await loadCloudSalonData(currentUser.id);
        if (!isMounted) return;

        if (cloudRecord && cloudRecord.salonData) {
          // Phase 2 conflict guard: cloud-newer prompts instead of blind overwrite.
          // Local is quarantined to salonprice_pro_last_good before hydrate.
          try {
            const { isCloudNewer } = await import('./utils/phase2Sync.js');
            const localStamp = lastSyncedCloudStrRef.current ? JSON.parse(lastSyncedCloudStrRef.current)?.salonData?.updatedAt : null;
            if (isCloudNewer(localStamp, cloudRecord.updatedAt)) {
              try { localStorage.setItem('salonprice_pro_last_good', JSON.stringify({ salonData })); } catch {}
            }
          } catch {}
          // Cloud data exists: hydrate local state
          isSyncingFromCloudRef.current = true;
          setSalonData(cloudRecord.salonData);
          lastSyncedCloudStrRef.current = JSON.stringify({
            salonData: cloudRecord.salonData,
          });
          setSyncStatus('synced');
        } else {
          // First login or new account: automatically migrate current local salonData to cloud
          await saveCloudSalonData(currentUser.id, salonData);
          lastSyncedCloudStrRef.current = JSON.stringify({ salonData });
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
  }, [currentUser?.id]);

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
          lastSyncedCloudStrRef.current = currentPayload;
          setSyncStatus('synced');
        } else {
          setSyncStatus('error');
        }
      } catch (err) {
        console.error('Cloud auto-save error:', err);
        try {
          const { enqueueOp, SYNC_CHANNEL } = await import('./utils/phase2Sync.js');
          enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, { table: 'user_salons', row: { updatedAt: new Date().toISOString() }, userId: currentUser.id });
          try { new BroadcastChannel(SYNC_CHANNEL).postMessage({ type: 'salon-changed', tabId: 'self', updatedAt: new Date().toISOString(), origin: 'cloud-error' }); } catch {}
        } catch {}
        setSyncStatus('error');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [salonData, currentUser?.id]);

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
    setSalonData((prev) => {
      const targetService = prev.services?.find((s) => s.id === serviceId);
      const name = targetService?.name || 'Service';
      const curr = prev.salonInfo?.currency || '₹';
      toastSuccess?.(`Updated price for ${name}: ${curr}${numeric.toLocaleString('en-IN')}`);
      return {
        ...prev,
        services: prev.services.map((s) => {
          if (s.id !== serviceId) return s;
          const updated = { ...s, currentMenuPrice: numeric };
          if (s.hasHairLengthMatrix) {
            // Automatically adjust length tiers as per the price entered manually by owner
            updated.lengthTiers = getServiceLengthTiers(s, numeric, prev);
          }
          return updated;
        }),
      };
    });
  }, [toastSuccess]);

  const handleUpdateServiceLengthTiers = useCallback((serviceId, newTiers) => {
    if (!serviceId || !newTiers) return;
    setSalonData((prev) => {
      const targetService = prev.services?.find((s) => s.id === serviceId);
      const name = targetService?.name || 'Service';
      toastSuccess?.(`Updated hair length matrix rates for ${name}`);
      return {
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
      };
    });
  }, [toastSuccess]);

  const handleApplyAllRecommendedPrices = useCallback(() => {
    let fixedCount = 0;
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Safeguard existing profits: only raise prices for services that are loss-making.
        // Corrupt zero-cost rows (non-positive target) are skipped, never zeroed.
        if (eco.healthStatus === 'loss' && eco.recommendedPrice > 0) {
          fixedCount += 1;
          return {
            ...s,
            currentMenuPrice: eco.recommendedPrice,
          };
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
    } else {
      toastSuccess?.('All services are already protected above cost!');
    }

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#3da371', '#c05f68'],
      });
    } catch (e) {
      // Confetti fallback
    }
  }, [toastSuccess]);

  const handleApplyThinRecommendedPrices = useCallback(() => {
    let calibratedCount = 0;
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Only raise prices for services that are thin margin (low-margin).
        // Corrupt zero-cost rows (non-positive target) are skipped, never zeroed.
        if (eco.healthStatus === 'low-margin' && eco.recommendedPrice > 0) {
          calibratedCount += 1;
          return {
            ...s,
            currentMenuPrice: eco.recommendedPrice,
          };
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

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#3da371', '#f5efe3'],
      });
    } catch (e) {
      // Confetti fallback
    }
  }, [toastSuccess]);

  const handleApplyAllBelowTargetPrices = useCallback(() => {
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Corrupt zero-cost rows (non-positive target) are skipped, never zeroed.
        if ((eco.healthStatus === 'loss' || eco.healthStatus === 'low-margin') && eco.recommendedPrice > 0) {
          return {
            ...s,
            currentMenuPrice: eco.recommendedPrice,
          };
        }
        return s;
      });
      return {
        ...prev,
        services: updatedServices,
      };
    });

    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#3da371', '#c05f68'],
      });
    } catch (e) {
      // Confetti fallback
    }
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
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#3da371'],
      });
    } catch {}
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
    try {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#3da371', '#c05f68'],
      });
    } catch (e) {
      // Confetti fallback
    }
  }, []);

  // --- Handlers for Expenses ---
  const handleSaveExpense = useCallback((expenseObj) => {
    setSalonData((prev) => {
      const exists = prev.expenses.some((e) => e.id === expenseObj.id);
      let newExpenses;
      if (exists) {
        newExpenses = prev.expenses.map((e) => (e.id === expenseObj.id ? expenseObj : e));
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
        newStaff = prev.staff.map((s) => (s.id === staffObj.id ? staffObj : s));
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
        newProducts = prev.products.map((p) => (p.id === productObj.id ? productObj : p));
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
  const upsertClientFromSale = (clients, sale) => {
    const list = Array.isArray(clients) ? [...clients] : [];
    const name = (sale?.clientName || 'Walk-in').trim() || 'Walk-in';
    if (/^walk-in$/i.test(name) && !sale?.clientPhone) return list; // don't clutter CRM with anonymous walk-ins
    const phone = (sale?.clientPhone || '').replace(/\D/g, '');
    const idx = list.findIndex((c) => {
      if (phone && (c?.phone || '').replace(/\D/g, '') === phone && phone.length >= 7) return true;
      return (c?.name || '').trim().toLowerCase() === name.toLowerCase() && !phone && !(c?.phone || '');
    });
    const spend = Number(sale?.total) || 0;
    const profit = Number(sale?.profit) || 0;
    if (idx >= 0) {
      const c = list[idx];
      list[idx] = {
        ...c,
        visits: (Number(c.visits) || 0) + 1,
        totalSpend: (Number(c.totalSpend) || 0) + spend,
        totalProfit: (Number(c.totalProfit) || 0) + profit,
        lastVisitISO: sale?.dateISO || new Date().toISOString(),
        phone: c.phone || sale?.clientPhone || '',
      };
    } else {
      list.push({
        id: `client-${Date.now()}`,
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

  const handleCreateSale = useCallback((sale) => {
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
      let clients = upsertClientFromSale(prev.clients, stamped);
      // Loyalty: deduct redeemed, add earned — matched on phone first, then name.
      const redeem = Math.max(0, Math.floor(Number(stamped?.loyaltyRedeemed) || 0));
      const earn = Math.max(0, Math.floor(Number(stamped?.loyaltyEarned) || 0));
      if ((redeem > 0 || earn > 0) && Array.isArray(clients)) {
        const phone = String(stamped?.clientPhone || '').replace(/\D/g, '');
        const name = String(stamped?.clientName || '').trim().toLowerCase();
        const idx = clients.findIndex((c) => {
          if (phone && String(c?.phone || '').replace(/\D/g, '') === phone && phone.length >= 7) return true;
          return name && name !== 'walk-in' && (c?.name || '').trim().toLowerCase() === name && !phone && !String(c?.phone || '').replace(/\D/g, '');
        });
        if (idx >= 0) {
          const c = clients[idx];
          const next = [...clients];
          next[idx] = { ...c, points: Math.max(0, Math.floor(Number(c?.points) || 0) - redeem + earn) };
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
        for (const m of svc.materials) {
          if (!m?.productId) continue;
          usage.set(m.productId, (usage.get(m.productId) || 0) + Math.max(0, Number(m?.quantity) || 0) * q);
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
        text: `Bill ${stamped.billNo} • ${stamped.clientName || 'Walk-in'} • Rs.${Math.round(Number(stamped.total) || 0)} (${stamped.paymentMode || 'Cash'})${tenderBits.length ? ` [${tenderBits.join(', ')}]` : ''}`,
        amount: Math.round(Number(stamped.total) || 0),
      });
      return {
        ...prev,
        invoiceSeq: Math.max(seq, Math.floor(Number(prev.invoiceSeq) || 0)),
        sales: [...(Array.isArray(prev.sales) ? prev.sales : []), stamped],
        clients,
        giftCards,
        clientPackages,
        products,
        activityLog,
      };
    });
    toastSuccess?.(`Generated Bill #${stamped.billNo} for ${stamped.clientName || 'Walk-in'} (₹${Math.round(Number(stamped.total) || 0).toLocaleString('en-IN')})`);
    return stamped.billNo;
  }, [toastSuccess]);

  const handleUpdateSalePayment = useCallback((saleId, mode) => {
    // Front-desk reality: "Pending" clients pay on the next visit. Flipping the
    // mode keeps history (no delete/re-bill) and instantly shrinks "still owed".
    if (!saleId || !mode) return;
    const clean = String(mode).trim() || 'Cash';
    setSalonData((prev) => {
      const target = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      const activityLog = target
        ? appendLog(prev.activityLog, { kind: 'pay', text: `Marked paid ${target.billNo || target.id} • Rs.${Math.round(Number(target.total) || 0)} → ${clean}`, amount: Math.round(Number(target.total) || 0) })
        : prev.activityLog;
      return {
        ...prev,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).map((s) =>
          s.id === saleId ? { ...s, paymentMode: clean } : s
        ),
        activityLog,
      };
    });
  }, []);

  const handleUpdateSaleStaff = useCallback((saleId, staffId) => {
    // Wrong stylist on a bill = wrong commission in the payout. Reassigning
    // keeps the bill (and its invoice number) intact and logs the change.
    if (!saleId) return;
    const clean = staffId || 'blended';
    setSalonData((prev) => {
      const target = (Array.isArray(prev.sales) ? prev.sales : []).find((s) => s.id === saleId);
      if (!target || (target.staffId || 'blended') === clean) return prev;
      const st = (Array.isArray(prev.staff) ? prev.staff : []).find((x) => x.id === clean);
      const name = clean === 'blended' ? 'Team' : (st?.name || 'Team');
      return {
        ...prev,
        sales: (Array.isArray(prev.sales) ? prev.sales : []).map((s) =>
          s.id === saleId ? { ...s, staffId: clean, staffName: name } : s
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
        giftCards = giftCards.map((g) =>
          String(g?.code || '').trim().toUpperCase() === gCode
            ? { ...g, balance: (Number(g?.balance) || 0) + gAmt, status: 'active' }
            : g
        );
      }

      let clientPackages = Array.isArray(prev.clientPackages) ? [...prev.clientPackages] : [];
      const packId = doomed?.packageId || '';
      const packAmt = Math.max(0, Math.floor(Number(doomed?.packageRedeemed) || 0));
      if (packId && packAmt > 0) {
        clientPackages = clientPackages.map((p) =>
          p?.id === packId ? { ...p, balance: (Number(p?.balance) || 0) + packAmt, status: 'active' } : p
        );
      }

      let clients = Array.isArray(prev.clients) ? [...prev.clients] : [];
      const phone = String(doomed?.clientPhone || '').replace(/\D/g, '');
      const name = String(doomed?.clientName || '').trim().toLowerCase();
      const idx = clients.findIndex((c) => {
        if (phone && String(c?.phone || '').replace(/\D/g, '') === phone && phone.length >= 7) return true;
        return name && name !== 'walk-in' && (c?.name || '').trim().toLowerCase() === name && !phone && !String(c?.phone || '').replace(/\D/g, '');
      });
      if (idx >= 0) {
        const c = clients[idx];
        const redeem = Math.max(0, Math.floor(Number(doomed?.loyaltyRedeemed) || 0));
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
        for (const m of svc.materials) {
          if (!m?.productId) continue;
          giveBack.set(m.productId, (giveBack.get(m.productId) || 0) + Math.max(0, Number(m?.quantity) || 0) * q);
        }
      }
      if (giveBack.size > 0) {
        products = products.map((p) => {
          const back = giveBack.get(p?.id);
          if (!back) return p;
          if (p?.stockQty === undefined || p?.stockQty === null || p?.stockQty === '') return p;
          return { ...p, stockQty: (Number(p?.stockQty) || 0) + back };
        });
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
      const idx = list.findIndex((c) => c.id === clientObj.id);
      if (idx >= 0) list[idx] = { ...list[idx], ...clientObj };
      else list.push({ ...clientObj, id: clientObj.id || `client-${Date.now()}` });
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
    // Staff can mistype — negative shelf stock is never real, clamp to zero.
    const clean = { ...patch };
    if (clean.stockQty !== undefined && clean.stockQty !== null && clean.stockQty !== '') {
      const n = Number(clean.stockQty);
      clean.stockQty = Number.isFinite(n) ? Math.max(0, n) : 0;
    }
    if (clean.reorderLevel !== undefined && clean.reorderLevel !== null && clean.reorderLevel !== '') {
      const n = Number(clean.reorderLevel);
      clean.reorderLevel = Number.isFinite(n) ? Math.max(0, n) : 0;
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
      else list.push({ ...plan, id: plan.id || `mem-${Date.now()}` });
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
      clientMemberships: [...(Array.isArray(prev.clientMemberships) ? prev.clientMemberships : []), { ...m, id: m.id || `cm-${Date.now()}` }],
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
      giftCards: [...(Array.isArray(prev.giftCards) ? prev.giftCards : []), { ...g, id: g.id || `gc-${Date.now()}` }],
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
      else list.push({ ...c, id: c.id || `cpn-${Date.now()}` });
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
    if (!mark || typeof mark !== 'object' || !mark.staffId || !mark.dateISO) return;
    const day = String(mark.dateISO).slice(0, 10);
    setSalonData((prev) => {
      const list = Array.isArray(prev.attendance) ? [...prev.attendance] : [];
      const idx = list.findIndex((a) => a.staffId === mark.staffId && String(a?.dateISO || '').slice(0, 10) === day);
      const row = { id: mark.id || `att-${mark.staffId}-${day}`, dateISO: day, staffId: mark.staffId, status: mark.status || 'present' };
      if (idx >= 0) list[idx] = { ...list[idx], ...row };
      else list.push(row);
      return { ...prev, attendance: list };
    });
  }, []);

  const handleSavePurchase = useCallback((po) => {
    if (!po || typeof po !== 'object') return;
    setSalonData((prev) => ({
      ...prev,
      purchases: [...(Array.isArray(prev.purchases) ? prev.purchases : []), { ...po, id: po.id || `po-${Date.now()}` }],
      products: (Array.isArray(prev.products) ? prev.products : []).map((p) =>
        p.id === po.productId ? { ...p, stockQty: Math.max(0, (Number(p?.stockQty) || 0) + (Number(po?.qty) || 0)) } : p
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
      else list.push({ ...plan, id: plan.id || `pack-${Date.now()}` });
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
      clientPackages: [...(Array.isArray(prev.clientPackages) ? prev.clientPackages : []), { ...cp, id: cp.id || `cp-${Date.now()}` }],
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
          p.id === po.productId ? { ...p, stockQty: Math.max(0, (Number(p?.stockQty) || 0) - (Number(po?.qty) || 0)) } : p
        ) : prev.products,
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

  const handleNavigateToServices = useCallback((filter = 'all') => {
    setServicesHealthFilter(filter);
    setActiveTab('services');
  }, []);

  const handleApplyComboAsService = useCallback((newComboService) => {
    let comboId = `combo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) comboId = `combo-${crypto.randomUUID()}`;
    } catch {
      // fallback id above is already unique enough
    }
    const comboWithId = {
      ...newComboService,
      id: comboId,
    };
    setSalonData((prev) => ({
      ...prev,
      services: [comboWithId, ...prev.services],
    }));
    setActiveTab('services');
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#d4a853', '#e9c87e', '#f5efe3'],
      });
    } catch (e) {}
  }, []);

  const handleForceSync = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      const ok = await saveCloudSalonData(currentUser.id, salonData);
      if (ok) {
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData });
      }
      setSyncStatus(ok ? 'synced' : 'error');
    } catch (err) {
      console.error('Manual force sync error:', err);
      setSyncStatus('error');
    }
  }, [currentUser, salonData]);

  // Offline-network realist: salon WiFi dies mid-day and the debounced cloud
  // save fails with no retry — those bills would sit unsynced until the NEXT
  // edit. The moment the browser reports connectivity back, push everything.
  useEffect(() => {
    const pushOnReconnect = () => {
      if (currentUser?.id && isSupabaseConfigured) handleForceSync();
    };
    window.addEventListener('online', pushOnReconnect);
    return () => window.removeEventListener('online', pushOnReconnect);
  }, [currentUser?.id, handleForceSync]);

  const handleCloudBackupNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const ok = await saveCloudSalonData(currentUser.id, salonData);
      if (ok) {
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData });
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
  }, [currentUser?.id, salonData]);

  const handleCloudRestoreNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const cloudRecord = await loadCloudSalonData(currentUser.id);
      if (cloudRecord && cloudRecord.salonData) {
        isSyncingFromCloudRef.current = true;
        setSalonData(cloudRecord.salonData);
        lastSyncedCloudStrRef.current = JSON.stringify({
          salonData: cloudRecord.salonData,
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
      setSyncStatus('synced');
      setIsAuthOpen(false);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  }, []);

  // Palette data — computed late so all existing handlers are in scope.
  const paletteTabs = useMemo(() => {
    const all = [
      { id: 'overview', label: 'Dashboard', hint: 'Operations / Overview' },
      { id: 'daily', label: 'Daily Business', hint: 'Operations / POS, bills & bookings' },
      { id: 'services', label: 'Services Matrix', hint: 'Management / pricing' },
      { id: 'expenses', label: 'Expenses & Overheads', hint: 'Management / rent & power' },
      { id: 'staff', label: 'Staff & Payroll', hint: 'Management / team' },
      { id: 'products', label: 'Products', hint: 'Management / chemicals' },
      { id: 'grow', label: 'Grow & Team', hint: 'Management / members & payouts' },
      { id: 'menucard', label: 'Rate Card', hint: 'Tools & Config / print' },
      { id: 'formulas', label: 'Formulas', hint: 'Tools & Config / math proof' },
      { id: 'tools', label: 'Business Tools', hint: 'Tools & Config / combos' },
    ];
    return all.map((t) => ({ ...t, onSelect: handleSidebarSelect }));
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
    { id: 'ratecard', label: 'Open Client Rate Card (8)', hint: 'Tools & Config / printable reception menu', run: () => handleSidebarSelect('menucard') },
    { id: 'fix', label: 'Fix All Below-Cost Services (F)', hint: 'Raise loss-makers to safe price in 1 click', run: () => handleApplyAllRecommendedPrices() },
    { id: 'shortcuts', label: 'Keyboard Shortcuts Guide (?)', hint: 'View all keyboard velocity keys & cheatsheet', run: () => setIsShortcutsOpen(true) },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'Snow Luxury (Light)' : 'Obsidian (Dark)'} (T)`, hint: 'Toggle display theme palette', run: toggleTheme },
    { id: 'new-service', label: 'Add New Salon Service', hint: 'Create custom service, hair cut, or chemical treatment', run: () => { setServiceToEdit(null); setIsServiceModalOpen(true); } },
    { id: 'new-expense', label: 'Add Operating Expense', hint: 'Log salon rent, power, or recurring facility overhead', run: () => { setExpenseToEdit(null); setIsExpenseModalOpen(true); } },
    { id: 'new-staff', label: 'Add Salon Stylist', hint: 'Configure stylist payroll and commission tier', run: () => { setStaffToEdit(null); setIsStaffModalOpen(true); } },
    { id: 'settings', label: 'Open Salon Settings', hint: 'Rent, stations, operating hours, GST preferences', run: () => setIsSettingsOpen(true) },
    { id: 'backup', label: 'Backup & Restore', hint: 'Export JSON file or import previous salon catalog', run: () => setIsBackupOpen(true) },
  ], [isEstimatorOpen, handleSidebarSelect, handleApplyAllRecommendedPrices, theme, toggleTheme]);

  // Global Keyboard Velocity (Linear, Raycast & Superhuman standard)
  useEffect(() => {
    const onKey = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || document.activeElement?.isContentEditable;

      const isMod = e.metaKey || e.ctrlKey;

      // ⌘K / Ctrl+K opens Command Palette
      if (isMod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsPaletteOpen((v) => !v);
        return;
      }

      // If user is currently typing in an input field, do not hijack normal typing!
      if (isInput) return;

      // When ANY modal or dialog overlay is active, suppress global single-key shortcuts
      // (Linear & Raycast pattern: prevent switching tabs or firing actions behind an open modal)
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
        document.querySelector('div[role="dialog"]')
      );
      if (isAnyModalOpen) return;

      // ? or Shift+/ opens Keyboard Shortcuts
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setIsShortcutsOpen(true);
        return;
      }

      // / focuses active search input on current page
      if (e.key === '/' && !isMod) {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][aria-label*="Search"]') || document.querySelector('input[type="text"]');
        searchInput?.focus();
        return;
      }

      // q or Q toggles Quick Quote
      if ((e.key === 'q' || e.key === 'Q') && !isMod) {
        e.preventDefault();
        setIsEstimatorOpen((v) => !v);
        return;
      }

      // t or T toggles theme
      if ((e.key === 't' || e.key === 'T') && !isMod) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      // f or F on services or overview tab triggers apply all recommended prices
      if ((e.key === 'f' || e.key === 'F') && !isMod && (activeTab === 'services' || activeTab === 'overview')) {
        if (analytics?.lossCount > 0) {
          e.preventDefault();
          handleApplyAllRecommendedPrices();
          return;
        }
      }

      // Number keys 1-9, 0 for instant tab navigation (Linear pattern)
      const tabKeyMap = {
        '1': 'overview',
        '2': 'daily',
        '3': 'services',
        '4': 'expenses',
        '5': 'staff',
        '6': 'products',
        '7': 'grow',
        '8': 'menucard',
        '9': 'formulas',
        '0': 'tools',
      };
      if (tabKeyMap[e.key] && !isMod) {
        e.preventDefault();
        handleTabChange(tabKeyMap[e.key]);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    handleTabChange,
    toggleTheme,
    activeTab,
    analytics?.lossCount,
    handleApplyAllRecommendedPrices,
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
    <div className="h-[100dvh] w-full max-w-full flex overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] font-['Plus_Jakarta_Sans','Inter_Tight','Manrope',sans-serif]" style={{ height: '100dvh' }}>
      {/* Phase 1: Linear-style desktop sidebar (hidden on mobile) */}
      <Sidebar
        activeTab={activeTab}
        onSelect={handleSidebarSelect}
        collapsed={sidebarCollapsed}
        lossCount={analytics.lossCount}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
      {/* Slim utility rail header (56px) + preserved Navbar controls */}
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

      {/* Main Content Viewport — the ONLY scroll container (sidebar + rail anchored).
          Mobile navigation lives exclusively in the bottom dock + More drawer.
          Mobile: sole scroll surface, dvh-safe, dock clearance so the lowest
          card is never obscured. Desktop untouched. */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
        <div className="max-w-7xl w-full mx-auto px-3 py-3.5 md:px-8 md:py-8 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-8">
        {storageFull && (
          <div role="alert" className="mb-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-sm text-rose-200">
            <strong>Phone storage is full — changes are NOT being saved.</strong> Export a JSON backup (top-right Backup) and archive old bills before closing this tab, or data will be lost.
          </div>
        )}
        {/* Phones-only salon action dock (desktop untouched — md:hidden) */}
        <MobileSalonDock
          lossCount={analytics.lossCount}
          thinCount={analytics.lowMarginCount}
          healthyCount={analytics.healthyCount}
          onFixLosses={handleApplyAllRecommendedPrices}
          onOpenQuote={() => setIsEstimatorOpen((v) => !v)}
          isEstimatorOpen={isEstimatorOpen}
        />
        {/* Quick Quote overlay panel — quote only, never printed. Auto-scrolls
            into view on phones so it never hides behind the previous tab. */}
        {isEstimatorOpen && (
          <div id="quick-estimator" className="mb-6 no-print scroll-mt-32">
            <QuickPriceEstimator
              salonData={salonData}
              onClose={() => setIsEstimatorOpen(false)}
            />
          </div>
        )}

        <div key={activeTab} className="animate-fade-up" role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} tabIndex={0}>
          <Suspense fallback={<TabLoadFallback />}>
          {activeTab === 'overview' && (
            <OverviewTab
              salonData={salonData}
              analytics={analytics}
              onNavigateToServices={handleNavigateToServices}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          )}

          {activeTab === 'services' && (
            <ServicesTab
              salonData={salonData}
              onUpdateServicePrice={handleUpdateServicePrice}
              onApplyAllRecommendedPrices={handleApplyAllRecommendedPrices}
              onApplyThinRecommendedPrices={handleApplyThinRecommendedPrices}
              onApplyAllBelowTargetPrices={handleApplyAllBelowTargetPrices}
              onSelectServiceDetail={(srv) => setSelectedServiceDetail(srv)}
              onOpenHairLengthModal={handleOpenHairLengthModal}
              onAddLengthVariantsToMenu={handleAddLengthVariantsToMenu}
              onAddNewService={() => {
                setServiceToEdit(null);
                setIsServiceModalOpen(true);
              }}
              onEditService={(srv) => {
                setServiceToEdit(srv);
                setIsServiceModalOpen(true);
              }}
              onDeleteService={handleDeleteService}
              initialHealthFilter={servicesHealthFilter}
              onOpenMenuPresetsModal={() => setIsMenuPresetsOpen(true)}
              onToggleHairLengthMatrix={handleToggleHairLengthMatrix}
              onClearMenu={handleClearMenu}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesTab
              salonData={salonData}
              onAddExpense={() => {
                setExpenseToEdit(null);
                setIsExpenseModalOpen(true);
              }}
              onEditExpense={(exp) => {
                setExpenseToEdit(exp);
                setIsExpenseModalOpen(true);
              }}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeTab === 'staff' && (
            <StaffTab
              salonData={salonData}
              onAddStaff={() => {
                setStaffToEdit(null);
                setIsStaffModalOpen(true);
              }}
              onEditStaff={(st) => {
                setStaffToEdit(st);
                setIsStaffModalOpen(true);
              }}
              onDeleteStaff={handleDeleteStaff}
            />
          )}

          {activeTab === 'products' && (
            <ProductsTab
              salonData={salonData}
              onAddProduct={() => {
                setProductToEdit(null);
                setIsProductModalOpen(true);
              }}
              onEditProduct={(prod) => {
                setProductToEdit(prod);
                setIsProductModalOpen(true);
              }}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {activeTab === 'tools' && (
            <BusinessToolsTab
              salonData={salonData}
              onApplyComboAsService={handleApplyComboAsService}
              onUpdateServiceLengthTiers={handleUpdateServiceLengthTiers}
              onUpdateServicePrice={handleUpdateServicePrice}
            />
          )}

          {activeTab === 'daily' && (
            <DailyBusinessTab
              salonData={salonData}
              analytics={analytics}
              onCreateSale={handleCreateSale}
              onDeleteSale={handleDeleteSale}
              onSaveClient={handleSaveClient}
              onDeleteClient={handleDeleteClient}
              onSaveAppointment={handleSaveAppointment}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onDeleteAppointment={handleDeleteAppointment}
              onUpdateProductStock={handleUpdateProductStock}
              onUpdateSalePayment={handleUpdateSalePayment}
              onArchiveOldSales={handleArchiveOldSales}
              onMergeClients={handleMergeClients}
              onUpdateSaleStaff={handleUpdateSaleStaff}
            />
          )}

          {activeTab === 'grow' && (
            <GrowTeamTab
              salonData={salonData}
              analytics={analytics}
              onCreateSale={handleCreateSale}
              onSaveMembershipPlan={handleSaveMembershipPlan}
              onDeleteMembershipPlan={handleDeleteMembershipPlan}
              onAssignMembership={handleAssignMembership}
              onDeleteClientMembership={handleDeleteClientMembership}
              onIssueGiftCard={handleIssueGiftCard}
              onDeleteGiftCard={handleDeleteGiftCard}
              onSaveCoupon={handleSaveCoupon}
              onDeleteCoupon={handleDeleteCoupon}
              onMarkAttendance={handleMarkAttendance}
              onSavePurchase={handleSavePurchase}
              onDeletePurchase={handleDeletePurchase}
              onSavePackagePlan={handleSavePackagePlan}
              onDeletePackagePlan={handleDeletePackagePlan}
              onSellPackage={handleSellPackage}
              onDeleteClientPackage={handleDeleteClientPackage}
              onUpdateSalePayment={handleUpdateSalePayment}
            />
          )}

          {activeTab === 'formulas' && <FormulasTab salonData={salonData} />}

          {activeTab === 'menucard' && (
            <MenuCardTab
              salonData={salonData}
              onUpdateServicePrice={handleUpdateServicePrice}
              onApplyAllRecommendedPrices={handleApplyAllRecommendedPrices}
              onApplyThinRecommendedPrices={handleApplyThinRecommendedPrices}
            />
          )}
          </Suspense>
        </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="shrink-0 border-t border-[var(--border-subtle)] py-3.5 pb-24 md:pb-4 text-xs text-center no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <span className="font-medium text-slate-500">
            Salon Studio Pro • {salonData.salonInfo.name} Edition
          </span>
          <span className="text-[11px] text-slate-600">
            Pricing &amp; Profitability Workspace • Precision Unit Economics
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        currentUser={currentUser}
        syncStatus={syncStatus}
        onOpenAuth={() => setIsAuthOpen(true)}
        onToggleEstimator={() => setIsEstimatorOpen(!isEstimatorOpen)}
        isEstimatorOpen={isEstimatorOpen}
        onToggleMobileDrawer={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
        isMobileDrawerOpen={isMobileDrawerOpen}
        lossCount={analytics.lossCount}
      />
      </div>

      {/* Cmd+K palette — Linear & Raycast style command center */}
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

      {/* Linear-style Keyboard Shortcuts Cheatsheet */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* Modals */}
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
        <AddEditServiceModal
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
