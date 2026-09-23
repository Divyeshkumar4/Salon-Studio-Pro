import React, { useState, useMemo, useEffect } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  AlertCircle,
  Clock,
  FlaskConical,
  Scissors,
  Check,
  Search,
  X,
  ChevronDown,
  HelpCircle,
  Building2,
  Printer,
  Edit2,
  ExternalLink,
  Plus,
  ShieldCheck,
  Trash2,
  Coins,
  Copy,
  Undo2,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import QuickPriceEstimator from './QuickPriceEstimator';
import InlinePriceInput from './InlinePriceInput';
import { calculateServiceEconomics, calculatePriceSuggestion, isHairVariableService } from '../utils/pricingCalculations';
import SmartPriceApply, { PriceSuggestionWhy } from './SmartPriceApply';

const SimpleServiceCard = React.memo(function SimpleServiceCard({
  service,
  curr,
  onUpdateServicePrice,
  onSelectServiceDetail,
  onEditService,
  onDeleteService,
  onFilterStatus,
  onOpenHairLengthModal,
}) {
  const { eco } = service;
  const safeEco = eco || {};
  const isLoss = safeEco.healthStatus === 'loss';
  const isLow = safeEco.healthStatus === 'low-margin';
  const isVariable = isHairVariableService(service);
  // Salon-floor rule: losses auto-open the cost breakup so staff see WHY
  // in one tap. Healthy services stay collapsed to keep the menu scannable.
  const [showCosts, setShowCosts] = useState(isLoss);
  const [copied, setCopied] = useState(false);
  // Why rationale renders full width below the price row (never in the narrow column).
  const [showSugWhy, setShowSugWhy] = useState(false);
  // Rupee-per-minute you keep — the fastest way to compare two services.
  const perMinKeep = service.durationMinutes > 0 ? (Number(safeEco.currentNetProfit) || 0) / service.durationMinutes : 0;

  const handleCopyPrice = async () => {
    const text = `${service.name} — ${curr}${service.currentMenuPrice} (${service.durationMinutes} mins) at Shiv Unisex Salon`;
    let ok = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) {
      ok = false;
    }
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      className={`pro-card rounded-xl p-4 sm:p-5 transition-all flex flex-col justify-between relative group optimize-card-render ${
        isLoss
          ? 'border-rose-500/40 hover:border-rose-400/60'
          : isLow
          ? 'border-amber-500/30 hover:border-amber-400/50'
          : 'hover:border-slate-600/60'
      }`}
    >
      <div>
        {/* Header: name + status first — this is what desk staff scan */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase tracking-wider">
                {service.category}
              </span>
              {service.isVariableLength && (
                <span className="text-[10px] font-semibold text-gold-200 bg-gold-500/10 px-2 py-0.5 rounded-full border border-gold-500/25">
                  Length Tiers*
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
              title="View full breakdown"
              aria-label={`View breakdown for ${service.name}`}
              className="font-semibold text-[15px] min-[380px]:text-base text-white mt-2 cursor-pointer hover:text-gold-200 transition flex items-start gap-1.5 group break-words text-left w-full"
            >
              <span className="break-words leading-snug line-clamp-2 min-w-0 flex-1">{service.name}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-gold-300 transition shrink-0 mt-0.5" />
            </button>
          </div>

          {/* Status Badge (toggles back to all on second tap so desk never gets trapped) */}
          <button
            type="button"
            onClick={() => onFilterStatus && onFilterStatus(`toggle:${isLoss ? 'loss' : isLow ? 'thin' : 'healthy'}`)}
            className="shrink-0 cursor-pointer"
            title={`Show only ${isLoss ? 'services losing money' : isLow ? 'thin profit services' : 'healthy services'}`}
            aria-label={`Show only ${isLoss ? 'services losing money' : isLow ? 'thin profit services' : 'healthy services'}`}
          >
            {isLoss ? (
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 flex items-center gap-1.5 transition">
                <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                <span>Loss</span>
              </span>
            ) : isLow ? (
              <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 flex items-center gap-1.5 transition">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Thin</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/30 flex items-center gap-1.5 transition">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Profit</span>
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 mt-2 flex-wrap">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{Number(service.durationMinutes) || 0} mins chair time</span>
          </div>
          <span>•</span>
          <span className="truncate max-w-[110px] min-[380px]:max-w-[140px]">{safeEco.assignedStaffName || 'Salon Team'}</span>
        </div>

        {/* Price row FIRST — desk staff decide in 3 seconds (wraps at 320px) */}
        <div className="mobile-price-stack flex items-center justify-between gap-2 mt-3.5 pb-3 border-b border-slate-800/80 flex-wrap min-w-0">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Your Menu Price:</span>
            <div className="mt-0.5">
              <InlinePriceInput
                value={service.currentMenuPrice}
                onUpdate={(newPrice) => onUpdateServicePrice(service.id, newPrice)}
                currency={curr}
                ariaLabel={`Menu price for ${service.name}`}
              />
            </div>
          </div>

          <div className="min-w-0 text-right">
            <span className="text-[11px] text-slate-400 font-semibold block">
              Safe Price:
            </span>
            <div className="text-lg sm:text-xl font-black text-white font-mono tabular-nums mt-0.5">
              {curr}{(Number.isFinite(Number(safeEco.recommendedPrice)) ? Number(safeEco.recommendedPrice) : Number(service.currentMenuPrice) || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-slate-500 block">covers all costs + profit</span>
            {service.sug && (
              <div className="mt-1.5">
                <SmartPriceApply
                  suggestion={service.sug}
                  curr={curr}
                  userMode="simple"
                  onApply={(price) => {
                    setShowSugWhy(false);
                    onUpdateServicePrice(service.id, price);
                  }}
                  layout="side"
                  showPrice={false}
                  whyExpanded={showSugWhy}
                  onWhyToggle={() => setShowSugWhy((v) => !v)}
                />
              </div>
            )}
          </div>
        </div>
        {showSugWhy && service.sug && (
          <PriceSuggestionWhy suggestion={service.sug} curr={curr} userMode="simple" />
        )}

        {/* Outcome banner — plain verdict in one line */}
        <div
          className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium mt-3 ${
            isLoss
              ? 'bg-rose-950/50 text-rose-300 border border-rose-600/30'
              : isLow
              ? 'bg-amber-950/40 text-amber-300 border border-amber-600/30'
              : 'bg-[#100e0c] text-slate-300 border border-slate-800'
          }`}
        >
          <span className="truncate mr-2 min-w-0 flex-1">
            {isLoss ? 'Losing Money on Every Client!' : isLow ? 'Thin profit:' : 'Profit You Keep:'}
          </span>
          <strong
            className={`font-mono text-[11px] min-[380px]:text-xs sm:text-sm shrink-0 ${
              isLoss
                ? 'text-rose-400 font-black'
                : isLow
                ? 'text-amber-400 font-black'
                : 'text-emerald-400 font-bold'
            }`}
          >
            {isLoss
              ? `-${curr}${Math.abs(Number(safeEco.currentNetProfit) || 0).toFixed(0)}`
              : isLow
              ? `+${curr}${(Number(safeEco.currentNetProfit) || 0).toFixed(0)} (${(Number(safeEco.currentNetMarginPercent) || 0).toFixed(0)}% thin)`
              : `+${curr}${(Number(safeEco.currentNetProfit) || 0).toFixed(0)} (${(Number(safeEco.currentNetMarginPercent) || 0).toFixed(0)}%)`}
          </strong>
        </div>
        {!isLoss && (
          <p className="text-[11px] text-slate-400 mt-1.5">
            ≈ {curr}{(Number.isFinite(perMinKeep) ? Math.max(0, perMinKeep) : 0).toFixed(2)}/min you keep in {service.durationMinutes} mins chair time
          </p>
        )}

        {/* Fallback single-click fix (only when the smart suggestion is unavailable) */}
        {!service.sug && Number.isFinite(Number(safeEco.recommendedPrice)) && service.currentMenuPrice !== safeEco.recommendedPrice && (
          <button
            type="button"
            onClick={() => onUpdateServicePrice(service.id, safeEco.recommendedPrice)}
            className={`w-full mt-2.5 py-2.5 text-white font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[40px] cursor-pointer ${
              isLoss
                ? 'bg-rose-600 hover:bg-rose-500'
                : isLow
                ? 'bg-amber-500 hover:bg-amber-400 text-[#1a1408]'
                : 'bg-gold-500 hover:bg-gold-400 text-[#1a1408]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Update Price to {curr}{safeEco.recommendedPrice}</span>
          </button>
        )}

        {/* Collapsible cost breakup — hidden by default to keep menu scannable */}
        <button
          type="button"
          onClick={() => setShowCosts((v) => !v)}
          aria-expanded={showCosts}
          aria-controls={`costs-${service.id}`}
          className="w-full mt-2.5 py-2 px-3 rounded-lg bg-[#100e0c] hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition flex items-center justify-between cursor-pointer min-h-[38px]"
        >
          <span>{showCosts ? 'Hide cost breakup' : 'See why this price?'}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showCosts ? 'rotate-180' : ''}`} />
        </button>

        {showCosts && (
          <div id={`costs-${service.id}`} className="pro-panel p-3.5 mt-2 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <FlaskConical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Creams & Products:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(Number(safeEco.productCost) || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <Scissors className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Stylist Pay for Time:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(Number(safeEco.laborCost) || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Shop Rent & Bills Share:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(Number(safeEco.overheadCost) || 0).toLocaleString('en-IN')}</span>
            </div>
            {safeEco.commissionPercent > 0 && (
              <div className="flex justify-between text-slate-400">
                <span className="flex items-center gap-1 truncate mr-2">
                  <Coins className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Stylist Commission ({safeEco.commissionPercent}%):</span>
                </span>
                <span className="font-mono tabular-nums text-slate-200 shrink-0">{curr}{Math.round(Number(safeEco.currentCommissionAmt) || 0).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-800 font-bold text-slate-100">
              <span>Total Minimum Cost to Salon:</span>
              <span
                className="font-mono text-white cursor-help"
                title={`Exact: ${curr}${(Number(safeEco.productCost) || 0).toFixed(2)} + ${curr}${(Number(safeEco.laborCost) || 0).toFixed(2)} + ${curr}${(Number(safeEco.overheadCost) || 0).toFixed(2)}${safeEco.commissionPercent > 0 ? ` + ${curr}${(Number(safeEco.currentCommissionAmt) || 0).toFixed(2)} commission` : ''} = ${curr}${(Number(safeEco.totalCurrentCost) || 0).toFixed(2)} (rounded to nearest ${curr})`}
              >
                {curr}{Math.round(Number(safeEco.totalCurrentCost) || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/60 leading-tight">
              * Individual item costs rounded to nearest rupee. Hover total for exact paise.
            </p>
          </div>
        )}
      </div>

      {/* Price & Action Area */}
      <div className="pt-2 mt-2 border-t border-slate-800/80 space-y-2.5">
        {/* Rates for Short, Long & Thick Hair */}
        {isVariable && onOpenHairLengthModal && (
          <button
            type="button"
            onClick={() => onOpenHairLengthModal(service)}
            className="w-full py-2 px-3 rounded-lg bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[40px]"
          >
            <Scissors className="w-3.5 h-3.5 text-gold-300" />
            <span>Short, Long & Thick Hair Rates</span>
          </button>
        )}

        {/* Card toolbar — organised: L2 Details + Edit (primary card tasks),
            L3 Share (ghost utility), L4 Delete (icon-only, always last).
            Tab order matches visual order; Delete never competes. */}
        <div className="action-group !gap-1.5 min-[380px]:!gap-2" role="toolbar" aria-label={`Actions for ${service.name}`}>
          <button
            type="button"
            onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
            className="action-secondary flex-1 !min-h-[44px] !py-2 !px-1.5 min-[380px]:!px-2 !text-[11px] min-[380px]:!text-xs"
            title="View detailed breakup"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Details</span>
          </button>

          {onEditService && (
            <button
              type="button"
              onClick={() => onEditService(service)}
              className="action-secondary flex-1 !min-h-[44px] !py-2 !px-1.5 min-[380px]:!px-2 !text-[11px] min-[380px]:!text-xs"
              title="Edit service timing & ingredients"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyPrice}
            className={`action-ghost !min-h-[44px] !py-2 !px-1.5 min-[380px]:!px-2 !text-[11px] min-[380px]:!text-xs ${
              copied ? '!text-emerald-300' : ''
            }`}
            title="Copy price to share with client on WhatsApp"
            aria-label={`Copy price for ${service.name}`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>

          {onDeleteService && (
            <button
              type="button"
              onClick={() => onDeleteService(service.id, service.name)}
              className="action-icon-danger"
              title="Delete service"
              aria-label={`Delete ${service.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default function SimpleModeView({
  salonData,
  analytics,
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
  onOpenHowItWorks,
  onNavigateToTab,
  onRequestQuote,
  hideEstimator = false,
  initialHealthFilter = 'all',
}) {
  const { salonInfo = {}, capacity = {}, services = [] } = salonData || {};
  const safeAnalytics = analytics || {};
  const curr = salonInfo.currency || '₹';
  // Chair count kept for future capacity hints (break-even pace already shows clients/day).
  const _totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));
  void _totalStations;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState(initialHealthFilter || 'all'); // 'all' | 'loss' | 'thin' | 'healthy'

  // Honor cross-tab navigation (e.g. Dashboard "Fix N prices now" → pre-filtered list).
  // Reset search/category/budget too so navigation never lands on an empty list.
  useEffect(() => {
    if (initialHealthFilter && ['all', 'loss', 'thin', 'healthy'].includes(initialHealthFilter)) {
      setSearchTerm('');
      setSelectedCategory('all');
      setPriceBand('all');
      setActiveHealthFilter(initialHealthFilter);
    }
  }, [initialHealthFilter]);

  // Badge taps from cards toggle (second tap returns to all).
  const handleBadgeFilter = (next) => {
    if (typeof next === 'string' && next.startsWith('toggle:')) {
      const target = next.slice(7);
      setActiveHealthFilter((prev) => (prev === target ? 'all' : target));
    } else {
      setActiveHealthFilter(next);
    }
  };
  // Desk lenses: client budget + sorting. Defaults keep the triage view.
  const [priceBand, setPriceBand] = useState('all'); // all | u200 | b200_500 | b500_1000 | o1000
  const [sortKey, setSortKey] = useState('triage'); // triage | profit | priceLow | quick
  const [showFixPreview, setShowFixPreview] = useState(false);
  // Session-only undo for 1-tap fixes (no storage change, just restores prices).
  const [lastFix, setLastFix] = useState(null); // { label, count, gain, snapshot: [{id, price}] }

  // Progressive rendering batch size for smooth performance on lower-spec hardware
  // Phones render fewer cards first (12 vs 24) for faster chair-side paint;
  // desktop batch is unchanged.
  const INITIAL_BATCH = 24;
  const MOBILE_INITIAL_BATCH = 12;
  const getInitialLimit = () =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? MOBILE_INITIAL_BATCH
      : INITIAL_BATCH;
  const [displayLimit, setDisplayLimit] = useState(getInitialLimit);

  // Keep batch size in sync on rotate/resize (phones ↔ desktop).
  useEffect(() => {
    const onResize = () => {
      setDisplayLimit((prev) => {
        const target = getInitialLimit();
        // Only grow on breakpoint cross to avoid yanking scroll while browsing.
        return prev < target ? target : prev;
      });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Evaluate services economics + smart suggestion — never let one corrupt service crash the whole menu.
  const evaluatedServices = useMemo(() => {
    return (services || []).map((s) => {
      try {
        const eco = calculateServiceEconomics(s, salonData);
        let sug = null;
        try {
          sug = calculatePriceSuggestion(s, salonData, eco);
        } catch {
          sug = null;
        }
        return {
          ...s,
          eco,
          sug,
        };
      } catch {
        return {
          ...s,
          eco: {
            healthStatus: 'unknown',
            currentNetProfit: 0,
            currentNetMarginPercent: 0,
            recommendedPrice: Number(s?.currentMenuPrice) || 0,
            baseCost: 0,
            productCost: 0,
            laborCost: 0,
            overheadCost: 0,
            assignedStaffName: 'Salon Team',
          },
          sug: null,
        };
      }
    });
  }, [services, salonData]);

  // Counts — unknown-status services are excluded from health buckets but still counted in totals.
  const lossCount = useMemo(() => evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss').length, [evaluatedServices]);
  const thinCount = useMemo(() => evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin').length, [evaluatedServices]);
  const healthyCount = useMemo(() => evaluatedServices.filter((s) => s.eco?.healthStatus === 'healthy').length, [evaluatedServices]);

  // Categories (null-safe: services may be null from corrupt storage)
  const categories = useMemo(() => {
    const cats = new Set((services || []).map((s) => s?.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [services]);

  // Reset pagination limit when filters change
  useEffect(() => {
    setDisplayLimit(getInitialLimit());
  }, [searchTerm, selectedCategory, activeHealthFilter, priceBand, sortKey]);

  // Price-band matcher (client-budget language, parsed on menu price)
  const inPriceBand = (price) => {
    const p = Number(price) || 0;
    if (priceBand === 'u200') return p < 200;
    if (priceBand === 'b200_500') return p >= 200 && p <= 500;
    if (priceBand === 'b500_1000') return p > 500 && p <= 1000;
    if (priceBand === 'o1000') return p > 1000;
    return true;
  };

  // Filtered + sorted for the desk. Default triage: losing first.
  const healthRank = (s) => (s.eco?.healthStatus === 'loss' ? 0 : s.eco?.healthStatus === 'low-margin' ? 1 : s.eco?.healthStatus === 'healthy' ? 2 : 3);
  const sortServices = (list) => {
    const arr = [...list];
    if (sortKey === 'profit') return arr.sort((a, b) => (Number(b.eco?.currentNetProfit) || 0) - (Number(a.eco?.currentNetProfit) || 0));
    if (sortKey === 'priceLow') return arr.sort((a, b) => (Number(a.currentMenuPrice) || 0) - (Number(b.currentMenuPrice) || 0));
    if (sortKey === 'quick') return arr.sort((a, b) => (Number(a.durationMinutes) || 0) - (Number(b.durationMinutes) || 0));
    return arr.sort((a, b) => healthRank(a) - healthRank(b) || (Number(b.eco?.currentNetProfit) || 0) - (Number(a.eco?.currentNetProfit) || 0) || String(a.name || '').localeCompare(String(b.name || '')));
  };
  const filteredServices = useMemo(() => {
    const list = evaluatedServices.filter((s) => {
      if (activeHealthFilter === 'loss' && s.eco?.healthStatus !== 'loss') return false;
      if (activeHealthFilter === 'thin' && s.eco?.healthStatus !== 'low-margin') return false;
      if (activeHealthFilter === 'healthy' && s.eco?.healthStatus !== 'healthy') return false;
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (!inPriceBand(s.currentMenuPrice)) return false;
      if (searchTerm) {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return true;
        // Desk search: name, category, stylist always; price/time only when digits typed.
        // (Prevents "facial" matching every price via empty-string includes.)
        const digits = query.replace(/[^0-9]/g, '');
        const textHit =
          String(s.name || '').toLowerCase().includes(query) ||
          (s.category || '').toLowerCase().includes(query) ||
          (s.eco?.assignedStaffName || '').toLowerCase().includes(query);
        if (textHit) return true;
        if (digits) {
          if (String(s.currentMenuPrice).includes(digits)) return true;
          if (`${s.durationMinutes}`.includes(digits)) return true;
        }
        return false;
      }
      return true;
    });
    return sortServices(list);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evaluatedServices, activeHealthFilter, selectedCategory, searchTerm, priceBand, sortKey]);

  // Plain-English headline numbers for the owner (no per-minute jargon)
  const avgKeepPerService = useMemo(() => {
    if (evaluatedServices.length === 0) return 0;
    const total = evaluatedServices.reduce((sum, s) => sum + (Number(s.eco?.currentNetProfit) || 0), 0);
    return Math.round(total / evaluatedServices.length);
  }, [evaluatedServices]);

  // Rupee impact: what one sale of every losing service costs, and a
  // month at ~4 bookings each. This is what makes the owner tap Fix.
  // Labelled as an estimate (assumes ~4 bookings per service per month).
  const leakOnce = useMemo(() => {
    return Math.round(evaluatedServices.reduce((sum, s) => {
      if (s.eco?.healthStatus !== 'loss') return sum;
      return sum + Math.max(0, (Number(s.eco?.totalCurrentCost) || 0) - (Number(s.eco?.currentNetRevenue ?? s.currentMenuPrice) || 0));
    }, 0));
  }, [evaluatedServices]);
  const leakMonth = leakOnce * 4;

  // Daily bills translator: fixed commitment per working day.
  const dailyBills = useMemo(() => {
    const fixed = Number(analytics?.totalFixedMonthlyCommitment) || 0;
    const days = Number(capacity?.workingDaysPerMonth) || 26;
    return Math.round(fixed / Math.max(1, days));
  }, [analytics, capacity]);
  const dailyOverhead = useMemo(() => Math.round(Number(analytics?.dailyOverheadCost) || 0), [analytics]);
  const dailyBreakEvenSales = useMemo(() => {
    return Number(analytics?.breakEvenRevenuePerDay) || (dailyBills > 0 ? Math.round(dailyBills / 0.75) : 0);
  }, [analytics, dailyBills]);
  const clientsPerStation = useMemo(() => {
    const perDay = Number(analytics?.breakEvenServicesPerDay);
    if (!Number.isFinite(perDay) || _totalStations <= 0) return '0.0';
    const v = perDay / _totalStations;
    return Number.isFinite(v) ? v.toFixed(1) : '0.0';
  }, [analytics, _totalStations]);

  // Shop health bar + per-category loss dots for the category pills.
  const healthyPct = useMemo(() => {
    const total = Math.max(1, evaluatedServices.length);
    return Math.round((healthyCount / total) * 100);
  }, [evaluatedServices, healthyCount]);
  const categoryStats = useMemo(() => {
    const map = {};
    evaluatedServices.forEach((s) => {
      const cat = s.category || 'General';
      if (!map[cat]) map[cat] = { total: 0, loss: 0 };
      map[cat].total += 1;
      if (s.eco?.healthStatus === 'loss') map[cat].loss += 1;
    });
    return map;
  }, [evaluatedServices]);

  // 1-tap fixes with session undo: snapshot prices first, then delegate
  // to the App handlers (single source of truth stays in App.jsx).
  const snapshotPrices = (ids) => {
    const byId = new Map(services.map((s) => [s.id, s.currentMenuPrice]));
    return ids.map((id) => ({ id, price: byId.get(id) }));
  };
  const fixTargets = useMemo(() => {
    const loss = evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss' && Number.isFinite(Number(s.eco?.recommendedPrice)));
    const thin = evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin' && Number.isFinite(Number(s.eco?.recommendedPrice)));
    return { loss, thin };
  }, [evaluatedServices]);
  const gainOf = (list) => Math.round(list.reduce((sum, s) => sum + Math.max(0, (Number(s.eco?.recommendedPrice) || 0) - (Number(s.currentMenuPrice) || 0)), 0));
  const handleFixLoss = () => {
    const list = fixTargets.loss;
    if (list.length === 0) return;
    setLastFix({ label: 'loss', count: list.length, gain: gainOf(list), snapshot: snapshotPrices(list.map((s) => s.id)) });
    setShowFixPreview(false);
    onApplyAllRecommendedPrices && onApplyAllRecommendedPrices();
  };
  const handleFixThin = () => {
    const list = fixTargets.thin;
    if (list.length === 0) return;
    setLastFix({ label: 'thin', count: list.length, gain: gainOf(list), snapshot: snapshotPrices(list.map((s) => s.id)) });
    setShowFixPreview(false);
    onApplyThinRecommendedPrices && onApplyThinRecommendedPrices();
  };
  const handleFixAll = () => {
    const list = [...fixTargets.loss, ...fixTargets.thin];
    if (list.length === 0) return;
    setLastFix({ label: 'all', count: list.length, gain: gainOf(list), snapshot: snapshotPrices(list.map((s) => s.id)) });
    setShowFixPreview(false);
    onApplyAllBelowTargetPrices && onApplyAllBelowTargetPrices();
  };
  const handleUndoFix = () => {
    if (!lastFix) return;
    lastFix.snapshot.forEach(({ id, price }) => {
      if (price !== undefined && price !== null) onUpdateServicePrice(id, price);
    });
    setLastFix(null);
  };
  // Preview: top 8 underpriced services by money left on the table.
  const fixPreviewList = useMemo(() => {
    const list = [...fixTargets.loss, ...fixTargets.thin];
    return [...list]
      .sort((a, b) => ((Number(b.eco?.recommendedPrice) || 0) - (Number(b.currentMenuPrice) || 0)) - ((Number(a.eco?.recommendedPrice) || 0) - (Number(a.currentMenuPrice) || 0)))
      .slice(0, 8);
  }, [fixTargets]);
  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setActiveHealthFilter('all');
    setPriceBand('all');
    setSortKey('triage');
  };

  // Progressive visible slice to minimize DOM nodes and paint time on low-spec PCs
  const visibleServices = useMemo(() => {
    return filteredServices.slice(0, displayLimit);
  }, [filteredServices, displayLimit]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Owner headline — clean status at a glance */}
      <div className="mobile-hero-tight bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-500/25 text-xs font-semibold">
              <span>🌿 Everyday Simple Mode</span>
              <span className="text-slate-600">•</span>
              <span className="font-normal">Zero jargon</span>
            </div>
            <h1 className="font-display text-2xl sm:text-[1.7rem] font-semibold text-white leading-tight">
              Namaste, <span className="text-gradient-gold">{salonInfo.stylistName || 'Paresh Sharma'}</span> 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {lossCount > 0 ? (
                <>You have <strong className="text-rose-300">{lossCount} service{lossCount === 1 ? '' : 's'} selling below cost</strong>{thinCount > 0 ? <> and {thinCount} with thin margin</> : null}. Update them to safe prices below.</>
              ) : thinCount > 0 ? (
                <>All services cover costs. <strong className="text-amber-300">{thinCount} service{thinCount === 1 ? '' : 's'} have thin margins</strong> — adjust when ready.</>
              ) : (
                <><span className="text-emerald-300 font-semibold">All {healthyCount} services are healthy.</span> Every price covers products, stylist pay, and rent share.</>
              )}
            </p>
            {/* Hero answer: the one number that matters, glanceable from 2m */}
            <div className="flex items-end gap-3 mt-3" aria-live="polite">
              <span className={`kpi-hero-sm ${lossCount > 0 ? 'text-rose-300' : thinCount > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                {lossCount > 0 ? lossCount : thinCount > 0 ? thinCount : healthyCount}
              </span>
              <span className="kpi-sub !mt-0 pb-1.5">
                {lossCount > 0
                  ? <>selling below cost{leakMonth > 0 ? <> · ~{curr}{leakMonth.toLocaleString('en-IN')}/mo leaking</> : null}</>
                  : thinCount > 0
                    ? <>thin margins · fix when ready</>
                    : <>prices healthy · nothing to fix</>}
              </span>
            </div>
          </div>

          <button
            onClick={onOpenHowItWorks}
            className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition w-full md:w-auto min-h-[42px]"
          >
            <HelpCircle className="w-4 h-4 text-slate-300 shrink-0" />
            <span>How Pricing Works</span>
          </button>
        </div>

        {/* 3 Core Numbers for the Owner */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80 relative z-10">
          <div className="bg-[#100e0c] p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Average Take-Home</span>
            <div className={`text-lg sm:text-2xl lg:text-3xl font-black mt-1 font-mono tracking-tight ${avgKeepPerService < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {avgKeepPerService < 0 ? `-${curr}${Math.abs(avgKeepPerService).toLocaleString('en-IN')}` : `${curr}${avgKeepPerService.toLocaleString('en-IN')}`}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">profit you keep per service · catalog average (not sales-weighted)</span>
          </div>

          <div
            className="bg-[#100e0c] p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80"
            title={`Break-even target: Shop bills ${curr}${dailyOverhead}/day + Staff base pay ${curr}${Math.max(0, dailyBills - dailyOverhead)}/day = ${curr}${dailyBills}/day total fixed costs.`}
          >
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Daily Target</span>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              <span className="text-lg sm:text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
                ~{Number.isFinite(Number(analytics?.breakEvenServicesPerDay)) ? analytics.breakEvenServicesPerDay : 0}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                ~{Number.isFinite(Number(clientsPerStation)) ? clientsPerStation : 0}/chair
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-emerald-400 font-medium mt-1.5 block truncate">
              ≈ {curr}{dailyBreakEvenSales.toLocaleString('en-IN')}/day in sales
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-400 block truncate mt-0.5">
              covers {curr}{dailyBills.toLocaleString('en-IN')}/day fixed commitments
            </span>
          </div>

          <div
            className="bg-[#100e0c] p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80"
            title={`Monthly shop overheads: rent, power, laundry, WiFi & upkeep (${curr}${dailyOverhead}/day).`}
          >
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Shop Rent &amp; Bills Share</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-black text-white mt-1 font-mono tracking-tight">
              {curr}{(Number.isFinite(Number(analytics?.monthlyOverheads)) ? Number(analytics.monthlyOverheads) : 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block truncate">rent, power &amp; supplies</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 block truncate">≈ {curr}{dailyOverhead.toLocaleString('en-IN')}/day</span>
          </div>
        </div>

        {/* Health dots double as filters */}
        <div className="flex items-center gap-2 mt-4 flex-wrap font-mono font-bold text-xs sm:text-sm relative z-10">
          <span className="text-[11px] text-slate-400 font-sans font-medium mr-1">Menu status:</span>
          <button
            type="button"
            onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
            className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-rose-200 font-bold flex items-center gap-1.5 ${
              activeHealthFilter === 'loss'
                ? 'bg-rose-500/25 border-rose-500/60 ring-1 ring-rose-500/40'
                : 'border-transparent hover:bg-rose-500/15'
            }`}
            title="Show only below-cost services"
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" /> {lossCount} losing
          </button>
          <button
            type="button"
            onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
            className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-amber-200 font-bold flex items-center gap-1.5 ${
              activeHealthFilter === 'thin'
                ? 'bg-amber-500/25 border-amber-500/60 ring-1 ring-amber-500/40'
                : 'border-transparent hover:bg-amber-500/15'
            }`}
            title="Show only thin margin services"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" /> {thinCount} thin
          </button>
          <button
            type="button"
            onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
            className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-emerald-200 font-bold flex items-center gap-1.5 ${
              activeHealthFilter === 'healthy'
                ? 'bg-emerald-500/25 border-emerald-500/60 ring-1 ring-emerald-500/40'
                : 'border-transparent hover:bg-emerald-500/15'
            }`}
            title="Show only healthy services"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" /> {healthyCount} healthy
          </button>
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-sans font-normal ml-1">
            {lossCount === 0 && thinCount === 0 ? 'All services profitable' : `${lossCount + thinCount} need price adjustments`}
          </span>
        </div>

        {/* Shop health bar — widths normalized so rounding never overflows 100% */}
        <div className="mt-3 flex items-center gap-2 relative z-10" role="img" aria-label={`${healthyPct}% of services profitable, ${thinCount} thin, ${lossCount} losing`}>
          <div className="h-1.5 flex-1 rounded-full bg-white/[0.08] overflow-hidden flex">
            {(() => {
              const total = Math.max(1, evaluatedServices.length);
              const h = Math.floor((healthyCount / total) * 100);
              const t = Math.floor((thinCount / total) * 100);
              const l = Math.max(0, 100 - h - t);
              return (
                <>
                  <div className="h-full bg-emerald-400/90 transition-all progress-animated" style={{ width: `${h}%` }} />
                  <div className="h-full bg-amber-400/90 progress-animated" style={{ width: `${t}%`, animationDelay: '120ms' }} />
                  <div className="h-full bg-rose-500/90 progress-animated" style={{ width: `${l}%`, animationDelay: '220ms' }} />
                </>
              );
            })()}
          </div>
          <span className="text-[10px] font-bold text-slate-300 tabular-nums shrink-0">{healthyPct}% safe</span>
        </div>
      </div>

      {/* 2. Fix Card — the tab hero action: underpriced count + dominant fix */}
      {(lossCount > 0 || thinCount > 0) ? (
        <div className={`pro-card anchor-card rounded-2xl p-4 sm:p-5 shadow-lg gap-4 ${lossCount > 0 ? 'pro-accent-danger' : 'pro-accent-warning'}`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl border shrink-0 ${lossCount > 0 ? 'bg-rose-500/15 text-rose-300 border-rose-500/25' : 'bg-amber-500/15 text-amber-300 border-amber-500/25'}`}>
              {lossCount > 0 ? <AlertOctagon className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {lossCount > 0 && thinCount > 0
                  ? `Fix ${lossCount + thinCount} underpriced services`
                  : lossCount > 0
                    ? `${lossCount} service${lossCount === 1 ? '' : 's'} selling below salon cost`
                    : `${thinCount} service${thinCount === 1 ? '' : 's'} have thin margins`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {lossCount > 0 && thinCount > 0
                  ? `Raise ${lossCount} losing and ${thinCount} thin services to recommended prices protecting your ${salonInfo.defaultTargetMargin || 35}% profit margin.`
                  : lossCount > 0
                    ? 'Current prices do not cover product creams, stylist floor time, and rent share.'
                    : `Current prices cover base costs but leave less than your desired ${salonInfo.defaultTargetMargin || 35}% profit.`}
              </p>
              {lossCount > 0 && leakOnce > 0 && (
                <p className="text-xs text-rose-300 font-semibold">
                  Selling these {lossCount} services loses {curr}{leakOnce.toLocaleString('en-IN')} combined (~{curr}{leakMonth.toLocaleString('en-IN')}/month at 4 bookings each).
                </p>
              )}
            </div>
          </div>

          {/* Fix actions — hierarchy: L1 Fix (money action, always first on mobile),
              L3 View (ghost, review-only). Order puts revenue first, scanning second. */}
          <div className="action-group flex-col sm:flex-row !items-stretch sm:!items-center shrink-0 w-full sm:w-auto" role="toolbar" aria-label="Fix underpriced services">
            {lossCount > 0 && thinCount > 0 && onApplyAllBelowTargetPrices ? (
              <button
                onClick={handleFixAll}
                className="action-primary btn-dominant order-first w-full sm:w-auto"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Fix All {lossCount + thinCount} Prices</span>
              </button>
            ) : lossCount > 0 ? (
              <button
                onClick={handleFixLoss}
                className="action-primary btn-dominant order-first w-full sm:w-auto"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Fix Below-Cost Services</span>
              </button>
            ) : (
              <button
                onClick={handleFixThin}
                className="action-primary btn-dominant order-first w-full sm:w-auto"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Update Thin Margins</span>
              </button>
            )}
            <button
              onClick={() => setActiveHealthFilter(lossCount > 0 ? (activeHealthFilter === 'loss' ? 'all' : 'loss') : (activeHealthFilter === 'thin' ? 'all' : 'thin'))}
              className="action-ghost order-last w-full sm:w-auto"
            >
              {lossCount > 0
                ? (activeHealthFilter === 'loss' ? 'Show All Services' : `View ${lossCount} Losing`)
                : (activeHealthFilter === 'thin' ? 'Show All Services' : `View ${thinCount} Thin`)}
            </button>
          </div>
          </div>

          {/* Trust preview: which prices move, before you tap */}
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowFixPreview((v) => !v)}
              aria-expanded={showFixPreview}
              className="w-full py-2 px-3 rounded-lg bg-[#100e0c] hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition flex items-center justify-between cursor-pointer min-h-[38px]"
            >
              <span>{showFixPreview ? 'Hide price changes' : `See which prices will change (${fixPreviewList.length}${(lossCount + thinCount) > fixPreviewList.length ? ` of ${lossCount + thinCount}` : ''})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showFixPreview ? 'rotate-180' : ''}`} />
            </button>
            {showFixPreview && (
              <ul className="mt-2 space-y-1.5 text-xs">
                {fixPreviewList.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 bg-[#100e0c] border border-slate-800/80 rounded-lg px-3 py-2">
                    <span className="text-slate-200 truncate">{s.name}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      <span className="text-slate-400">{curr}{s.currentMenuPrice}</span>
                      <span className="text-slate-500 mx-1.5">→</span>
                      <span className="text-emerald-300 font-bold">{curr}{s.eco.recommendedPrice}</span>
                    </span>
                  </li>
                ))}
                {(lossCount + thinCount) > fixPreviewList.length && (
                  <li className="text-[11px] text-slate-500 text-center pt-1">+ {(lossCount + thinCount) - fixPreviewList.length} more change the same way</li>
                )}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="pro-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-emerald-500/30">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">All prices are safe 🎉</h3>
              <p className="text-xs sm:text-sm text-slate-300">Every service covers its costs and keeps your profit. Share the rate card with clients.</p>
            </div>
          </div>
          <button
            onClick={() => onNavigateToTab('menucard')}
            className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 min-h-[44px] w-full sm:w-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Print Rate Card</span>
          </button>
        </div>
      )}

      {/* Undo bar — session safety net after any 1-tap fix (stays even at 100% healthy so staff can reverse) */}
      {lastFix && (
        <div className="pro-card rounded-xl px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-emerald-500/30">
          <p className="text-xs text-slate-300">
            <span className="text-emerald-300 font-bold">Fixed {lastFix.count} price{lastFix.count === 1 ? '' : 's'}</span>
            {lastFix.gain > 0 && <> — about {curr}{lastFix.gain.toLocaleString('en-IN')} profit protected</>}. Changed your mind?
          </p>
          <button
            type="button"
            onClick={handleUndoFix}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition flex items-center gap-1.5 min-h-[40px] shrink-0 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo last fix</span>
          </button>
        </div>
      )}

      {/* 3. Quick 10-Second Quote — single entry point. The overlay Quote in the
          top bar / bottom bar is the SAME tool: this inline card is for desk
          use, the overlay is for chair-side. No duplicate "Floating Quote"
          button — one Quote action lives in the Live Menu toolbar below. */}
      {!hideEstimator && (
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>⚡ Quick Price Quote</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/[0.05] text-slate-400 border border-white/[0.08]">
              desk version
            </span>
          </h2>
          <span className="text-[11px] text-slate-500 hidden sm:block">
            Chair-side? Use Quote in the top bar — same prices.
          </span>
        </div>
        <QuickPriceEstimator salonData={salonData} />
      </div>
      )}

      {/* 4. Service Price Checker & Menu */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="h-kicker"><span className="h-kicker__index">02</span> Service menu<span className="h-kicker__count">{filteredServices.length} items</span></p>
            <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <span>🏷️ Live Menu &amp; Rates</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono font-bold">
                {filteredServices.length} items
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeHealthFilter === 'all' && !searchTerm && selectedCategory === 'all' && priceBand === 'all'
                ? 'Losing services appear first for quick review. Tap any card for cost breakup.'
                : 'Tap any card to adjust its menu price. Recommended price covers all costs and target profit.'}
            </p>
          </div>

          {/* Live Menu toolbar — hierarchy: L2 Add + Print (side-by-side),
              L3 Quote (ghost, same tool as top bar). Divider separates
              creation/output from utility so staff scan in one pass. */}
          <div className="action-group w-full sm:w-auto" role="toolbar" aria-label="Live menu actions">
            {onAddNewService && (
              <button
                onClick={onAddNewService}
                className="action-secondary flex-1 sm:flex-none"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            )}
            <button
              onClick={() => onNavigateToTab('menucard')}
              className="action-secondary flex-1 sm:flex-none"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span>Print Rate Card</span>
            </button>
            {onRequestQuote && (
              <>
                <span className="action-group__divider hidden sm:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="action-ghost flex-1 sm:flex-none"
                  title="Open chair-side Quote overlay (same prices)"
                >
                  <Zap className="w-4 h-4" />
                  <span>Quote</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Search, Filter Pills & Categories */}
        <div className="space-y-3">
          <div className="mobile-sticky-tools flex flex-col sm:flex-row items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by service, stylist, price, or time..."
                aria-label="Search services by name, stylist, price or time"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                enterKeyHint="search"
                inputMode="search"
                autoComplete="off"
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 transition-colors min-h-[48px]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 min-w-[32px] min-h-[32px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Health Chips — L3 filters, single-select. Active = filled dot + ring.
                Ghost weight so they never compete with the Fix primary above. */}
            <div className="mobile-snap-row action-group !gap-1.5 shrink-0 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 touch-scroll scrollbar-none" role="group" aria-label="Filter services by health">
              <button
                onClick={() => setActiveHealthFilter('all')}
                aria-pressed={activeHealthFilter === 'all'}
                className={`action-ghost flex-1 sm:flex-none whitespace-nowrap ${activeHealthFilter === 'all' ? 'is-active' : ''}`}
              >
                All ({evaluatedServices.length})
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
                aria-pressed={activeHealthFilter === 'loss'}
                className={`action-ghost flex-1 sm:flex-none whitespace-nowrap ${activeHealthFilter === 'loss' ? 'is-active !text-rose-200 !border-rose-500/50 !bg-rose-500/20' : ''}`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span>Loss ({lossCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
                aria-pressed={activeHealthFilter === 'thin'}
                className={`action-ghost flex-1 sm:flex-none whitespace-nowrap ${activeHealthFilter === 'thin' ? 'is-active !text-amber-200 !border-amber-500/50 !bg-amber-500/20' : ''}`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span>Thin ({thinCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
                aria-pressed={activeHealthFilter === 'healthy'}
                className={`action-ghost flex-1 sm:flex-none whitespace-nowrap ${activeHealthFilter === 'healthy' ? 'is-active !text-emerald-200 !border-emerald-500/50 !bg-emerald-500/20' : ''}`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span>Healthy ({healthyCount})</span>
              </button>
            </div>
          </div>

          {/* Quick Guidance & Length Tools for Everyday Salon Owners */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {onOpenHairLengthModal && (
              <button
                type="button"
                onClick={() => onOpenHairLengthModal(null)}
                className="px-3 py-1.5 rounded-xl bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
              >
                <Scissors className="w-3.5 h-3.5 text-gold-300" />
                <span>Hair Length & Thickness Rates</span>
              </button>
            )}
          </div>

          {/* Budget + sort row — how clients actually ask */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 touch-scroll scrollbar-none -mx-1 px-1">
            {[
              { id: 'all', label: 'Any price' },
              { id: 'u200', label: `Under ${curr}200` },
              { id: 'b200_500', label: `${curr}200–500` },
              { id: 'b500_1000', label: `${curr}500–1000` },
              { id: 'o1000', label: `${curr}1000+` },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setPriceBand(b.id)}
                aria-pressed={priceBand === b.id}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition border min-h-[36px] ${
                  priceBand === b.id
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            ))}
            <span className="w-px h-5 bg-slate-800 mx-1 shrink-0" aria-hidden="true" />
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold shrink-0 pl-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sort:</span>
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
                aria-label="Sort services"
                className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-slate-100 font-bold focus:outline-none focus:border-gold-500 min-h-[36px] cursor-pointer"
              >
                <option value="triage">Losing first (recommended)</option>
                <option value="profit">Biggest profit first</option>
                <option value="priceLow">Lowest price first</option>
                <option value="quick">Quickest first</option>
              </select>
            </label>
          </div>

          {/* Categories Horizontal Scroll with counts + loss dots */}
          <div className="mobile-snap-row flex items-center gap-1.5 overflow-x-auto pb-1.5 touch-scroll scrollbar-none -mx-1 px-1">
            {categories.map((cat) => {
              const stat = cat === 'all' ? null : categoryStats[cat];
              return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 active:scale-95 ${
                  selectedCategory === cat
                    ? 'bg-gold-500 text-[#1a1408] font-bold'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {stat && stat.loss > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
                )}
                <span>{cat === 'all' ? 'All Categories' : cat}</span>
                {stat && stat.loss > 0 && <span className="sr-only">({stat.loss} losing)</span>}
                <span className={`text-[10px] font-mono ${selectedCategory === cat ? 'text-gold-100' : 'text-slate-500'}`}>
                  {cat === 'all' ? evaluatedServices.length : (stat ? stat.total : '')}
                </span>
              </button>
              );
            })}
          </div>
        </div>

        {/* Results line */}
        <p className="text-[11px] text-slate-500" aria-live="polite">
          Showing <strong className="text-slate-200">{visibleServices.length}</strong> of <strong className="text-slate-200">{filteredServices.length}</strong>
          {sortKey === 'triage' && activeHealthFilter === 'all' ? ' • losing first' : ''}
          {priceBand !== 'all' ? ' • budget applied' : ''}
          {selectedCategory !== 'all' ? ` • ${selectedCategory}` : ''}
        </p>

        {/* Friendly Visual Cards Grid — stable key preserves scroll/focus across keystrokes */}
        <div key="live-menu-grid" className="mobile-service-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full py-14 text-center text-slate-400 bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
              <p className="font-semibold text-sm text-slate-200">No services match — try a wider budget or word.</p>
              <p className="text-xs text-slate-400 mt-1">Example: clear the price filter, or search "facial", "500", or "30". Custom work? Quote it in 10 seconds.</p>
              <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                <button
                  onClick={resetAllFilters}
                  className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition min-h-[40px]"
                >
                  Reset all filters
                </button>
                {onRequestQuote && (
                  <button
                    onClick={onRequestQuote}
                    className="px-4 py-2 bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs font-bold rounded-xl transition min-h-[40px] flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Quote custom price</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            visibleServices.map((service) => (
              <SimpleServiceCard
                key={service.id}
                service={service}
                curr={curr}
                onUpdateServicePrice={onUpdateServicePrice}
                onSelectServiceDetail={onSelectServiceDetail}
                onEditService={onEditService}
                onDeleteService={onDeleteService}
                onFilterStatus={handleBadgeFilter}
                onOpenHairLengthModal={onOpenHairLengthModal}
              />
            ))
          )}
        </div>

        {/* Progressive Loading Controls for low-spec devices */}
        {filteredServices.length > displayLimit && (
          <div className="mobile-stack-cta flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-800/80">
            <span className="text-xs text-slate-400 font-medium">
              Showing <strong className="text-white font-bold">{visibleServices.length}</strong> of{' '}
              <strong className="text-white font-bold">{filteredServices.length}</strong> services
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDisplayLimit((prev) => prev + INITIAL_BATCH)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Load Next {Math.min(INITIAL_BATCH, filteredServices.length - displayLimit)} Services
              </button>
              <button
                type="button"
                onClick={() => setDisplayLimit(filteredServices.length)}
                className="px-4 py-2 bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/25 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Show All ({filteredServices.length})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
