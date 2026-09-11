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
    <div className="bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-slate-950 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 shadow-xl space-y-5 sm:space-y-6 relative overflow-hidden">
      {/* Top Ambient Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Custom Title Input */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-rose-950/40 shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-lg font-black text-white">
                Quick 10-Second Price Estimator
              </h3>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 font-extrabold border border-amber-400/20 uppercase tracking-wider">
                Instant
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Price any custom haircut, spa package, or chemical treatment with zero guesswork.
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
        <div className="bg-slate-950/70 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>Chair Time</span>
            </span>
            <span className="font-black text-sky-400 font-mono text-sm">{estMinutes} mins</span>
          </div>
          <input
            type="range"
            min="10"
            max="240"
            step="5"
            value={estMinutes}
            onChange={(e) => setEstMinutes(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex items-center justify-between gap-1 pt-1">
            {[15, 30, 45, 60, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEstMinutes(m)}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition min-h-[30px] flex items-center justify-center active:scale-95 ${
                  estMinutes === m
                    ? 'bg-sky-500 text-slate-950 font-black'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Creams & Consumables */}
        <div className="bg-slate-950/70 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-rose-400" />
              <span>Products Used</span>
            </span>
            <span className="font-black text-rose-400 font-mono text-sm">{curr}{estProductCost}</span>
          </div>
          <input
            type="range"
            min="0"
            max="800"
            step="10"
            value={estProductCost}
            onChange={(e) => setEstProductCost(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
          />
          <div className="flex items-center justify-between gap-1 pt-1">
            {[
              { label: '₹0', val: 0 },
              { label: '₹80', val: 80 },
              { label: '₹200', val: 200 },
              { label: '₹500', val: 500 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setEstProductCost(p.val)}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition min-h-[30px] flex items-center justify-center active:scale-95 ${
                  estProductCost === p.val
                    ? 'bg-rose-500 text-white font-black'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Stylist */}
        <div className="bg-slate-950/70 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition space-y-2">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-amber-400" />
            <span>Assigned Stylist</span>
          </label>
          <select
            value={estStaffId}
            onChange={(e) => setEstStaffId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-medium min-h-[38px]"
          >
            <option value="blended">🌟 Salon Team Average (Blended)</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role})
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-400 block font-mono truncate">
            {estStaffId === 'blended' ? 'Team: ' : 'Stylist: '}
            {curr}{staffRates.minuteRate.toFixed(2)}/min {staffRates.commissionPercent > 0 ? `+ ${staffRates.commissionPercent}% comm` : ''}
          </span>
        </div>

        {/* Step 4: Profit Level */}
        <div className="bg-slate-950/70 p-4 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition space-y-2.5">
          <span className="text-xs font-bold text-slate-300 block">Desired Salon Profit</span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setEstProfitLevel(25)}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[38px] active:scale-95 ${
                estProfitLevel === 25
                  ? 'bg-slate-800 text-white border-slate-600 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              25%
            </button>
            <button
              onClick={() => setEstProfitLevel(35)}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[38px] active:scale-95 ${
                estProfitLevel === 35
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-950/40 font-black'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              35%
            </button>
            <button
              onClick={() => setEstProfitLevel(50)}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[38px] active:scale-95 ${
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
        <div className="h-3.5 w-full bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
          <div
            style={{ width: `${prodPct}%` }}
            className="bg-rose-500 h-full transition-all duration-300"
            title={`Creams & Products: ${curr}${estProductCost}`}
          />
          <div
            style={{ width: `${laborPct}%` }}
            className="bg-amber-500 h-full transition-all duration-300"
            title={`Stylist Labor: ${curr}${laborCost.toFixed(0)}`}
          />
          <div
            style={{ width: `${overheadPct}%` }}
            className="bg-sky-500 h-full transition-all duration-300"
            title={`Shop Rent & Bills: ${curr}${overheadCost.toFixed(0)}`}
          />
          {commissionAmt > 0 && (
            <div
              style={{ width: `${commPct}%` }}
              className="bg-purple-500 h-full transition-all duration-300"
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
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            <span>Creams ({curr}{estProductCost})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>Stylist ({curr}{laborCost.toFixed(0)})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
            <span>Rent/Bills ({curr}{overheadCost.toFixed(0)})</span>
          </span>
          {commissionAmt > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
              <span>Comm ({curr}{commissionAmt.toFixed(0)})</span>
            </span>
          )}
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Your Profit ({curr}{netProfit.toFixed(0)})</span>
          </span>
        </div>
      </div>

      {/* Calculated Friendly Result Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-lg relative z-10">
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-sm sm:text-base font-bold text-white flex items-center gap-2 justify-center sm:justify-start">
            <span>Fair Client Quote:</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono tracking-tight">{curr}{recommendedPrice}/-</span>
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
            className={`w-full sm:w-auto shrink-0 px-6 py-3 font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 min-h-[44px] active:scale-95 ${
              isSaved
                ? 'bg-emerald-400 text-slate-950 shadow-emerald-950/60 ring-2 ring-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{isSaved ? 'Added to Live Salon Menu! 🎉' : 'Add to Live Salon Menu'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
