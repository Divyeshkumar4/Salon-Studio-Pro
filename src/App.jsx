import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { defaultSalonData } from './data/defaultSalonData';
import { loadSalonData, saveSalonData, mergeWithDefaultSalonData } from './utils/storage';
import { calculateSalonAnalytics, calculateServiceEconomics, verifyMathematicalIntegrity } from './utils/pricingCalculations';

import Navbar from './components/Navbar';
import TabNavigation from './components/TabNavigation';
import OverviewTab from './components/OverviewTab';
import ServicesTab from './components/ServicesTab';
import ExpensesTab from './components/ExpensesTab';
import StaffTab from './components/StaffTab';
import ProductsTab from './components/ProductsTab';
import FormulasTab from './components/FormulasTab';
import MenuCardTab from './components/MenuCardTab';
import BusinessToolsTab from './components/BusinessToolsTab';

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
import QuickPriceEstimator from './components/QuickPriceEstimator';
import SimpleModeView from './components/SimpleModeView';
import MobileBottomNav from './components/MobileBottomNav';
import MobileSalonDock from './components/mobile/MobileSalonDock';
import { supabase, isSupabaseConfigured } from './utils/supabaseClient';
import { loadCloudSalonData, saveCloudSalonData } from './utils/supabaseStorage';

export default function App() {
  // 0. User Persona Mode ('simple' by default for everyday users, 'pro' for deep accountants)
  const [userMode, setUserMode] = useState(() => {
    try {
      return localStorage.getItem('salon_pricing_user_mode') || 'simple';
    } catch {
      return 'simple';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('salon_pricing_user_mode', userMode);
    } catch (e) {
      // ignore
    }
  }, [userMode]);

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
          // Cloud data exists: hydrate local state
          isSyncingFromCloudRef.current = true;
          setSalonData(cloudRecord.salonData);
          if (cloudRecord.userMode) {
            setUserMode(cloudRecord.userMode);
          }
          lastSyncedCloudStrRef.current = JSON.stringify({
            salonData: cloudRecord.salonData,
            userMode: cloudRecord.userMode || 'simple',
          });
          setSyncStatus('synced');
        } else {
          // First login or new account: automatically migrate current local salonData to cloud
          await saveCloudSalonData(currentUser.id, salonData, userMode);
          lastSyncedCloudStrRef.current = JSON.stringify({ salonData, userMode });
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

  // 4. Continuous Auto-Save to LocalStorage (Debounced 300ms to eliminate typing stutter on budget PCs)
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const serialized = JSON.stringify(salonData);
        if (serialized !== lastSavedLocalStrRef.current) {
          saveSalonData(salonData);
          lastSavedLocalStrRef.current = serialized;
          setLastSaved(Date.now());
        }
      } catch (err) {
        console.error('Local auto-save error:', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [salonData]);

  // 4.1 Debounced Cloud Sync (Debounced 2000ms with dirty payload check to prevent UI jank & network storms)
  useEffect(() => {
    // If hydrated from cloud just now, skip redundant re-upload
    if (isSyncingFromCloudRef.current) {
      isSyncingFromCloudRef.current = false;
      return;
    }

    if (!currentUser?.id || !isSupabaseConfigured) return;

    const timer = setTimeout(async () => {
      try {
        const currentPayload = JSON.stringify({ salonData, userMode });
        if (currentPayload === lastSyncedCloudStrRef.current) {
          return;
        }

        setSyncStatus('syncing');
        const ok = await saveCloudSalonData(currentUser.id, salonData, userMode);
        if (ok) {
          lastSyncedCloudStrRef.current = currentPayload;
          setSyncStatus('synced');
        } else {
          setSyncStatus('error');
        }
      } catch (err) {
        console.error('Cloud auto-save error:', err);
        setSyncStatus('error');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [salonData, userMode, currentUser?.id]);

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
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, currentMenuPrice: numeric } : s
      ),
    }));
  }, []);

  const handleApplyAllRecommendedPrices = useCallback(() => {
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Safeguard existing profits: only raise prices for services that are loss-making
        if (eco.healthStatus === 'loss') {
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
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f43f5e', '#fb7185', '#eab308', '#38bdf8'],
      });
    } catch (e) {
      // Confetti fallback
    }
  }, []);

  const handleApplyThinRecommendedPrices = useCallback(() => {
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        // Only raise prices for services that are thin margin (low-margin)
        if (eco.healthStatus === 'low-margin') {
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
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#10b981', '#38bdf8'],
      });
    } catch (e) {
      // Confetti fallback
    }
  }, []);

  const handleApplyAllBelowTargetPrices = useCallback(() => {
    setSalonData((prev) => {
      const updatedServices = prev.services.map((s) => {
        const eco = calculateServiceEconomics(s, prev);
        if (eco.healthStatus === 'loss' || eco.healthStatus === 'low-margin') {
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
        colors: ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8'],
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
        colors: ['#f59e0b', '#10b981', '#f43f5e', '#38bdf8'],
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
    const restoredMode = importedData?._restoredUserMode || importedData?.userMode;
    if (restoredMode && (restoredMode === 'simple' || restoredMode === 'pro')) {
      setUserMode(restoredMode);
      try {
        localStorage.setItem('salon_pricing_user_mode', restoredMode);
      } catch (e) {}
    }
  }, []);

  const handleResetDefaults = useCallback(() => {
    // Clone via merge helper so edits can never mutate the canonical imported default.
    setSalonData(mergeWithDefaultSalonData(defaultSalonData));
  }, []);

  const handleSetUserMode = useCallback((newMode) => {
    setUserMode(newMode);
    setIsEstimatorOpen(false);
    try {
      localStorage.setItem('salon_pricing_user_mode', newMode);
    } catch (e) {}
    if (newMode === 'simple' && (activeTab === 'services' || activeTab === 'products')) {
      setActiveTab('overview');
    }
  }, [activeTab]);

  const handleNavigateToServices = useCallback((filter = 'all') => {
    setServicesHealthFilter(filter);
    if (userMode === 'simple') {
      setActiveTab('overview');
    } else {
      setActiveTab('services');
    }
  }, [userMode]);

  const handleApplyComboAsService = useCallback((newComboService) => {
    const comboWithId = {
      ...newComboService,
      id: `combo-${Date.now()}`,
    };
    setSalonData((prev) => ({
      ...prev,
      services: [comboWithId, ...prev.services],
    }));
    setActiveTab(userMode === 'simple' ? 'overview' : 'services');
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#38bdf8', '#818cf8', '#eab308'],
      });
    } catch (e) {}
  }, [userMode]);

  const handleForceSync = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      const ok = await saveCloudSalonData(currentUser.id, salonData, userMode);
      if (ok) {
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData, userMode });
      }
      setSyncStatus(ok ? 'synced' : 'error');
    } catch (err) {
      console.error('Manual force sync error:', err);
      setSyncStatus('error');
    }
  }, [currentUser, salonData, userMode]);

  const handleCloudBackupNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const ok = await saveCloudSalonData(currentUser.id, salonData, userMode);
      if (ok) {
        lastSyncedCloudStrRef.current = JSON.stringify({ salonData, userMode });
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
  }, [currentUser?.id, salonData, userMode]);

  const handleCloudRestoreNow = useCallback(async () => {
    if (!currentUser?.id || !isSupabaseConfigured) return false;
    setSyncStatus('syncing');
    try {
      const cloudRecord = await loadCloudSalonData(currentUser.id);
      if (cloudRecord && cloudRecord.salonData) {
        isSyncingFromCloudRef.current = true;
        setSalonData(cloudRecord.salonData);
        if (cloudRecord.userMode) {
          setUserMode(cloudRecord.userMode);
        }
        lastSyncedCloudStrRef.current = JSON.stringify({
          salonData: cloudRecord.salonData,
          userMode: cloudRecord.userMode || 'simple',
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

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 flex flex-col font-['Plus_Jakarta_Sans','Inter_Tight','Manrope',sans-serif] w-full overflow-x-clip">
      {/* Top Sticky Header */}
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
        userMode={userMode}
        setUserMode={handleSetUserMode}
        integrity={integrity}
        currentUser={currentUser}
        syncStatus={syncStatus}
        onOpenAuth={() => setIsAuthOpen(true)}
        mobileMenuOpen={isMobileDrawerOpen}
        onToggleMobileMenu={setIsMobileDrawerOpen}
        onForceSync={handleForceSync}
        onSignOut={handleSignOut}
      />

      {/* Workspace tab strip — visible on ALL sizes so phone users can jump
          to any tab in one tap without opening the More drawer. The bottom
          thumb bar stays for Menu / Quote / Rate Card / Account / More. */}
      <div>
        <TabNavigation
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          lossCount={analytics.lossCount}
          userMode={userMode}
        />
      </div>

      {/* Main Content Viewport (footer already clears the fixed bottom bar,
          so keep main bottom padding tight to show more content on phones) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-6 md:pb-8 pb-safe">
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

        <div key={`${activeTab}_${userMode}`} className="animate-fade-up">
          {activeTab === 'overview' && (
            userMode === 'simple' ? (
              <SimpleModeView
                salonData={salonData}
                analytics={analytics}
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
                onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
                hideEstimator={isEstimatorOpen}
                onNavigateToTab={(tabId) => handleTabChange(tabId)}
                onRequestQuote={() => setIsEstimatorOpen(true)}
              />
            ) : (
              <OverviewTab
                salonData={salonData}
                analytics={analytics}
                onNavigateToServices={handleNavigateToServices}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            )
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
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-5 pb-24 md:py-5 bg-[#060911] text-slate-400 text-xs text-center no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-medium text-slate-300">
            Salon Studio Pro • {salonData.salonInfo.name} Edition
          </span>
          <span className="text-[11px] text-slate-400">
            Pricing &amp; Profitability Workspace • Precision Unit Economics
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        userMode={userMode}
        currentUser={currentUser}
        syncStatus={syncStatus}
        onOpenAuth={() => setIsAuthOpen(true)}
        onToggleEstimator={() => setIsEstimatorOpen(!isEstimatorOpen)}
        isEstimatorOpen={isEstimatorOpen}
        onToggleMobileDrawer={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
        isMobileDrawerOpen={isMobileDrawerOpen}
        lossCount={analytics.lossCount}
      />

      {/* Modals */}
      {selectedServiceDetail && (
        <ServiceDetailModal
          service={selectedServiceDetail}
          salonData={salonData}
          isOpen={Boolean(selectedServiceDetail)}
          onClose={() => setSelectedServiceDetail(null)}
          onSaveService={handleSaveService}
          userMode={userMode}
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
