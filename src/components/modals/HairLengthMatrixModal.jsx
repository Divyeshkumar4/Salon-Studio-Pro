import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Scissors,
  Clock,
  FlaskConical,
  Building2,
  Sparkles,
  Check,
  Plus,
  ArrowRight,
  Info,
  ShieldCheck,
  Copy,
  Layers,
} from 'lucide-react';
import {
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  calculateLengthAdjustedPricing,
  calculateFullHairMatrix,
  isHairVariableService,
} from '../../utils/pricingCalculations';

export default function HairLengthMatrixModal({
  isOpen,
  onClose,
  service,
  salonData,
  onAddLengthVariantsToMenu,
  onUpdateServicePrice,
}) {
  const { salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';

  // Filter variable services for selector — never fall back to non-hair services.
  // If nothing is hair-variable, show an empty state instead of offering facials/waxing.
  const variableServices = useMemo(() => {
    const list = Array.isArray(services) ? services : [];
    return list.filter(isHairVariableService);
  }, [services]);

  const [selectedServiceId, setSelectedServiceId] = useState(
    service?.id || ''
  );
  const [activeLength, setActiveLength] = useState('medium');
  const [activeDensity, setActiveDensity] = useState('normal');
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [createdNotice, setCreatedNotice] = useState(false);
  const [justCreatedIds, setJustCreatedIds] = useState([]);
  // All hooks must stay above the `if (!isOpen) return null` early return —
  // otherwise hook order shifts between open/close and React mismatches state.
  const [isCreating, setIsCreating] = useState(false);
  const noticeTimeoutRef = React.useRef(null);
  const copiedTimeoutRef = React.useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedServiceId(service?.id || variableServices[0]?.id || '');
      setActiveLength('medium');
      setActiveDensity('normal');
      setCreatedNotice(false);
      setJustCreatedIds([]);
      setCopiedQuote(false);
    }
  }, [isOpen, service?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  // Pending notice timeouts must never fire after unmount/close (stale setState).
  useEffect(() => {
    const n = noticeTimeoutRef;
    const c = copiedTimeoutRef;
    return () => {
      if (n.current) clearTimeout(n.current);
      if (c.current) clearTimeout(c.current);
    };
  }, []);
  useEffect(() => {
    if (!isOpen) {
      if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      setIsCreating(false);
    }
  }, [isOpen]);

  const activeService = useMemo(() => {
    return (services || []).find((s) => s.id === selectedServiceId) || service || variableServices?.[0] || null;
  }, [services, selectedServiceId, service, variableServices]);

  // Full 8-combination matrix calculation
  const fullMatrixData = useMemo(() => {
    if (!isOpen || !activeService) return null;
    return calculateFullHairMatrix(activeService, salonData);
  }, [isOpen, activeService, salonData]);

  // Specific single selection evaluation
  const activeQuoteEco = useMemo(() => {
    if (!isOpen || !activeService) return null;
    return calculateLengthAdjustedPricing(activeService, activeLength, salonData, activeDensity);
  }, [isOpen, activeService, activeLength, activeDensity, salonData]);

  if (!isOpen) return null;

  const flashNotice = (ms = 3000) => {
    if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    setCreatedNotice(true);
    noticeTimeoutRef.current = setTimeout(() => {
      setCreatedNotice(false);
      setIsCreating(false);
    }, ms);
  };
  const handleCreateMenuVariants = () => {
    if (!activeService || !onAddLengthVariantsToMenu || isCreating) return;
    // Block variant-of-variant: explicit flag first (category detector can still match),
    // then strict end-anchored name check (avoids false positives like "(Short Stories)").
    if (activeService.isVariableLength === false || /\s\((short|medium|long|extra long)\)\s*$/i.test(String(activeService.name || ''))) {
      flashNotice();
      return;
    }
    // Idempotency: skip variants that already exist (prevents double-click duplicates).
    const baseName = String(activeService.name || '').replace(/\s*\((Short|Medium|Long|Extra Long)\)\s*$/i, '').trim() || activeService.name;
    setIsCreating(true);
    const lengthKeys = ['short', 'medium', 'long', 'extraLong'];
    const existingNames = new Set((services || []).map((s) => String(s?.name || '').toLowerCase()));
    const newId = () => {
      try {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) return `srv-${crypto.randomUUID()}`;
      } catch {}
      return `srv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    };
    const newVariants = lengthKeys
      .map((lKey) => {
        const tierEco = calculateLengthAdjustedPricing(activeService, lKey, salonData, 'normal');
        const tierInfo = HAIR_LENGTH_TIERS[lKey];
        const variantName = `${baseName} (${tierInfo.shortLabel})`;
        if (existingNames.has(variantName.toLowerCase())) return null;
        return {
          ...activeService,
          id: newId(),
          name: variantName,
          durationMinutes: tierEco.durationMinutes,
          handsOnMinutes: tierEco.handsOnMinutes,
          currentMenuPrice: tierEco.recommendedPrice,
          materials: (activeService.materials || []).map((m) => ({
            ...m,
            quantity: Math.round((Number(m.quantity) || 0) * tierInfo.productMultiplier * 10) / 10,
          })),
          description: `${activeService.description || activeService.name} for ${tierInfo.label}`,
          isVariableLength: false,
        };
      })
      .filter(Boolean);

    if (newVariants.length === 0) {
      flashNotice();
      return;
    }
    setJustCreatedIds(newVariants.map((v) => v.id));
    onAddLengthVariantsToMenu(newVariants);
    flashNotice(3000);
  };

  const handleCopyQuote = () => {
    if (!activeQuoteEco) return;
    const text = `💇 ${activeService?.name}\n• Length: ${HAIR_LENGTH_TIERS[activeLength]?.label}\n• Density: ${HAIR_DENSITY_TIERS[activeDensity]?.label}\n• Estimated Duration: ${activeQuoteEco.durationMinutes} mins\n• Recommended Rate: ${curr}${activeQuoteEco.recommendedPrice}/-`;
    try {
      const done = () => {
        setCopiedQuote(true);
        if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
        copiedTimeoutRef.current = setTimeout(() => setCopiedQuote(false), 2000);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        done();
      }
    } catch {
      setCopiedQuote(true);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      copiedTimeoutRef.current = setTimeout(() => setCopiedQuote(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hair length pricing matrix"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141110] border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header — unified indigo brand, 3-step guidance.
            Compact on phones (bottom-sheet): smaller title, short helper,
            scrollable step chips so nothing pushes the close button off. */}
        <div className="p-3.5 sm:p-6 bg-slate-950/60 border-b border-slate-800 flex items-start justify-between gap-2 sm:gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-semibold bg-gold-500/12 text-gold-200 border border-gold-500/25 flex items-center gap-1.5 max-w-full">
                <Scissors className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Hair Length & Density Pricing</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                4 Lengths × 2 Density Tiers
              </span>
            </div>
            <h3 className="text-base min-[380px]:text-lg sm:text-xl font-black text-white mt-1.5 leading-tight">
              Hair Length & Density Pricing Matrix
            </h3>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-1 leading-relaxed">
              Calculate quotes for chemical services based on measured length and density to cover additional product and chair time.
            </p>
            <div className="flex items-center gap-1 sm:gap-1.5 mt-2 text-[10px] min-[380px]:text-[11px] font-bold overflow-x-auto touch-scroll scrollbar-none -mx-0.5 px-0.5 pb-0.5">
              <span className="px-2 py-0.5 rounded-full bg-gold-500/12 text-gold-200 border border-gold-500/25 whitespace-nowrap shrink-0">1 Service</span>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="px-2 py-0.5 rounded-full bg-gold-500/12 text-gold-200 border border-gold-500/25 whitespace-nowrap shrink-0">2 Length</span>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="px-2 py-0.5 rounded-full bg-gold-500/12 text-gold-200 border border-gold-500/25 whitespace-nowrap shrink-0">3 Density</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hair length pricing matrix"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body — tighter on phones so quote + matrix fit */}
        <div className="p-3.5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1 touch-scroll">
          {variableServices.length === 0 && (
            <div role="status" className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
              <p className="text-sm font-bold text-amber-200">No hair-length services found</p>
              <p className="text-xs text-slate-300 mt-1">Add a hair service (cut, colour, keratin, smoothening) first — facials, waxing and nails don&apos;t use length rates.</p>
            </div>
          )}
          {/* Step 1 — Service Selector & Base Info Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#100e0c] p-3.5 sm:p-4 rounded-2xl border border-slate-800">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-gold-500 text-[#1a1408] text-[10px] font-black flex items-center justify-center">1</span>
                Select service (Medium hair = base menu rate)
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-gold-500 rounded-xl px-3 py-2.5 text-white font-bold text-sm outline-none cursor-pointer min-h-[48px]"
              >
                {variableServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category} • Base Menu: {curr}{s.currentMenuPrice})
                  </option>
                ))}
              </select>
            </div>

            {/* Base price/time: 2-up grid on phones (never squeezes), row on sm+ */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5 shrink-0 pt-1 sm:pt-5">
              <div className="bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-right min-w-0">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base Price
                </span>
                <span className="font-mono font-black text-white text-base tabular-nums">
                  {curr}{activeService?.currentMenuPrice || 0}
                </span>
              </div>
              <div className="bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-right min-w-0">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base Duration
                </span>
                <span className="font-mono font-black text-white text-base tabular-nums">
                  {activeService?.durationMinutes || 0}m
                </span>
              </div>
            </div>
          </div>

          {/* Steps 2+3 — Live Quote Card for Reception / Consultation */}
          <div className="bg-[#100e0c] p-4 sm:p-5 rounded-2xl border border-gold-500/25 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-gold-300 uppercase tracking-wider block">
                  Instant Chair-Side Quote
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">
                  Quote for {activeService?.name}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border border-slate-700 min-h-[44px]"
                >
                  {copiedQuote ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedQuote ? 'Copied!' : 'Copy Quote'}</span>
                </button>
              </div>
            </div>

            {/* Length & Density Toggle Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Length Selector */}
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-gold-500 text-[#1a1408] text-[10px] font-black flex items-center justify-center">2</span>
                  Hair Length
                </label>
                {/* 2-up on ALL phones (mobile-keep-2col exempts the global
                    1-col collapse). Compact cards: short labels + tiny bar so
                    4 options fit without a marathon scroll on 320px. */}
                <div className="grid grid-cols-2 mobile-keep-2col gap-1.5 sm:gap-2">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => {
                    const selected = activeLength === key;
                    const barW = key === 'short' ? '25%' : key === 'medium' ? '50%' : key === 'long' ? '75%' : '100%';
                    const helper =
                      key === 'short' ? 'Less bowl, quicker' :
                      key === 'medium' ? 'Standard (base)' :
                      key === 'long' ? 'Extra bowl + time' : 'Double bowl, longest';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveLength(key)}
                        aria-pressed={selected}
                        className={`p-2 min-[380px]:p-2.5 sm:p-3 rounded-xl text-left transition border cursor-pointer min-h-[56px] min-[380px]:min-h-[64px] ${
                          selected
                            ? 'bg-gold-500/12 border-gold-500/40 shadow-md'
                            : 'bg-[#100e0c] text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="text-[11px] min-[380px]:text-[13px] font-bold text-white leading-tight min-w-0">
                            <span className="sm:hidden">{tier.shortLabel}</span>
                            <span className="hidden sm:inline">{tier.label}</span>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 min-[380px]:w-4 min-[380px]:h-4 text-gold-300 shrink-0" />}
                        </div>
                        <div className="h-1 rounded-full bg-slate-800 mt-1.5 min-[380px]:mt-2 overflow-hidden">
                          <div className={`h-1 rounded-full ${selected ? 'bg-gold-400' : 'bg-slate-600'}`} style={{ width: barW }} />
                        </div>
                        <div className="text-[10px] min-[380px]:text-[11px] text-slate-300 mt-1 font-medium leading-tight">{helper}</div>
                        <div className="text-[9px] min-[380px]:text-[10px] text-slate-400 mt-0.5 font-mono whitespace-nowrap">
                          Cream {tier.productMultiplier}x • {tier.timeMultiplier}x
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Density Selector */}
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-gold-500 text-[#1a1408] text-[10px] font-black flex items-center justify-center">3</span>
                  How thick is the hair?
                </label>
                <div className="grid grid-cols-1 gap-1.5 sm:gap-2">
                  {Object.entries(HAIR_DENSITY_TIERS).map(([key, tier]) => {
                    const selected = activeDensity === key;
                    const isThick = key === 'thick';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveDensity(key)}
                        aria-pressed={selected}
                        className={`p-2.5 sm:p-3 rounded-xl text-left transition border cursor-pointer ${
                          selected
                            ? 'bg-gold-500/12 border-gold-500/40 shadow-md'
                            : 'bg-[#100e0c] text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs min-[380px]:text-[13px] font-bold text-white min-w-0 flex-1">
                            <span>{isThick ? 'Thick / heavy hair' : 'Normal hair'}</span>
                            <span className="ml-1.5 text-[9px] min-[380px]:text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-slate-700 bg-slate-800 text-slate-300 whitespace-nowrap">
                              {isThick ? '+30% • +20%' : 'Standard'}
                            </span>
                          </div>
                          {selected && <Check className="w-4 h-4 text-gold-300 shrink-0" />}
                        </div>
                        <div className="text-[10px] min-[380px]:text-[11px] text-slate-400 mt-1 leading-relaxed">{tier.description}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                  <span>Unsure? Choose <strong className="text-slate-300">Normal</strong> at consultation, upgrade to <strong className="text-slate-300">Thick</strong> if you open a second bowl.</span>
                </p>
              </div>
            </div>

            {/* Calculated Quote Output Box — compact stack on phones */}
            {activeQuoteEco && (
              <div className="bg-slate-900/80 p-3 min-[380px]:p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="text-xs text-slate-300">
                    Charge for{' '}
                    <strong className="text-white">{HAIR_LENGTH_TIERS[activeLength]?.label}</strong>
                    {' '}•{' '}
                    <strong className="text-white">{HAIR_DENSITY_TIERS[activeDensity]?.label}</strong>
                  </div>
                  <div className="flex items-center gap-2 text-xs justify-center sm:justify-start flex-wrap">
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-gold-300" />
                      {activeQuoteEco.durationMinutes} mins chair
                    </span>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                      <FlaskConical className="w-3.5 h-3.5 text-gold-300" />
                      Cream {curr}{activeQuoteEco.productCost.toFixed(0)}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold">
                      Keeps {curr}{activeQuoteEco.recommendedNetProfit.toFixed(0)} ({activeQuoteEco.recommendedNetMarginPercent.toFixed(0)}%)
                    </span>
                  </div>
                </div>

                <div className="text-center sm:text-right shrink-0 border-t border-slate-800 sm:border-0 pt-2.5 sm:pt-0">
                  <span className="text-[10px] uppercase tracking-wider text-gold-300 font-bold block">
                    Tell the client
                  </span>
                  <span className="text-2xl min-[380px]:text-3xl font-black font-mono text-white tabular-nums">
                    {curr}{activeQuoteEco.recommendedPrice}/-
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Full 8-Variant Complete Rate Matrix Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-gold-300" />
                <span>All 8 rates at a glance — tap any row to quote it</span>
              </h4>
              <span className="text-[11px] text-slate-400 hidden sm:inline">Tap a row ↑ to load it in the quote box</span>
              <span className="text-[11px] text-slate-400 sm:hidden">Tap a card ↑ to load it in the quote box</span>
            </div>

            {/* Desktop / tablet: full 7-column matrix table (unchanged) */}
            <div className="hidden sm:block bg-[#100e0c] rounded-2xl border border-slate-800 overflow-x-auto touch-scroll mobile-table-scroll">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-slate-900/80 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3.5">Hair length</th>
                    <th className="py-3 px-3">Thickness</th>
                    <th className="py-3 px-3">Chair time</th>
                    <th className="py-3 px-3">Cream cost</th>
                    <th className="py-3 px-3">Salon cost</th>
                    <th className="py-3 px-3 text-center text-gold-200 font-bold">Charge client</th>
                    <th className="py-3 px-3.5 text-right text-emerald-300 font-bold">You keep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono text-slate-300">
                  {fullMatrixData?.matrix.map((row) => {
                    const isSelected = row.lengthKey === activeLength && row.densityKey === activeDensity;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          setActiveLength(row.lengthKey);
                          setActiveDensity(row.densityKey);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-gold-500/12 text-white' : 'hover:bg-slate-900/60'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-sans font-bold text-slate-100">
                          {row.lengthLabel}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          {row.densityKey === 'thick' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gold-500/12 text-gold-200 border border-gold-500/25 whitespace-nowrap">
                              Thick (+30%)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">Normal</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-300 tabular-nums">
                          {row.durationMinutes} mins
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-200 tabular-nums">
                          {curr}{row.productCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap font-bold text-slate-300 tabular-nums">
                          {curr}{row.baseCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap font-black text-white text-sm tabular-nums">
                          {curr}{row.recommendedPrice}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-emerald-400 tabular-nums">
                          +{curr}{row.recommendedNetProfit.toFixed(0)} ({row.recommendedNetMarginPercent.toFixed(0)}%)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Phones: thumb-friendly rate cards — zero sideways swipe.
                Same data, same tap-to-quote. One row per variant. */}
            <div className="sm:hidden space-y-1.5" role="list" aria-label="All 8 length and thickness rates">
              {fullMatrixData?.matrix.map((row) => {
                const isSelected = row.lengthKey === activeLength && row.densityKey === activeDensity;
                return (
                  <button
                    key={row.id}
                    type="button"
                    role="listitem"
                    onClick={() => {
                      setActiveLength(row.lengthKey);
                      setActiveDensity(row.densityKey);
                    }}
                    aria-pressed={isSelected}
                    className={`w-full p-2.5 rounded-xl border text-left transition active:scale-[0.98] min-h-[56px] ${
                      isSelected
                        ? 'bg-gold-500/12 border-gold-500/40 shadow-md'
                        : 'bg-[#100e0c] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs font-bold text-white truncate">{row.lengthShortLabel}</span>
                          <span className={`px-1.5 py-px rounded-md text-[9px] font-bold border whitespace-nowrap shrink-0 ${
                            row.densityKey === 'thick'
                              ? 'bg-gold-500/12 text-gold-200 border-gold-500/25'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}>
                            {row.densityKey === 'thick' ? 'Thick' : 'Normal'}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-gold-300 shrink-0" />}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono tabular-nums">
                          {row.durationMinutes}m • Cream {curr}{row.productCost.toFixed(0)} • Cost {curr}{row.baseCost.toFixed(0)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-black font-mono text-white tabular-nums leading-none">
                          {curr}{row.recommendedPrice}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-400 font-mono tabular-nums mt-1">
                          +{curr}{row.recommendedNetProfit.toFixed(0)}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Callout: 1-Click Menu Variant Generator */}
          <div className="bg-slate-900/60 p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-gold-300" />
                <span>Put length-wise rates on your menu card?</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Adds 4 ready items for{' '}
                <strong className="text-white">{activeService?.name}</strong> — Short / Medium / Long / Extra Long — with correct cream quantity and chair time.
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2">
              {createdNotice && (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Added to Menu!
                </span>
              )}
              {onAddLengthVariantsToMenu && (
                <button
                  type="button"
                  onClick={handleCreateMenuVariants}
                  disabled={isCreating}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-black text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-black/40 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isCreating ? 'Adding…' : 'Add 4 Length Variants to Menu'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer — stacks on phones so trust line never pushes Close off */}
        <div className="p-3.5 sm:p-4 bg-slate-950/60 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5 leading-relaxed">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Covers chemicals, chair overhead & stylist labor</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer min-h-[48px] sm:min-h-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
