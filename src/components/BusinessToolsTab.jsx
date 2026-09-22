import React, { useState, useMemo } from 'react';
import {
  Percent,
  Scissors,
  Package,
  Target,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Plus,
  Trash2,
  DollarSign,
} from 'lucide-react';
import {
  calculateDiscountImpact,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  calculateServiceEconomics,
  applyRounding,
  calculateComboEconomics,
  calculateMonthlyTargetPlan,
  calculateMonthlyFixedCommitment,
  getEffectiveTaxRate,
  isHairVariableService,
} from '../utils/pricingCalculations';

export default function BusinessToolsTab({ salonData, onApplyComboAsService }) {
  const { salonInfo = {}, services = [], capacity = {}, expenses = [], staff = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));

  const [activeSubTool, setActiveSubTool] = useState('discount'); // 'discount' | 'length' | 'combo' | 'target'

  // --- SUBTOOL 1: DISCOUNT ANALYZER STATE ---
  const [discountServiceId, setDiscountServiceId] = useState(services[0]?.id || '');
  const policyCap = Math.max(5, Math.min(90, Number(salonInfo.maxManualDiscount) ?? 40));
  const [discountPercent, setDiscountPercent] = useState(Math.min(20, policyCap));

  const selectedDiscountService = useMemo(() => {
    return services.find((s) => s.id === discountServiceId) || services[0];
  }, [services, discountServiceId]);

  const discountEco = useMemo(() => {
    if (!selectedDiscountService) return null;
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
  }, [selectedDiscountService, discountPercent, salonData]);

  // --- SUBTOOL 2: HAIR LENGTH MULTIPLIER STATE ---
  const [lengthServiceId, setLengthServiceId] = useState(
    services.find((s) => String(s.name || '').includes('Kera') || String(s.name || '').includes('Rebonding') || String(s.name || '').includes('Color'))?.id || services[0]?.id || ''
  );
  const [selectedLengthKey, setSelectedLengthKey] = useState('medium');

  const selectedLengthService = useMemo(() => {
    return services.find((s) => s.id === lengthServiceId) || services[0];
  }, [services, lengthServiceId]);

  const lengthAdjustedResult = useMemo(() => {
    if (!selectedLengthService) return null;
    return calculateLengthAdjustedPricing(selectedLengthService, selectedLengthKey, salonData);
  }, [selectedLengthService, selectedLengthKey, salonData]);

  // --- SUBTOOL 3: COMBO & PACKAGE BUILDER STATE ---
  const [comboName, setComboName] = useState('Glow & Style Makeover Combo');
  const [comboCategory, setComboCategory] = useState('Combos');
  const [selectedComboServiceIds, setSelectedComboServiceIds] = useState([
    services.find((s) => s.name === 'Hair Cut')?.id || services[0]?.id,
    services.find((s) => s.name === 'Hair Spa')?.id || services[1]?.id,
    services.find((s) => String(s.name || '').includes('D-Tan Face'))?.id || services[2]?.id,
  ].filter(Boolean));
  const [comboDiscountPercent, setComboDiscountPercent] = useState(15);

  const comboEconomics = useMemo(() => {
    return calculateComboEconomics(selectedComboServiceIds, salonData, comboDiscountPercent);
  }, [selectedComboServiceIds, salonData, comboDiscountPercent]);

  // --- SUBTOOL 4: MONTHLY TARGET PLANNER STATE ---
  const [targetOwnerProfit, setTargetOwnerProfit] = useState(125000); // Desired take-home ₹1.25 Lakhs
  const [avgTicketSize, setAvgTicketSize] = useState(650); // Average client spending ₹650

  const fixedCommitment = useMemo(() => {
    return calculateMonthlyFixedCommitment(salonData);
  }, [salonData]);

  const targetPlan = useMemo(() => {
    return calculateMonthlyTargetPlan(salonData, targetOwnerProfit, avgTicketSize);
  }, [salonData, targetOwnerProfit, avgTicketSize]);

  return (
    <div className="space-y-6">
      {/* Sub-tools Navigation Header */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl shadow-black/20 space-y-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Business Strategy & Yield Tools
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Model promotional discount erosion, hair length tiers, package bundles, and monthly profit targets.
          </p>
        </div>

        {/* Subtool Grid Tabs - Always 100% visible on all desktop, tablet, and mobile screens */}
        <div role="tablist" aria-label="Business strategy tools" className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 pt-2 border-t border-slate-800/80">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTool === 'discount'}
            onClick={() => setActiveSubTool('discount')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer ${
              activeSubTool === 'discount'
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
            }`}
          >
            <Percent className={`w-4 h-4 shrink-0 ${activeSubTool === 'discount' ? 'text-white' : 'text-rose-400'}`} />
            <span className="truncate"><span className="sm:hidden">Discount</span><span className="hidden sm:inline">Discount Protector</span></span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTool === 'length'}
            onClick={() => setActiveSubTool('length')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer ${
              activeSubTool === 'length'
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
            }`}
          >
            <Scissors className={`w-4 h-4 shrink-0 ${activeSubTool === 'length' ? 'text-white' : 'text-indigo-300'}`} />
            <span className="truncate"><span className="sm:hidden">Lengths</span><span className="hidden sm:inline">Hair Length Matrix</span></span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTool === 'combo'}
            onClick={() => setActiveSubTool('combo')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer ${
              activeSubTool === 'combo'
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
            }`}
          >
            <Package className={`w-4 h-4 shrink-0 ${activeSubTool === 'combo' ? 'text-white' : 'text-indigo-200'}`} />
            <span className="truncate"><span className="sm:hidden">Combos</span><span className="hidden sm:inline">Combo Package Builder</span></span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTool === 'target'}
            onClick={() => setActiveSubTool('target')}
            className={`px-2 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] border cursor-pointer ${
              activeSubTool === 'target'
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
            }`}
          >
            <Target className={`w-4 h-4 shrink-0 ${activeSubTool === 'target' ? 'text-white' : 'text-indigo-200'}`} />
            <span className="truncate"><span className="sm:hidden">Targets</span><span className="hidden sm:inline">Monthly Target Planner</span></span>
          </button>
        </div>
      </div>

      {/* ================= TOOL 1: DISCOUNT & PROMOTION MARGIN PROTECTOR ================= */}
      {activeSubTool === 'discount' && discountEco && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              <span>Discount & Promotion Profit Analyzer</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Analyze how promotional discounting erodes net take-home profit before launching a campaign.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Select Service to Simulate</label>
                <select
                  value={discountServiceId}
                  onChange={(e) => setDiscountServiceId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-inner cursor-pointer"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Current: {curr}{s.currentMenuPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-bold">Proposed Discount Percentage</span>
                  <span className="font-black text-rose-400 text-sm font-mono">{discountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max={policyCap}
                  step="5"
                  value={Math.min(discountPercent, policyCap)}
                  onChange={(e) => setDiscountPercent(Math.min(policyCap, Number(e.target.value)))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  aria-label="Proposed discount percentage"
                  aria-valuetext={`${Math.min(discountPercent, policyCap)}% off, policy max ${policyCap}%`}
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                  <span>5% (Perk)</span>
                  <span>20% (Seasonal Promo)</span>
                  <span>{policyCap}% (Policy max)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Staff discount policy caps billing at {policyCap}% (Settings).</p>
              </div>

              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5 shadow-inner">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Base Cost to Deliver:</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.baseEco.baseCost.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Current Menu Price:</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.impact.originalPrice}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-bold pt-1 border-t border-slate-800">
                  <span>Discounted Client Price:</span>
                  <span className="font-mono text-sm">{curr}{Math.round(discountEco.impact.discountedPrice)}</span>
                </div>
              </div>
            </div>

            {/* Results Side */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 shadow-inner">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Original Profit</span>
                  <div className="text-xl font-black text-emerald-400 mt-1 font-mono">
                    {curr}{discountEco.impact.originalProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">{discountEco.impact.originalMargin.toFixed(1)}% margin</span>
                </div>

                <div className={`p-4 rounded-xl border shadow-inner ${discountEco.impact.isLoss ? 'bg-rose-950/40 border-rose-600/60' : 'bg-slate-950/80 border-slate-800/80'}`}>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Profit After {discountPercent}% Off</span>
                  <div className={`text-xl font-black mt-1 font-mono ${discountEco.impact.isLoss ? 'text-rose-400' : 'text-amber-400'}`}>
                    {curr}{discountEco.impact.discountedProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">{discountEco.impact.discountedMargin.toFixed(1)}% margin</span>
                </div>
              </div>

              {/* Shock Metric Banner */}
              <div className="bg-rose-950/25 border border-rose-600/40 rounded-xl p-4 text-xs text-rose-200 space-y-2 shadow-inner">
                <div className="flex items-center gap-2 font-bold text-sm text-rose-400">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Impact of a {discountPercent}% Discount:</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  <li>
                    Net profit per booking drops by <strong className="text-rose-400 font-mono font-black">{discountEco.impact.profitLossPercent.toFixed(0)}%</strong>.
                  </li>
                  <li>
                    To earn the <em>same total cash profit</em>, your team must service{' '}
                    <strong className="text-amber-400 font-mono font-bold">{discountEco.impact.requiredVolumeIncreasePercent > 500 ? 'unrealistic volume' : `+${discountEco.impact.requiredVolumeIncreasePercent.toFixed(0)}% more clients`}</strong>.
                  </li>
                </ul>
              </div>

              {/* Salon Specialist Advice */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 text-xs text-slate-400 flex items-start gap-2.5 shadow-inner">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-slate-300">Strategic Alternative:</strong> Instead of discounting cash by {curr}{Math.round(discountEco.impact.originalPrice - discountEco.impact.discountedPrice)}, bundle a high-perceived-value perk (e.g. complimentary mask or scalp treatment upgrade). Product cost is minimal, but client perceived value remains high, protecting your bottom line.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveSubTool('length')}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-indigo-200 font-bold text-xs rounded-xl transition border border-slate-800 flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Next: Hair Length Matrix</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 2: HAIR LENGTH & DENSITY MULTIPLIER ================= */}
      {activeSubTool === 'length' && lengthAdjustedResult && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-4 sm:p-6 shadow-xl space-y-5 sm:space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Scissors className="w-5 h-5 text-indigo-300" />
              <span>Hair Length & Density Matrix</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Chemical treatments require extra product volume and chair time for longer lengths. Select hair length and density below to view exact quotes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Control Panel */}
            <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Select Chemical Service</label>
                <select
                  value={lengthServiceId}
                  onChange={(e) => setLengthServiceId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-inner cursor-pointer"
                >
                  {(services.filter(isHairVariableService).length > 0 ? services.filter(isHairVariableService) : services)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Base: {curr}{s.currentMenuPrice})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-2">How long is the client's hair?</label>
                <div className="grid grid-cols-2 mobile-keep-2col gap-1.5 sm:gap-2.5">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedLengthKey(key)}
                      aria-pressed={selectedLengthKey === key}
                      className={`p-2 sm:p-3 rounded-xl text-left text-xs transition border min-h-[56px] ${
                        selectedLengthKey === key
                          ? 'bg-indigo-500/15 text-indigo-200 border-indigo-500/50 font-bold shadow-sm'
                          : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] sm:text-xs text-white font-bold leading-tight">
                        <span className="sm:hidden">{tier.shortLabel}</span>
                        <span className="hidden sm:inline">{tier.label}</span>
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 font-medium font-mono whitespace-nowrap">
                        {tier.productMultiplier}x • {tier.timeMultiplier}x
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Adjusted Economics Output */}
            <div className="space-y-4">
              <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner space-y-4">
                <div className="flex justify-between items-start pb-3 border-b border-slate-800/80">
                  <div>
                    <h4 className="text-sm font-bold text-white">{lengthAdjustedResult.serviceName}</h4>
                    <span className="text-xs text-slate-400 font-medium">
                      Duration: {lengthAdjustedResult.durationMinutes} mins • Stylist: {lengthAdjustedResult.assignedStaffName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Recommended Quote</span>
                    <span className="text-2xl font-black text-white font-mono tabular-nums">
                      {curr}{lengthAdjustedResult.recommendedPrice}/-
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-3 text-xs">
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Product</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.productCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Labor</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.laborCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900/90 p-2 sm:p-3 rounded-xl border border-slate-800 shadow-inner min-w-0">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] sm:text-[10px] block truncate">Overhead</span>
                    <span className="font-black text-white font-mono text-xs sm:text-sm mt-0.5 block tabular-nums">{curr}{lengthAdjustedResult.overheadCost.toFixed(0)}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-500/30 flex justify-between items-center text-xs text-emerald-300">
                  <span className="font-bold">Owner Net Take-Home Margin:</span>
                  <span className="font-black text-sm font-mono text-emerald-400">
                    +{curr}{lengthAdjustedResult.recommendedNetProfit.toFixed(0)} ({lengthAdjustedResult.recommendedNetMarginPercent.toFixed(0)}%)
                  </span>
                </div>

                <div className="pt-2 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => setActiveSubTool('discount')}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-rose-400 font-bold text-xs rounded-xl transition border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>← Discount Protector</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTool('combo')}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition border border-indigo-500 flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950/40"
                  >
                    <span>Next: Combo Builder</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 3: COMBO & PACKAGE BUILDER ================= */}
      {activeSubTool === 'combo' && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-300" />
              <span>Package & Combo Builder</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Package complementary services to raise average client spend. Shared overhead and transition time allow attractive bundle discounts while safeguarding margins.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Builder Controls */}
            <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Package / Combo Name</label>
                <input
                  type="text"
                  value={comboName}
                  onChange={(e) => setComboName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-inner"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                  Included Services in this Bundle (Select up to 4)
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {services.map((srv) => {
                    const isSelected = selectedComboServiceIds.includes(srv.id);
                    return (
                      <label
                        key={srv.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition select-none ${
                          isSelected
                            ? 'bg-indigo-950/60 border-indigo-500 text-indigo-100 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              if (isSelected) {
                                if (selectedComboServiceIds.length > 1) {
                                  setSelectedComboServiceIds(selectedComboServiceIds.filter((id) => id !== srv.id));
                                }
                              } else {
                                if (selectedComboServiceIds.length < 5) {
                                  setSelectedComboServiceIds([...selectedComboServiceIds, srv.id]);
                                }
                              }
                            }}
                            className="accent-indigo-500 rounded cursor-pointer"
                          />
                          <span className="font-bold">{srv.name}</span>
                        </div>
                        <span className="font-mono font-medium text-slate-300">{curr}{srv.currentMenuPrice}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-bold">Package Discount to Client</span>
                  <span className="font-black text-indigo-300 font-mono">{comboDiscountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="35"
                  step="5"
                  value={comboDiscountPercent}
                  onChange={(e) => setComboDiscountPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  aria-label="Package discount to client"
                  aria-valuetext={`${comboDiscountPercent}% off`}
                />
              </div>
            </div>

            {/* Combo Summary Card */}
            <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
              <h4 className="text-sm font-bold text-white flex items-center justify-between">
                <span>{comboName}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 font-bold">
                  {comboEconomics.chosen.length} Services
                </span>
              </h4>

              <div className="space-y-2 text-xs divide-y divide-slate-800/80">
                {comboEconomics.chosen.map((c) => (
                  <div key={c.serviceId} className="flex justify-between pt-2 text-slate-300">
                    <span className="font-medium">{c.serviceName}</span>
                    <span className="font-mono text-slate-400">{curr}{c.currentMenuPrice}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Sum of Individual Menu Rates:</span>
                  <span className="line-through font-mono">{curr}{comboEconomics.totalCurrentPrice}</span>
                </div>
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Optimized Combo Duration:</span>
                  <span className="font-bold text-slate-200">{comboEconomics.totalDuration} minutes</span>
                </div>
                <div className="flex justify-between text-slate-400 font-medium">
                  <span>Combined Base Cost:</span>
                  <span className="font-mono text-slate-200">{curr}{comboEconomics.combinedBaseCost.toFixed(0)}</span>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-indigo-950/50 to-slate-900 border border-indigo-500/40 rounded-xl space-y-2 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Client Package Price:</span>
                  <span className="text-2xl font-black text-white font-mono tabular-nums">
                    {curr}{comboEconomics.discountedOfferPrice}/-
                  </span>
                </div>
                {comboEconomics.comboNetProfit >= -0.01 ? (
                  <div className="flex justify-between items-center text-xs text-emerald-400 font-medium pt-1.5 border-t border-indigo-900/50">
                    <span>Net Salon Profit:</span>
                    <span className="font-mono font-bold">
                      +{curr}{Math.max(0, comboEconomics.comboNetProfit).toFixed(0)} ({comboEconomics.comboMarginPercent.toFixed(0)}% Margin)
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-xs text-rose-400 font-medium pt-1.5 border-t border-rose-900/50">
                    <span className="flex items-center gap-1 font-semibold">⚠️ Net Salon Loss:</span>
                    <span className="font-mono font-bold">
                      -{curr}{Math.abs(comboEconomics.comboNetProfit).toFixed(0)} ({comboEconomics.comboMarginPercent.toFixed(0)}% Margin)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-1">
                {comboEconomics.comboNetProfit < -0.01 && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
                    This package loses {curr}{Math.abs(comboEconomics.comboNetProfit).toFixed(0)} at {comboDiscountPercent}% off. Lower the discount before saving it to the menu.
                  </div>
                )}
                {onApplyComboAsService && (
                  <button
                    type="button"
                    disabled={comboEconomics.comboNetProfit < -0.01 || comboEconomics.chosen.length === 0}
                    onClick={() => {
                      onApplyComboAsService({
                        name: comboName,
                        category: 'Packages & Combos',
                        durationMinutes: comboEconomics.totalDuration,
                        currentMenuPrice: comboEconomics.discountedOfferPrice,
                        targetMarginPercent: 35,
                        preferredStaffId: salonData.salonInfo?.defaultCostingStaffId || 'blended',
                        materials: comboEconomics.consolidatedMaterials || [],
                        description: `Includes: ${comboEconomics.chosen.map((c) => c.serviceName).join(', ')}`,
                      });
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-indigo-950/40 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {comboEconomics.comboNetProfit < -0.01 ? 'Loss-making Package Blocked' : 'Save Package to Salon Menu'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveSubTool('target')}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-xs sm:text-sm rounded-xl transition shadow-md shadow-emerald-950/40 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                  title="Move to Monthly Target Planner"
                >
                  <Target className="w-4 h-4" />
                  <span>Go to Monthly Target Planner</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 4: MONTHLY TARGET PLANNER ================= */}
      {activeSubTool === 'target' && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>Monthly Profit & Revenue Target Planner</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Set your target take-home profit to determine required monthly revenue, daily billing run-rates, and station footfall targets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Goals Input */}
            <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
              <div>
                <label htmlFor="target-profit" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                  Desired Monthly Owner Take-Home Profit ({curr})
                </label>
                <input
                  id="target-profit"
                  type="number"
                  min="0"
                  max="10000000"
                  step="5000"
                  value={targetOwnerProfit}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isFinite(n)) return;
                    setTargetOwnerProfit(Math.max(0, Math.min(10000000, Math.round(n))));
                  }}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-lg font-black font-mono text-emerald-400 focus:outline-none focus:border-indigo-500 shadow-inner"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">Pure net profit after all bills and staff salaries (0 – ₹1,00,00,000)</span>
              </div>

              <div>
                <label htmlFor="target-ticket" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                  Estimated Average Client Spend (Ticket Size) ({curr})
                </label>
                <input
                  id="target-ticket"
                  type="number"
                  min="50"
                  max="50000"
                  step="50"
                  value={avgTicketSize}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isFinite(n)) return;
                    setAvgTicketSize(Math.max(50, Math.min(50000, Math.round(n))));
                  }}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-base font-black font-mono text-white focus:outline-none focus:border-indigo-500 shadow-inner"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">Typical spend per client across hair, spa, & skin (₹50 – ₹50,000)</span>
              </div>

              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5 shadow-inner">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Fixed Overheads (Rent, AC, bills):</span>
                  <span className="font-mono font-bold text-white">{curr}{Math.round(fixedCommitment.totalOverheads).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Fixed Stylist Payroll:</span>
                  <span className="font-mono font-bold text-white">{curr}{Math.round(fixedCommitment.totalPayroll).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-800 font-bold text-amber-400">
                  <span>Total Monthly Commitment:</span>
                  <span className="font-mono">{curr}{Math.round(targetPlan.monthlyFixedCommitment).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Target Results */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/80 p-4 rounded-xl border border-emerald-500/40 shadow-inner">
                  <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block">Required Revenue</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.requiredRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Bills + ₹{targetOwnerProfit.toLocaleString('en-IN')} profit</span>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-xl border border-indigo-500/40 shadow-inner">
                  <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider block">Daily Target</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.dailyRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Across {capacity?.workingDaysPerMonth || 26} working days</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Client Footfall Targets
                  </h4>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                    Assumed Ticket: {curr}{avgTicketSize}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients / Month</span>
                    <span className="text-lg font-black text-white font-mono mt-0.5 block">{targetPlan.totalClientsMonth}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Across {capacity?.workingDaysPerMonth || 26} days</span>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients / Day</span>
                    <span className="text-lg font-black text-amber-400 font-mono mt-0.5 block">{targetPlan.dailyClients}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Total salon traffic</span>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 shadow-inner">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clients/Chair/Day</span>
                    <span className="text-lg font-black text-emerald-400 font-mono mt-0.5 block">{targetPlan.clientsPerChairDay}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Across {totalStations} chairs</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  💡 <em>Feasibility Check:</em> With {totalStations} {totalStations === 1 ? 'chair/station' : 'chairs/stations'}, servicing ~{targetPlan.clientsPerChairDay} clients per chair daily at your assumed <strong>{curr}{avgTicketSize}</strong> ticket size ({targetPlan.dailyClients} visits/day total) clears all bills, staff payroll, and hits your <strong>{curr}{targetOwnerProfit.toLocaleString('en-IN')} monthly take-home profit</strong>!
                </p>

                {/* Ticket Size Sensitivity Comparison */}
                <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Ticket Size Sensitivity — How Higher Spend Cuts Required Footfall:
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-center">
                      <div className="text-[10px] text-slate-400">Lower Spend ({curr}450)</div>
                      <div className="font-mono font-bold text-amber-300 text-sm mt-0.5">
                        ~{Math.ceil(Math.ceil(targetPlan.requiredRevenue / 450) / (capacity?.workingDaysPerMonth || 26))} <span className="text-[10px] font-normal text-slate-400">/day</span>
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5">
                        ~{(Math.ceil(Math.ceil(targetPlan.requiredRevenue / 450) / (capacity?.workingDaysPerMonth || 26)) / totalStations).toFixed(1)}/chair/day
                      </div>
                    </div>
                    <div className="bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-500/50 text-center shadow-inner">
                      <div className="text-[10px] text-indigo-300 font-bold">Current Plan ({curr}{avgTicketSize})</div>
                      <div className="font-mono font-bold text-white text-sm mt-0.5">
                        ~{targetPlan.dailyClients} <span className="text-[10px] font-normal text-indigo-300">/day</span>
                      </div>
                      <div className="text-[9px] text-indigo-300 font-semibold mt-0.5">
                        ~{targetPlan.clientsPerChairDay}/chair/day
                      </div>
                    </div>
                    <div className="bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/40 text-center shadow-inner">
                      <div className="text-[10px] text-emerald-300 font-bold">Upsell / Combo ({curr}950)</div>
                      <div className="font-mono font-bold text-emerald-400 text-sm mt-0.5">
                        ~{Math.ceil(Math.ceil(targetPlan.requiredRevenue / 950) / (capacity?.workingDaysPerMonth || 26))} <span className="text-[10px] font-normal text-emerald-300">/day</span>
                      </div>
                      <div className="text-[9px] text-emerald-400/80 mt-0.5">
                        ~{(Math.ceil(Math.ceil(targetPlan.requiredRevenue / 950) / (capacity?.workingDaysPerMonth || 26)) / totalStations).toFixed(1)}/chair/day
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setActiveSubTool('combo')}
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
  );
}
