import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Sparkles,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  LayoutGrid,
  Table as TableIcon,
  Clock,
  FlaskConical,
  Building2,
  Coins,
  X,
  Scissors,
  Info,
  Layers,
} from 'lucide-react';
import InlinePriceInput from './InlinePriceInput';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculatePortfolioPricePlan,
  isHairVariableService,
  inferServiceGender,
  getServiceLengthTiers,
} from '../utils/pricingCalculations';
import SmartPriceApply, { PriceSuggestionWhy, FixAllImpactLine } from './SmartPriceApply';

// Number-formatting guards: imported JSON often carries numeric fields as
// strings ("400") or NaN. Every .toFixed() call site must go through these so
// one corrupt service can never crash the whole matrix.
const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const fmt0 = (v) => num(v, 0).toFixed(0);
const fmt1 = (v) => num(v, 0).toFixed(1);
const fmt2 = (v) => num(v, 0).toFixed(2);
const fmtPct = (v) => {
  const n = num(v, 0);
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
};

const ServiceCard = React.memo(function ServiceCard({
  service,
  curr,
  salonData,
  onUpdateServicePrice,
  onSelectServiceDetail,
  onEditService,
  onDeleteService,
  onToggleHairLengthMatrix,
}) {
  const { eco: rawEco, sug: preSug } = service || {};
  const eco = { productCost: 0, laborCost: 0, overheadCost: 0, currentCommissionAmt: 0, totalCurrentCost: 0, baseCost: 0, recommendedPrice: Number(service?.currentMenuPrice) || 0, commissionPercent: 0, assignedStaffName: 'Salon Team', currentNetProfit: 0, currentNetMarginPercent: 0, healthStatus: 'unknown', durationMinutes: Number(service?.durationMinutes) || 30, ...(rawEco || {}) };
  // Smart suggestion is pre-computed by the parent (has salonData for floor/phasing).
  // Fall back to a local computation so the card never renders a bare price.
  let sug = preSug || null;
  if (!sug) {
    try {
      sug = calculatePriceSuggestion(service, {}, eco);
    } catch {
      sug = null;
    }
  }
  const displayDuration = Number(service?.durationMinutes) || Number(eco.durationMinutes) || 30;
  // Why-panel expansion lives here (not inside the narrow side column) so the
  // rationale renders full card width with zero overlap on the price input.
  const [showSugWhy, setShowSugWhy] = useState(false);
  const safeEco = eco;
  const isLoss = safeEco.healthStatus === 'loss';
  const isLow = safeEco.healthStatus === 'low-margin';
  const isUnknown = !isLoss && !isLow && safeEco.healthStatus !== 'healthy';
  const isVariable = isHairVariableService(service);
  const srvGender = service?.gender || inferServiceGender(service);

  // Dynamically compute length tiers adjusted to the owner's manual menu price
  const lengthTiers = useMemo(() => {
    return getServiceLengthTiers(service, service?.currentMenuPrice, salonData);
  }, [service, salonData]);

  // Supplier reality: materials pointing at deleted products are silently
  // skipped by the costing engine, so product cost is understated. Surface it
  // instead of letting the owner underprice.
  const recipeCount = Array.isArray(service?.materials) ? service.materials.length : 0;
  const linkedCount = Array.isArray(safeEco.materialsBreakdown) ? safeEco.materialsBreakdown.length : 0;
  const recipeIncomplete = recipeCount > linkedCount;
  // Legal/GST clarity: front-desk must know whether Target already includes
  // GST or tax is added at checkout — misquoting creates compliance fights.
  const taxAmt = num(safeEco.taxAmount, 0);
  const gstNote = taxAmt > 0.5
    ? (num(safeEco.clientDisplayPrice, 0) > num(safeEco.recommendedPrice, 0) ? '+GST at checkout' : 'incl. GST')
    : null;

  return (
    <div
      className="surface-card rounded-xl p-5 transition-colors duration-150 flex flex-col justify-between relative group optimize-card-render h-auto self-start w-full min-w-0"
    >
      {/* Top Card Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 uppercase tracking-wider border border-slate-700/50">
                {service.category || 'General'}
              </span>
              {srvGender === 'women' ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  👩 Women
                </span>
              ) : srvGender === 'men' ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/30">
                  👨 Men
                </span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  ✨ Unisex
                </span>
              )}
              {service.isCombo && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  🎁 Combo
                </span>
              )}
            </div>
            <h3 className="font-semibold text-base text-white mt-2 group-hover:text-gold-200 transition truncate" title={service.name || 'Unnamed Service'}>
              {service.name || 'Unnamed Service'}
            </h3>
          </div>

          {/* Health Status Pill (unknown never masquerades as Healthy) */}
          <div className="shrink-0">
            {isLoss ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Below Cost</span>
              </span>
            ) : isLow ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Narrow Margin</span>
              </span>
            ) : isUnknown ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/[0.04] text-neutral-400 border border-white/[0.08] flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                <span>Needs Review</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Healthy</span>
              </span>
            )}
          </div>
        </div>

        {/* Time & Stylist info */}
        <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            {displayDuration} mins
          </span>
          <span>•</span>
          <span className="truncate">Stylist: {eco.assignedStaffName}</span>
        </div>

        {/* Hair Length Matrix Strip with 1-click Toggle */}
        {service.hasHairLengthMatrix ? (
          <div className="p-2.5 rounded-xl bg-gold-500/10 border border-gold-500/25 my-2.5 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-gold-300 text-[11px]">
                Hair Length Rates (*)
              </span>
              {onToggleHairLengthMatrix && (
                <button
                  type="button"
                  onClick={() => onToggleHairLengthMatrix(service.id)}
                  className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer min-h-[32px] px-2 -mr-1 rounded-md"
                  title="Turn off hair length matrix"
                >
                  Turn Off
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-center">
              <div className="bg-black/30 p-1 rounded">
                <span className="text-slate-400 block text-[9px]">Short</span>
                <span className="text-white font-bold">{curr}{lengthTiers?.short}</span>
              </div>
              <div className="bg-black/30 p-1 rounded">
                <span className="text-slate-400 block text-[9px]">Med</span>
                <span className="text-gold-200 font-bold">{curr}{lengthTiers?.medium}</span>
              </div>
              <div className="bg-black/30 p-1 rounded">
                <span className="text-slate-400 block text-[9px]">Long</span>
                <span className="text-amber-200 font-bold">{curr}{lengthTiers?.long}</span>
              </div>
              <div className="bg-black/30 p-1 rounded">
                <span className="text-slate-400 block text-[9px]">XL</span>
                <span className="text-rose-200 font-bold">{curr}{lengthTiers?.extraLong}</span>
              </div>
            </div>
          </div>
        ) : onToggleHairLengthMatrix && isHairVariableService(service) ? (
          <div className="flex items-center justify-between gap-2 pt-1 my-1">
            <span className="text-[11px] text-slate-400">Hair length flat rate</span>
            <button
              type="button"
              onClick={() => onToggleHairLengthMatrix(service.id)}
              className="text-[11px] text-gold-300 hover:text-gold-200 font-bold underline cursor-pointer min-h-[32px] px-2 -mr-1 rounded-md"
            >
              + Enable Length Matrix (*)
            </button>
          </div>
        ) : null}

        {/* Combo Package Details */}
        {service.isCombo && (
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 my-2.5 text-xs text-amber-200">
            <div className="flex items-center justify-between font-bold text-[11px]">
              <span>🎁 Bundled Package</span>
              {service.comboDiscountPercent ? <span>{service.comboDiscountPercent}% OFF</span> : null}
            </div>
            {service.description && (
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">{service.description}</p>
            )}
          </div>
        )}

        {/* Plain English Cost Breakdown */}
        <div className="pro-panel p-3.5 my-3.5 space-y-2 text-xs">
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-slate-400" />
              Products & Materials:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{fmt0(eco.productCost)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Stylist Direct Labor:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{fmt0(eco.laborCost)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Chair Overhead Allocation:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{fmt0(eco.overheadCost)}</span>
          </div>
          {num(eco.commissionPercent, 0) > 0 && (
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-slate-400" />
                Stylist Commission ({fmtPct(eco.commissionPercent)}%):
              </span>
              <span className="font-mono tabular-nums text-slate-200">{curr}{Math.round(num(eco.currentCommissionAmt)).toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-white/[0.08] font-bold text-slate-300">
            <span>Total Cost to Deliver:</span>
            <span
              className="font-mono text-white text-sm cursor-help"
              title={`Exact: Products ${curr}${fmt2(eco.productCost)} + Direct Labor ${curr}${fmt2(eco.laborCost)} + Facility Overhead ${curr}${fmt2(eco.overheadCost)}${num(eco.commissionPercent, 0) > 0 ? ` + Stylist Commission ${curr}${fmt2(eco.currentCommissionAmt)}` : ''} = Total Delivery Cost ${curr}${fmt2(eco.totalCurrentCost)}`}
            >
              {curr}{Math.round(num(eco.totalCurrentCost)).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Action Area — menu price beside smart target */}
      <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
        <div className="mobile-price-stack flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] text-slate-400 font-medium block">Current Menu Price:</span>
            <div className="mt-1">
              <InlinePriceInput
                value={service.currentMenuPrice}
                onUpdate={(newPrice) => onUpdateServicePrice(service.id, newPrice)}
                currency={curr}
                ariaLabel={`Current menu price for ${service.name}`}
              />
            </div>
          </div>

          <div className="min-w-0 text-right">
            {sug ? (
              <SmartPriceApply
                suggestion={sug}
                curr={curr}
                onApply={(price) => {
                  setShowSugWhy(false);
                  onUpdateServicePrice(service.id, price);
                }}
                layout="side"
                whyExpanded={showSugWhy}
                onWhyToggle={() => setShowSugWhy((v) => !v)}
              />
            ) : (
              <div className="text-right">
                <span className="text-[11px] text-slate-400 font-semibold block">
                  Target Price:
                </span>
                <div className="text-xl font-bold text-white font-mono tabular-nums mt-0.5">
                  {curr}{Math.round(num(eco.recommendedPrice, num(service?.currentMenuPrice))).toLocaleString('en-IN')}
                </div>
              </div>
            )}
            {gstNote && <span className="text-[10px] text-slate-400 block text-right mt-0.5">{gstNote}</span>}
          </div>
        </div>
        {/* Why rationale: full card width below the price row */}
        {showSugWhy && sug && (
          <PriceSuggestionWhy suggestion={sug} curr={curr} />
        )}

        {/* Net Profit Human Explainer — unknown never masquerades as profit */}
        <div
          className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium ${
            isLoss
              ? 'bg-rose-950/50 text-rose-300 border border-rose-800/60'
              : isLow
              ? 'bg-amber-950/30 text-amber-300 border border-amber-800/40'
              : isUnknown
              ? 'bg-slate-800/60 text-slate-300 border border-slate-700/60'
              : 'bg-slate-950/80 text-slate-300 border border-white/[0.08]'
          }`}
        >
          <span>{isLoss ? 'Net loss per booking:' : isUnknown ? 'Cost data incomplete:' : 'Retained profit per client:'}</span>
          <strong
            className={`font-mono text-sm ${
              isLoss ? 'text-rose-400 font-black' : isLow ? 'text-amber-400 font-black' : isUnknown ? 'text-slate-300 font-bold' : 'text-emerald-400 font-black'
            }`}
          >
            {isLoss
              ? `-${curr}${Math.abs(num(eco.currentNetProfit)).toFixed(0)}`
              : isUnknown
              ? 'Review Costs'
              : `+${curr}${num(eco.currentNetProfit).toFixed(0)} (${num(eco.currentNetMarginPercent).toFixed(0)}%)`}
          </strong>
        </div>
        {recipeIncomplete && (
          <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Recipe incomplete — {recipeCount - linkedCount} product{recipeCount - linkedCount === 1 ? '' : 's'} missing from chemical inventory. Total cost may be understated.</span>
          </p>
        )}

        {/* Buttons — Inspect, Edit, Delete (44px targets, always-labelled primary) */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSelectServiceDetail(service)}
            className="flex-1 p-2 min-h-[44px] rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50 flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
            title="Inspect chemical formula, stylist labor, and profit breakdown"
            aria-label={`Inspect ${service.name || 'service'}`}
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Inspect</span>
          </button>

          <button
            type="button"
            onClick={() => onEditService(service)}
            className="p-2 min-h-[44px] min-w-[44px] rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50 flex items-center justify-center cursor-pointer"
            title="Edit service details and chemical formula"
            aria-label={`Edit ${service.name || 'service'}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteService(service.id, service.name)}
            className="p-2 min-h-[44px] min-w-[44px] rounded-xl bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition border border-slate-700/50 flex items-center justify-center cursor-pointer"
            title="Remove service from catalog"
            aria-label={`Delete ${service.name || 'service'}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

const ServiceTableRow = React.memo(function ServiceTableRow({
  service,
  curr,
  salonData,
  onUpdateServicePrice,
  onSelectServiceDetail,
  onEditService,
  onDeleteService,
  onOpenHairLengthModal,
  onToggleHairLengthMatrix,
}) {
  const { eco: rawEco2, sug: preSugRow } = service || {};
  const eco = { productCost: 0, laborCost: 0, overheadCost: 0, currentCommissionAmt: 0, totalCurrentCost: 0, baseCost: 0, recommendedPrice: Number(service?.currentMenuPrice) || 0, commissionPercent: 0, assignedStaffName: 'Salon Team', currentNetProfit: 0, currentNetMarginPercent: 0, healthStatus: 'unknown', durationMinutes: Number(service?.durationMinutes) || 30, ...(rawEco2 || {}) };
  const isLoss = eco.healthStatus === 'loss';
  const isLow = eco.healthStatus === 'low-margin';
  const isUnknownRow = !isLoss && !isLow && eco.healthStatus !== 'healthy';
  const isVariable = isHairVariableService(service);
  const srvGender = service?.gender || inferServiceGender(service);
  const lengthTiers = useMemo(() => {
    return getServiceLengthTiers(service, service?.currentMenuPrice, salonData);
  }, [service, salonData]);
  let sugRow = preSugRow || null;
  if (!sugRow) {
    try {
      sugRow = calculatePriceSuggestion(service, {}, eco);
    } catch {
      sugRow = null;
    }
  }
  const displayDuration = Number(service?.durationMinutes) || Number(eco.durationMinutes) || 30;
  const recipeCountRow = Array.isArray(service?.materials) ? service.materials.length : 0;
  const linkedCountRow = Array.isArray(eco.materialsBreakdown) ? eco.materialsBreakdown.length : 0;
  const recipeIncompleteRow = recipeCountRow > linkedCountRow;
  const taxAmtRow = num(eco.taxAmount, 0);
  const gstNoteRow = taxAmtRow > 0.5
    ? (num(eco.clientDisplayPrice, 0) > num(eco.recommendedPrice, 0) ? '+GST' : 'incl. GST')
    : null;

  return (
    <tr
      className={`hover:bg-white/[0.03] transition-colors duration-150 group optimize-row-render ${
        isLoss ? 'bg-rose-500/[0.06]' : ''
      }`}
    >
      <td className="px-4 py-3.5 sm:sticky sm:left-0 z-10 min-w-[130px] sm:min-w-[200px]" style={{ backgroundColor: 'var(--surface-card-hex)' }}>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onSelectServiceDetail(service)}
              aria-label={`Inspect ${service.name || 'service'}`}
              className="font-semibold text-slate-100 hover:text-gold-200 transition text-left truncate max-w-[125px] sm:max-w-none text-xs sm:text-sm cursor-pointer"
            >
              {service.name || 'Unnamed Service'}
            </button>
            {srvGender === 'women' ? (
              <span className="text-[9px] font-bold px-1 rounded bg-rose-500/15 text-rose-300 border border-rose-500/25">
                Women
              </span>
            ) : srvGender === 'men' ? (
              <span className="text-[9px] font-bold px-1 rounded bg-blue-500/15 text-blue-300 border border-blue-500/25">
                Men
              </span>
            ) : (
              <span className="text-[9px] font-bold px-1 rounded bg-purple-500/15 text-purple-300 border border-purple-500/25">
                Unisex
              </span>
            )}
            {service.isCombo && (
              <span className="text-[9px] font-bold px-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                Combo
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 truncate max-w-[125px] sm:max-w-none">
              {service.category || 'General'} • {eco.assignedStaffName || 'Salon Team'}
            </span>
            {recipeIncompleteRow && (
              <span title={`${recipeCountRow - linkedCountRow} product(s) missing from chemical inventory — product cost is understated`} className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold inline-flex items-center gap-1">
                <AlertTriangle className="w-2.5 h-2.5" />
                <span>Recipe Gap</span>
              </span>
            )}
            {service.hasHairLengthMatrix ? (
              <span
                className="px-1.5 py-0.5 rounded bg-gold-500/15 text-gold-200 border border-gold-500/30 text-[9px] font-mono font-bold"
                title={`Short: ${curr}${lengthTiers?.short} | Med: ${curr}${lengthTiers?.medium} | Long: ${curr}${lengthTiers?.long} | XL: ${curr}${lengthTiers?.extraLong}`}
              >
                Length Matrix (*)
              </span>
            ) : onToggleHairLengthMatrix && isVariable ? (
              <button
                type="button"
                onClick={() => onToggleHairLengthMatrix(service.id)}
                className="px-1.5 py-0.5 rounded bg-white/[0.04] hover:bg-gold-500/20 text-slate-400 hover:text-gold-200 border border-white/[0.06] text-[9px] font-semibold transition cursor-pointer"
                title="Enable hair length matrix (*)"
              >
                + Length (*)
              </button>
            ) : null}
            {isVariable && onOpenHairLengthModal && (
              <button
                type="button"
                onClick={() => onOpenHairLengthModal(service)}
                className="px-1.5 py-0.5 rounded bg-gold-500/12 hover:bg-gold-500/20 text-gold-200 border border-gold-500/25 text-[9px] font-semibold transition flex items-center gap-1 cursor-pointer"
                title="View & Calculate Hair Length & Density Rates"
              >
                <Scissors className="w-2.5 h-2.5 text-gold-300" />
                <span>8 Tiers</span>
              </button>
            )}
          </div>
        </div>
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-right text-neutral-300 text-xs sm:text-sm tabular-nums">
        {displayDuration} mins
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-right text-neutral-300 font-mono tabular-nums text-xs sm:text-sm">
        {curr}{fmt1(eco.productCost)}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-right text-neutral-300 font-mono tabular-nums text-xs sm:text-sm">
        {curr}{fmt1(eco.laborCost)}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-right text-neutral-300 font-mono tabular-nums text-xs sm:text-sm">
        {curr}{fmt1(eco.overheadCost)}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap text-right text-neutral-200 font-mono tabular-nums text-xs sm:text-sm">
        {curr}{fmt1(eco.currentCommissionAmt)}
        <span className="text-[10px] text-neutral-500 block">({fmtPct(eco.commissionPercent)}%)</span>
      </td>

      <td
        className="px-4 py-3.5 whitespace-nowrap text-right font-bold text-white font-mono tabular-nums text-xs sm:text-sm cursor-help"
        title={`Exact breakdown: Base cost ${curr}${fmt2(eco.baseCost)} (Products: ${curr}${fmt2(eco.productCost)} + Labor: ${curr}${fmt2(eco.laborCost)} + Overhead: ${curr}${fmt2(eco.overheadCost)}) + Commission: ${curr}${fmt2(eco.currentCommissionAmt)} = Total Cost to Deliver ${curr}${fmt2(eco.totalCurrentCost)}`}
      >
        {curr}{fmt1(eco.totalCurrentCost)}
      </td>

      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <InlinePriceInput
          value={service.currentMenuPrice}
          onUpdate={(newPrice) => onUpdateServicePrice(service.id, newPrice)}
          currency={curr}
          className="px-1.5 py-1 sm:px-2"
          inputClassName="w-20 sm:w-24 text-base sm:text-sm text-right tabular-nums"
          ariaLabel={`Menu price for ${service.name}`}
        />
      </td>

      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <div className="font-bold text-white font-mono tabular-nums text-xs sm:text-base">
          {curr}{Math.round(num(eco.recommendedPrice, num(service?.currentMenuPrice)))}
        </div>
        {gstNoteRow && <div className="text-[10px] text-slate-400 font-medium">{gstNoteRow}</div>}
        {sugRow && num(sugRow.diff, 0) > 0 && (
          <div className={`text-[10px] font-mono font-bold ${sugRow.action === 'fix-urgent' || sugRow.action === 'fix-urgent-phased' ? 'text-rose-300' : sugRow.hasPhasedOption ? 'text-amber-300' : 'text-gold-200'}`} title={sugRow.hasPhasedOption ? `Large price jump — 25% safe Step-1 preserves client retention` : `Retained profit per client: ${curr}${Math.round(num(sugRow.profitAfter, 0))}`}>
            +{curr}{Math.round(num(sugRow.diff, 0))} (+{num(sugRow.diffPct, 0).toFixed(0)}%){sugRow.hasPhasedOption ? ' · 2 steps' : ''}
          </div>
        )}
      </td>

      <td className="px-4 py-3.5 whitespace-nowrap">
        {isLoss ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Below Cost (-{curr}{Math.abs(num(eco.currentNetProfit)).toFixed(0)})</span>
          </span>
        ) : isLow ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Narrow (+{curr}{num(eco.currentNetProfit).toFixed(0)})</span>
          </span>
        ) : isUnknownRow ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/[0.04] text-neutral-400 border border-white/[0.08]" title="Incomplete cost data — review chemical formula and labor before trusting this row">
            <Info className="w-3.5 h-3.5" />
            <span>Review</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Protected (+{curr}{num(eco.currentNetProfit).toFixed(0)})</span>
          </span>
        )}
      </td>

      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          {sugRow ? (
            <SmartPriceApply
              suggestion={sugRow}
              curr={curr}
              onApply={(price) => onUpdateServicePrice(service.id, price)}
              layout="inline"
            />
          ) : null}

          <button
            type="button"
            onClick={() => onSelectServiceDetail(service)}
            title="Inspect complete chemical formula, stylist labor, and overhead breakdown"
            aria-label={`Inspect ${service.name || 'service'}`}
            className="p-2 rounded-lg bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] transition duration-150 min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/[0.08] cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onEditService(service)}
            title="Edit service details"
            aria-label={`Edit ${service.name || 'service'}`}
            className="p-2 rounded-lg bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] transition duration-150 min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/[0.08] cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteService(service.id, service.name)}
            title="Remove service from catalog"
            aria-label={`Delete ${service.name || 'service'}`}
            className="p-2 rounded-lg bg-white/[0.04] text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition duration-150 min-h-[44px] min-w-[44px] flex items-center justify-center border border-white/[0.08] hover:border-rose-500/25 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

export default function ServicesTab({
  salonData,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onApplyThinRecommendedPrices,
  onApplyAllBelowTargetPrices,
  onSelectServiceDetail,
  onOpenHairLengthModal,
  onAddNewService,
  onEditService,
  onDeleteService,
  initialHealthFilter = 'all',
  onOpenMenuPresetsModal,
  onToggleHairLengthMatrix,
  onClearMenu,
}) {
  const { salonInfo = {} } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const allServices = Array.isArray(salonData?.services) ? salonData.services : [];

  const [isClearMenuModalOpen, setIsClearMenuModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [healthFilter, setHealthFilter] = useState(initialHealthFilter);
  const [genderFilter, setGenderFilter] = useState('all'); // 'all', 'women', 'men', 'unisex'
  const [sortBy, setSortBy] = useState('default');
  const INITIAL_BATCH = 24;
  const MOBILE_INITIAL_BATCH = 12;
  function getInitialLimit() {
    try {
      return typeof window !== 'undefined' && window.innerWidth < 768
        ? MOBILE_INITIAL_BATCH
        : INITIAL_BATCH;
    } catch {
      return INITIAL_BATCH;
    }
  }
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = localStorage.getItem('salonprice_matrix_view');
      return saved === 'table' || saved === 'cards' ? saved : 'cards';
    } catch {
      return 'cards';
    }
  }); // 'cards' (beginner-friendly) vs 'table' (dense)

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('salonprice_matrix_view', mode);
    } catch {
      // non-critical
    }
  };

  const prevFilterRef = React.useRef(initialHealthFilter);
  useEffect(() => {
    // Only reset pagination when the filter actually changes (not on every parent re-render).
    if (initialHealthFilter && initialHealthFilter !== prevFilterRef.current) {
      prevFilterRef.current = initialHealthFilter;
      setHealthFilter(initialHealthFilter);
      setDisplayLimit(getInitialLimit());
    }
  }, [initialHealthFilter]);

  // Extract unique categories — 'General' bucket matches MenuCard 'Other' via shared fallback.
  // Dedupe case-insensitively (so "Hair" vs "hair" don't split the menu) and
  // sort alphabetically so pills never jump when services are reordered.
  // The 'all' sentinel can never collide with a user-created "All" category.
  const categories = useMemo(() => {
    const seen = new Map();
    for (const s of allServices) {
      const raw = s?.category || 'General';
      const key = String(raw).toLowerCase();
      if (key === 'all') continue;
      if (!seen.has(key)) seen.set(key, raw);
    }
    const list = Array.from(seen.values()).sort((a, b) => String(a).localeCompare(String(b)));
    return ['all', ...list];
  }, [allServices]);

  // Dynamic service counts per category — aggregated by lower-cased key so
  // "Hair" vs "hair" never split counts away from their shared pill/option.
  const categoryCounts = useMemo(() => {
    const counts = { all: allServices.length };
    for (const s of allServices) {
      const raw = s?.category || 'General';
      const key = String(raw).toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
      // Keep exact-case alias for backward compat with older callers.
      counts[raw] = (counts[raw] || 0) + 1;
    }
    return counts;
  }, [allServices]);

  // Calculate economics + smart suggestion for all services — one corrupt service must never blank the matrix.
  const evaluatedServices = useMemo(() => {
    return allServices.filter(Boolean).map((service) => {
      try {
        const eco = calculateServiceEconomics(service, salonData);
        let sug = null;
        try {
          sug = calculatePriceSuggestion(service, salonData, eco);
        } catch {
          sug = null;
        }
        return {
          ...service,
          eco,
          sug,
        };
      } catch {
        return {
          ...service,
          eco: {
            healthStatus: 'unknown',
            currentNetProfit: 0,
            currentNetMarginPercent: 0,
            recommendedPrice: Number(service?.currentMenuPrice) || 0,
            priceDifference: 0,
            baseCost: 0,
            productCost: 0,
            laborCost: 0,
            overheadCost: 0,
            currentCommissionAmt: 0,
            totalCurrentCost: 0,
            commissionPercent: 0,
            assignedStaffName: 'Salon Team',
            durationMinutes: Number(service?.durationMinutes) || 30,
          },
          sug: null,
        };
      }
    });
  }, [salonData]);

  // Portfolio smart-fix plan: real rupee impact for the Fix-All bar (pure derivation).
  // Scoped to loss + thin only so the number always matches what the buttons below actually fix
  // (healthy-below-target nudges are handled per-card, never bulk-overwritten).
  const portfolioPlan = useMemo(() => {
    try {
      const full = calculatePortfolioPricePlan(salonData);
      const wanted = new Set();
      for (const s of evaluatedServices) {
        if (s?.eco?.healthStatus === 'loss' || s?.eco?.healthStatus === 'low-margin') wanted.add(s.id);
      }
      const items = (full.items || []).filter((it) => wanted.has(it.serviceId));
      const totalGainPerBooking = Math.round(items.reduce((sum, it) => sum + Math.max(0, Number(it.profitGain) || 0), 0));
      return {
        ...full,
        fixableCount: items.length,
        totalGainPerBooking,
        totalGainPer10Bookings: Math.round(totalGainPerBooking * 10),
        phasedCount: items.filter((it) => it.phasedPrice !== null && it.phasedPrice !== undefined).length,
        items,
      };
    } catch {
      return null;
    }
  }, [salonData, evaluatedServices]);

  // Filtered & sorted list
  const filteredServices = useMemo(() => {
    return evaluatedServices
      .filter((item) => {
        if (searchTerm) {
          const term = searchTerm.trim().toLowerCase();
          if (term) {
            const matchName = String(item.name || '').toLowerCase().includes(term);
            const matchCat = (item.category || '').toLowerCase().includes(term);
            const matchDesc = (item.description || '').toLowerCase().includes(term);
            // Front-desk reality: staff type stylist names ("paresh") to find their services.
            const matchStaff = String(item.eco?.assignedStaffName || '').toLowerCase().includes(term);
            if (!matchName && !matchCat && !matchDesc && !matchStaff) return false;
          }
        }

        if (selectedCategory !== 'all' && String(item.category || 'General').toLowerCase() !== String(selectedCategory).toLowerCase()) {
          return false;
        }

        // Unisex Salon Gender Segment Filtering
        if (genderFilter !== 'all') {
          const srvGender = item.gender || inferServiceGender(item);
          if (srvGender !== genderFilter) return false;
        }

        // Unknown-status services stay visible under "all" but are hidden by specific filters.
        if (healthFilter === 'loss' && item.eco?.healthStatus !== 'loss') return false;
        if (healthFilter === 'low-margin' && item.eco?.healthStatus !== 'low-margin') return false;
        if (healthFilter === 'healthy' && item.eco?.healthStatus !== 'healthy') return false;
        if (healthFilter === 'unknown' && (item.eco?.healthStatus === 'loss' || item.eco?.healthStatus === 'low-margin' || item.eco?.healthStatus === 'healthy')) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-desc') return (Number(b.currentMenuPrice) || 0) - (Number(a.currentMenuPrice) || 0);
        if (sortBy === 'margin-asc') return (Number(a.eco?.currentNetMarginPercent) || 0) - (Number(b.eco?.currentNetMarginPercent) || 0);
        if (sortBy === 'duration-desc') return (Number(b.durationMinutes) || 0) - (Number(a.durationMinutes) || 0);
        if (sortBy === 'diff-desc') return (Number(b.eco?.priceDifference) || 0) - (Number(a.eco?.priceDifference) || 0);
        return 0;
      });
  }, [evaluatedServices, searchTerm, selectedCategory, healthFilter, genderFilter, sortBy]);

  const lossCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss').length;
  const lowMarginCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin').length;
  const healthyCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'healthy').length;
  const unknownCount = evaluatedServices.length - lossCount - lowMarginCount - healthyCount;

  const womenCount = evaluatedServices.filter((s) => (s.gender || inferServiceGender(s)) === 'women').length;
  const menCount = evaluatedServices.filter((s) => (s.gender || inferServiceGender(s)) === 'men').length;
  const unisexCount = evaluatedServices.filter((s) => (s.gender || inferServiceGender(s)) === 'unisex').length;

  // Compact filter model: one Reset clears all 5 dimensions; badge shows active count.
  const activeFilterCount =
    (searchTerm.trim() ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (healthFilter !== 'all' ? 1 : 0) +
    (genderFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'default' ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;
  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setHealthFilter('all');
    setGenderFilter('all');
    setSortBy('default');
  };

  const [displayLimit, setDisplayLimit] = useState(getInitialLimit);

  useEffect(() => {
    setDisplayLimit(getInitialLimit());
  }, [searchTerm, selectedCategory, healthFilter, genderFilter, sortBy]);

  const visibleServices = useMemo(() => {
    return filteredServices.slice(0, displayLimit);
  }, [filteredServices, displayLimit]);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[#11131c] border border-white/[0.08] p-4 sm:p-5 rounded-xl">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">Catalog Economics & Pricing Matrix</p>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Service Catalog & Margin Engine
            </h2>
            <span aria-live="polite" className="text-xs px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono border border-slate-700">
              {filteredServices.length} services
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Real-time TDABC unit economics across the salon catalog. Track chemical recipes, hands-on styling time, and facility chair overhead against current retail menu prices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          {/* Seasonal Menu Presets Button */}
          {onOpenMenuPresetsModal && (
            <button
              type="button"
              onClick={onOpenMenuPresetsModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/30 text-xs font-semibold transition min-h-[38px] cursor-pointer active:scale-95 shadow-sm"
              title="Browse, load or save seasonal menu presets (Summer, Monsoon, Wedding, Everyday)"
            >
              <Layers className="w-3.5 h-3.5 text-gold-300" />
              <span>Menu Presets ({salonData?.salonInfo?.activePresetTitle || 'Seasonal'})</span>
            </button>
          )}

          {/* Hair Length & Thickness Rates Button */}
          {onOpenHairLengthModal && (
            <button
              type="button"
              onClick={() => onOpenHairLengthModal(null)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs font-semibold transition min-h-[38px] cursor-pointer active:scale-95"
              title="Open Hair Length & Density Pricing Matrix (8 Tiers)"
            >
              <Scissors className="w-3.5 h-3.5 text-gold-300" />
              <span>Hair Length Matrix</span>
            </button>
          )}

          {/* Clear Menu / Start Fresh Button */}
          {onClearMenu && allServices.length > 0 && (
            <button
              type="button"
              onClick={() => setIsClearMenuModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 text-xs font-semibold transition min-h-[38px] cursor-pointer active:scale-95 shadow-sm"
              title="Clear all services from menu to start fresh with a clean catalog"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Clear Menu</span>
            </button>
          )}

          {/* Card vs Table View Switcher */}
          <div className="bg-[#0e1017] p-1 rounded-lg border border-white/[0.08] flex items-center" role="group" aria-label="Service matrix layout mode">
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => handleViewModeChange('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition min-h-[40px] ${
                viewMode === 'cards'
                  ? 'bg-gold-500 text-[#08090c]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => handleViewModeChange('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition min-h-[40px] ${
                viewMode === 'table'
                  ? 'bg-gold-500 text-[#08090c]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onAddNewService}
            className="flex items-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-semibold text-xs sm:text-sm rounded-lg transition shrink-0 min-h-[40px] active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Portfolio Fixer Bar — the tab hero action: underpriced count + dominant fix */}
      {(lossCount > 0 || lowMarginCount > 0) && (
        <div className="pro-card anchor-card pro-accent-brand p-4 sm:p-5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gold-500/12 text-gold-200 border border-gold-500/25 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>Catalog Margin Safeguards</span>
                {lossCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-rose-500/15 text-rose-200 border border-rose-500/30">
                    {lossCount} Below Cost
                  </span>
                )}
                {lowMarginCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-200 border border-amber-500/30">
                    {lowMarginCount} Narrow Margins
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Underpriced services erode profitability on every booking. Recalibrate them to safe target margins in one click while leaving healthy prices untouched.
                {portfolioPlan && portfolioPlan.fixableCount > 0 && (
                  <span className="block mt-1 text-emerald-300 font-semibold">
                    <FixAllImpactLine plan={portfolioPlan} curr={curr} />
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto no-print">
            {lossCount > 0 && lowMarginCount > 0 && onApplyAllBelowTargetPrices ? (
              <button
                type="button"
                onClick={onApplyAllBelowTargetPrices}
                className="flex-1 md:flex-initial px-3.5 py-2 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold text-xs rounded-lg shadow-md shadow-black/40 transition flex items-center justify-center gap-1.5 min-h-[44px] active:scale-95 btn-dominant !text-sm cursor-pointer"
                title="Update all below-target services to target-margin prices in one click — leaves healthy prices untouched"
              >
                <Check className="w-4 h-4" />
                <span>Fix All {lossCount + lowMarginCount} Underpriced</span>
              </button>
            ) : (
              <>
                {lossCount > 0 && onApplyAllRecommendedPrices && (
                  <button
                    type="button"
                    onClick={onApplyAllRecommendedPrices}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg shadow-md shadow-black/40 transition flex items-center justify-center gap-1.5 min-h-[44px] active:scale-95 btn-dominant !text-sm cursor-pointer"
                    title="Update all loss-making services to recommended prices"
                  >
                    <Check className="w-4 h-4" />
                    <span>Fix {lossCount} Loss Services</span>
                  </button>
                )}

                {lowMarginCount > 0 && onApplyThinRecommendedPrices && (
                  <button
                    type="button"
                    onClick={onApplyThinRecommendedPrices}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-200 font-semibold text-xs rounded-lg border border-amber-500/40 hover:border-amber-400/60 transition flex items-center justify-center gap-1.5 min-h-[44px] active:scale-95 cursor-pointer"
                    title="Update all narrow-margin services to target prices"
                  >
                    <Check className="w-4 h-4" />
                    <span>Calibrate {lowMarginCount} Narrow Services</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Search & Filter Bar — compact: 1 search row + gender + health, category as dropdown */}
      <div className="bg-[#11131c] border border-white/[0.08] p-4 rounded-xl space-y-3 no-print">
        {/* Row 1: search + category + sort + reset + result count */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search services, stylist, or category… (Press / to focus)"
              aria-label="Search services by name, stylist, category, or description"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              enterKeyHint="search"
              inputMode="search"
              autoComplete="off"
              className="w-full bg-[#0e1017] border border-white/[0.08] rounded-lg pl-10 pr-10 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition min-h-[48px] lg:min-h-[44px]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <label htmlFor="services-category" className="text-xs text-slate-400 font-medium whitespace-nowrap">Category:</label>
              <select
                id="services-category"
                aria-label="Filter services by category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex-1 sm:flex-initial sm:min-w-[160px] bg-slate-900 border border-white/[0.08] rounded-lg px-3 py-2 text-sm sm:text-xs font-medium text-slate-200 focus:outline-none focus:border-gold-500 cursor-pointer min-h-[44px]"
              >
                {categories.map((cat) => {
                  const count = cat === 'all' ? allServices.length : (categoryCounts[String(cat).toLowerCase()] || 0);
                  return (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? `All Categories (${count})` : `${cat} (${count})`}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <label htmlFor="services-sort" className="text-xs text-slate-400 font-medium whitespace-nowrap">Sort:</label>
              <select
                id="services-sort"
                aria-label="Sort services"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 sm:flex-initial sm:min-w-[170px] bg-slate-900 border border-white/[0.08] rounded-lg px-3 py-2 text-sm sm:text-xs font-medium text-slate-200 focus:outline-none focus:border-gold-500 cursor-pointer min-h-[44px]"
              >
                <option value="default">Menu Order</option>
                <option value="diff-desc">Underpriced First</option>
                <option value="margin-asc">Lowest Margin % First</option>
                <option value="price-desc">Highest Price First</option>
                <option value="duration-desc">Longest Duration First</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] text-slate-200 hover:text-white border border-white/[0.08] text-xs font-semibold transition min-h-[44px] cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
                title="Clear search, category, health, gender and sort filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: gender segment (now includes Unisex) + result count */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
          <div className="flex items-center gap-1.5 p-1 bg-[#0e1017] rounded-xl border border-white/[0.08] overflow-x-auto touch-scroll scrollbar-none max-w-full" role="tablist" aria-label="Gender service segment">
            <button
              type="button"
              role="tab"
              aria-selected={genderFilter === 'all'}
              onClick={() => setGenderFilter('all')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer min-h-[40px] ${
                genderFilter === 'all'
                  ? 'bg-gold-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>All ({allServices.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={genderFilter === 'women'}
              onClick={() => setGenderFilter('women')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer min-h-[40px] ${
                genderFilter === 'women'
                  ? 'bg-rose-500 text-white shadow-sm shadow-rose-950/40'
                  : 'text-slate-400 hover:text-rose-300 hover:bg-white/[0.04]'
              }`}
            >
              <span>👩 Women ({womenCount})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={genderFilter === 'men'}
              onClick={() => setGenderFilter('men')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer min-h-[40px] ${
                genderFilter === 'men'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/40'
                  : 'text-slate-400 hover:text-blue-300 hover:bg-white/[0.04]'
              }`}
            >
              <span>👨 Men ({menCount})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={genderFilter === 'unisex'}
              onClick={() => setGenderFilter('unisex')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer min-h-[40px] ${
                genderFilter === 'unisex'
                  ? 'bg-purple-500 text-white shadow-sm shadow-purple-950/40'
                  : 'text-slate-400 hover:text-purple-300 hover:bg-white/[0.04]'
              }`}
            >
              <span>✨ Unisex ({unisexCount})</span>
            </button>
          </div>
          <p aria-live="polite" className="text-xs text-slate-400 tabular-nums whitespace-nowrap px-1">
            Showing <strong className="text-white">{filteredServices.length}</strong> of <strong className="text-white">{allServices.length}</strong> services
          </p>
        </div>

        {/* Row 3: health status — single consistent tap model */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 touch-scroll scrollbar-none" role="group" aria-label="Filter services by profit health">
          <button
            type="button"
            aria-pressed={healthFilter === 'all'}
            onClick={() => setHealthFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border min-h-[40px] inline-flex items-center cursor-pointer ${
              healthFilter === 'all'
                ? 'bg-slate-800 text-white border-slate-600 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border-white/[0.08] hover:border-slate-700'
            }`}
          >
            All Health ({allServices.length})
          </button>
          <button
            type="button"
            aria-pressed={healthFilter === 'healthy'}
            onClick={() => setHealthFilter('healthy')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[40px] cursor-pointer ${
              healthFilter === 'healthy'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-black/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-emerald-300 border-white/[0.08]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Healthy ({healthyCount})</span>
          </button>
          <button
            type="button"
            aria-pressed={healthFilter === 'low-margin'}
            onClick={() => setHealthFilter('low-margin')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[40px] cursor-pointer ${
              healthFilter === 'low-margin'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-black/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-amber-300 border-white/[0.08]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Narrow ({lowMarginCount})</span>
          </button>
          <button
            type="button"
            aria-pressed={healthFilter === 'loss'}
            onClick={() => setHealthFilter('loss')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[40px] cursor-pointer ${
              healthFilter === 'loss'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-sm shadow-rose-950/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-rose-300 border-white/[0.08]'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
            <span>Below Cost ({lossCount})</span>
          </button>
          <button
            type="button"
            aria-pressed={healthFilter === 'unknown'}
            onClick={() => setHealthFilter('unknown')}
            title="Services with incomplete cost data that need review"
            className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[40px] cursor-pointer ${
              healthFilter === 'unknown'
                ? 'bg-slate-500/20 text-slate-100 border-slate-400/50 shadow-sm'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border-white/[0.08]'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Needs Review ({unknownCount})</span>
          </button>
        </div>
      </div>

      {/* ================= VIEW 1: FRIENDLY VISUAL CARDS VIEW (DEFAULT) ================= */}
      {viewMode === 'cards' && (
        <div className="space-y-6">
          <div key="services-grid" className="mobile-service-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-start [align-items:start] [grid-auto-rows:auto]">
            {filteredServices.length === 0 ? (
              <div className="col-span-full text-center px-4 py-16 surface-card rounded-xl">
                {allServices.length === 0 ? (
                  <div className="max-w-md mx-auto">
                    <div className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center bg-gold-500/10 border border-gold-500/25 text-gold-300">
                      <Sparkles className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-bold text-base text-white">Your Service Menu is Fresh &amp; Clean</p>
                    <p className="text-xs mt-1 text-slate-400 leading-relaxed">
                      Start building your custom salon pricing from scratch, or load one of our precision Indian salon presets anytime.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                      <button
                        type="button"
                        onClick={onAddNewService}
                        className="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold text-xs transition duration-150 min-h-[40px] cursor-pointer shadow-md"
                      >
                        + Add First Service
                      </button>
                      {onOpenMenuPresetsModal && (
                        <button
                          type="button"
                          onClick={onOpenMenuPresetsModal}
                          className="px-4 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/30 font-bold text-xs transition duration-150 min-h-[40px] cursor-pointer"
                        >
                          Browse Seasonal Presets
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-sm mx-auto">
                    <div className="mx-auto w-11 h-11 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/[0.08]">
                      <Search className="w-5 h-5 text-neutral-400" aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-medium text-sm text-white">No matching services found{searchTerm.trim() ? ` for "${searchTerm.trim()}"` : ''}</p>
                    <p className="text-xs mt-1 text-neutral-400">Try adjusting your search query, searching by stylist name, or resetting active filters.</p>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="mt-4 px-4 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] font-semibold text-xs transition duration-150 min-h-[44px] cursor-pointer"
                    >
                      Reset All Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              visibleServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  curr={curr}
                  salonData={salonData}
                  onUpdateServicePrice={onUpdateServicePrice}
                  onSelectServiceDetail={onSelectServiceDetail}
                  onEditService={onEditService}
                  onDeleteService={onDeleteService}
                  onToggleHairLengthMatrix={onToggleHairLengthMatrix}
                />
              ))
            )}
          </div>

          {/* Print: full filtered list */}
          <div className="hidden print:block">
            <p className="text-sm font-bold">Service Pricing — {filteredServices.length} services (printed {new Date().toLocaleDateString('en-IN')})</p>
            <table className="w-full text-xs mt-2">
              <thead>
                <tr>
                  <th className="text-left">Service</th>
                  <th className="text-right">Menu Price</th>
                  <th className="text-right">Target Safe Price</th>
                  <th className="text-right">Margin Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name} ({s.category})</td>
                    <td className="text-right">{curr}{Math.round(num(s.currentMenuPrice)).toLocaleString('en-IN')}</td>
                    <td className="text-right">{curr}{Math.round(num(s.eco?.recommendedPrice, num(s.currentMenuPrice))).toLocaleString('en-IN')}</td>
                    <td className="text-right">{s.eco?.healthStatus || 'Needs Review'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Progressive Load / Pagination Controls */}
          {filteredServices.length > displayLimit && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#11131c] border border-white/[0.08] text-xs text-slate-400 no-print">
              <span>
                Showing <strong className="text-white">{visibleServices.length}</strong> of{' '}
                <strong className="text-white">{filteredServices.length}</strong> services
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 24)}
                  className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] font-semibold transition min-h-[38px] active:scale-95"
                >
                  Load Next 24 Services
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayLimit(filteredServices.length)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition min-h-[38px] active:scale-95"
                >
                  Show All ({filteredServices.length})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= VIEW 2: COMPACT TABLE VIEW ================= */}
      {viewMode === 'table' && (
        <div className="surface-card rounded-xl overflow-hidden">
          {/* Horizontal Scroll Hint Banner for Mobile */}
          <div className="md:hidden px-3.5 py-2 bg-[#0e1017] text-slate-400 text-xs flex items-center justify-between border-b border-white/[0.08]">
            <span>Scroll horizontally to inspect chemical costs, stylist labor, overhead shares, and margin actions</span>
            <span className="text-slate-300 font-semibold font-mono">11 Columns</span>
          </div>

          <div className="mobile-table-scroll overflow-x-auto touch-scroll">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-white/[0.02] border-b text-[11px] font-medium uppercase tracking-wider text-neutral-400" style={{ borderColor: 'var(--border-subtle)' }}>
                <tr>
                  <th className="px-4 py-3.5 sm:sticky sm:left-0 z-20 min-w-[130px] sm:min-w-[200px] font-medium" style={{ backgroundColor: 'var(--surface-card-hex)' }}>
                    Service & Category
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums">Chair Time</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums">Products</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums">Stylist Labor</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums">Overhead</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums">Stylist Comm</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right font-medium tabular-nums text-neutral-200">Total Cost</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium tabular-nums">Current Price</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium tabular-nums">Target Price</th>
                  <th className="px-4 py-3.5 whitespace-nowrap font-medium">Margin Health</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center px-4 py-16">
                      {allServices.length === 0 ? (
                        <div className="max-w-md mx-auto">
                          <div className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center bg-gold-500/10 border border-gold-500/25 text-gold-300">
                            <Sparkles className="w-6 h-6" aria-hidden="true" />
                          </div>
                          <p className="mt-3 font-bold text-base text-white">Your Service Menu is Fresh &amp; Clean</p>
                          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                            Start building your custom salon pricing from scratch, or load one of our precision Indian salon presets anytime.
                          </p>
                          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                            <button
                              type="button"
                              onClick={onAddNewService}
                              className="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold text-xs transition duration-150 min-h-[40px] cursor-pointer shadow-md"
                            >
                              + Add First Service
                            </button>
                            {onOpenMenuPresetsModal && (
                              <button
                                type="button"
                                onClick={onOpenMenuPresetsModal}
                                className="px-4 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/30 font-bold text-xs transition duration-150 min-h-[40px] cursor-pointer"
                              >
                                Browse Seasonal Presets
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="max-w-sm mx-auto">
                          <div className="mx-auto w-11 h-11 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/[0.08]">
                            <Search className="w-5 h-5 text-neutral-400" aria-hidden="true" />
                          </div>
                          <p className="mt-3 font-semibold text-sm text-white">No matching services found</p>
                          <p className="mt-1 text-xs text-neutral-400">Try adjusting your search query, searching by stylist name, or resetting active filters.</p>
                          <button
                            type="button"
                            onClick={resetAllFilters}
                            className="mt-4 px-4 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] font-semibold text-xs transition duration-150 min-h-[44px] cursor-pointer"
                          >
                            Reset All Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  visibleServices.map((service) => (
                    <ServiceTableRow
                      key={service.id}
                      service={service}
                      curr={curr}
                      salonData={salonData}
                      onUpdateServicePrice={onUpdateServicePrice}
                      onSelectServiceDetail={onSelectServiceDetail}
                      onEditService={onEditService}
                      onDeleteService={onDeleteService}
                      onOpenHairLengthModal={onOpenHairLengthModal}
                      onToggleHairLengthMatrix={onToggleHairLengthMatrix}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Print: full filtered list for table view */}
          <div className="hidden print:block">
            <table className="w-full text-xs mt-2">
              <thead>
                <tr>
                  <th className="text-left">Service</th>
                  <th className="text-right">Menu Price</th>
                  <th className="text-right">Target Safe Price</th>
                  <th className="text-right">Margin Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name} ({s.category})</td>
                    <td className="text-right">{curr}{Math.round(num(s.currentMenuPrice)).toLocaleString('en-IN')}</td>
                    <td className="text-right">{curr}{Math.round(num(s.eco?.recommendedPrice, num(s.currentMenuPrice))).toLocaleString('en-IN')}</td>
                    <td className="text-right">{s.eco?.healthStatus || 'Needs Review'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Progressive Load / Pagination Controls for Table View */}
          {filteredServices.length > displayLimit && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-[#0e1017] border-t border-white/[0.08] text-xs text-slate-400 no-print">
              <span>
                Showing <strong className="text-white">{visibleServices.length}</strong> of{' '}
                <strong className="text-white">{filteredServices.length}</strong> services
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 24)}
                  className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] font-semibold transition min-h-[38px] active:scale-95"
                >
                  Load Next 24 Rows
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayLimit(filteredServices.length)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition min-h-[38px] active:scale-95"
                >
                  Show All ({filteredServices.length})
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Clear Menu & Fresh Start Safety Confirmation Modal */}
      {isClearMenuModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Clear Menu"
          onClick={() => setIsClearMenuModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-lg shadow-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Clear Entire Service Menu?
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  This will remove all <strong className="text-white">{allServices.length} services</strong> from your active catalog so you can start with a fresh, blank canvas.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0a0c12] border border-white/[0.06] text-xs space-y-2 text-slate-300">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Staff members &amp; payroll rates remain untouched</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Chemical products &amp; inventory remain untouched</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Salon overhead expenses &amp; stations remain untouched</span>
              </div>
              <div className="flex items-center gap-2 text-gold-300 font-medium">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>You can reload presets or add your own custom services anytime</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsClearMenuModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              {onOpenMenuPresetsModal && allServices.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setIsClearMenuModalOpen(false);
                    onOpenMenuPresetsModal();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/30 text-xs font-bold transition cursor-pointer"
                >
                  Save Preset First
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsClearMenuModalOpen(false);
                  onClearMenu?.();
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs transition shadow-lg shadow-rose-950/40 cursor-pointer active:scale-95"
              >
                Yes, Clear Menu &amp; Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
