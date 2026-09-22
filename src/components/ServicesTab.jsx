import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Sliders,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  AlertOctagon,
  Check,
  ChevronRight,
  ExternalLink,
  Edit2,
  Trash2,
  Layers,
  ArrowUpDown,
  LayoutGrid,
  Table as TableIcon,
  HelpCircle,
  Clock,
  FlaskConical,
  Building2,
  Coins,
  X,
  Scissors,
  Award,
} from 'lucide-react';
import InlinePriceInput from './InlinePriceInput';
import { calculateServiceEconomics, isHairVariableService } from '../utils/pricingCalculations';

const ServiceCard = React.memo(function ServiceCard({
  service,
  curr,
  onUpdateServicePrice,
  onSelectServiceDetail,
  onEditService,
  onDeleteService,
  onOpenHairLengthModal,
}) {
  const { eco: rawEco } = service;
  const eco = { productCost: 0, laborCost: 0, overheadCost: 0, currentCommissionAmt: 0, totalCurrentCost: 0, baseCost: 0, recommendedPrice: Number(service?.currentMenuPrice) || 0, commissionPercent: 0, assignedStaffName: 'Salon Team', ...(rawEco || {}) };
  const safeEco = eco;
  const isLoss = safeEco.healthStatus === 'loss';
  const isLow = safeEco.healthStatus === 'low-margin';
  const isUnknown = !isLoss && !isLow && safeEco.healthStatus !== 'healthy';
  const isVariable = isHairVariableService(service);

  return (
    <div
      className={`pro-card rounded-xl p-5 transition-all flex flex-col justify-between relative group optimize-card-render ${
        isLoss
          ? 'border-rose-500/40 hover:border-rose-400/60'
          : isLow
          ? 'border-amber-500/30 hover:border-amber-400/50'
          : 'hover:border-slate-600/60'
      }`}
    >
      {/* Top Card Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 uppercase tracking-wider border border-slate-700/50">
              {service.category}
            </span>
            <h3 className="font-semibold text-base text-white mt-2 group-hover:text-indigo-200 transition truncate" title={service.name}>
              {service.name}
            </h3>
          </div>

          {/* Health Status Pill (unknown never masquerades as Healthy) */}
          <div className="shrink-0">
            {isLoss ? (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 shadow-sm">
                <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                <span>Loss</span>
              </span>
            ) : isLow ? (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-sm">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Thin</span>
              </span>
            ) : isUnknown ? (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-500/20 text-slate-300 border border-slate-500/40 flex items-center gap-1 shadow-sm">
                <span>Check</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Healthy</span>
              </span>
            )}
          </div>
        </div>

        {/* Time & Stylist info */}
        <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            {service.durationMinutes} mins
          </span>
          <span>•</span>
          <span className="truncate">Stylist: {eco.assignedStaffName}</span>
        </div>

        {/* Plain English Cost Breakdown */}
        <div className="pro-panel p-3.5 my-3.5 space-y-2 text-xs">
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-slate-400" />
              Products & Chemicals:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{eco.productCost.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Stylist Labor:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{eco.laborCost.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Overhead Share:
            </span>
            <span className="font-mono tabular-nums text-slate-100">{curr}{eco.overheadCost.toFixed(0)}</span>
          </div>
          {eco.commissionPercent > 0 && (
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-slate-400" />
                Stylist Commission ({eco.commissionPercent}%):
              </span>
              <span className="font-mono tabular-nums text-slate-200">{curr}{Math.round(eco.currentCommissionAmt).toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-800/80 font-bold text-slate-300">
            <span>Total Cost to Deliver:</span>
            <span
              className="font-mono text-white text-sm cursor-help"
              title={`Exact: ${curr}${eco.productCost.toFixed(2)} + ${curr}${eco.laborCost.toFixed(2)} + ${curr}${eco.overheadCost.toFixed(2)}${eco.commissionPercent > 0 ? ` + ${curr}${eco.currentCommissionAmt.toFixed(2)} comm` : ''} = ${curr}${eco.totalCurrentCost.toFixed(2)} (rounded to nearest ${curr})`}
            >
              {curr}{Math.round(eco.totalCurrentCost).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Action Area */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
        <div className="mobile-price-stack flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Current Menu Price:</span>
            <div className="mt-1">
              <InlinePriceInput
                value={service.currentMenuPrice}
                onUpdate={(newPrice) => onUpdateServicePrice(service.id, newPrice)}
                currency={curr}
                ariaLabel={`Menu price for ${service.name}`}
              />
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-400 font-semibold block">
              Target Price:
            </span>
            <div className="text-xl font-bold text-white font-mono tabular-nums mt-0.5">
              {curr}{Number(eco.recommendedPrice).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Net Profit Human Explainer */}
        <div
          className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium ${
            isLoss
              ? 'bg-rose-950/50 text-rose-300 border border-rose-800/60'
              : isLow
              ? 'bg-amber-950/30 text-amber-300 border border-amber-800/40'
              : 'bg-slate-950/80 text-slate-300 border border-slate-800/80'
          }`}
        >
          <span>{isLoss ? 'Loss per booking:' : 'Net profit kept:'}</span>
          <strong
            className={`font-mono text-sm ${
              isLoss ? 'text-rose-400 font-black' : isLow ? 'text-amber-400 font-black' : 'text-emerald-400 font-black'
            }`}
          >
            {isLoss
              ? `-${curr}${Math.abs(eco.currentNetProfit).toFixed(0)}`
              : `+${curr}${eco.currentNetProfit.toFixed(0)} (${eco.currentNetMarginPercent.toFixed(0)}%)`}
          </strong>
        </div>

        {/* Length & Thickness Rates Direct Launcher */}
        {isVariable && onOpenHairLengthModal && (
          <button
            type="button"
            onClick={() => onOpenHairLengthModal(service)}
            className="w-full py-2 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 border border-indigo-500/25 text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
          >
            <Scissors className="w-3.5 h-3.5 text-indigo-300" />
            <span>Hair Length & Density Rates (8 Tiers)</span>
          </button>
        )}

        {/* Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {service.currentMenuPrice !== eco.recommendedPrice && (
            <button
              onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply {curr}{eco.recommendedPrice}</span>
            </button>
          )}

          <button
            onClick={() => onSelectServiceDetail(service)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50"
            title="Inspect service recipe and cost breakdown"
          >
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            onClick={() => onEditService(service)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50"
            title="Edit service details"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDeleteService(service.id, service.name)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition border border-slate-700/50"
            title="Delete service"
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
  onUpdateServicePrice,
  onSelectServiceDetail,
  onEditService,
  onDeleteService,
  onOpenHairLengthModal,
}) {
  const { eco: rawEco2 } = service;
  const eco = { productCost: 0, laborCost: 0, overheadCost: 0, currentCommissionAmt: 0, totalCurrentCost: 0, baseCost: 0, recommendedPrice: Number(service?.currentMenuPrice) || 0, commissionPercent: 0, assignedStaffName: 'Salon Team', ...(rawEco2 || {}) };
  const isLoss = eco.healthStatus === 'loss';
  const isLow = eco.healthStatus === 'low-margin';
  const isVariable = isHairVariableService(service);

  return (
    <tr
      className={`hover:bg-slate-800/40 transition-colors group optimize-row-render ${
        isLoss ? 'bg-rose-950/15' : ''
      }`}
    >
      <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 sm:sticky sm:left-0 z-10 sm:shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[200px] bg-slate-900/95 group-hover:bg-slate-850">
        <div className="flex flex-col">
          <button
            onClick={() => onSelectServiceDetail(service)}
            className="font-semibold text-slate-100 hover:text-indigo-200 transition text-left truncate max-w-[125px] sm:max-w-none text-xs sm:text-sm cursor-pointer"
          >
            {service.name}
          </button>
          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 truncate max-w-[125px] sm:max-w-none">
              {service.category} • {eco.assignedStaffName}
            </span>
            {isVariable && onOpenHairLengthModal && (
              <button
                type="button"
                onClick={() => onOpenHairLengthModal(service)}
                className="px-1.5 py-0.5 rounded bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border border-indigo-500/30 text-[9px] font-semibold transition flex items-center gap-1 cursor-pointer"
                title="View & Calculate Hair Length & Density Rates"
              >
                <Scissors className="w-2.5 h-2.5 text-indigo-300" />
                <span>Length Rates</span>
              </button>
            )}
          </div>
        </div>
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap text-slate-300 text-xs sm:text-sm">
        {service.durationMinutes} mins
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap text-slate-300 font-mono text-xs sm:text-sm">
        {curr}{eco.productCost.toFixed(1)}
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap text-slate-300 font-mono text-xs sm:text-sm">
        {curr}{eco.laborCost.toFixed(1)}
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap text-slate-300 font-mono text-xs sm:text-sm">
        {curr}{eco.overheadCost.toFixed(1)}
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap text-slate-200 font-mono tabular-nums text-xs sm:text-sm">
        {curr}{eco.currentCommissionAmt.toFixed(1)}
        <span className="text-[10px] text-slate-400 block">({eco.commissionPercent}%)</span>
      </td>

      <td
        className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap font-bold text-white font-mono text-xs sm:text-sm cursor-help"
        title={`Exact breakdown: Base cost ${curr}${eco.baseCost.toFixed(2)} (Products: ${curr}${eco.productCost.toFixed(2)} + Labor: ${curr}${eco.laborCost.toFixed(2)} + Overhead: ${curr}${eco.overheadCost.toFixed(2)}) + Commission: ${curr}${eco.currentCommissionAmt.toFixed(2)} = Total ${curr}${eco.totalCurrentCost.toFixed(2)}`}
      >
        {curr}{eco.totalCurrentCost.toFixed(1)}
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 text-center whitespace-nowrap">
        <InlinePriceInput
          value={service.currentMenuPrice}
          onUpdate={(newPrice) => onUpdateServicePrice(service.id, newPrice)}
          currency={curr}
          className="px-1.5 py-1 sm:px-2"
          inputClassName="w-16 sm:w-16 text-base sm:text-sm"
          ariaLabel={`Menu price for ${service.name}`}
        />
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 text-center whitespace-nowrap">
        <div className="font-bold text-white font-mono tabular-nums text-xs sm:text-base">
          {curr}{eco.recommendedPrice}
        </div>
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">
        {isLoss ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm">
            <AlertOctagon className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-rose-400" />
            <span>Loss (-{curr}{Math.abs(eco.currentNetProfit).toFixed(0)})</span>
          </span>
        ) : isLow ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm">
            <AlertCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-400" />
            <span>Thin (+{curr}{eco.currentNetProfit.toFixed(0)})</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm">
            <CheckCircle2 className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-400" />
            <span>Profit (+{curr}{eco.currentNetProfit.toFixed(0)})</span>
          </span>
        )}
      </td>

      <td className="py-2.5 px-2 sm:py-3.5 sm:px-4 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1 sm:gap-1.5">
          {service.currentMenuPrice !== eco.recommendedPrice && (
            <button
              onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
              title="Update to recommended price"
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition text-xs font-semibold flex items-center gap-1 min-h-[40px]"
            >
              <Check className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[11px]">Apply</span>
            </button>
          )}

          <button
            onClick={() => onSelectServiceDetail(service)}
            title="Inspect complete chemical & labor recipe"
            className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition min-h-[40px] min-w-[40px] flex items-center justify-center border border-slate-700/50"
          >
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            onClick={() => onEditService(service)}
            title="Edit Service Details"
            className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition min-h-[40px] min-w-[40px] flex items-center justify-center border border-slate-700/50"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDeleteService(service.id, service.name)}
            title="Delete Service"
            className="p-2 rounded-lg bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition min-h-[40px] min-w-[40px] flex items-center justify-center border border-slate-700/50"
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
  onAddLengthVariantsToMenu,
  onAddNewService,
  onEditService,
  onDeleteService,
  initialHealthFilter = 'all',
}) {
  const { salonInfo } = salonData;
  const curr = salonInfo.currency || '₹';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [healthFilter, setHealthFilter] = useState(initialHealthFilter);
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' (beginner-friendly) vs 'table' (dense)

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
  const categories = useMemo(() => {
    const cats = new Set((salonData.services || []).map((s) => s.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [salonData.services]);

  // Calculate economics for all services — one corrupt service must never blank the matrix.
  const evaluatedServices = useMemo(() => {
    return (salonData.services || []).map((service) => {
      try {
        const eco = calculateServiceEconomics(service, salonData);
        return {
          ...service,
          eco,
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
          },
        };
      }
    });
  }, [salonData]);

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
            if (!matchName && !matchCat && !matchDesc) return false;
          }
        }

        if (selectedCategory !== 'all' && (item.category || 'General') !== selectedCategory) {
          return false;
        }

        // Unknown-status services stay visible under "all" but are hidden by specific filters.
        if (healthFilter === 'loss' && item.eco?.healthStatus !== 'loss') return false;
        if (healthFilter === 'low-margin' && item.eco?.healthStatus !== 'low-margin') return false;
        if (healthFilter === 'healthy' && item.eco?.healthStatus !== 'healthy') return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-desc') return b.currentMenuPrice - a.currentMenuPrice;
        if (sortBy === 'margin-asc') return a.eco.currentNetMarginPercent - b.eco.currentNetMarginPercent;
        if (sortBy === 'duration-desc') return b.durationMinutes - a.durationMinutes;
        if (sortBy === 'diff-desc') return b.eco.priceDifference - a.eco.priceDifference;
        return 0;
      });
  }, [evaluatedServices, searchTerm, selectedCategory, healthFilter, sortBy]);

  const lossCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss').length;
  const lowMarginCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin').length;
  const healthyCount = evaluatedServices.filter((s) => s.eco?.healthStatus === 'healthy').length;

  const INITIAL_BATCH = 24;
  const MOBILE_INITIAL_BATCH = 12;
  const getInitialLimit = () =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? MOBILE_INITIAL_BATCH
      : INITIAL_BATCH;
  const [displayLimit, setDisplayLimit] = useState(getInitialLimit);

  useEffect(() => {
    setDisplayLimit(getInitialLimit());
  }, [searchTerm, selectedCategory, healthFilter, sortBy]);

  const visibleServices = useMemo(() => {
    return filteredServices.slice(0, displayLimit);
  }, [filteredServices, displayLimit]);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[#0d1528] border border-slate-800 p-4 sm:p-5 rounded-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Service Menu & Pricing Matrix
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono border border-slate-700">
              {filteredServices.length} items
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Live unit economics across your menu. Track product usage, hands-on styling time, and facility overhead against live retail prices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          {/* Hair Length & Thickness Rates Button */}
          {onOpenHairLengthModal && (
            <button
              type="button"
              onClick={() => onOpenHairLengthModal(null)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 border border-indigo-500/25 text-xs font-semibold transition min-h-[38px] cursor-pointer active:scale-95"
              title="Open Hair Length & Density Pricing Matrix"
            >
              <Scissors className="w-3.5 h-3.5 text-indigo-300" />
              <span>Hair Length Matrix</span>
            </button>
          )}

          {/* Card vs Table View Switcher */}
          <div className="bg-[#080d1a] p-1 rounded-lg border border-slate-800 flex items-center">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition min-h-[40px] ${
                viewMode === 'cards'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition min-h-[40px] ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            onClick={onAddNewService}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm rounded-lg transition shrink-0 min-h-[40px] active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Portfolio Fixer Bar */}
      {(lossCount > 0 || lowMarginCount > 0) && (
        <div className="pro-card pro-accent-brand p-4 sm:p-5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-200 border border-indigo-500/25 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>Margin Safeguards</span>
                {lossCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-rose-500/15 text-rose-200 border border-rose-500/30">
                    {lossCount} Below Cost
                  </span>
                )}
                {lowMarginCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-200 border border-amber-500/30">
                    {lowMarginCount} Thin Margins
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Underpriced services detected. Update them to target-margin rates in one click while keeping healthy prices unchanged.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {lossCount > 0 && (
              <button
                onClick={onApplyAllRecommendedPrices}
                className="flex-1 md:flex-initial px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg shadow-md shadow-rose-950/40 transition flex items-center justify-center gap-1.5 min-h-[38px] active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Fix {lossCount} Loss Services</span>
              </button>
            )}

            {lowMarginCount > 0 && (
              <button
                onClick={onApplyThinRecommendedPrices}
                className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-200 font-semibold text-xs rounded-lg border border-amber-500/40 hover:border-amber-400/60 transition flex items-center justify-center gap-1.5 min-h-[38px] active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Update {lowMarginCount} Thin Services</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-[#0d1528] border border-slate-800 p-4 rounded-xl space-y-3 no-print">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search services by name or category..."
              aria-label="Search services by name or category"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              enterKeyHint="search"
              inputMode="search"
              autoComplete="off"
              className="w-full bg-[#080d1a] border border-slate-800 rounded-lg pl-10 pr-10 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition min-h-[48px] sm:min-h-[44px]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Health Status Quick Filters */}
          <div className="mobile-snap-row flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 touch-scroll scrollbar-none -mx-1 px-1">
            <button
              onClick={() => setHealthFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border min-h-[36px] inline-flex items-center ${
                healthFilter === 'all'
                  ? 'bg-slate-800 text-white border-slate-700 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border-slate-800/80 hover:border-slate-700'
              }`}
            >
              All ({salonData.services.length})
            </button>
            <button
              onClick={() => setHealthFilter('healthy')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[36px] ${
                healthFilter === 'healthy'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-950/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-emerald-300 border-slate-800/80'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Healthy ({healthyCount})</span>
            </button>
            <button
              onClick={() => setHealthFilter('low-margin')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[36px] ${
                healthFilter === 'low-margin'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-950/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-amber-300 border-slate-800/80'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Thin Margins ({lowMarginCount})</span>
            </button>
            <button
              onClick={() => setHealthFilter('loss')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border min-h-[36px] ${
                healthFilter === 'loss'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-sm shadow-rose-950/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-rose-300 border-slate-800/80'
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              <span>Loss ({lossCount})</span>
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 hidden lg:inline font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-base sm:text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer min-h-[44px] sm:min-h-0"
            >
              <option value="default">Menu Order (Default)</option>
              <option value="diff-desc">Underpriced First</option>
              <option value="margin-asc">Lowest Margin First</option>
              <option value="price-desc">Highest Price First</option>
              <option value="duration-desc">Longest Duration First</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mobile-snap-row flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none touch-scroll -mx-1 px-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] inline-flex items-center ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* ================= VIEW 1: FRIENDLY VISUAL CARDS VIEW (DEFAULT) ================= */}
      {viewMode === 'cards' && (
        <div className="space-y-6">
          <div key="services-grid" className="mobile-service-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredServices.length === 0 ? (
              <div className="col-span-full text-center py-16 text-slate-400 bg-[#0d1528] rounded-xl border border-slate-800 p-4">
                <p className="font-medium text-sm">No services found{searchTerm.trim() ? ` for "${searchTerm.trim()}"` : ''} — try a different word or reset filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setHealthFilter('all');
                    setSortBy('default');
                  }}
                  className="mt-3 text-xs text-indigo-300 hover:underline font-medium cursor-pointer"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              visibleServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  curr={curr}
                  onUpdateServicePrice={onUpdateServicePrice}
                  onSelectServiceDetail={onSelectServiceDetail}
                  onEditService={onEditService}
                  onDeleteService={onDeleteService}
                  onOpenHairLengthModal={onOpenHairLengthModal}
                />
              ))
            )}
          </div>

          {/* Print: full filtered list (screen shows paginated slice to stay fast) */}
          <div className="hidden print:block">
            <p className="text-sm font-bold">Service Pricing — {filteredServices.length} services (printed {new Date().toLocaleDateString('en-IN')})</p>
            <table className="w-full text-xs mt-2">
              <thead>
                <tr>
                  <th className="text-left">Service</th>
                  <th className="text-right">Menu Price</th>
                  <th className="text-right">Safe Price</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name} ({s.category})</td>
                    <td className="text-right">{curr}{s.currentMenuPrice}</td>
                    <td className="text-right">{curr}{s.eco?.recommendedPrice}</td>
                    <td className="text-right">{s.eco?.healthStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Progressive Load / Pagination Controls */}
          {filteredServices.length > displayLimit && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#0d1528] border border-slate-800 text-xs text-slate-400 no-print">
              <span>
                Showing <strong className="text-white">{visibleServices.length}</strong> of{' '}
                <strong className="text-white">{filteredServices.length}</strong> services
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 24)}
                  className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition min-h-[38px] active:scale-95"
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
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl overflow-hidden">
          {/* Horizontal Scroll Hint Banner for Mobile */}
          <div className="md:hidden px-3.5 py-2 bg-[#080d1a] text-slate-400 text-xs flex items-center justify-between border-b border-slate-800">
            <span>Scroll horizontally to view all cost columns and actions</span>
            <span className="text-slate-300 font-semibold font-mono">11 Cols</span>
          </div>

          <div className="mobile-table-scroll overflow-x-auto touch-scroll">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#080d1a] border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 sm:sticky sm:left-0 bg-[#080d1a] z-20 min-w-[130px] sm:min-w-[200px]">
                    Service & Category
                  </th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Time</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Products</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Stylist Labor</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Overhead</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Stylist Comm</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap font-semibold text-slate-200">Total Salon Cost</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 text-center whitespace-nowrap">Current Price</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 text-center whitespace-nowrap">Target Price</th>
                  <th className="py-2.5 px-2 sm:py-3.5 sm:px-3 whitespace-nowrap">Profit Status</th>
                  <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-12 text-slate-400 bg-slate-900/40">
                      <p className="font-semibold text-sm">No services found matching your search.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedCategory('all');
                          setHealthFilter('all');
                        }}
                        className="mt-3 text-xs text-indigo-300 hover:underline font-medium cursor-pointer"
                      >
                        Reset all filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  visibleServices.map((service) => (
                    <ServiceTableRow
                      key={service.id}
                      service={service}
                      curr={curr}
                      onUpdateServicePrice={onUpdateServicePrice}
                      onSelectServiceDetail={onSelectServiceDetail}
                      onEditService={onEditService}
                      onDeleteService={onDeleteService}
                      onOpenHairLengthModal={onOpenHairLengthModal}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Print: full filtered list for table view too (screen stays paginated) */}
          <div className="hidden print:block">
            <table className="w-full text-xs mt-2">
              <thead>
                <tr>
                  <th className="text-left">Service</th>
                  <th className="text-right">Menu Price</th>
                  <th className="text-right">Safe Price</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name} ({s.category})</td>
                    <td className="text-right">{curr}{s.currentMenuPrice}</td>
                    <td className="text-right">{curr}{s.eco?.recommendedPrice}</td>
                    <td className="text-right">{s.eco?.healthStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Progressive Load / Pagination Controls for Table View */}
          {filteredServices.length > displayLimit && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-[#080d1a] border-t border-slate-800 text-xs text-slate-400 no-print">
              <span>
                Showing <strong className="text-white">{visibleServices.length}</strong> of{' '}
                <strong className="text-white">{filteredServices.length}</strong> services
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 24)}
                  className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition min-h-[38px] active:scale-95"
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
    </div>
  );
}
