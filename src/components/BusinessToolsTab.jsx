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
} from '../utils/pricingCalculations';

export default function BusinessToolsTab({ salonData, onApplyComboAsService }) {
  const { salonInfo, services, capacity, expenses, staff } = salonData;
  const curr = salonInfo.currency || '₹';

  const [activeSubTool, setActiveSubTool] = useState('discount'); // 'discount' | 'length' | 'combo' | 'target'

  // --- SUBTOOL 1: DISCOUNT ANALYZER STATE ---
  const [discountServiceId, setDiscountServiceId] = useState(services[0]?.id || '');
  const [discountPercent, setDiscountPercent] = useState(20);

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
    services.find((s) => s.name.includes('Kera') || s.name.includes('Rebonding') || s.name.includes('Color'))?.id || services[0]?.id || ''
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
    services.find((s) => s.name.includes('D-Tan Face'))?.id || services[2]?.id,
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
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Salon Business Specialist & Strategic Tools</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Advanced strategic financial tools used by multi-branch salon owners and consultants to maximize cash flow.
            </p>
          </div>

          {/* Subtool Pills */}
          <div className="flex items-center gap-2 overflow-x-auto touch-scroll scrollbar-none w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setActiveSubTool('discount')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] ${
                activeSubTool === 'discount'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/50'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Percent className="w-3.5 h-3.5" />
              <span>Discount Margin Protector</span>
            </button>

            <button
              onClick={() => setActiveSubTool('length')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] ${
                activeSubTool === 'length'
                  ? 'bg-amber-600 text-slate-950 shadow-md shadow-amber-950/50'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Hair Length Matrix (*)</span>
            </button>

            <button
              onClick={() => setActiveSubTool('combo')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] ${
                activeSubTool === 'combo'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-950/50'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Combo Package Builder</span>
            </button>

            <button
              onClick={() => setActiveSubTool('target')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] ${
                activeSubTool === 'target'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Monthly Target Planner</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= TOOL 1: DISCOUNT & PROMOTION MARGIN PROTECTOR ================= */}
      {activeSubTool === 'discount' && discountEco && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              <span>Discount & Festive Offer Impact Analyzer</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Never give blind discounts. See how even a small 15% - 20% discount destroys up to 60% of your net profit!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Select Service to Simulate</label>
                <select
                  value={discountServiceId}
                  onChange={(e) => setDiscountServiceId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Current: {curr}{s.currentMenuPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span className="font-semibold">Proposed Discount Percentage</span>
                  <span className="font-bold text-rose-400 text-sm">{discountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>5% (Small Perk)</span>
                  <span>20% (Festive Special)</span>
                  <span>50% (Group Deal)</span>
                </div>
              </div>

              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Cost of Service:</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.baseEco.baseCost.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Regular Menu Price:</span>
                  <span className="font-mono font-bold text-white">{curr}{discountEco.impact.originalPrice}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-bold">
                  <span>Discounted Client Price:</span>
                  <span className="font-mono">{curr}{Math.round(discountEco.impact.discountedPrice)}</span>
                </div>
              </div>
            </div>

            {/* Results Side */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block">Original Net Profit</span>
                  <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
                    {curr}{discountEco.impact.originalProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-500">{discountEco.impact.originalMargin.toFixed(1)}% margin</span>
                </div>

                <div className={`p-4 rounded-xl border ${discountEco.impact.isLoss ? 'bg-rose-950/40 border-rose-600' : 'bg-slate-950 border-slate-800'}`}>
                  <span className="text-xs text-slate-400 block">Profit After {discountPercent}% Discount</span>
                  <div className={`text-xl font-bold mt-1 font-mono ${discountEco.impact.isLoss ? 'text-rose-400' : 'text-amber-400'}`}>
                    {curr}{discountEco.impact.discountedProfit.toFixed(0)}
                  </div>
                  <span className="text-[11px] text-slate-500">{discountEco.impact.discountedMargin.toFixed(1)}% margin</span>
                </div>
              </div>

              {/* Shock Metric Banner */}
              <div className="bg-rose-950/30 border border-rose-800/60 rounded-xl p-4 text-xs text-rose-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-rose-400">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>The Harsh Reality of a {discountPercent}% Discount:</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  <li>
                    Your net profit shrinks by <strong className="text-rose-400 font-mono">{discountEco.impact.profitLossPercent.toFixed(0)}%</strong>!
                  </li>
                  <li>
                    To earn the <em>exact same total profit</em> as before, your stylist must service{' '}
                    <strong className="text-amber-400 font-mono">{discountEco.impact.requiredVolumeIncreasePercent > 500 ? 'impossible volume' : `+${discountEco.impact.requiredVolumeIncreasePercent.toFixed(0)}% more clients`}</strong>!
                  </li>
                </ul>
              </div>

              {/* Salon Specialist Advice */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Consultant Recommendation:</strong> Instead of discounting cash by {curr}{Math.round(discountEco.impact.originalPrice - discountEco.impact.discountedPrice)}, offer a <em>Value-Add Perk</em> like "Complimentary Cuticle Sealer Treatment" or "Hair Spa Upgrade". The product cost to you is only ~₹25, but the client perceives ₹300+ in value!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 2: HAIR LENGTH & DENSITY MULTIPLIER ================= */}
      {activeSubTool === 'length' && lengthAdjustedResult && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Scissors className="w-5 h-5 text-amber-400" />
              <span>Hair Length & Density Cost Adjuster (Asterisk `*` Resolver)</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              In your price card, services like Kera-Smooth, Rebonding, and Global Color carry an asterisk (*). Use this tool to instantly compute the exact product grams and time needed for longer or thicker hair!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Control Panel */}
            <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Select Chemical Service</label>
                <select
                  value={lengthServiceId}
                  onChange={(e) => setLengthServiceId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  {services
                    .filter(
                      (s) =>
                        s.category === 'Treatments' ||
                        s.category === 'Color' ||
                        s.category === 'Hair Spa' ||
                        s.name.includes('Blow Dry') ||
                        s.name.includes('Ironing')
                    )
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Base: {curr}{s.currentMenuPrice})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-2 font-semibold">Client Hair Length Profile</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedLengthKey(key)}
                      className={`p-3 rounded-xl text-left text-xs transition border ${
                        selectedLengthKey === key
                          ? 'bg-amber-600/20 text-amber-300 border-amber-500/60 font-bold'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="text-xs text-white">{tier.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Product: {tier.productMultiplier}x • Time: {tier.timeMultiplier}x
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Adjusted Economics Output */}
            <div className="space-y-4">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-start pb-3 border-b border-slate-800">
                  <div>
                    <h4 className="text-sm font-bold text-white">{lengthAdjustedResult.serviceName}</h4>
                    <span className="text-xs text-slate-400">
                      Duration: {lengthAdjustedResult.durationMinutes} mins • Stylist: {lengthAdjustedResult.assignedStaffName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Recommended Quote</span>
                    <span className="text-2xl font-black text-amber-400 font-mono">
                      {curr}{lengthAdjustedResult.recommendedPrice}/-
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-900 p-2.5 rounded-lg">
                    <span className="text-slate-400 block">Product Cost:</span>
                    <span className="font-bold text-white font-mono">{curr}{lengthAdjustedResult.productCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg">
                    <span className="text-slate-400 block">Labor Cost:</span>
                    <span className="font-bold text-white font-mono">{curr}{lengthAdjustedResult.laborCost.toFixed(0)}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg">
                    <span className="text-slate-400 block">Overhead Cost:</span>
                    <span className="font-bold text-white font-mono">{curr}{lengthAdjustedResult.overheadCost.toFixed(0)}</span>
                  </div>
                </div>

                <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-700/50 flex justify-between items-center text-xs text-emerald-300">
                  <span>Owner Net Take-Home Margin:</span>
                  <span className="font-bold text-sm font-mono">
                    +{curr}{lengthAdjustedResult.recommendedNetProfit.toFixed(0)} ({lengthAdjustedResult.recommendedNetMarginPercent.toFixed(0)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 3: COMBO & PACKAGE BUILDER ================= */}
      {activeSubTool === 'combo' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-sky-400" />
              <span>Salon Combo Deal & Package Pricing Builder</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Package deals increase client average ticket size. Because combined services share overhead time and disposable capes, you can offer attractive bundle discounts while pocketing high net margins.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Builder Controls */}
            <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Package / Combo Name</label>
                <input
                  type="text"
                  value={comboName}
                  onChange={(e) => setComboName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1 font-semibold">
                  Included Services in this Bundle (Select up to 4)
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {services.map((srv) => {
                    const isSelected = selectedComboServiceIds.includes(srv.id);
                    return (
                      <div
                        key={srv.id}
                        onClick={() => {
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
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          isSelected
                            ? 'bg-sky-950/60 border-sky-600 text-sky-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={isSelected} readOnly className="accent-sky-500 rounded" />
                          <span className="font-semibold">{srv.name}</span>
                        </div>
                        <span className="font-mono text-slate-300">{curr}{srv.currentMenuPrice}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Package Discount to Client</span>
                  <span className="font-bold text-sky-400">{comboDiscountPercent}% OFF</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="35"
                  step="5"
                  value={comboDiscountPercent}
                  onChange={(e) => setComboDiscountPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>
            </div>

            {/* Combo Summary Card */}
            <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
              <h4 className="text-sm font-bold text-white flex items-center justify-between">
                <span>{comboName}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  {comboEconomics.chosen.length} Services
                </span>
              </h4>

              <div className="space-y-2 text-xs divide-y divide-slate-800">
                {comboEconomics.chosen.map((c) => (
                  <div key={c.serviceId} className="flex justify-between pt-2 text-slate-300">
                    <span>{c.serviceName}</span>
                    <span className="font-mono text-slate-400">{curr}{c.currentMenuPrice}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Sum of Individual Menu Rates:</span>
                  <span className="line-through font-mono">{curr}{comboEconomics.totalCurrentPrice}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Optimized Combo Duration:</span>
                  <span>{comboEconomics.totalDuration} minutes</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Combined Base Cost:</span>
                  <span className="font-mono">{curr}{comboEconomics.combinedBaseCost.toFixed(0)}</span>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-sky-950/60 to-slate-900 border border-sky-600/40 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-sky-300">Client Package Price:</span>
                  <span className="text-2xl font-extrabold text-amber-400 font-mono">
                    {curr}{comboEconomics.discountedOfferPrice}/-
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-emerald-400 font-medium pt-1 border-t border-sky-900/50">
                  <span>Net Salon Profit:</span>
                  <span className="font-mono font-bold">
                    +{curr}{comboEconomics.comboNetProfit.toFixed(0)} ({comboEconomics.comboMarginPercent.toFixed(0)}% Margin)
                  </span>
                </div>
              </div>

              {onApplyComboAsService && (
                <button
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
                  className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-md shadow-sky-950/50"
                >
                  Save Package to Salon Menu
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TOOL 4: MONTHLY TARGET PLANNER ================= */}
      {activeSubTool === 'target' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>Salon Owner Monthly Profit & Revenue Goal Planner</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Start with your desired personal take-home profit, and let the software calculate your exact daily client traffic and billing targets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Goals Input */}
            <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  Desired Monthly Owner Take-Home Profit ({curr})
                </label>
                <input
                  type="number"
                  step="5000"
                  value={targetOwnerProfit}
                  onChange={(e) => setTargetOwnerProfit(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-lg font-bold font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500 mt-0.5 block">Pure net profit after all bills and staff pay</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  Estimated Average Client Bill Amount (Ticket Size) ({curr})
                </label>
                <input
                  type="number"
                  step="50"
                  value={avgTicketSize}
                  onChange={(e) => setAvgTicketSize(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500 mt-0.5 block">Typical spend per client across hair, spa, & waxing</span>
              </div>

              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Fixed Overheads (Rent, AC, bills):</span>
                  <span className="font-mono text-white">{curr}{Math.round(fixedCommitment.totalOverheads).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fixed Stylist Payroll:</span>
                  <span className="font-mono text-white">{curr}{Math.round(fixedCommitment.totalPayroll).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-amber-400">
                  <span>Total Fixed Monthly Commitment:</span>
                  <span className="font-mono">{curr}{Math.round(targetPlan.monthlyFixedCommitment).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Target Results */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/40">
                  <span className="text-xs text-emerald-400 font-semibold block">Required Monthly Revenue</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.requiredRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400">Covers all bills, staff + ₹{targetOwnerProfit.toLocaleString('en-IN')} profit</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-sky-500/40">
                  <span className="text-xs text-sky-400 font-semibold block">Daily Billing Target</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(targetPlan.dailyRevenue).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400">Across {capacity.workingDaysPerMonth} working days</span>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Client Footfall Targets
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <span className="text-[11px] text-slate-400 block">Total Clients / Month</span>
                    <span className="text-lg font-bold text-white font-mono">{targetPlan.totalClientsMonth}</span>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <span className="text-[11px] text-slate-400 block">Clients / Day</span>
                    <span className="text-lg font-bold text-amber-400 font-mono">{targetPlan.dailyClients}</span>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <span className="text-[11px] text-slate-400 block">Clients / Chair / Day</span>
                    <span className="text-lg font-bold text-emerald-400 font-mono">{targetPlan.clientsPerChairDay}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  💡 <em>Feasibility Check:</em> With {capacity.hairStations} hair styling chairs, servicing ~{targetPlan.clientsPerChairDay} clients per chair daily easily achieves your <strong>₹{targetOwnerProfit.toLocaleString('en-IN')} monthly owner profit</strong>!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
