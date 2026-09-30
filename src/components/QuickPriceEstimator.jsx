import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, FlaskConical, Users, Check, Zap, X, Copy } from 'lucide-react';
import { calculateHourlyOverheadRate, calculateStaffLaborRate, calculateBlendedSalonLaborRate, applyRounding, getEffectiveTaxRate } from '../utils/pricingCalculations';

/**
 * QuickPriceEstimator — quote ONLY. It never creates or mutates salon
 * services on any device. Staff read the fair client quote chair-side and
 * optionally copy it; adding menu items stays in Add/Edit Service flows.
 */
export default function QuickPriceEstimator({ salonData, onClose }) {
  const safeData = salonData || {};
  const salonInfo = safeData.salonInfo || {};
  const capacity = safeData.capacity || {};
  const expenses = Array.isArray(safeData.expenses) ? safeData.expenses : [];
  const staff = Array.isArray(safeData.staff) ? safeData.staff : [];
  const curr = salonInfo.currency || '₹';

  const [estMinutes, setEstMinutes] = useState(45);
  const [estProductCost, setEstProductCost] = useState(80);
  const [estStaffId, setEstStaffId] = useState(salonInfo.defaultCostingStaffId || 'blended');
  const [estProfitLevel, setEstProfitLevel] = useState(35); // 25, 35, 50
  const [isCopied, setIsCopied] = useState(false);

  // If the saved default stylist was deleted, fall back to team average (never blank select).
  useEffect(() => {
    if (estStaffId !== 'blended' && !(staff || []).some((s) => s.id === estStaffId)) {
      setEstStaffId('blended');
    }
  }, [staff, estStaffId]);

  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);
  const staffRates = estStaffId === 'blended'
    ? calculateBlendedSalonLaborRate(staff, capacity)
    : calculateStaffLaborRate((staff || []).find((s) => s.id === estStaffId) || null, capacity);

  const safeMinutes = Number.isFinite(Number(estMinutes)) ? Math.max(1, Math.min(480, Number(estMinutes))) : 45;
  const safeProductCost = Number.isFinite(Number(estProductCost)) ? Math.max(0, Number(estProductCost)) : 0;
  const overheadCost = Number.isFinite(overheadRates.minuteRate) ? overheadRates.minuteRate * safeMinutes : 0;
  const laborCost = Number.isFinite(staffRates.minuteRate) ? staffRates.minuteRate * safeMinutes : 0;
  const baseCost = safeProductCost + laborCost + overheadCost;

  const commissionPercent = Number.isFinite(staffRates.commissionPercent) ? staffRates.commissionPercent : 0;
  const totalDeduction = estProfitLevel + commissionPercent;
  const isUnachievable = totalDeduction >= 95;
  let rawPrice = 0;
  if (salonInfo.pricingModel === 'markup') {
    rawPrice = baseCost * (1 + totalDeduction / 100);
  } else {
    const divisor = Math.max(0.05, 1 - totalDeduction / 100);
    rawPrice = baseCost / divisor;
  }
  if (!Number.isFinite(rawPrice) || rawPrice < 0) rawPrice = 0;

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
  const displayMargin = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;
  const isLossQuote = netProfit < 0;

  // Percentages for the visual breakdown bar — never hide a loss behind a 0% clamp.
  const safeBase = Math.max(1, netRevenue);
  const prodPct = Math.min(100, Math.max(0, (safeProductCost / safeBase) * 100));
  const laborPct = Math.min(100, Math.max(0, (laborCost / safeBase) * 100));
  const overheadPct = Math.min(100, Math.max(0, (overheadCost / safeBase) * 100));
  const commPct = Math.min(100, Math.max(0, (commissionAmt / safeBase) * 100));
  const rawProfitPct = 100 - (prodPct + laborPct + overheadPct + commPct);
  const profitPct = Math.max(0, Math.min(100, rawProfitPct));

  const handleCopyQuote = async () => {
    // Quote the actual amount the client pays (tax-inclusive display price), not the pre-tax figure.
    const text = `Salon Quote: ${curr}${clientDisplayPrice}/- (${safeMinutes} mins, products ~${curr}${safeProductCost})${taxRate > 0 && !isTaxInclusive ? ` + ${curr}${Math.round(taxAmount)} tax` : ''}`;
    let ok = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) {
      ok = false;
    }
    setIsCopied(ok);
    if (ok) setTimeout(() => setIsCopied(false), 1400);
  };

  return (
    <div className="no-print modal-pop bg-[#11131c] border border-white/[0.08] rounded-2xl p-4 sm:p-7 shadow-2xl space-y-5 sm:space-y-6 relative overflow-hidden min-w-0 max-w-full">

      {/* Header — quote only, never adds to menu */}
      <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-white/[0.08] relative z-10 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 shrink-0">
            <Zap className="w-5 h-5 text-gold-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-base sm:text-lg font-bold text-white">
                Chair-Side Price Quoter
              </h3>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gold-500/12 text-gold-200 font-bold border border-gold-500/25 uppercase tracking-wider">
                Instant TDABC
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-800/90 text-slate-300 font-semibold border border-slate-700 uppercase tracking-wider">
                Safe Quote Mode
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Generate a fair, profitable client quote in 10 seconds right at the chair. Simulates live TDABC economics without altering your active menu.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/80 transition active:scale-95 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            title="Close Quick Quoter"
            aria-label="Close quote"
          >
            <X className="w-4 h-4 text-slate-400 hover:text-white" />
          </button>
        )}
      </div>

      {/* Quick Presets */}
      <div className="relative z-10">
        <p className="text-[11px] text-slate-400 font-semibold mb-2">Popular Service Templates:</p>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 touch-scroll scrollbar-none -mx-1 px-1">
          {[
            { label: 'Classic Haircut', mins: 35, prod: 30 },
            { label: 'Beard Trim & Grooming', mins: 15, prod: 15 },
            { label: 'Deep Glow Facial', mins: 60, prod: 300 },
            { label: 'Revitalizing Hair Spa', mins: 45, prod: 200 },
            { label: 'Root Color Touch-up', mins: 90, prod: 500 },
          ].map((p) => {
            const active = estMinutes === p.mins && estProductCost === p.prod;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => { setEstMinutes(p.mins); setEstProductCost(p.prod); }}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition border min-h-[40px] shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gold-500 text-[#08090c] border-gold-500 font-bold shadow-md shadow-gold-500/20'
                    : 'bg-[#0e1017] text-slate-300 border-white/[0.08] hover:text-white hover:border-slate-700'
                }`}
              >
                {p.label} • {p.mins}m
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Interactive Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 relative z-10">
        {/* Step 1: Duration Slider & Presets */}
        <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gold-500 text-[#08090c] text-[10px] font-black flex items-center justify-center shrink-0">1</span>
              <Clock className="w-4 h-4 text-slate-300" />
              <span>Chair Duration</span>
            </span>
            <span className="font-bold text-white font-mono tabular-nums text-sm">{estMinutes} mins</span>
          </div>
          <label htmlFor="quote-chair-time" className="sr-only">Chair time in minutes</label>
          <input
            id="quote-chair-time"
            type="range"
            min="10"
            max="240"
            step="5"
            value={estMinutes}
            aria-label="Chair time in minutes"
            aria-valuetext={`${estMinutes} minutes`}
            onChange={(e) => setEstMinutes(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500"
          />
          <div role="group" aria-label="Chair time presets" className="mobile-preset-grid grid grid-cols-3 gap-1.5 pt-1">
            {[15, 30, 45, 60, 90, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEstMinutes(m)}
                aria-pressed={estMinutes === m}
                className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold transition min-h-[48px] sm:min-h-[40px] flex items-center justify-center active:scale-95 whitespace-nowrap cursor-pointer ${
                  estMinutes === m
                    ? 'bg-gold-500 text-[#08090c] font-bold'
                    : 'bg-[#0e1017] text-slate-300 hover:text-white border border-white/[0.08]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Creams & Consumables */}
        <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gold-500 text-[#08090c] text-[10px] font-black flex items-center justify-center shrink-0">2</span>
              <FlaskConical className="w-4 h-4 text-gold-300" />
              <span>Products &amp; Chemicals</span>
            </span>
            <span className="font-bold text-white font-mono tabular-nums text-sm">{curr}{estProductCost}</span>
          </div>
          <label htmlFor="quote-creams-cost" className="sr-only">Creams and products cost</label>
          <input
            id="quote-creams-cost"
            type="range"
            min="0"
            max="800"
            step="10"
            value={estProductCost}
            aria-label="Creams and products cost"
            aria-valuetext={`${curr}${estProductCost}`}
            onChange={(e) => setEstProductCost(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500"
          />
          <div className="mobile-preset-grid grid grid-cols-3 gap-1.5 pt-1">
            {[
              { val: 0, label: 'None' },
              { val: 80, label: 'Light' },
              { val: 200, label: 'Spa' },
              { val: 500, label: 'Color' },
              { val: 800, label: 'Keratin' },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setEstProductCost(p.val)}
                aria-pressed={estProductCost === p.val}
                className={`flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold transition min-h-[48px] sm:min-h-[40px] flex items-center justify-center active:scale-95 whitespace-nowrap cursor-pointer ${
                  estProductCost === p.val
                    ? 'bg-gold-500 text-[#08090c] font-bold'
                    : 'bg-[#0e1017] text-slate-300 hover:text-white border border-white/[0.08]'
                }`}
              >
                {curr}{p.val}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Stylist */}
        <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] space-y-2">
          <label htmlFor="quote-stylist" className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-gold-500 text-[#08090c] text-[10px] font-black flex items-center justify-center shrink-0">3</span>
            <Users className="w-4 h-4 text-slate-300" />
            <span>Assigned Stylist</span>
          </label>
          <select
            id="quote-stylist"
            value={estStaffId}
            onChange={(e) => setEstStaffId(e.target.value)}
            className="w-full bg-[#0e1017] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500 font-medium min-h-[44px] cursor-pointer"
          >
            <option value="blended">Team Blended Rate (Any Stylist)</option>
            {(staff || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role})
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-400 block font-mono truncate">
            {estStaffId === 'blended' ? 'Weighted team rate: ' : 'Stylist hands-on rate: '}
            {curr}{Number.isFinite(staffRates.minuteRate) ? staffRates.minuteRate.toFixed(2) : '0.00'}/min{staffRates.commissionPercent > 0 ? ` + ${staffRates.commissionPercent}% commission` : ''}
          </span>
        </div>

        {/* Step 4: Profit Level */}
        <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] hover:border-slate-700 transition space-y-2.5">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-gold-500 text-[#08090c] text-[10px] font-black flex items-center justify-center shrink-0">4</span>
            <span>Target Profit Margin</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setEstProfitLevel(25)}
              aria-pressed={estProfitLevel === 25}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[48px] active:scale-95 cursor-pointer ${
                estProfitLevel === 25
                  ? 'bg-gold-500 text-[#08090c] border-gold-500 font-bold'
                  : 'bg-[#0e1017] text-slate-400 border-white/[0.08] hover:text-white'
              }`}
            >
              25%
            </button>
            <button
              type="button"
              onClick={() => setEstProfitLevel(35)}
              aria-pressed={estProfitLevel === 35}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[48px] active:scale-95 cursor-pointer ${
                estProfitLevel === 35
                  ? 'bg-gold-500 text-[#08090c] border-gold-500 font-bold'
                  : 'bg-[#0e1017] text-slate-300 border-white/[0.08] hover:text-white'
              }`}
            >
              35%
            </button>
            <button
              type="button"
              onClick={() => setEstProfitLevel(50)}
              aria-pressed={estProfitLevel === 50}
              className={`py-2 rounded-xl text-[11px] font-bold transition border min-h-[48px] active:scale-95 cursor-pointer ${
                estProfitLevel === 50
                  ? 'bg-gold-500 text-[#08090c] border-gold-500 font-bold'
                  : 'bg-[#0e1017] text-slate-400 border-white/[0.08] hover:text-white'
              }`}
            >
              50%
            </button>
          </div>
          <span className="text-[10px] text-slate-400 block text-center font-medium">
            {estProfitLevel}% target net margin protected
          </span>
        </div>
      </div>

      {/* Visual Cost Breakdown Segmented Bar */}
      <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] space-y-3 relative z-10">
        <div className="flex justify-between items-center text-xs flex-wrap gap-1">
          <span className="text-slate-400 font-semibold">Direct Cost Breakdown (TDABC Floor):</span>
          <span className="text-slate-300 font-mono font-bold">
            Total Base Cost to Deliver: <span className="text-amber-400">{curr}{baseCost.toFixed(0)}</span>
          </span>
        </div>
        {isUnachievable && (
          <div role="alert" className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-[11px] text-rose-300">
            Combined target margin and commission ({totalDeduction}%) exceeds safe limits. Lower the target profit margin.
          </div>
        )}
        {isLossQuote && (
          <div role="alert" className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-[11px] text-rose-300">
            Warning: This quote results in a net financial loss of {curr}{Math.abs(netProfit).toFixed(0)}. Increase chair price before quoting.
          </div>
        )}

        {/* Visual Progress Bar */}
        <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex border border-white/[0.08]">
          <div
            style={{ width: `${prodPct}%` }}
            className="bg-gold-400 h-full transition-all duration-300"
            title={`Chemical Products: ${curr}${estProductCost}`}
          />
          <div
            style={{ width: `${laborPct}%` }}
            className="bg-slate-300 h-full transition-all duration-300"
            title={`Stylist Labor: ${curr}${laborCost.toFixed(0)}`}
          />
          <div
            style={{ width: `${overheadPct}%` }}
            className="bg-slate-400 h-full transition-all duration-300"
            title={`Chair Facility Overhead: ${curr}${overheadCost.toFixed(0)}`}
          />
          {commissionAmt > 0 && (
            <div
              style={{ width: `${commPct}%` }}
              className="bg-gold-300 h-full transition-all duration-300"
              title={`Stylist Commission: ${curr}${commissionAmt.toFixed(0)}`}
            />
          )}
          <div
            style={{ width: `${profitPct}%` }}
            className="bg-emerald-500 h-full transition-all duration-300"
            title={`Retained Net Profit: ${curr}${netProfit.toFixed(0)}`}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-start sm:justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1 font-medium">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gold-400 shrink-0" />
            <span>Products ({curr}{estProductCost})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
            <span>Stylist ({curr}{laborCost.toFixed(0)})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
            <span>Chair Overhead ({curr}{overheadCost.toFixed(0)})</span>
          </span>
          {commissionAmt > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-gold-300 shrink-0" />
              <span>Commission ({curr}{commissionAmt.toFixed(0)})</span>
            </span>
          )}
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Net Profit ({curr}{netProfit.toFixed(0)})</span>
          </span>
        </div>
      </div>

      {/* Calculated Friendly Result Banner */}
      <div className="bg-[#0e1017] p-4 sm:p-5 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-sm sm:text-base font-semibold text-white flex items-center gap-2 justify-center sm:justify-start">
            <span>Recommended Safe Quote:</span>
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">{curr}{clientDisplayPrice}/-</span>
          </div>
          <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5 justify-center sm:justify-start">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Salon retains <strong>{curr}{netProfit.toFixed(0)}</strong> net profit ({displayMargin.toFixed(0)}% margin) after covering products, labor, rent, and commission
              {taxRate > 0 && isTaxInclusive ? ` (includes ${curr}${Math.round(taxAmount)} GST)` : ''}
              {taxRate > 0 && !isTaxInclusive ? ` (+ ${curr}${Math.round(taxAmount)} tax at checkout)` : ''}.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyQuote}
          className={`mobile-tap-lg w-full sm:w-auto shrink-0 px-6 py-3 font-semibold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2 min-h-[52px] sm:min-h-[44px] active:scale-95 cursor-pointer ${
            isCopied
              ? 'bg-emerald-500 text-white'
              : 'bg-gold-500 hover:bg-gold-400 text-[#08090c]'
          }`}
          title="Copy quote for client"
        >
          {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{isCopied ? 'Quote Copied to Clipboard' : 'Copy Quote for Client'}</span>
        </button>
      </div>
    </div>
  );
}
