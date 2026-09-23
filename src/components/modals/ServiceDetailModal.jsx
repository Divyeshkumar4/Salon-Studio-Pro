import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  FlaskConical,
  Users,
  Building2,
  Percent,
  Sparkles,
  AlertTriangle,
  Info,
  Scissors,
  Trash2,
  Coins,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  applyRounding,
  calculatePriceSuggestion,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  isHairVariableService,
} from '../../utils/pricingCalculations';
import SmartPriceApply from '../SmartPriceApply';

export default function ServiceDetailModal({
  service,
  salonData,
  isOpen,
  onClose,
  onSaveService,
  onEditService,
  onDeleteService,
  userMode = 'pro',
}) {
  const isSimple = userMode === 'simple';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const { salonInfo } = salonData || {};
  const curr = salonInfo?.currency || '₹';
  const safeService = service || {};

  // Hair Length & Thickness preview state
  const isVariable = service ? isHairVariableService(service) : false;
  const [lengthKey, setLengthKey] = useState('medium');
  const [densityKey, setDensityKey] = useState('normal');

  // Local state for interactive what-if experimentation inside the modal
  const [tempMargin, setTempMargin] = useState(safeService.targetMarginPercent || salonInfo?.defaultTargetMargin || 35);
  const [tempDuration, setTempDuration] = useState(safeService.durationMinutes || 30);
  const [tempStaffId, setTempStaffId] = useState(
    safeService.preferredStaffId || salonData?.salonInfo?.defaultCostingStaffId || salonData?.staff?.[0]?.id || 'blended'
  );
  const [tempCurrentPrice, setTempCurrentPrice] = useState(safeService.currentMenuPrice || 0);

  // Re-sync when a different service is opened (modal stays mounted).
  useEffect(() => {
    if (!isOpen) return;
    setLengthKey('medium');
    setDensityKey('normal');
    setTempMargin(safeService.targetMarginPercent || salonInfo?.defaultTargetMargin || 35);
    setTempDuration(safeService.durationMinutes || 30);
    setTempStaffId(safeService.preferredStaffId || salonData?.salonInfo?.defaultCostingStaffId || salonData?.staff?.[0]?.id || 'blended');
    setTempCurrentPrice(safeService.currentMenuPrice || 0);
  }, [isOpen, service?.id]);

  // Compute live economics based on modal tweaks (guarded: no calc when closed)
  const simulatedService = {
    ...safeService,
    targetMarginPercent: tempMargin,
    durationMinutes: tempDuration,
    preferredStaffId: tempStaffId,
    currentMenuPrice: tempCurrentPrice,
  };

  const eco = React.useMemo(() => {
    if (!isOpen || !service) return null;
    try {
      return calculateServiceEconomics(simulatedService, salonData);
    } catch {
      return null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, service?.id, tempMargin, tempDuration, tempStaffId, tempCurrentPrice, salonData]);

  const lengthEco = React.useMemo(() => {
    if (!isOpen || !isVariable || !service) return null;
    return calculateLengthAdjustedPricing(simulatedService, lengthKey, salonData, densityKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isVariable, lengthKey, densityKey, tempMargin, tempDuration, tempStaffId, tempCurrentPrice, salonData]);

  const suggestion = React.useMemo(() => {
    if (!isOpen || !service || !eco) return null;
    try {
      return calculatePriceSuggestion(simulatedService, salonData, eco);
    } catch {
      return null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, service?.id, eco, salonData]);

  if (!isOpen || !service || !eco) return null;

  // Percentages of total salon cost per client (including commission)
  const totalCost = eco.totalCurrentCost > 0 ? eco.totalCurrentCost : (eco.baseCost > 0 ? eco.baseCost : 1);
  const prodPct = (eco.productCost / totalCost) * 100;
  const laborPct = (eco.laborCost / totalCost) * 100;
  const overheadPct = (eco.overheadCost / totalCost) * 100;
  const commPct = (eco.currentCommissionAmt / totalCost) * 100;

  const handleSaveAllChanges = () => {
    const clampedHandsOn = service.handsOnMinutes !== undefined
      ? Math.min(tempDuration, service.handsOnMinutes)
      : tempDuration;
    onSaveService({
      ...service,
      durationMinutes: tempDuration,
      handsOnMinutes: clampedHandsOn,
      targetMarginPercent: tempMargin,
      preferredStaffId: tempStaffId,
      currentMenuPrice: tempCurrentPrice,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Service cost breakdown"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto no-print"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#0B101D] border-b border-white/[0.06] flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {service.category}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">{service.name}</h3>
            </div>
            {service.description && (
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{service.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onEditService && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditService(service);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 border border-indigo-500/25 text-xs font-semibold transition cursor-pointer min-h-[36px]"
                title="Edit service details, chair timing, or chemical recipe"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit Recipe</span>
              </button>
            )}
            {onDeleteService && (
              <button
                type="button"
                onClick={() => onDeleteService(service.id, service.name)}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-transparent hover:border-rose-500/30 transition min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                title="Delete this service"
                aria-label="Delete service"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 overflow-y-auto touch-scroll">
          {/* Top Quick Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#060911] p-3.5 rounded-2xl border border-white/[0.06]">
              <span className="text-[11px] text-slate-400 block font-medium">{isSimple ? 'Total cost to salon' : 'Total Salon Cost'}</span>
              <span className="text-lg font-bold text-white font-mono">{curr}{eco.totalCurrentCost.toFixed(1)}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5" title={`Base Floor: ${curr}${eco.baseCost.toFixed(1)} + Comm: ${curr}${eco.currentCommissionAmt.toFixed(1)}`}>
                {isSimple ? 'Minimum' : 'Base'}: {curr}{eco.baseCost.toFixed(0)} + Comm: {curr}{eco.currentCommissionAmt.toFixed(0)}
              </span>
            </div>

            <div className="bg-[#060911] p-3.5 rounded-2xl border border-white/[0.06]">
              <span className="text-[11px] text-slate-400 block font-medium">{isSimple ? 'Your menu price' : 'Current Menu Price'}</span>
              <span className="text-lg font-bold text-slate-200 font-mono">{curr}{tempCurrentPrice}</span>
              <span className={`text-[10px] block mt-0.5 font-semibold ${eco.healthStatus === 'loss' ? 'text-rose-400' : 'text-emerald-400'}`}>
                {eco.healthStatus === 'loss' ? (isSimple ? 'Losing money!' : 'Selling at Loss') : `${eco.currentNetMarginPercent.toFixed(0)}% ${isSimple ? 'kept' : 'Margin'}`}
              </span>
            </div>

            <div className="bg-[#060911] p-3.5 rounded-2xl border border-amber-500/30">
              <span className="text-[11px] text-amber-400 block font-medium">{isSimple ? 'Safe price' : 'Recommended Price'}</span>
              <span className="text-xl font-extrabold text-white font-mono tabular-nums">{curr}{eco.recommendedPrice}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{isSimple ? `Keeps ${tempMargin}% profit` : `At ${tempMargin}% Target`}</span>
            </div>

            <div className="bg-[#060911] p-3.5 rounded-2xl border border-emerald-500/30">
              <span className="text-[11px] text-emerald-400 block font-medium">{isSimple ? 'You keep per client' : 'Projected Net Profit'}</span>
              <span className="text-xl font-extrabold text-emerald-400 font-mono">+{curr}{eco.recommendedNetProfit.toFixed(0)}</span>
              <span className="text-[10px] text-emerald-400/80 block mt-0.5">Per client visit</span>
            </div>
          </div>

          {/* Cost Composition Visual Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-200">{isSimple ? `Where your money goes (${curr}${eco.totalCurrentCost.toFixed(1)})` : `Cost Anatomy per Client (${curr}${eco.totalCurrentCost.toFixed(1)})`}</span>
              <span className="text-slate-400 font-mono text-[11px]">{isSimple ? 'Minimum' : 'Base Floor'}: {curr}{eco.baseCost.toFixed(1)}</span>
            </div>
            <div className="h-3 w-full bg-slate-950 rounded-full flex overflow-hidden border border-white/[0.06]">
              <div
                style={{ width: `${prodPct}%` }}
                className="bg-rose-500 hover:opacity-80 transition cursor-pointer"
                title={`Product Consumables: ${curr}${eco.productCost.toFixed(1)} (${prodPct.toFixed(0)}%)`}
              />
              <div
                style={{ width: `${laborPct}%` }}
                className="bg-amber-500 hover:opacity-80 transition cursor-pointer"
                title={`Stylist Labor: ${curr}${eco.laborCost.toFixed(1)} (${laborPct.toFixed(0)}%)`}
              />
              <div
                style={{ width: `${overheadPct}%` }}
                className="bg-sky-500 hover:opacity-80 transition cursor-pointer"
                title={`Salon Overheads: ${curr}${eco.overheadCost.toFixed(1)} (${overheadPct.toFixed(0)}%)`}
              />
              {eco.currentCommissionAmt > 0 && (
                <div
                  style={{ width: `${commPct}%` }}
                  className="bg-amber-400 hover:opacity-80 transition cursor-pointer"
                  title={`Stylist Commission (${eco.commissionPercent}%): ${curr}${eco.currentCommissionAmt.toFixed(1)} (${commPct.toFixed(0)}%)`}
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                {isSimple ? 'Creams' : 'Products'}: <strong className="text-slate-200 font-mono">{curr}{eco.productCost.toFixed(1)}</strong> ({prodPct.toFixed(0)}%)
              </span>
              <span className="flex items-center gap-1.5" title={isSimple ? undefined : `Stylist Labor Rate: ${curr}${(eco.laborMinuteRate ?? 0).toFixed(2)}/min`}>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                {isSimple ? 'Stylist pay' : 'Labor'}: <strong className="text-slate-200 font-mono">{curr}{eco.laborCost.toFixed(1)}</strong> ({laborPct.toFixed(0)}%{isSimple ? '' : ` • ${curr}${(eco.laborMinuteRate ?? 0).toFixed(2)}/min`})
              </span>
              <span className="flex items-center gap-1.5" title={isSimple ? undefined : `Overhead Rate: ${curr}${(eco.overheadMinuteRate ?? 0).toFixed(2)}/min`}>
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
                {isSimple ? 'Shop rent & bills' : 'Overhead'}: <strong className="text-slate-200 font-mono">{curr}{eco.overheadCost.toFixed(1)}</strong> ({overheadPct.toFixed(0)}%{isSimple ? '' : ` • ${curr}${(eco.overheadMinuteRate ?? 0).toFixed(2)}/min`})
              </span>
              {eco.commissionPercent > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                  Commission ({eco.commissionPercent}%): <strong className="text-amber-400 font-mono">{curr}{eco.currentCommissionAmt.toFixed(1)}</strong> ({commPct.toFixed(0)}%)
                </span>
              )}
            </div>
          </div>

          {/* Cash Flow Waterfall & Salon Profit Kept */}
          <div className="bg-[#060911] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 space-y-2.5">
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>{isSimple ? 'Minimum to not lose (creams + time + rent):' : 'Base Break-Even (Products + Time + Rent):'}</span>
                <span className="text-slate-200">{curr}{eco.baseCost.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center text-amber-400 text-[11px]">
                <span>+ Stylist Commission ({eco.commissionPercent}% of {curr}{tempCurrentPrice}):</span>
                <span className="text-slate-200">+{curr}{eco.currentCommissionAmt.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300 text-[11px] pt-1.5 border-t border-white/[0.06] font-bold">
                <span>= {isSimple ? 'Total cost to salon for this client:' : 'Total Cost to Salon on this client:'}</span>
                <span className="text-white text-sm">{curr}{eco.totalCurrentCost.toFixed(1)}</span>
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
              eco.currentNetProfit < 0
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold block text-slate-400">
                  {isSimple ? 'Profit you keep now' : 'Current Net Profit Kept'}
                </span>
                <span className="text-base sm:text-lg font-black font-mono mt-0.5 block">
                  {eco.currentNetProfit >= 0 ? '+' : ''}{curr}{eco.currentNetProfit.toFixed(1)}
                </span>
              </div>
              <div className="text-right">
                <span className={`text-sm sm:text-base font-black font-mono ${
                  eco.currentNetProfit < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  {eco.currentNetMarginPercent.toFixed(1)}%
                </span>
                <span className="text-[9px] text-slate-400 block">
                  {eco.currentNetProfit < 0 ? (isSimple ? 'You lose on this client' : 'Loss on client') : (isSimple ? 'Profit kept' : 'Net margin rate')}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Materials / Recipe Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-indigo-300" />
              <span>{isSimple ? `Creams & items used (${eco.materialsBreakdown.length})` : `Chemicals & Consumables Recipe (${eco.materialsBreakdown.length} items)`}</span>
            </h4>
            <div className="bg-[#060911] rounded-2xl border border-white/[0.08] overflow-x-auto touch-scroll">
              <table className="w-full text-left text-[11px] sm:text-xs min-w-[280px]">
                <thead className="bg-[#0B101D] text-slate-400 text-[10px] uppercase border-b border-white/[0.06]">
                  <tr>
                    <th className="py-2 px-2.5 sm:py-2.5 sm:px-3.5">Product Item</th>
                    <th className="py-2 px-1.5 sm:py-2.5 sm:px-2.5">Quantity</th>
                    <th className="py-2 px-1.5 sm:py-2.5 sm:px-2.5">Unit Cost</th>
                    <th className="py-2 px-1.5 sm:py-2.5 sm:px-2.5 text-center">Wastage</th>
                    <th className="py-2 px-2.5 sm:py-2.5 sm:px-3.5 text-right">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono text-slate-300">
                  {eco.materialsBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-4 text-center text-slate-500 font-sans">
                        No product recipe attached (pure labor/service).
                      </td>
                    </tr>
                  ) : (
                    eco.materialsBreakdown.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-2.5 sm:py-2.5 sm:px-3.5 font-sans font-medium text-slate-200 whitespace-nowrap">
                          {item.name}
                        </td>
                        <td className="py-2 px-1.5 sm:py-2.5 sm:px-2.5 whitespace-nowrap">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-2 px-1.5 sm:py-2.5 sm:px-2.5 whitespace-nowrap">
                          {curr}{item.unitCost.toFixed(2)}/{item.unit}
                        </td>
                        <td className="py-2 px-1.5 sm:py-2.5 sm:px-2.5 text-center text-slate-400 whitespace-nowrap">
                          {item.wastagePercent}%
                        </td>
                        <td className="py-2 px-2.5 sm:py-2.5 sm:px-3.5 text-right font-bold text-white whitespace-nowrap">
                          {curr}{item.totalItemCost.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Hair Length & Thickness Rates Simulator */}
          {isVariable && lengthEco && (
            <div className="bg-[#0B101D] p-4 sm:p-5 rounded-2xl border border-amber-500/25 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>{isSimple ? 'Long & thick hair rates' : 'Hair Length & Density Price Scaling'}</span>
                </h4>
                {!isSimple && <span className="text-[10px] text-slate-400 font-mono">2D Multiplier</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Hair Length</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(HAIR_LENGTH_TIERS).map(([k, t]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setLengthKey(k)}
                        className={`p-2 rounded-xl text-left text-xs transition border cursor-pointer ${
                          lengthKey === k
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                            : 'bg-slate-900/80 text-slate-400 border-white/[0.06] hover:text-white'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-white truncate">{t.shortLabel}</div>
                        <div className="text-[9px] text-slate-400">{t.productMultiplier}x product</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Hair Thickness</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(HAIR_DENSITY_TIERS).map(([k, t]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setDensityKey(k)}
                        className={`p-2 rounded-xl text-left text-xs transition border cursor-pointer ${
                          densityKey === k
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-bold'
                            : 'bg-slate-900/80 text-slate-400 border-white/[0.06] hover:text-white'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-white truncate">{t.shortLabel}</div>
                        <div className="text-[9px] text-slate-400">{k === 'thick' ? '+30% chem' : 'Standard'}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-[#060911] p-3 rounded-xl border border-white/[0.06] flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 text-[11px]">
                    Quote for <strong>{HAIR_LENGTH_TIERS[lengthKey]?.shortLabel}</strong> with{' '}
                    <strong>{HAIR_DENSITY_TIERS[densityKey]?.shortLabel}</strong>:
                  </span>
                  <div className="text-slate-400 text-[10px] mt-0.5">
                    {lengthEco.durationMinutes} mins • Chemical Cost: {curr}{lengthEco.productCost.toFixed(0)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black font-mono text-white tabular-nums">
                    {curr}{lengthEco.recommendedPrice}/-
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold">
                    +{curr}{lengthEco.recommendedNetProfit.toFixed(0)} Profit ({lengthEco.recommendedNetMarginPercent.toFixed(0)}%)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Simulation Controls */}
          <div className="bg-[#060911] p-4 sm:p-5 rounded-2xl border border-white/[0.08] space-y-4">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSimple ? 'Try different timing & profit' : 'Simulate Pricing Adjustments'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Duration */}
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">{isSimple ? 'Chair time (minutes)' : 'Duration (minutes)'}</label>
                <input
                  type="number"
                  min="1"
                  max="480"
                  step="5"
                  value={tempDuration}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setTempDuration(Number.isFinite(n) ? Math.max(1, Math.min(480, Math.round(n))) : 30);
                  }}
                  onBlur={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isFinite(n) || n < 1) setTempDuration(30);
                  }}
                  className="w-full bg-[#0D1424] border border-white/[0.08] focus:border-indigo-500/80 rounded-xl px-3.5 py-2.5 text-white font-bold text-base sm:text-sm outline-none font-mono"
                />
              </div>

              {/* Assigned Stylist */}
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">{isSimple ? 'Who does it?' : 'Stylist Assigned'}</label>
                <select
                  value={tempStaffId}
                  onChange={(e) => setTempStaffId(e.target.value)}
                  className="w-full bg-[#0D1424] border border-white/[0.08] focus:border-indigo-500/80 rounded-xl px-3 py-2.5 text-white font-medium text-base sm:text-sm outline-none"
                >
                  <option value="blended">🌟 Salon Team Average (Blended)</option>
                  {salonData.staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Margin Slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-medium">{isSimple ? 'Profit you want to keep' : 'Target Margin'}</span>
                  <span className="text-rose-400 font-bold font-mono">{tempMargin}%</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="70"
                  step="5"
                  value={tempMargin}
                  onChange={(e) => setTempMargin(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions — smart suggestion with phased path + rationale */}
        <div className="p-4 sm:p-5 bg-[#0B101D] border-t border-white/[0.06] flex flex-col gap-3 shrink-0">
          {suggestion && (
            <SmartPriceApply
              key={service?.id || 'service'}
              suggestion={suggestion}
              curr={curr}
              userMode={userMode}
              showPrice={false}
              onApply={(price) => {
                const clampedHandsOn = service.handsOnMinutes !== undefined
                  ? Math.min(tempDuration, service.handsOnMinutes)
                  : tempDuration;
                onSaveService({
                  ...service,
                  durationMinutes: tempDuration,
                  handsOnMinutes: clampedHandsOn,
                  targetMarginPercent: tempMargin,
                  preferredStaffId: tempStaffId,
                  currentMenuPrice: price,
                });
                onClose();
              }}
              layout="full"
            />
          )}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            {isSimple
              ? <>Safe price covers {curr}{eco.baseCost.toFixed(0)} costs + {tempMargin}% profit you keep = <span className="font-bold text-amber-400">{curr}{eco.recommendedPrice}</span></>
              : <>Formula: Base Cost ({curr}{eco.baseCost.toFixed(0)}) ÷ (1 - {tempMargin}% margin - {eco.commissionPercent}% comm) = <span className="font-bold text-amber-400">{curr}{eco.recommendedPrice}</span></>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleSaveAllChanges}
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition shadow-md shadow-indigo-950/50 min-h-[44px] flex items-center justify-center"
            >
              Save Changes
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
