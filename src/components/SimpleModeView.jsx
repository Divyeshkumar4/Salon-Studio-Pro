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
import { calculateServiceEconomics, isHairVariableService } from '../utils/pricingCalculations';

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
  const isLoss = eco.healthStatus === 'loss';
  const isLow = eco.healthStatus === 'low-margin';
  const isVariable = isHairVariableService(service);
  // Salon-floor rule: losses auto-open the cost breakup so staff see WHY
  // in one tap. Healthy services stay collapsed to keep the menu scannable.
  const [showCosts, setShowCosts] = useState(isLoss);
  const [copied, setCopied] = useState(false);
  // Rupee-per-minute you keep — the fastest way to compare two services.
  const perMinKeep = service.durationMinutes > 0 ? eco.currentNetProfit / service.durationMinutes : 0;

  const handleCopyPrice = async () => {
    const text = `${service.name} — ${curr}${service.currentMenuPrice} (${service.durationMinutes} mins) at Shiv Unisex Salon`;
    try {
      if (navigator?.clipboard?.writeText) await navigator.clipboard.writeText(text);
    } catch (e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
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
                <span className="text-[10px] font-semibold text-indigo-200 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/25">
                  Length Tiers*
                </span>
              )}
            </div>
            <h3
              className="font-semibold text-[15px] min-[380px]:text-base text-white mt-2 cursor-pointer hover:text-indigo-200 transition flex items-start gap-1.5 group break-words"
              onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
              title="Click to view full breakdown"
            >
              <span className="break-words leading-snug line-clamp-2 min-w-0 flex-1">{service.name}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-300 transition shrink-0 mt-0.5" />
            </h3>
          </div>

          {/* Status Badge */}
          <button
            type="button"
            onClick={() => onFilterStatus && onFilterStatus(isLoss ? 'loss' : isLow ? 'thin' : 'healthy')}
            className="shrink-0 cursor-pointer"
            title={`Show only ${isLoss ? 'services losing money' : isLow ? 'thin profit services' : 'healthy services'}`}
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
            <span>{service.durationMinutes} mins chair time</span>
          </div>
          <span>•</span>
          <span className="truncate max-w-[110px] min-[380px]:max-w-[140px]">{eco.assignedStaffName}</span>
        </div>

        {/* Price row FIRST — desk staff decide in 3 seconds */}
        <div className="mobile-price-stack flex items-center justify-between gap-2 mt-3.5 pb-3 border-b border-slate-800/80">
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

          <div className="text-right">
            <span className="text-[11px] text-slate-400 font-semibold block">
              Safe Price:
            </span>
            <div className="text-lg sm:text-xl font-black text-white font-mono tabular-nums mt-0.5">
              {curr}{Number(eco.recommendedPrice).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-slate-500 block">covers all costs + profit</span>
          </div>
        </div>

        {/* Outcome banner — plain verdict in one line */}
        <div
          className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium mt-3 ${
            isLoss
              ? 'bg-rose-950/50 text-rose-300 border border-rose-600/30'
              : isLow
              ? 'bg-amber-950/40 text-amber-300 border border-amber-600/30'
              : 'bg-slate-950/80 text-slate-300 border border-slate-800'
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
              ? `-${curr}${Math.abs(eco.currentNetProfit).toFixed(0)}`
              : isLow
              ? `+${curr}${eco.currentNetProfit.toFixed(0)} (${eco.currentNetMarginPercent.toFixed(0)}% thin)`
              : `+${curr}${eco.currentNetProfit.toFixed(0)} (${eco.currentNetMarginPercent.toFixed(0)}%)`}
          </strong>
        </div>
        {!isLoss && (
          <p className="text-[11px] text-slate-500 mt-1.5">
            ≈ {curr}{perMinKeep > 0 && perMinKeep < 1 ? perMinKeep.toFixed(2) : Math.max(0, perMinKeep).toFixed(0)}/min you keep in {service.durationMinutes} mins chair time
          </p>
        )}

        {/* Single-Click Fix Button */}
        {service.currentMenuPrice !== eco.recommendedPrice && (
          <button
            onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
            className={`w-full mt-2.5 py-2.5 text-white font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[40px] cursor-pointer ${
              isLoss
                ? 'bg-rose-600 hover:bg-rose-500'
                : isLow
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Update Price to {curr}{eco.recommendedPrice}</span>
          </button>
        )}

        {/* Collapsible cost breakup — hidden by default to keep menu scannable */}
        <button
          type="button"
          onClick={() => setShowCosts((v) => !v)}
          aria-expanded={showCosts}
          className="w-full mt-2.5 py-2 px-3 rounded-lg bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition flex items-center justify-between cursor-pointer min-h-[38px]"
        >
          <span>{showCosts ? 'Hide cost breakup' : 'See why this price?'}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showCosts ? 'rotate-180' : ''}`} />
        </button>

        {showCosts && (
          <div className="pro-panel p-3.5 mt-2 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <FlaskConical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Creams & Products:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(eco.productCost).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <Scissors className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Stylist Pay for Time:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(eco.laborCost).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate mr-2">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Shop Rent & Bills Share:</span>
              </span>
              <span className="font-mono tabular-nums text-slate-100 shrink-0">{curr}{Math.round(eco.overheadCost).toLocaleString('en-IN')}</span>
            </div>
            {eco.commissionPercent > 0 && (
              <div className="flex justify-between text-slate-400">
                <span className="flex items-center gap-1 truncate mr-2">
                  <Coins className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Stylist Commission ({eco.commissionPercent}%):</span>
                </span>
                <span className="font-mono tabular-nums text-slate-200 shrink-0">{curr}{Math.round(eco.currentCommissionAmt).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-800 font-bold text-slate-100">
              <span>Total Minimum Cost to Salon:</span>
              <span
                className="font-mono text-white cursor-help"
                title={`Exact: ${curr}${eco.productCost.toFixed(2)} + ${curr}${eco.laborCost.toFixed(2)} + ${curr}${eco.overheadCost.toFixed(2)}${eco.commissionPercent > 0 ? ` + ${curr}${eco.currentCommissionAmt.toFixed(2)} comm` : ''} = ${curr}${eco.totalCurrentCost.toFixed(2)} (rounded to nearest ${curr})`}
              >
                {curr}{Math.round(eco.totalCurrentCost).toLocaleString('en-IN')}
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
            className="w-full py-2 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 border border-indigo-500/25 text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[40px]"
          >
            <Scissors className="w-3.5 h-3.5 text-indigo-300" />
            <span>Short, Long & Thick Hair Rates</span>
          </button>
        )}

        {/* Quiet secondary toolbar: Copy price, Details, Edit, Delete.
            Tightened on 320px phones so 4 actions fit one row. */}
        <div className="flex items-center gap-1.5 min-[380px]:gap-2">
          <button
            type="button"
            onClick={handleCopyPrice}
            className={`py-2 px-1.5 min-[380px]:px-2 rounded-lg text-[11px] min-[380px]:text-xs font-medium transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer border ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white border-transparent'
            }`}
            title="Copy price to share with client on WhatsApp"
            aria-label={`Copy price for ${service.name}`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
            className="flex-1 py-2 px-1.5 min-[380px]:px-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white text-[11px] min-[380px]:text-xs font-medium transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer"
            title="View detailed breakup"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Details</span>
          </button>

          {onEditService && (
            <button
              type="button"
              onClick={() => onEditService(service)}
              className="flex-1 py-2 px-1.5 min-[380px]:px-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-[11px] min-[380px]:text-xs font-medium transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer"
              title="Edit service timing & ingredients"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}

          {onDeleteService && (
            <button
              type="button"
              onClick={() => onDeleteService(service.id, service.name)}
              className="py-2 px-2 rounded-xl bg-slate-800/60 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700/40 hover:border-rose-500/30 transition flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer"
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
}) {
  const { salonInfo = {}, capacity = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  // Chair count kept for future capacity hints (break-even pace already shows clients/day).
  const _totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));
  void _totalStations;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState('all'); // 'all' | 'loss' | 'thin' | 'healthy'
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

  // Evaluate services economics
  const evaluatedServices = useMemo(() => {
    return services.map((s) => ({
      ...s,
      eco: calculateServiceEconomics(s, salonData),
    }));
  }, [services, salonData]);

  // Counts
  const lossCount = useMemo(() => evaluatedServices.filter((s) => s.eco.healthStatus === 'loss').length, [evaluatedServices]);
  const thinCount = useMemo(() => evaluatedServices.filter((s) => s.eco.healthStatus === 'low-margin').length, [evaluatedServices]);
  const healthyCount = useMemo(() => evaluatedServices.filter((s) => s.eco.healthStatus === 'healthy').length, [evaluatedServices]);

  // Categories
  const categories = useMemo(() => {
    const cats = new Set(services.map((s) => s.category || 'General'));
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
  const healthRank = (s) => (s.eco.healthStatus === 'loss' ? 0 : s.eco.healthStatus === 'low-margin' ? 1 : 2);
  const sortServices = (list) => {
    const arr = [...list];
    if (sortKey === 'profit') return arr.sort((a, b) => (Number(b.eco.currentNetProfit) || 0) - (Number(a.eco.currentNetProfit) || 0));
    if (sortKey === 'priceLow') return arr.sort((a, b) => (Number(a.currentMenuPrice) || 0) - (Number(b.currentMenuPrice) || 0));
    if (sortKey === 'quick') return arr.sort((a, b) => (Number(a.durationMinutes) || 0) - (Number(b.durationMinutes) || 0));
    return arr.sort((a, b) => healthRank(a) - healthRank(b) || (Number(b.eco.currentNetProfit) || 0) - (Number(a.eco.currentNetProfit) || 0) || a.name.localeCompare(b.name));
  };
  const filteredServices = useMemo(() => {
    const list = evaluatedServices.filter((s) => {
      if (activeHealthFilter === 'loss' && s.eco.healthStatus !== 'loss') return false;
      if (activeHealthFilter === 'thin' && s.eco.healthStatus !== 'low-margin') return false;
      if (activeHealthFilter === 'healthy' && s.eco.healthStatus !== 'healthy') return false;
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (!inPriceBand(s.currentMenuPrice)) return false;
      if (searchTerm) {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return true;
        // Desk search: name, category, stylist always; price/time only when digits typed.
        // (Prevents "facial" matching every price via empty-string includes.)
        const digits = query.replace(/[^0-9]/g, '');
        const textHit =
          s.name.toLowerCase().includes(query) ||
          (s.category || '').toLowerCase().includes(query) ||
          (s.eco.assignedStaffName || '').toLowerCase().includes(query);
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
    const total = evaluatedServices.reduce((sum, s) => sum + (Number(s.eco.currentNetProfit) || 0), 0);
    return Math.round(total / evaluatedServices.length);
  }, [evaluatedServices]);

  // Rupee impact: what one sale of every losing service costs, and a
  // month at ~4 bookings each. This is what makes the owner tap Fix.
  const leakOnce = useMemo(() => {
    return Math.round(evaluatedServices.reduce((sum, s) => {
      if (s.eco.healthStatus !== 'loss') return sum;
      return sum + Math.max(0, (Number(s.eco.totalCurrentCost) || 0) - (Number(s.currentMenuPrice) || 0));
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
    return (Number(analytics?.breakEvenServicesPerDay || 0) / _totalStations).toFixed(1);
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
      if (s.eco.healthStatus === 'loss') map[cat].loss += 1;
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
    const loss = evaluatedServices.filter((s) => s.eco.healthStatus === 'loss');
    const thin = evaluatedServices.filter((s) => s.eco.healthStatus === 'low-margin');
    return { loss, thin };
  }, [evaluatedServices]);
  const gainOf = (list) => Math.round(list.reduce((sum, s) => sum + Math.max(0, (Number(s.eco.recommendedPrice) || 0) - (Number(s.currentMenuPrice) || 0)), 0));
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
      .sort((a, b) => ((Number(b.eco.recommendedPrice) || 0) - (Number(b.currentMenuPrice) || 0)) - ((Number(a.eco.recommendedPrice) || 0) - (Number(a.currentMenuPrice) || 0)))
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
      {/* 1. Owner headline — one glance: are we safe today? */}
      <div className="mobile-hero-tight bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-500/25 text-xs font-semibold">
              <span>🌿 Everyday Simple Mode</span>
              <span className="text-slate-600">•</span>
              <span className="font-normal">Plain English • No jargon</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Namaste, <span className="text-white">{salonInfo.stylistName || 'Paresh Sharma'}</span> 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {lossCount > 0 ? (
                <>You are <strong className="text-rose-300">losing money on {lossCount} service{lossCount === 1 ? '' : 's'}</strong>{thinCount > 0 ? <> and earning very little on {thinCount} more</> : null}. Fix them below — it takes one tap.</>
              ) : thinCount > 0 ? (
                <>No losses today. <strong className="text-amber-300">{thinCount} service{thinCount === 1 ? '' : 's'} earn{thinCount === 1 ? 's' : ''} very little</strong> — nudge them to safe prices when ready.</>
              ) : (
                <><span className="text-emerald-300 font-semibold">All {healthyCount} services are healthy.</span> Every price covers creams, stylist pay, rent & bills — and keeps your profit safe.</>
              )}
            </p>
          </div>

          <button
            onClick={onOpenHowItWorks}
            className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition w-full md:w-auto min-h-[42px]"
          >
            <HelpCircle className="w-4 h-4 text-slate-300 shrink-0" />
            <span>How Pricing Works (60s Guide)</span>
          </button>
        </div>

        {/* 3 plain numbers the owner actually asks about */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80 relative z-10">
          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">You keep (avg)</span>
            <div className={`text-lg sm:text-2xl lg:text-3xl font-black mt-1 font-mono tracking-tight ${avgKeepPerService < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {avgKeepPerService < 0 ? `-${curr}${Math.abs(avgKeepPerService).toLocaleString('en-IN')}` : `${curr}${avgKeepPerService.toLocaleString('en-IN')}`}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">per service after all costs</span>
          </div>

          <div
            className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80"
            title={`Break-even target: Shop bills ${curr}${dailyOverhead}/day + Staff base pay ${curr}${Math.max(0, dailyBills - dailyOverhead)}/day = ${curr}${dailyBills}/day total fixed costs. Across ${_totalStations} stations, that is ~${clientsPerStation} clients per chair daily. Daily register sales needed: ≈ ${curr}${dailyBreakEvenSales.toLocaleString('en-IN')}/day.`}
          >
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Clients / day</span>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              <span className="text-lg sm:text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
                ~{analytics.breakEvenServicesPerDay}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                ~{clientsPerStation}/chair
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-emerald-400 font-medium mt-1.5 block truncate">
              ≈ {curr}{dailyBreakEvenSales.toLocaleString('en-IN')}/day in sales clears bills
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-400 block truncate mt-0.5">
              covers {curr}{dailyBills.toLocaleString('en-IN')}/day fixed shop costs
            </span>
          </div>

          <div
            className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80"
            title={`Monthly shop overheads: rent, electricity, laundry, WiFi, and upkeep (${curr}${dailyOverhead}/day across ${capacity?.workingDaysPerMonth || 26} days). Staff base pay is tracked in total fixed commitments.`}
          >
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Monthly shop bills</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-black text-white mt-1 font-mono tracking-tight">
              {curr}{analytics.monthlyOverheads.toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block truncate">rent, power & hygiene</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 block truncate">≈ {curr}{dailyOverhead.toLocaleString('en-IN')}/day bills</span>
          </div>
        </div>

        {/* Health dots double as filters */}
        <div className="flex items-center gap-2 mt-4 flex-wrap font-mono font-bold text-xs sm:text-sm relative z-10">
          <span className="text-[11px] text-slate-400 font-sans font-medium mr-1">Shop health:</span>
          <button
            type="button"
            onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
            className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-rose-200 font-bold flex items-center gap-1.5 ${
              activeHealthFilter === 'loss'
                ? 'bg-rose-500/25 border-rose-500/60 ring-1 ring-rose-500/40'
                : 'border-transparent hover:bg-rose-500/15'
            }`}
            title="Show only services losing money"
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
            title="Show only thin profit services"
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
            {lossCount === 0 && thinCount === 0 ? 'All 100% healthy!' : `${lossCount + thinCount} need a price fix`}
          </span>
        </div>

        {/* Shop health bar — desktop-visible version of the phone dock meter */}
        <div className="mt-3 flex items-center gap-2 relative z-10" aria-hidden="true">
          <div className="h-1.5 flex-1 rounded-full bg-white/[0.08] overflow-hidden flex">
            <div className="h-full bg-emerald-400/90 transition-all" style={{ width: `${healthyPct}%` }} />
            <div className="h-full bg-amber-400/90" style={{ width: `${Math.round((thinCount / Math.max(1, evaluatedServices.length)) * 100)}%` }} />
            <div className="h-full bg-rose-500/90" style={{ width: `${Math.round((lossCount / Math.max(1, evaluatedServices.length)) * 100)}%` }} />
          </div>
          <span className="text-[10px] font-bold text-slate-300 tabular-nums shrink-0">{healthyPct}% safe</span>
        </div>
      </div>

      {/* 2. ONE smart fix card — money impact + preview + undo */}
      {(lossCount > 0 || thinCount > 0) ? (
        <div className={`pro-card rounded-2xl p-4 sm:p-5 shadow-lg gap-4 ${lossCount > 0 ? 'pro-accent-danger' : 'pro-accent-warning'}`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl border shrink-0 ${lossCount > 0 ? 'bg-rose-500/15 text-rose-300 border-rose-500/25' : 'bg-amber-500/15 text-amber-300 border-amber-500/25'}`}>
              {lossCount > 0 ? <AlertOctagon className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {lossCount > 0 && thinCount > 0
                  ? `Fix ${lossCount + thinCount} underpriced services in 1 tap`
                  : lossCount > 0
                    ? `${lossCount} service${lossCount === 1 ? '' : 's'} ${lossCount === 1 ? 'is' : 'are'} selling at a loss`
                    : `${thinCount} service${thinCount === 1 ? '' : 's'} ${thinCount === 1 ? 'has' : 'have'} thin profit`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {lossCount > 0 && thinCount > 0
                  ? `Raise all ${lossCount} losing and ${thinCount} thin services to safe prices that protect your ${salonInfo.defaultTargetMargin || 35}% Desired Profit Margin.`
                  : lossCount > 0
                    ? 'Your rent, stylist pay, and products cost more than what you charge. Stop paying out-of-pocket.'
                    : `They cover costs but earn less than your ${salonInfo.defaultTargetMargin || 35}% Desired Profit Margin.`}
              </p>
              {lossCount > 0 && leakOnce > 0 && (
                <p className="text-xs text-rose-300 font-semibold">
                  Every sale of these {lossCount} loses {curr}{leakOnce.toLocaleString('en-IN')} combined — about {curr}{leakMonth.toLocaleString('en-IN')} a month at 4 bookings each.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setActiveHealthFilter(lossCount > 0 ? (activeHealthFilter === 'loss' ? 'all' : 'loss') : (activeHealthFilter === 'thin' ? 'all' : 'thin'))}
              className="px-4 py-2.5 text-xs font-bold rounded-xl border transition min-h-[42px] flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800"
            >
              {lossCount > 0
                ? (activeHealthFilter === 'loss' ? 'Show All Services' : `See ${lossCount} losing`)
                : (activeHealthFilter === 'thin' ? 'Show All Services' : `See ${thinCount} thin`)}
            </button>

            {lossCount > 0 && thinCount > 0 && onApplyAllBelowTargetPrices ? (
              <button
                onClick={handleFixAll}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-lg shadow-md transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Fix All {lossCount + thinCount} Services Now</span>
              </button>
            ) : lossCount > 0 ? (
              <button
                onClick={handleFixLoss}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-lg shadow-md shadow-rose-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Fix All Below-Cost Services Now</span>
              </button>
            ) : (
              <button
                onClick={handleFixThin}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-amber-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Fix Thin Margins</span>
              </button>
            )}
          </div>
          </div>

          {/* Trust preview: which prices move, before you tap */}
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowFixPreview((v) => !v)}
              aria-expanded={showFixPreview}
              className="w-full py-2 px-3 rounded-lg bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition flex items-center justify-between cursor-pointer min-h-[38px]"
            >
              <span>{showFixPreview ? 'Hide price changes' : `See which prices will change (${fixPreviewList.length}${(lossCount + thinCount) > fixPreviewList.length ? ` of ${lossCount + thinCount}` : ''})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showFixPreview ? 'rotate-180' : ''}`} />
            </button>
            {showFixPreview && (
              <ul className="mt-2 space-y-1.5 text-xs">
                {fixPreviewList.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 bg-slate-950/60 border border-slate-800/80 rounded-lg px-3 py-2">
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
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 min-h-[44px] w-full sm:w-auto"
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

      {/* 3. Quick 10-Second Quote (Prominently Featured for Everyday Users).
          Hidden while the Quote overlay panel is open to avoid showing two
          identical quoters stacked on the same phone screen. */}
      {!hideEstimator && (
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>⚡ Instant 10-Second Price Quote</span>
            <span className="text-xs text-slate-400 font-normal hidden sm:inline">
              (Quote any custom client treatment accurately on the floor)
            </span>
          </h2>
          {onRequestQuote && (
            <button
              type="button"
              onClick={onRequestQuote}
              className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5 min-h-[40px]"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Open floating quote</span>
            </button>
          )}
        </div>
        <QuickPriceEstimator salonData={salonData} />
      </div>
      )}

      {/* 4. Friendly Service Price Checker & Menu — losses first */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <span>🏷️ Live Menu & Profit Checker</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono font-bold">
                {filteredServices.length} items
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeHealthFilter === 'all' && !searchTerm && selectedCategory === 'all' && priceBand === 'all'
                ? 'Losing services appear first so you fix them fast. Tap "See why this price?" for the breakup.'
                : 'Tap a card to edit its price. Safe Price already covers all costs + profit.'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Clients see prices only on the printed card — never your costs or profit.</p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            {onRequestQuote && (
              <button
                type="button"
                onClick={onRequestQuote}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 text-xs font-bold rounded-lg transition active:scale-95 min-h-[40px]"
              >
                <Zap className="w-4 h-4" />
                <span>Quote</span>
              </button>
            )}
            {onAddNewService && (
              <button
                onClick={onAddNewService}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition active:scale-95 min-h-[40px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            )}
            <button
              onClick={() => onNavigateToTab('menucard')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold rounded-lg border border-slate-800 transition min-h-[40px]"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span>Print Rate Card</span>
            </button>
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
                placeholder="Search name, stylist, price or time — try haircut, 500, 30…"
                aria-label="Search services by name, stylist, price or time"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                enterKeyHint="search"
                inputMode="search"
                autoComplete="off"
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors min-h-[48px]"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Health Chips */}
            <div className="mobile-snap-row flex items-center gap-1.5 shrink-0 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 touch-scroll scrollbar-none">
              <button
                onClick={() => setActiveHealthFilter('all')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold transition border min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'all'
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                All ({evaluatedServices.length})
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition border flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'loss'
                    ? 'bg-rose-500/20 text-rose-200 border-rose-500/50 font-bold'
                    : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:text-rose-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span>Loss ({lossCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition border flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'thin'
                    ? 'bg-amber-500/20 text-amber-200 border-amber-500/50 font-bold'
                    : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:text-amber-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span>Thin ({thinCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition border flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'healthy'
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50 font-bold'
                    : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:text-emerald-200'
                }`}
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
                className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
              >
                <Scissors className="w-3.5 h-3.5 text-amber-400" />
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
                className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-slate-100 font-bold focus:outline-none focus:border-indigo-500 min-h-[36px] cursor-pointer"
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
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {stat && stat.loss > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />}
                <span>{cat === 'all' ? 'All Categories' : cat}</span>
                <span className={`text-[10px] font-mono ${selectedCategory === cat ? 'text-indigo-100' : 'text-slate-500'}`}>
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

        {/* Friendly Visual Cards Grid */}
        <div className="mobile-service-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full py-14 text-center text-slate-400 bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
              <p className="font-semibold text-sm text-slate-200">No services match — try a wider budget or word.</p>
              <p className="text-xs text-slate-400 mt-1">Example: clear the price filter, or search "facial", "500", or "30". Custom work? Quote it in 10 seconds.</p>
              <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                <button
                  onClick={resetAllFilters}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition min-h-[40px]"
                >
                  Reset all filters
                </button>
                {onRequestQuote && (
                  <button
                    onClick={onRequestQuote}
                    className="px-4 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 text-xs font-bold rounded-xl transition min-h-[40px] flex items-center gap-1.5"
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
                onFilterStatus={setActiveHealthFilter}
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
                className="px-4 py-2 bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-200 border border-indigo-500/30 text-xs font-bold rounded-xl transition cursor-pointer"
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
