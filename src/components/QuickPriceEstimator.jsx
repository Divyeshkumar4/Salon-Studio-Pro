import React, { useState } from 'react';
import { Calculator, Sparkles, Clock, FlaskConical, Users, Check, ArrowRight, Zap, Edit3, X } from 'lucide-react';
import { calculateHourlyOverheadRate, calculateStaffLaborRate, calculateBlendedSalonLaborRate, applyRounding, getEffectiveTaxRate } from '../utils/pricingCalculations';

export default function QuickPriceEstimator({ salonData, onSaveAsService, onClose }) {
  const { salonInfo, capacity, expenses, staff } = salonData;
  const curr = salonInfo.currency || '₹';

  const [estName, setEstName] = useState('Custom Service');
  const [estMinutes, setEstMinutes] = useState(45);
  const [estProductCost, setEstProductCost] = useState(80);
  const [estStaffId, setEstStaffId] = useState(salonInfo.defaultCostingStaffId || 'blended');
  const [estProfitLevel, setEstProfitLevel] = useState(35); // 25, 35, 50
  const [isSaved, setIsSaved] = useState(false);

  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);
  const staffRates = estStaffId === 'blended'
    ? calculateBlendedSalonLaborRate(staff, capacity)
    : calculateStaffLaborRate(staff.find((s) => s.id === estStaffId) || staff[0], capacity);

  const overheadCost = overheadRates.minuteRate * estMinutes;
  const laborCost = staffRates.minuteRate * estMinutes;
  const baseCost = estProductCost + laborCost + overheadCost;

  const commissionPercent = staffRates.commissionPercent || 0;
  let rawPrice = 0;
  if (salonInfo.pricingModel === 'markup') {
    rawPrice = baseCost * (1 + (estProfitLevel + commissionPercent) / 100);
  } else {
    const divisor = Math.max(0.05, 1 - (estProfitLevel + commissionPercent) / 100);
    rawPrice = baseCost / divisor;
  }

  // Tax/GST Calculations (GST is an opt-in feature, 0% when disabled)
  const taxRate = getEffectiveTaxRate(salonInfo);
  const isTaxInclusive = salonInfo.taxInclusive !== false;

  let recommendedPrice = 0;
  let clientDisplayPrice = 0;
  let netRevenue = 0;
  let taxAmount = 0;

  if (taxRate > 0) {
    if (isTaxInclusive) {
      const grossRawPrice = rawPrice * (1 + taxRate / 100);
      recommendedPrice = applyRounding(grossRawPrice, salonInfo.roundingMethod || 'nearest-10');
      clientDisplayPrice = recommendedPrice;
      netRevenue = recommendedPrice / (1 + taxRate / 100);
      taxAmount = recommendedPrice - netRevenue;
    } else {
      recommendedPrice = applyRounding(rawPrice, salonInfo.roundingMethod || 'nearest-10');
      taxAmount = recommendedPrice * (taxRate / 100);
      clientDisplayPrice = recommendedPrice + taxAmount;
      netRevenue = recommendedPrice;
    }
  } else {
    recommendedPrice = applyRounding(rawPrice, salonInfo.roundingMethod || 'nearest-10');
    clientDisplayPrice = recommendedPrice;
    taxAmount = 0;
    netRevenue = recommendedPrice;
  }

  const commissionAmt = netRevenue * (commissionPercent / 100);
  const netProfit = netRevenue - (baseCost + commissionAmt);

  // Percentages for the visual breakdown bar
  const safeBase = Math.max(1, netRevenue);
  const prodPct = Math.min(100, Math.max(0, (estProductCost / safeBase) * 100));
  const laborPct = Math.min(100, Math.max(0, (laborCost / safeBase) * 100));
  const overheadPct = Math.min(100, Math.max(0, (overheadCost / safeBase) * 100));
  const commPct = Math.min(100, Math.max(0, (commissionAmt / safeBase) * 100));
  const profitPct = Math.max(0, 100 - (prodPct + laborPct + overheadPct + commPct));

  return (
    <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-lg space-y-5 relative overflow-hidden">

      {/* Header & Custom Title Input */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-800 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Quick Price Estimator
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-200 font-semibold border border-indigo-500/25 uppercase tracking-wider">
                Instant
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Price any custom service in seconds.
            </p>
          </div>
        </div>

        {/* Service Name Input & Optional Close Button */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 focus-within:border-amber-400 flex-1 sm:flex-initial min-h-[40px]">
            <Edit3 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={estName}
              onChange={(e) => setEstName(e.target.value)}
              placeholder="Name this service..."
              enterKeyHint="done"
              autoComplete="off"
              maxLength={60}
              className="bg-transparent text-base sm:text-sm font-semibold text-white focus:outline-none w-full sm:w-44 placeholder-slate-500"
            />
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/80 transition active:scale-95 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
              title="Close Quick Estimator"
              aria-label="Close estimator"
            >
              <X className="w-4 h-4 text-rose-400" />
            </button>
          )}
        </div>
      </div>

      {/* 4 Interactive Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 relative z-10">
        {/* Step 1: Duration Slider & Presets */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-300" />
              <span>Chair Time</span>
            </span>
            <span className="font-bold text-white font-mono tabular-nums text-sm">{estMinutes} mins</span>
          </div>
          <input
            type="range"
            min="10"
            max="240"
            step="5"
            value={estMinutes}
            onChange={(e) => setEstMinutes(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
          />
          <div className="mobile-preset-scroll flex items-center gap-1.5 pt-1">
            {[15, 30, 45, 60, 90, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEstMinutes(m)}
                aria-pressed={estMinutes === m}
                className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold transition min-h-[48px] sm:min-h-[40px] flex items-center justify-center active:scale-95 whitespace-nowrap ${
                  estMinutes === m
                    ? 'bg-white text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Creams & Consumables */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-indigo-300" />
              <span>Products Used</span>
            </span>
            <span className="font-bold text-white font-mono tabular-nums text-sm">{curr}{estProductCost}</span>
          </div>
          <input
            type="range"
            min="0"
            max="800"
            step="10"
            value={estProductCost}
            onChange={(e) => setEstProductCost(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="mobile-preset-scroll flex items-center gap-1.5 pt-1">
            {[
              { label: '₹0', val: 0 },
              { label: '₹80', val: 80 },
              { label: '₹200', val: 200 },
              { label: '₹500', val: 500 },
              { label: '₹800', val: 800 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setEstProductCost(p.val)}
                aria-pressed={estProductCost === p.val}
                className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold transition min-h-[48px] sm:min-h-[40px] flex items-center justify-center active:scale-95 whitespace-nowrap ${
                  estProductCost === p.val
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Stylist */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-300" />
            <span>Assigned Stylist</span>
          </label>
          <select
            value={estStaffId}
            onChange={(e) => setEstStaffId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-base sm:text-xs text-white focus:outline-none focus:border-indigo-500 font-medium min-h-[44px]"
          >
            <option value="blended">Salon Team Average (any stylist)</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role})
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-400 block font-mono truncate">
            {estStaffId === 'blended' ? 'Team average: ' : 'Stylist cost: '}
            {curr}{staffRates.minuteRate.toFixed(2)}/min{staffRates.commissionPercent > 0 ? ` + ${staffRates.commissionPercent}% commission` : ''}
          </span>
        </div>

        {/* Step 4: Profit Level */}
        <div className="bg-slate-950/70 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition space-y-2.5">
          <span className="text-xs font-bold text-slate-300 block">Desired Salon Profit</span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setEstProfitLevel(25)}
              aria-pressed={estProfitLevel === 25}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[48px] active:scale-95 ${
                estProfitLevel === 25
                  ? 'bg-slate-800 text-white border-slate-600 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              25%
            </button>
            <button
              onClick={() => setEstProfitLevel(35)}
              aria-pressed={estProfitLevel === 35}
              className={`py-2 rounded-lg text-[11px] font-semibold transition border min-h-[48px] active:scale-95 ${
                estProfitLevel === 35
                  ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              35%
            </button>
            <button
              onClick={() => setEstProfitLevel(50)}
              aria-pressed={estProfitLevel === 50}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[48px] active:scale-95 ${
                estProfitLevel === 50
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-950/40 font-black'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              50%
            </button>
          </div>
          <span className="text-[10px] text-slate-400 block text-center font-medium">
            {estProfitLevel}% clean net margin
          </span>
        </div>
      </div>

      {/* Visual Cost Breakdown Segmented Bar */}
      <div className="bg-slate-950/80 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 space-y-2.5 relative z-10">
        <div className="flex justify-between items-center text-xs flex-wrap gap-1">
          <span className="text-slate-400 font-semibold">Where every rupee goes:</span>
          <span className="text-slate-300 font-mono font-bold">
            Total Base Cost: <span className="text-amber-400">{curr}{baseCost.toFixed(0)}</span>
          </span>
        </div>

        {/* Visual Progress Bar */}
        <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
          <div
            style={{ width: `${prodPct}%` }}
            className="bg-indigo-400 h-full transition-all duration-300"
            title={`Creams & Products: ${curr}${estProductCost}`}
          />
          <div
            style={{ width: `${laborPct}%` }}
            className="bg-slate-300 h-full transition-all duration-300"
            title={`Stylist Labor: ${curr}${laborCost.toFixed(0)}`}
          />
          <div
            style={{ width: `${overheadPct}%` }}
            className="bg-slate-400 h-full transition-all duration-300"
            title={`Shop Rent & Bills Share: ${curr}${overheadCost.toFixed(0)}`}
          />
          {commissionAmt > 0 && (
            <div
              style={{ width: `${commPct}%` }}
              className="bg-indigo-300 h-full transition-all duration-300"
              title={`Stylist Commission: ${curr}${commissionAmt.toFixed(0)}`}
            />
          )}
          <div
            style={{ width: `${profitPct}%` }}
            className="bg-emerald-500 h-full transition-all duration-300"
            title={`Your Pure Profit: ${curr}${netProfit.toFixed(0)}`}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-start sm:justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1 font-medium">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
            <span>Creams ({curr}{estProductCost})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
            <span>Stylist ({curr}{laborCost.toFixed(0)})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-500 shrink-0" />
            <span>Rent/Bills ({curr}{overheadCost.toFixed(0)})</span>
          </span>
          {commissionAmt > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-300 shrink-0" />
              <span>Commission ({curr}{commissionAmt.toFixed(0)})</span>
            </span>
          )}
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Your Profit ({curr}{netProfit.toFixed(0)})</span>
          </span>
        </div>
      </div>

      {/* Calculated Friendly Result Banner */}
      <div className="bg-[#080d1a] p-4 sm:p-5 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-sm sm:text-base font-semibold text-white flex items-center gap-2 justify-center sm:justify-start">
            <span>Fair Client Quote:</span>
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">{curr}{recommendedPrice}/-</span>
          </div>
          <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5 justify-center sm:justify-start">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>You pocket <strong>{curr}{netProfit.toFixed(0)}</strong> pure profit ({estProfitLevel}% margin) after all costs.</span>
          </div>
        </div>

        {onSaveAsService && (
          <button
            onClick={() => {
              const defaultProd = salonData.products?.[0];
              const effectiveUnitCost = defaultProd
                ? (Number(defaultProd.costPerUnit) || 1) * (1 + (Number(defaultProd.wastagePercent) || 0) / 100)
                : 1;
              const estimatedQty = estProductCost > 0 && effectiveUnitCost > 0
                ? Math.max(1, Math.round(estProductCost / effectiveUnitCost))
                : 0;

              onSaveAsService({
                id: `srv-${Date.now()}`,
                name: estName.trim() || `${estMinutes}-Min Custom Service`,
                category: 'Custom Services',
                durationMinutes: estMinutes,
                handsOnMinutes: estMinutes,
                currentMenuPrice: recommendedPrice,
                targetMarginPercent: estProfitLevel,
                preferredStaffId: estStaffId,
                materials: estProductCost > 0 && defaultProd
                  ? [{ productId: defaultProd.id, quantity: estimatedQty }]
                  : [],
                description: `Quick estimated service (${estMinutes} mins, ~${curr}${estProductCost} consumables)`,
              });
              setIsSaved(true);
              setTimeout(() => {
                setIsSaved(false);
                if (onClose) onClose();
              }, 1200);
            }}
            className={`mobile-tap-lg w-full sm:w-auto shrink-0 px-6 py-3 font-semibold text-xs sm:text-sm rounded-lg transition-all flex items-center justify-center gap-2 min-h-[52px] sm:min-h-[44px] active:scale-95 ${
              isSaved
                ? 'bg-emerald-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{isSaved ? 'Added to Menu' : 'Add to Live Salon Menu'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
