import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Percent,
  Scissors,
  Package,
  Target,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  ArrowRight,
  Search,
  Check,
  FlaskConical,
  Copy,
  Clock,
  Layers,
} from 'lucide-react';
import {
  calculateDiscountImpact,
  calculateLengthAdjustedPricing,
  calculateServiceLengthMatrix,
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  calculateServiceEconomics,
  calculateComboEconomics,
  calculateMonthlyTargetPlan,
  calculateMonthlyFixedCommitment,
  getEffectiveTaxRate,
  isHairVariableService,
} from '../utils/pricingCalculations';

const COMBO_MAX_SERVICES = 4;

export default function BusinessToolsTab({
  salonData,
  onApplyComboAsService,
  onUpdateServiceLengthTiers,
  onUpdateServicePrice,
}) {
  const { salonInfo = {}, services: rawServices = [], capacity = {}, expenses = [], staff = [] } = salonData || {};
  // Corrupt imports / deletes can leave null holes in the array – one null
  // must never crash the whole strategy tab.
  const services = Array.isArray(rawServices) ? rawServices.filter(Boolean) : [];
  const curr = salonInfo.currency || '₹';
  const totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));

  const readStored = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null && raw !== undefined ? raw : fallback;
    } catch {
      return fallback;
    }
  };
  const writeStored = (key, val) => {
    try {
      localStorage.setItem(key, val);
    } catch {
      // non-critical: private mode / quota
    }
  };
  const [activeSubTool, setActiveSubTool] = useState(() => {
    const saved = readStored('salonprice_tools_subtool', 'discount');
    return ['discount', 'length', 'combo', 'target'].includes(saved) ? saved : 'discount';
  }); // 'discount' | 'length' | 'combo' | 'target'
  const panelHeadingRef = React.useRef(null);
  const selectSubTool = useCallback((tool) => {
    setActiveSubTool(tool);
    writeStored('salonprice_tools_subtool', tool);
    // New panel content renders below the tab strip — move focus + scroll so
    // keyboard/screen-reader users land on the new tool instead of the old button.
    requestAnimationFrame(() => {
      try {
        panelHeadingRef.current?.focus?.({ preventScroll: true });
        panelHeadingRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      } catch {
        // non-critical
      }
    });
  }, []);

  // --- SUBTOOL 1: DISCOUNT ANALYZER STATE ---
  const [discountServiceId, setDiscountServiceId] = useState(() => readStored('salonprice_tools_discount_svc', services[0]?.id || ''));
  // HR reality: maxManualDiscount may legitimately be 0 (discounts forbidden).
  // Must use nullish handling — `Number(0) || 40` would wrongly resurrect 40%.
  const rawCap = salonInfo.maxManualDiscount ?? 40;
  const parsedCap = Number(rawCap);
  const policyCap = Number.isFinite(parsedCap) ? Math.max(0, Math.min(90, parsedCap)) : 40;
  const effectiveCap = Math.max(policyCap, 0);
  const [discountPercent, setDiscountPercent] = useState(() => {
    const saved = Number(readStored('salonprice_tools_discount_pct', ''));
    if (Number.isFinite(saved)) return Math.min(Math.max(0, saved), effectiveCap);
    return Math.min(20, effectiveCap);
  });
  useEffect(() => { writeStored('salonprice_tools_discount_svc', discountServiceId || ''); }, [discountServiceId]);
  useEffect(() => { writeStored('salonprice_tools_discount_pct', String(discountPercent ?? '')); }, [discountPercent]);

  // If the selected service was deleted, fall back to the first available one.
  useEffect(() => {
    if (!Array.isArray(services) || services.length === 0) return;
    if (!services.some((s) => s?.id === discountServiceId)) {
      setDiscountServiceId(services[0]?.id || '');
    }
  }, [services, discountServiceId]);
  // Keep the slider inside the staff policy cap if Settings lower it mid-session.
  useEffect(() => {
    setDiscountPercent((prev) => Math.min(Math.max(0, Number(prev) || 0), effectiveCap));
  }, [effectiveCap]);

  const selectedDiscountService = useMemo(() => {
    return services.find((s) => s.id === discountServiceId) || services[0];
  }, [services, discountServiceId]);

  const discountEco = useMemo(() => {
    if (!selectedDiscountService) return null;
    try {
      const baseEco = calculateServiceEconomics(selectedDiscountService, salonData);
      const impact = calculateDiscountImpact(
        baseEco.baseCost,
        selectedDiscountService.currentMenuPrice,
        discountPercent,
        baseEco.commissionPercent,
        getEffectiveTaxRate(salonInfo),
        salonInfo.taxInclusive !== false
      );
      return { baseEco, impact };
    } catch {
      return null;
    }
  }, [selectedDiscountService, discountPercent, salonData, salonInfo]);

  // --- SUBTOOL 2: HAIR LENGTH + DENSITY STATE ---
  const findChemicalFallback = (list) => {
    const arr = Array.isArray(list) ? list : [];
    return (
      arr.find((s) => /kera|rebonding|color|colour|balayage|highlight|smoothening|straightening/i.test(String(s?.name || '')))?.id ||
      arr.find((s) => isHairVariableService(s))?.id ||
      arr[0]?.id || ''
    );
  };
  const [lengthServiceId, setLengthServiceId] = useState(() => readStored('salonprice_tools_length_svc', '') || findChemicalFallback(services));
  const [selectedLengthKey, setSelectedLengthKey] = useState(() => {
    const k = readStored('salonprice_tools_length_key', 'medium');
    return ['short', 'medium', 'long', 'extraLong'].includes(k) ? k : 'medium';
  });
  const [selectedDensityKey, setSelectedDensityKey] = useState(() => {
    const k = readStored('salonprice_tools_density_key', 'normal');
    return ['normal', 'thick'].includes(k) ? k : 'normal';
  });
  useEffect(() => { writeStored('salonprice_tools_length_svc', lengthServiceId || ''); }, [lengthServiceId]);
  useEffect(() => { writeStored('salonprice_tools_length_key', selectedLengthKey); }, [selectedLengthKey]);
  useEffect(() => { writeStored('salonprice_tools_density_key', selectedDensityKey); }, [selectedDensityKey]);

  useEffect(() => {
    if (!Array.isArray(services) || services.length === 0) return;
    if (!services.some((s) => s?.id === lengthServiceId)) {
      setLengthServiceId(findChemicalFallback(services));
    }
  }, [services, lengthServiceId]);

  const selectedLengthService = useMemo(() => {
    return services.find((s) => s.id === lengthServiceId) || services.find((s) => isHairVariableService(s)) || services[0];
  }, [services, lengthServiceId]);

  const lengthAdjustedResult = useMemo(() => {
    if (!selectedLengthService) return null;
    try {
      return calculateLengthAdjustedPricing(selectedLengthService, selectedLengthKey, salonData, selectedDensityKey);
    } catch {
      return null;
    }
  }, [selectedLengthService, selectedLengthKey, selectedDensityKey, salonData]);

  const serviceMatrixSummary = useMemo(() => {
    if (!selectedLengthService) return null;
    try {
      return calculateServiceLengthMatrix(selectedLengthService, salonData);
    } catch {
      return null;
    }
  }, [selectedLengthService, salonData]);

  const [appliedRatesNotice, setAppliedRatesNotice] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  const handleApplyLengthRates = useCallback(() => {
    if (!selectedLengthService || !serviceMatrixSummary?.tiers) return;
    if (onUpdateServiceLengthTiers) {
      onUpdateServiceLengthTiers(selectedLengthService.id, serviceMatrixSummary.tiers);
    }
    if (onUpdateServicePrice && serviceMatrixSummary.tiers.medium) {
      onUpdateServicePrice(selectedLengthService.id, serviceMatrixSummary.tiers.medium);
    }
    setAppliedRatesNotice(true);
    setTimeout(() => setAppliedRatesNotice(false), 2500);
  }, [selectedLengthService, serviceMatrixSummary, onUpdateServiceLengthTiers, onUpdateServicePrice]);

  const handleCopyQuote = useCallback(() => {
    if (!lengthAdjustedResult) return;
    const text = `💇 ${lengthAdjustedResult.serviceName}\n• Length: ${lengthAdjustedResult.lengthLabel}\n• Density: ${lengthAdjustedResult.densityLabel}\n• Estimated Duration: ${lengthAdjustedResult.durationMinutes} mins\n• Recommended Rate: ${curr}${lengthAdjustedResult.recommendedPrice}/-`;
    try {
      navigator.clipboard?.writeText(text).then(() => {
        setCopiedQuote(true);
        setTimeout(() => setCopiedQuote(false), 2000);
      }).catch(() => {
        setCopiedQuote(true);
        setTimeout(() => setCopiedQuote(false), 2000);
      });
    } catch {
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    }
  }, [lengthAdjustedResult, curr]);

  // --- SUBTOOL 3: COMBO & PACKAGE BUILDER STATE ---
  const [comboName, setComboName] = useState(() => readStored('salonprice_tools_combo_name', 'Glow & Style Makeover Combo'));
  const [comboCategory, setComboCategory] = useState(() => readStored('salonprice_tools_combo_cat', 'Packages & Combos'));
  const [comboSearch, setComboSearch] = useState('');
  const [selectedComboServiceIds, setSelectedComboServiceIds] = useState(() => {
    try {
      const raw = localStorage.getItem('salonprice_tools_combo_ids');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).slice(0, COMBO_MAX_SERVICES);
      }
    } catch {
      // fall through to defaults
    }
    const picks = [
      services.find((s) => s.name === 'Hair Cut')?.id || services[0]?.id,
      services.find((s) => s.name === 'Hair Spa')?.id || services[1]?.id,
      services.find((s) => String(s.name || '').includes('D-Tan Face'))?.id || services[2]?.id,
    ].filter(Boolean);
    // Dedupe: single-service catalogs (or name fallbacks) must not double-count one service.
    return Array.from(new Set(picks)).slice(0, COMBO_MAX_SERVICES);
  });
  const [comboDiscountPercent, setComboDiscountPercent] = useState(() => {
    const saved = Number(readStored('salonprice_tools_combo_pct', ''));
    return Number.isFinite(saved) ? Math.max(0, Math.min(35, saved)) : 15;
  });
  useEffect(() => { writeStored('salonprice_tools_combo_name', comboName || ''); }, [comboName]);
  useEffect(() => { writeStored('salonprice_tools_combo_cat', comboCategory || ''); }, [comboCategory]);
  useEffect(() => { writeStored('salonprice_tools_combo_pct', String(comboDiscountPercent ?? '')); }, [comboDiscountPercent]);
  useEffect(() => {
    try {
      localStorage.setItem('salonprice_tools_combo_ids', JSON.stringify(selectedComboServiceIds || []));
    } catch {
      // non-critical
    }
  }, [selectedComboServiceIds]);

  // Prune combo selections that point at deleted services; dedupe defensively.
  useEffect(() => {
    if (!Array.isArray(services)) return;
    const valid = new Set(services.map((s) => s?.id));
    setSelectedComboServiceIds((prev) => Array.from(new Set((prev || []).filter((id) => valid.has(id)))).slice(0, COMBO_MAX_SERVICES));
  }, [services]);

  const comboEconomics = useMemo(() => {
    try {
      return calculateComboEconomics(selectedComboServiceIds, salonData, comboDiscountPercent);
    } catch {
      return { chosen: [], totalCurrentPrice: 0, totalDuration: 0, combinedBaseCost: 0, totalProductCost: 0, totalLaborCost: 0, combinedOverheadCost: 0, regularCombinedPrice: 0, discountedOfferPrice: 0, taxAmount: 0, netRevenue: 0, comboNetProfit: 0, comboMarginPercent: 0, commissionAmt: 0, commissionPercent: 0, consolidatedMaterials: [] };
    }
  }, [selectedComboServiceIds, salonData, comboDiscountPercent]);
  const comboNameTrimmed = String(comboName || '').trim();
  const comboNameError = comboNameTrimmed.length === 0 ? 'Give the package a name before saving it to the menu.' : '';
  const comboLimitReached = selectedComboServiceIds.length >= COMBO_MAX_SERVICES;
  const comboCandidates = useMemo(() => {
    const q = String(comboSearch || '').trim().toLowerCase();
    if (!q) return services;
    const digits = q.replace(/[^0-9]/g, '');
    return (services || []).filter((s) => {
      if (String(s?.name || '').toLowerCase().includes(q)) return true;
      if (String(s?.category || '').toLowerCase().includes(q)) return true;
      // Reception often searches "500" to find ₹500 services for a budget bundle.
      if (digits && String(s?.currentMenuPrice ?? '').includes(digits)) return true;
      return false;
    });
  }, [services, comboSearch]);

  // Price suffix is Indian convention only — "$500/-" is wrong in other locales.
  const priceSuffix = curr === '₹' ? '/-' : '';
  const serviceCountLabel = `${services.length} service${services.length === 1 ? '' : 's'}`;

  // APG-style arrow navigation for the sub-tool tabs (mirrors TabNavigation).
  const subToolOrder = ['discount', 'length', 'combo', 'target'];
  const handleSubToolKeyDown = useCallback((e, current) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const idx = subToolOrder.indexOf(current);
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % subToolOrder.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + subToolOrder.length) % subToolOrder.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = subToolOrder.length - 1;
    selectSubTool(subToolOrder[next]);
  }, [selectSubTool]);

  // --- SUBTOOL 4: MONTHLY TARGET PLANNER STATE ---
  const [targetOwnerProfit, setTargetOwnerProfit] = useState(() => {
    const saved = Number(readStored('salonprice_tools_target_profit', ''));
    return Number.isFinite(saved) ? Math.max(0, Math.min(10000000, Math.round(saved))) : 125000;
  }); // Desired take-home ₹1.25 Lakhs
  const [avgTicketSize, setAvgTicketSize] = useState(() => {
    const saved = Number(readStored('salonprice_tools_ticket', ''));
    return Number.isFinite(saved) && saved !== 0 ? Math.max(50, Math.min(50000, Math.round(saved))) : 650;
  }); // Average client spending ₹650
  useEffect(() => { if (targetOwnerProfit !== '') writeStored('salonprice_tools_target_profit', String(targetOwnerProfit)); }, [targetOwnerProfit]);
  useEffect(() => { if (avgTicketSize !== '') writeStored('salonprice_tools_ticket', String(avgTicketSize)); }, [avgTicketSize]);

  const fixedCommitment = useMemo(() => {
    return calculateMonthlyFixedCommitment(salonData);
  }, [salonData]);

  const effectiveTicket = Number(avgTicketSize) > 0 ? Math.max(50, Math.min(50000, Math.round(Number(avgTicketSize)))) : 650;
  const effectiveProfit = Number(targetOwnerProfit) >= 0 ? Math.max(0, Math.min(10000000, Math.round(Number(targetOwnerProfit) || 0))) : 125000;
  const targetPlan = useMemo(() => {
    return calculateMonthlyTargetPlan(salonData, targetOwnerProfit === '' ? 0 : targetOwnerProfit, avgTicketSize === '' ? 650 : avgTicketSize);
  }, [salonData, targetOwnerProfit, avgTicketSize]);
  const sensitivityTickets = useMemo(() => {
    const base = effectiveTicket > 0 ? effectiveTicket : 650;
    let low = Math.max(50, Math.round(base * 0.7 / 10) * 10);
    let high = Math.min(50000, Math.round(base * 1.5 / 10) * 10);
    // Floor rounding can collapse tiers at the extremes (e.g. ticket ₹50 → low = base).
    // Keep three distinct cards so the comparison never shows duplicate numbers.
    if (low >= base && base > 50) low = Math.max(50, base - 50);
    if (high <= base && base < 50000) high = Math.min(50000, base + 50);
    if (low >= base) low = Math.max(50, Math.round(base * 0.7));
    if (high <= base) high = Math.min(50000, Math.round(base * 1.5) || base + 10);
    return { low, high };
  }, [effectiveTicket]);

  return (
    <div className="space-y-6">
      {/* Sub-tools Navigation Header */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <p className="h-kicker"><span className="h-kicker__index">01</span> Strategic Growth &amp; Revenue Yield</p>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Business Strategy &amp; Yield Engineering
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Simulate discount profit erosion, calibrate hair length and thickness pricing tiers, bundle high-margin packages, and engineer monthly revenue and footfall targets.
          </p>
        </div>

        {/* Subtool Grid Tabs - Always 100% visible on all desktop, tablet, and mobile screens */}
        <div role="tablist" aria-label="Business strategy tools" className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 pt-2 border-t border-slate-800/80">
          <button
            type="button"
            role="tab"
            id="tool-tab-discount"
            aria-selected={activeSubTool === 'discount'}
            aria-controls="tool-panel"
            tabIndex={activeSubTool === 'discount' ? 0 : -1}
            disabled={services.length === 0}
            title={services.length === 0 ? 'Add a service first to unlock this tool' : undefined}
            onKeyDown={(e) => handleSubToolKeyDown(e, 'discount')}
            onClick={() => selectSubTool('discount')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeSubTool === 'discount'
                ? 'border border-amber-400 text-slate-950 font-black bg-amber-400 hover:bg-amber-300'
                : 'bg-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] border-transparent'
            }`}
          >
            <Percent className={`w-4 h-4 shrink-0 ${activeSubTool === 'discount' ? 'text-slate-950' : 'text-rose-400'}`} />
            <span className="truncate"><span className="sm:hidden">Discount</span><span className="hidden sm:inline">Discount Erosion Simulator</span></span>
          </button>

          <button
            type="button"
            role="tab"
            id="tool-tab-length"
            aria-selected={activeSubTool === 'length'}
            aria-controls="tool-panel"
            tabIndex={activeSubTool === 'length' ? 0 : -1}
            disabled={services.length === 0}
            title={services.length === 0 ? 'Add a service first to unlock this tool' : undefined}
            onKeyDown={(e) => handleSubToolKeyDown(e, 'length')}
            onClick={() => selectSubTool('length')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeSubTool === 'length'
                ? 'border border-amber-400 text-slate-950 font-black bg-amber-400 hover:bg-amber-300'
                : 'bg-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] border-transparent'
            }`}
          >
            <Scissors className={`w-4 h-4 shrink-0 ${activeSubTool === 'length' ? 'text-slate-950' : 'text-gold-300'}`} />
            <span className="truncate"><span className="sm:hidden">Lengths</span><span className="hidden sm:inline">Hair Length &amp; Density</span></span>
          </button>

          <button
            type="button"
            role="tab"
            id="tool-tab-combo"
            aria-selected={activeSubTool === 'combo'}
            aria-controls="tool-panel"
            tabIndex={activeSubTool === 'combo' ? 0 : -1}
            disabled={services.length === 0}
            title={services.length === 0 ? 'Add a service first to unlock this tool' : undefined}
            onKeyDown={(e) => handleSubToolKeyDown(e, 'combo')}
            onClick={() => selectSubTool('combo')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeSubTool === 'combo'
                ? 'border border-amber-400 text-slate-950 font-black bg-amber-400 hover:bg-amber-300'
                : 'bg-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] border-transparent'
            }`}
          >
            <Package className={`w-4 h-4 shrink-0 ${activeSubTool === 'combo' ? 'text-slate-950' : 'text-gold-200'}`} />
            <span className="truncate"><span className="sm:hidden">Combos</span><span className="hidden sm:inline">Combo Package Builder</span></span>
          </button>

          <button
            type="button"
            role="tab"
            id="tool-tab-target"
            aria-selected={activeSubTool === 'target'}
            aria-controls="tool-panel"
            tabIndex={activeSubTool === 'target' ? 0 : -1}
            disabled={services.length === 0}
            title={services.length === 0 ? 'Add a service first to unlock this tool' : undefined}
            onKeyDown={(e) => handleSubToolKeyDown(e, 'target')}
            onClick={() => selectSubTool('target')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeSubTool === 'target'
                ? 'border border-amber-400 text-slate-950 font-black bg-amber-400 hover:bg-amber-300'
                : 'bg-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] border-transparent'
            }`}
          >
            <Target className={`w-4 h-4 shrink-0 ${activeSubTool === 'target' ? 'text-slate-950' : 'text-gold-200'}`} />
            <span className="truncate"><span className="sm:hidden">Targets</span><span className="hidden sm:inline">Monthly Target Planner</span></span>
          </button>
        </div>
      </div>

      {(!Array.isArray(services) || services.length === 0) && (
        <div className="surface-card rounded-2xl p-6 text-center text-sm text-slate-400">
          <p className="font-bold text-white">No services recorded — add at least one service to activate strategic tools.</p>
          <p className="text-xs mt-1">Discount erosion, hair length scaling, package bundles, and revenue targets require live service economics.</p>
        </div>
      )}

      {services.length > 0 && (
        <h3 ref={panelHeadingRef} tabIndex={-1} aria-live="polite" className="sr-only outline-none">
          {activeSubTool === 'discount' ? 'Discount erosion simulator tool' : activeSubTool === 'length' ? 'Hair length and density matrix tool' : activeSubTool === 'combo' ? 'Combo package builder tool' : 'Monthly revenue target planner tool'}
        </h3>
      )}
      <div id="tool-panel" role="tabpanel" aria-live="polite" aria-label="Selected business strategy tool">

      {/* ================= TOOL 1: DISCOUNT & PROMOTION MARGIN PROTECTOR ================= */}
      {activeSubTool === 'discount' && services.length > 0 && discountEco && (
        <div className="surface-card rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              <span>Promotional Discount &amp; Profit Erosion Simulator</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Quantify how percentage discounting cuts your net take-home profit before approving marketing offers or front-desk promotions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="space-y-4 bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner">
              <div>
                <label htmlFor="discount-service" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Select Service to Simulate</label>
                <select
                  id="discount-service"
                  value={discountServiceId}
                  onChange={(e) => setDiscountServiceId(e.target.value)}
                  className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner cursor-pointer"
                >
                  {services.map((s) => (
                    <option key={s?.id} value={s?.id}>
                      {s?.name || 'Unnamed'} (Current Menu Price: {curr}{Math.round(Number(s?.currentMenuPrice) || 0).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-bold">Proposed Promotional Discount</span>
                  <span className="font-black text-rose-400 text-sm font-mono">{discountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={effectiveCap}
                  step="1"
                  value={Math.min(Math.max(0, Number(discountPercent) || 0), effectiveCap)}
                  disabled={effectiveCap <= 0}
                  onChange={(e) => setDiscountPercent(Math.min(effectiveCap, Math.max(0, Number(e.target.value) || 0)))}
                  style={effectiveCap > 0 ? { background: `linear-gradient(to right, #d4a853 0%, #d4a853 ${(Math.min(Math.max(0, Number(discountPercent) || 0), effectiveCap) / effectiveCap) * 100}%, #322a22 ${(Math.min(Math.max(0, Number(discountPercent) || 0), effectiveCap) / effectiveCap) * 100}%, #322a22 100%)` } : undefined}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Proposed discount percentage"
                  aria-valuetext={`${Math.min(Number(discountPercent) || 0, effectiveCap)}% off, salon policy max ${effectiveCap}%`}
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1.5 font-medium">
                  <span>0% (Full Menu Price)</span>
                  <span>{Math.round(effectiveCap / 2)}% (Standard Promotion)</span>
                  <span>{effectiveCap}% (Maximum Salon Policy Cap)</span>
                </div>
                {effectiveCap <= 0 ? (
                  <p role="note" className="text-[11px] text-amber-300 mt-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
                    Discounts are currently disabled by policy (maximum set to 0% in Salon Settings). This simulator is locked until discounting is authorized.
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Salon policy caps manual discounts at <strong className="text-slate-300">{effectiveCap}%</strong> (configured in Salon Settings).
                  </p>
                )}
              </div>

              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2 shadow-inner">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Total Cost to Deliver (Base Cost):</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.baseEco.baseCost.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Current Undiscounted Menu Price:</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.impact.originalPrice}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-bold pt-2 border-t border-slate-800">
                  <span>Discounted Client Billed Price:</span>
                  <span className="font-mono text-sm">{curr}{Math.round(discountEco.impact.discountedPrice)}</span>
                </div>
              </div>
            </div>

            {/* Results Side */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#100e0c] p-4 rounded-xl border border-slate-800 shadow-inner">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Undiscounted Net Profit</span>
                  <div className="text-xl font-black text-emerald-400 mt-1 font-mono">
                    {curr}{discountEco.impact.originalProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">{discountEco.impact.originalMargin.toFixed(1)}% net margin</span>
                </div>

                <div className={`p-4 rounded-xl border shadow-inner ${discountEco.impact.isLoss ? 'bg-rose-950/40 border-rose-600/60' : 'bg-[#100e0c] border-slate-800'}`}>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Retained Net Profit ({discountPercent}% Off)</span>
                  <div className={`text-xl font-black mt-1 font-mono ${discountEco.impact.isLoss ? 'text-rose-400' : 'text-amber-400'}`}>
                    {curr}{discountEco.impact.discountedProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">{discountEco.impact.discountedMargin.toFixed(1)}% net margin</span>
                </div>
              </div>

              {discountEco.impact.originalProfit <= 0 ? (
                <div role="alert" className="bg-rose-950/40 border border-rose-600/60 rounded-xl p-4 text-xs text-rose-200 shadow-inner">
                  <div className="flex items-center gap-2 font-bold text-sm text-rose-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Service Currently Below Cost — Do Not Discount</span>
                  </div>
                  <p className="text-slate-300 mt-1.5 leading-relaxed">
                    This service already loses {curr}{Math.abs(discountEco.impact.originalProfit).toFixed(0)} per booking at full menu price. Update its menu price to recommended levels before offering any promotional reductions.
                  </p>
                </div>
              ) : (
                <div className="bg-rose-950/25 border border-rose-600/40 rounded-xl p-4 text-xs text-rose-200 space-y-2.5 shadow-inner">
                  <div className="flex items-center gap-2 font-bold text-sm text-rose-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Real Business Impact of a {discountPercent}% Discount:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-300 leading-relaxed">
                    <li>
                      Salon net profit per client falls by <strong className="text-rose-400 font-mono font-black">{discountEco.impact.profitLossPercent.toFixed(0)}%</strong>.
                    </li>
                    <li>
                      To generate the <em>exact same total cash profit</em>, your team must perform{' '}
                      <strong className="text-amber-400 font-mono font-bold">
                        {discountEco.impact.requiredVolumeIncreasePercent > 500 ? 'an unattainable volume' : `+${discountEco.impact.requiredVolumeIncreasePercent.toFixed(0)}% more client appointments`}
                      </strong>.
                    </li>
                  </ul>
                </div>
              )}

              {/* Salon Specialist Advice */}
              <div className="bg-[#100e0c] p-4 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-3 shadow-inner">
                <Sparkles className="w-5 h-5 text-gold-300 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-slate-200">High-Yield Alternative:</strong> Instead of slashing cash prices by {curr}{Math.round(discountEco.impact.originalPrice - discountEco.impact.discountedPrice)}, bundle a complimentary scalp detox, deep moisture treatment, or brow shaping. The chemical product cost is negligible ({curr}30–{curr}70), while the perceived client value is high, keeping your cash margin 100% protected.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => selectSubTool('length')}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-gold-200 font-bold text-xs rounded-xl transition border border-slate-800 flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Explore Hair Length Matrix</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 2: HAIR LENGTH & DENSITY MULTIPLIER ================= */}
      {activeSubTool === 'length' && services.length > 0 && lengthAdjustedResult && (
        <div className="surface-card rounded-2xl p-4 sm:p-6 space-y-5 sm:space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Scissors className="w-5 h-5 text-gold-300" />
              <span>Hair Length &amp; Density Pricing Matrix</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Chemical treatments (smoothing, straightening, color, keratin) require significantly higher chemical dosage and extended chair time. Select hair length and density below to view exact profitable quotes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Control Panel */}
            <div className="space-y-4 bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner">
              <div>
                <label htmlFor="length-service" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Select Chemical or Treatment Service</label>
                <select
                  id="length-service"
                  value={lengthServiceId}
                  onChange={(e) => setLengthServiceId(e.target.value)}
                  className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner cursor-pointer"
                >
                  {(services.filter(isHairVariableService).length > 0 ? services.filter(isHairVariableService) : services)
                    .map((s) => (
                      <option key={s?.id} value={s?.id}>
                        {s?.name || 'Unnamed'} (Medium Base Price: {curr}{Math.round(Number(s?.currentMenuPrice) || 0).toLocaleString('en-IN')})
                      </option>
                    ))}
                </select>
                {selectedLengthService && !isHairVariableService(selectedLengthService) && (
                  <p role="note" className="text-[11px] text-amber-300 mt-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
                    “{selectedLengthService.name}” is a fixed-duration service (skin, nails, or grooming). Hair length multipliers do not apply — select a hair treatment service for an accurate length-scaled quote.
                  </p>
                )}
              </div>

              <div>
                <span id="hair-length-label" className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-2">Client Hair Length Classification</span>
                <div role="group" aria-labelledby="hair-length-label" className="grid grid-cols-2 mobile-keep-2col gap-1.5 sm:gap-2.5">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedLengthKey(key)}
                      aria-pressed={selectedLengthKey === key}
                      className={`p-2 sm:p-3 rounded-xl text-left text-xs transition border min-h-[56px] cursor-pointer ${
                        selectedLengthKey === key
                          ? 'bg-gold-500/12 text-gold-200 border-gold-500/40 font-bold shadow-sm'
                          : 'bg-[#100e0c] text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] sm:text-xs text-white font-bold leading-tight flex items-center justify-between gap-1">
                        <span>
                          <span className="sm:hidden">{tier.shortLabel}</span>
                          <span className="hidden sm:inline">{tier.label}</span>
                        </span>
                        {selectedLengthKey === key && <Check className="w-3.5 h-3.5 text-gold-300 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 font-medium font-mono whitespace-nowrap">
                        {tier.productMultiplier}x product • {tier.timeMultiplier}x chair time
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-2">Hair Density &amp; Texture</label>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5" role="group" aria-label="Hair density">
                  {Object.entries(HAIR_DENSITY_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDensityKey(key)}
                      aria-pressed={selectedDensityKey === key}
                      title={tier.description}
                      className={`p-2 sm:p-3 rounded-xl text-left text-xs transition border min-h-[56px] cursor-pointer ${
                        selectedDensityKey === key
                          ? 'bg-gold-500/12 text-gold-200 border-gold-500/40 font-bold shadow-sm'
                          : 'bg-[#100e0c] text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] sm:text-xs text-white font-bold leading-tight flex items-center justify-between gap-1">
                        <span>{tier.shortLabel}</span>
                        {selectedDensityKey === key && <Check className="w-3.5 h-3.5 text-gold-300 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 font-medium font-mono whitespace-nowrap">
                        {tier.productMultiplier}x product • {tier.timeMultiplier}x chair time
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Thick or coarse hair requires approximately +30% more chemical bowls. Quoting standard rates for dense hair results in direct product margin loss.
                </p>
              </div>
            </div>

            {/* Adjusted Economics Output */}
            <div className="space-y-4">
              <div className="bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner space-y-4">
                <div className="flex justify-between items-start pb-3 border-b border-slate-800/80">
                  <div>
                    <h4 className="text-sm font-bold text-white">{lengthAdjustedResult.serviceName}</h4>
                    <span className="text-xs text-slate-400 font-medium">
                      {lengthAdjustedResult.lengthLabel} • {lengthAdjustedResult.densityLabel} • {lengthAdjustedResult.durationMinutes} mins • Stylist: {lengthAdjustedResult.assignedStaffName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Recommended Safe Quote</span>
                    <span className="text-2xl font-black text-white font-mono tabular-nums">
                      {curr}{lengthAdjustedResult.recommendedPrice}{priceSuffix}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-3 text-xs">
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Product Recipe</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.productCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Stylist Labor</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.laborCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Chair Overhead</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.overheadCost.toFixed(0)}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-500/30 flex justify-between items-center text-xs text-emerald-300">
                  <span className="font-bold">Retained Net Profit &amp; Margin:</span>
                  <span className="font-black text-sm font-mono text-emerald-400">
                    +{curr}{lengthAdjustedResult.recommendedNetProfit.toFixed(0)} ({lengthAdjustedResult.recommendedNetMarginPercent.toFixed(0)}% Margin)
                  </span>
                </div>

                {/* Chemical Recipe Bowl Breakdown for Selected Length & Density */}
                {lengthAdjustedResult.materialsBreakdown && lengthAdjustedResult.materialsBreakdown.length > 0 && (
                  <div className="bg-[#141210] p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span className="flex items-center gap-1 text-gold-300">
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>Chemical Recipe Bowl Dosage</span>
                      </span>
                      <span className="font-mono text-slate-400">Recipe Total: {curr}{lengthAdjustedResult.productCost.toFixed(0)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-xs pt-0.5">
                      {lengthAdjustedResult.materialsBreakdown.map((m, idx) => (
                        <span key={idx} className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px] flex items-center gap-1">
                          <strong className="text-white font-sans">{m.name}</strong>:
                          <span className="text-gold-300 font-bold">{m.quantity.toFixed(1)} {m.unit || 'units'}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full 4-Tier Matrix Rates at a Glance */}
                {serviceMatrixSummary && (
                  <div className="bg-[#141210] p-3 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Full 4-Tier Rates at a Glance ({selectedLengthService?.name})
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center text-xs">
                      {Object.entries(serviceMatrixSummary.tiers).map(([k, price]) => (
                        <div
                          key={k}
                          onClick={() => setSelectedLengthKey(k)}
                          className={`p-2 rounded-lg border cursor-pointer transition ${
                            selectedLengthKey === k
                              ? 'bg-gold-500/15 border-gold-500/40 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="text-[10px] uppercase font-bold block text-slate-400">
                            {HAIR_LENGTH_TIERS[k]?.shortLabel}
                          </span>
                          <span className="font-mono font-bold text-sm text-white block mt-0.5">
                            {curr}{price}
                          </span>
                          <span className="text-[9px] text-slate-500 block font-mono">
                            Thick: {curr}{serviceMatrixSummary.thickTiers[k]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {onUpdateServiceLengthTiers && (
                    <button
                      type="button"
                      onClick={handleApplyLengthRates}
                      className="px-3.5 py-2 bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-black/30"
                      title="Apply these exact TDABC length rates to the service menu and presets"
                    >
                      {appliedRatesNotice ? <Check className="w-3.5 h-3.5 text-slate-950" /> : <Sparkles className="w-3.5 h-3.5 text-slate-950" />}
                      <span>{appliedRatesNotice ? 'Rates Applied to Service!' : 'Apply TDABC Rates to Service Menu'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-xs rounded-xl transition border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedQuote ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedQuote ? 'Copied to Clipboard!' : 'Copy Consultation Quote'}</span>
                  </button>
                </div>

                <div className="pt-2 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => selectSubTool('discount')}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-rose-400 font-bold text-xs rounded-xl transition border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>← Discount Simulator</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectSubTool('combo')}
                    className="px-3.5 py-2 bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-bold text-xs rounded-xl transition border border-gold-500 flex items-center gap-1.5 cursor-pointer shadow-md shadow-black/40"
                  >
                    <span>Next: Combo Package Builder</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 3: COMBO & PACKAGE BUILDER ================= */}
      {activeSubTool === 'combo' && services.length > 0 && (
        <div className="surface-card rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-gold-300" />
              <span>High-Margin Package &amp; Combo Builder</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Bundle complementary styling, chemical, and spa services to increase average ticket size. Shared station setup and concurrent processing allow attractive bundle discounts while fully protecting net margins.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Builder Controls */}
            <div className="space-y-4 bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="combo-name" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Package Title &amp; Client Name</label>
                  <input
                    id="combo-name"
                    type="text"
                    value={comboName}
                    maxLength={60}
                    onChange={(e) => setComboName(e.target.value)}
                    placeholder="e.g. Bridal Glow Package"
                    className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner"
                  />
                  {comboNameError && <p className="text-[11px] text-rose-400 mt-1">{comboNameError}</p>}
                </div>
                <div>
                  <label htmlFor="combo-category" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Menu Department Category</label>
                  <input
                    id="combo-category"
                    type="text"
                    value={comboCategory}
                    maxLength={40}
                    onChange={(e) => setComboCategory(e.target.value)}
                    placeholder="Packages & Combos"
                    className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                    Bundled Services ({selectedComboServiceIds.length}/{COMBO_MAX_SERVICES})
                  </label>
                  {comboLimitReached && <span className="text-[11px] text-amber-300 font-semibold">Maximum {COMBO_MAX_SERVICES} services reached — uncheck a service to swap</span>}
                </div>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={comboSearch}
                    onChange={(e) => setComboSearch(e.target.value)}
                    placeholder={`Search ${serviceCountLabel} to add to bundle…`}
                    aria-label="Search services to add to combo"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {comboCandidates.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No services match “{comboSearch}”. Clear search filter to view your full salon catalog.</p>
                  ) : comboCandidates.map((srv) => {
                    const isSelected = selectedComboServiceIds.includes(srv?.id);
                    const disabledAdd = !isSelected && comboLimitReached;
                    return (
                      <label
                        key={srv?.id}
                        title={disabledAdd ? `Bundle holds maximum ${COMBO_MAX_SERVICES} services` : srv?.name}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition select-none ${disabledAdd ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${
                          isSelected
                            ? 'bg-noir-950/60 border-gold-500 text-gold-100 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={disabledAdd}
                            onChange={() => {
                              if (isSelected) {
                                setSelectedComboServiceIds(selectedComboServiceIds.filter((id) => id !== srv?.id));
                              } else {
                                if (selectedComboServiceIds.length < COMBO_MAX_SERVICES) {
                                  setSelectedComboServiceIds([...selectedComboServiceIds, srv?.id]);
                                }
                              }
                            }}
                            className="accent-gold-500 rounded cursor-pointer disabled:cursor-not-allowed"
                          />
                          <span className="font-bold">{srv?.name || 'Unnamed'}</span>
                        </div>
                        <span className="font-mono font-medium text-slate-300">{curr}{Math.round(Number(srv?.currentMenuPrice) || 0).toLocaleString('en-IN')}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-bold">Client Bundle Promotional Discount</span>
                  <span className="font-black text-gold-300 font-mono">{comboDiscountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="35"
                  step="1"
                  value={comboDiscountPercent}
                  onChange={(e) => setComboDiscountPercent(Math.max(0, Math.min(35, Number(e.target.value) || 0)))}
                  style={{ background: `linear-gradient(to right, #d4a853 0%, #d4a853 ${(Math.max(0, Math.min(35, Number(comboDiscountPercent) || 0)) / 35) * 100}%, #322a22 ${(Math.max(0, Math.min(35, Number(comboDiscountPercent) || 0)) / 35) * 100}%, #322a22 100%)` }}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500"
                  aria-label="Package discount to client"
                  aria-valuetext={`${comboDiscountPercent}% off`}
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-medium">
                  <span>0% (Sum of Menu Rates)</span>
                  <span>35% (Maximum Recommended Bundle Cap)</span>
                </div>
              </div>
            </div>

            {/* Combo Summary Card */}
            <div className="space-y-4 bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner">
              <h4 className="text-sm font-bold text-white flex items-center justify-between">
                <span>{comboNameTrimmed || 'Unnamed Custom Package'}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-gold-500/12 text-gold-200 border border-gold-500/25 font-bold">
                  {comboEconomics.chosen.length} Services Selected
                </span>
              </h4>

              <div className="space-y-2 text-xs divide-y divide-slate-800/80">
                {comboEconomics.chosen.length === 0 ? (
                  <p role="status" className="text-xs text-slate-400 text-center py-4">No services selected yet — check 2 or more services on the left to build a package.</p>
                ) : comboEconomics.chosen.map((c) => (
                  <div key={c.serviceId} className="flex justify-between pt-2 text-slate-300">
                    <span className="font-medium">{c.serviceName}</span>
                    <span className="font-mono text-slate-400">{curr}{Math.round(Number(c.currentMenuPrice) || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Combined Individual Menu Value:</span>
                  <span className="line-through font-mono">{curr}{Number(comboEconomics.totalCurrentPrice || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Consolidated Appointment Duration:</span>
                  <span className="font-bold text-slate-200">{comboEconomics.totalDuration} minutes
                    {(() => {
                      const rawSum = (comboEconomics.chosen || []).reduce((s, c) => s + (Number(c.durationMinutes) || 0), 0);
                      const saved = rawSum - comboEconomics.totalDuration;
                      return saved > 0 ? <span className="ml-1.5 text-[10px] font-semibold text-emerald-300">saves {saved}m shared prep time</span> : null;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Combined Delivery Cost (Products + Labor + Overhead):</span>
                  <span className="font-mono text-slate-200">{curr}{comboEconomics.combinedBaseCost.toFixed(0)}</span>
                </div>
                {Number(comboEconomics.taxAmount) > 0.5 && (
                  <div className="flex justify-between text-slate-400 font-medium">
                    <span>Government GST (Included in Menu Price):</span>
                    <span className="font-mono text-slate-200">{curr}{Math.round(comboEconomics.taxAmount).toLocaleString('en-IN')} • Net {curr}{Math.round(comboEconomics.netRevenue).toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              <div className="p-4 bg-gradient-to-r from-black/50 to-slate-900 border border-gold-500/30 rounded-xl space-y-2 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gold-200 uppercase tracking-wider">Special Package Offer Price:</span>
                  <span className="text-2xl font-black text-white font-mono tabular-nums">
                    {curr}{Math.round(Number(comboEconomics.discountedOfferPrice) || 0).toLocaleString('en-IN')}{priceSuffix}
                  </span>
                </div>
                {comboEconomics.comboNetProfit >= -0.01 ? (
                  <div className="flex justify-between items-center text-xs text-emerald-400 font-medium pt-1.5 border-t border-white/[0.08]">
                    <span>Retained Salon Net Profit:</span>
                    <span className="font-mono font-bold">
                      +{curr}{Math.max(0, comboEconomics.comboNetProfit).toFixed(0)} ({comboEconomics.comboMarginPercent.toFixed(0)}% Margin)
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-xs text-rose-400 font-medium pt-1.5 border-t border-rose-900/50">
                    <span className="flex items-center gap-1 font-semibold">⚠️ Net Salon Financial Loss:</span>
                    <span className="font-mono font-bold">
                      -{curr}{Math.abs(comboEconomics.comboNetProfit).toFixed(0)} ({comboEconomics.comboMarginPercent.toFixed(0)}% Margin)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-1">
                {comboEconomics.comboNetProfit < -0.01 && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
                    This bundle produces a net loss of {curr}{Math.abs(comboEconomics.comboNetProfit).toFixed(0)} at {comboDiscountPercent}% off. Reduce the discount percentage to preserve profitability before publishing to the menu.
                  </div>
                )}
                {comboEconomics.chosen.length === 1 && (
                  <div role="note" className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200">
                    A single service is not a combo package — select 2 or more complementary services to construct a high-value client bundle.
                  </div>
                )}
                {onApplyComboAsService && (
                  <button
                    type="button"
                    disabled={comboEconomics.comboNetProfit < -0.01 || comboEconomics.chosen.length < 2 || comboNameTrimmed.length === 0}
                    title={comboNameTrimmed.length === 0 ? 'Name the package first' : comboEconomics.chosen.length < 2 ? 'Add at least 2 services for a real bundle' : undefined}
                    onClick={() => {
                      const existingNames = new Set((services || []).map((s) => String(s?.name || '').trim().toLowerCase()));
                      let finalName = comboNameTrimmed || 'Custom Combo';
                      if (existingNames.has(finalName.toLowerCase())) {
                        let n = 2;
                        while (existingNames.has(`${finalName} ${n}`.toLowerCase())) n += 1;
                        finalName = `${finalName} ${n}`;
                      }
                      onApplyComboAsService({
                        name: finalName,
                        category: String(comboCategory || '').trim() || 'Packages & Combos',
                        durationMinutes: comboEconomics.totalDuration,
                        currentMenuPrice: comboEconomics.discountedOfferPrice,
                        targetMarginPercent: Number(salonInfo.defaultTargetMargin ?? 35) || 35,
                        preferredStaffId: salonData.salonInfo?.defaultCostingStaffId || 'blended',
                        isCombo: true,
                        comboServiceIds: selectedComboServiceIds,
                        comboDiscountPercent,
                        materials: comboEconomics.consolidatedMaterials || [],
                        description: `Includes: ${comboEconomics.chosen.map((c) => c.serviceName).join(', ')} (Save ${curr}${Math.round((comboEconomics.regularCombinedPrice || 0) - (comboEconomics.discountedOfferPrice || 0))})`,
                      });
                    }}
                    className="w-full py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-black/40 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {comboEconomics.comboNetProfit < -0.01 ? 'Loss-Making Bundle Blocked' : 'Publish Package to Salon Menu'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => selectSubTool('target')}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-gold-200 font-bold text-xs sm:text-sm rounded-xl transition border border-slate-700 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                  title="Move to Monthly Target Planner"
                >
                  <Target className="w-4 h-4" />
                  <span>Continue to Monthly Target Planner</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 4: MONTHLY TARGET PLANNER ================= */}
      {activeSubTool === 'target' && services.length > 0 && (
        <div className="surface-card rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-gold-300" />
              <span>Monthly Revenue &amp; Client Footfall Target Planner</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Work backwards from your desired personal take-home income to calculate required salon turnover, daily revenue run-rates, and chair traffic requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Goals Input */}
            <div className="space-y-4 bg-[#100e0c] p-5 rounded-2xl border border-slate-800 shadow-inner">
              <div>
                <label htmlFor="target-profit" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                  Desired Monthly Owner Net Profit ({curr})
                </label>
                <input
                  id="target-profit"
                  type="number"
                  min="0"
                  max="10000000"
                  step="5000"
                  value={targetOwnerProfit}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') { setTargetOwnerProfit(''); return; }
                    const n = Number(raw);
                    if (!Number.isFinite(n)) return;
                    if (n < 0 || n > 10000000) return;
                    setTargetOwnerProfit(raw);
                  }}
                  onBlur={() => {
                    if (targetOwnerProfit === '' || targetOwnerProfit === null) { setTargetOwnerProfit(0); return; }
                    const n = Number(targetOwnerProfit);
                    setTargetOwnerProfit(!Number.isFinite(n) ? 0 : Math.max(0, Math.min(10000000, Math.round(n))));
                  }}
                  className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-lg font-black font-mono text-emerald-400 focus:outline-none focus:border-gold-500 shadow-inner"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">Personal net take-home earnings remaining after all premises bills, utilities, and team payroll (0 – {curr}1,00,00,000)</span>
              </div>

              <div>
                <label htmlFor="target-ticket" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                  Expected Average Client Spend (Ticket Size) ({curr})
                </label>
                <input
                  id="target-ticket"
                  type="number"
                  min="50"
                  max="50000"
                  step="50"
                  value={avgTicketSize}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') { setAvgTicketSize(''); return; }
                    const n = Number(raw);
                    if (!Number.isFinite(n)) return;
                    if (n < 0 || n > 50000) return;
                    setAvgTicketSize(raw);
                  }}
                  onBlur={() => {
                    if (avgTicketSize === '' || avgTicketSize === null) { setAvgTicketSize(650); return; }
                    const n = Number(avgTicketSize);
                    setAvgTicketSize(!Number.isFinite(n) ? 650 : Math.max(50, Math.min(50000, Math.round(n))));
                  }}
                  className="w-full surface-canvas-input border rounded-xl px-3 py-2 text-base font-black font-mono text-white focus:outline-none focus:border-gold-500 shadow-inner"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">Blended average spend per client visit across haircuts, chemical services, and spa rituals ({curr}50 – {curr}50,000)</span>
              </div>

              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2 shadow-inner">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Fixed Facility Overheads (Rent, AC, power, water):</span>
                  <span className="font-mono font-bold text-white">{curr}{Math.round(fixedCommitment.totalOverheads).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Contracted Stylist Payroll &amp; Guarantees:</span>
                  <span className="font-mono font-bold text-white">{curr}{Math.round(fixedCommitment.totalPayroll).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 font-bold text-amber-400">
                  <span>Total Mandatory Monthly Break-Even Floor:</span>
                  <span className="font-mono">{curr}{Math.round(targetPlan.monthlyFixedCommitment).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Target Results */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#100e0c] p-4 rounded-xl border border-emerald-500/40 shadow-inner">
                  <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block">Required Monthly Revenue</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.requiredRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Clears all obligations + {curr}{Number(effectiveProfit).toLocaleString('en-IN')} profit</span>
                </div>

                <div className="bg-[#100e0c] p-4 rounded-xl border border-gold-500/30 shadow-inner">
                  <span className="text-xs text-gold-300 font-bold uppercase tracking-wider block">Daily Revenue Run-Rate</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.dailyRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Across {capacity?.workingDaysPerMonth || 26} operating days/month</span>
                </div>
              </div>

              <div className="bg-[#100e0c] p-4 rounded-xl border border-slate-800 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Chair Footfall &amp; Booking Targets
                  </h4>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                    Assumed Ticket: {curr}{effectiveTicket}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients / Month</span>
                    <span className="text-lg font-black text-white font-mono mt-0.5 block">{targetPlan.totalClientsMonth}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Across {capacity?.workingDaysPerMonth || 26} days</span>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients / Day</span>
                    <span className="text-lg font-black text-amber-400 font-mono mt-0.5 block">{targetPlan.dailyClients}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Total salon visits</span>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients / Chair / Day</span>
                    <span className="text-lg font-black text-emerald-400 font-mono mt-0.5 block">{targetPlan.clientsPerChairDay}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Across {totalStations} chairs</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  💡 <strong className="text-slate-300">Operational Feasibility:</strong> With {totalStations} {totalStations === 1 ? 'active station' : 'active stations'}, accommodating approximately ~{targetPlan.clientsPerChairDay} clients per chair daily at your {curr}{effectiveTicket} average ticket size ({targetPlan.dailyClients} client visits/day total) completely covers premises rent, utility bills, and staff salaries, delivering your <strong>{curr}{Number(effectiveProfit).toLocaleString('en-IN')} net owner profit</strong>.
                </p>

                {/* Ticket Size Sensitivity Comparison */}
                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Ticket Size Sensitivity Analysis: How Upselling Reduces Chair Pressure
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-[#100e0c] p-2.5 rounded-xl border border-slate-800 text-center">
                      <div className="text-[10px] text-slate-400">Lower Spend ({curr}{sensitivityTickets.low})</div>
                      <div className="font-mono font-bold text-amber-300 text-sm mt-0.5">
                        ~{Math.ceil(Math.ceil(targetPlan.requiredRevenue / sensitivityTickets.low) / (capacity?.workingDaysPerMonth || 26))} <span className="text-[10px] font-normal text-slate-400">/day</span>
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">
                        ~{(Math.ceil(Math.ceil(targetPlan.requiredRevenue / sensitivityTickets.low) / (capacity?.workingDaysPerMonth || 26)) / totalStations).toFixed(1)}/chair/day
                      </div>
                    </div>
                    <div className="bg-noir-950/40 p-2.5 rounded-xl border border-gold-500/40 text-center shadow-inner">
                      <div className="text-[10px] text-gold-300 font-bold">Current Plan ({curr}{effectiveTicket})</div>
                      <div className="font-mono font-bold text-white text-sm mt-0.5">
                        ~{targetPlan.dailyClients} <span className="text-[10px] font-normal text-gold-300">/day</span>
                      </div>
                      <div className="text-[9px] text-gold-300 font-semibold mt-0.5">
                        ~{targetPlan.clientsPerChairDay}/chair/day
                      </div>
                    </div>
                    <div className="bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/40 text-center shadow-inner">
                      <div className="text-[10px] text-emerald-300 font-bold">Upsell / Package ({curr}{sensitivityTickets.high})</div>
                      <div className="font-mono font-bold text-emerald-400 text-sm mt-0.5">
                        ~{Math.ceil(Math.ceil(targetPlan.requiredRevenue / sensitivityTickets.high) / (capacity?.workingDaysPerMonth || 26))} <span className="text-[10px] font-normal text-emerald-300">/day</span>
                      </div>
                      <div className="text-[9px] text-emerald-300 mt-0.5">
                        ~{(Math.ceil(Math.ceil(targetPlan.requiredRevenue / sensitivityTickets.high) / (capacity?.workingDaysPerMonth || 26)) / totalStations).toFixed(1)}/chair/day
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex justify-start">
                  <button
                    type="button"
                    onClick={() => selectSubTool('combo')}
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl transition border border-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <span>← Back to Combo Package Builder</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
