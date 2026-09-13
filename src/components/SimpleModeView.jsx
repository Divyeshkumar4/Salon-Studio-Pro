import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  AlertCircle,
  Clock,
  FlaskConical,
  Scissors,
  Check,
  Search,
  X,
  ChevronRight,
  HelpCircle,
  Building2,
  Printer,
  Calculator,
  Heart,
  Edit2,
  ExternalLink,
  Plus,
  Flame,
  ShieldCheck,
  Trash2,
  Coins,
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
        {/* Header */}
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
              className="font-semibold text-base text-white mt-2 cursor-pointer hover:text-indigo-200 transition flex items-center gap-1.5 group break-words"
              onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
              title="Click to view full breakdown"
            >
              <span className="truncate">{service.name}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-300 transition shrink-0" />
            </h3>
          </div>

          {/* Status Emoji Badge */}
          <button
            type="button"
            onClick={() => onFilterStatus && onFilterStatus(isLoss ? 'loss' : isLow ? 'thin' : 'healthy')}
            className="shrink-0 cursor-pointer"
            title={`Filter by ${isLoss ? 'Losses' : isLow ? 'Thin margin' : 'Profitable'}`}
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
            <span>{service.durationMinutes} mins</span>
          </div>
          <span>•</span>
          <span className="truncate max-w-[140px]">{eco.assignedStaffName}</span>
        </div>

        {/* Simple Cost Breakdown in Plain Everyday Language */}
        <div className="pro-panel p-3.5 my-3.5 space-y-2 text-xs">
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
              className="font-mono text-white"
              title={`Costs: ${curr}${eco.baseCost.toFixed(0)}${eco.commissionPercent > 0 ? ` + commission ${curr}${eco.currentCommissionAmt.toFixed(0)}` : ''}`}
            >
              {curr}{Math.round(eco.totalCurrentCost).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Price & Action Area */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
        <div className="mobile-price-stack flex items-center justify-between gap-2">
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
          </div>
        </div>

        {/* Clear Outcome Banner */}
        <div
          className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium ${
            isLoss
              ? 'bg-rose-950/50 text-rose-300 border border-rose-600/30'
              : isLow
              ? 'bg-amber-950/40 text-amber-300 border border-amber-600/30'
              : 'bg-slate-950/80 text-slate-300 border border-slate-800'
          }`}
        >
          <span className="truncate mr-2">
            {isLoss ? 'Losing Money on Every Client!' : isLow ? 'Thin profit:' : 'Profit You Keep:'}
          </span>
          <strong
            className={`font-mono text-xs sm:text-sm shrink-0 ${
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

        {/* Single-Click Fix Button */}
        {service.currentMenuPrice !== eco.recommendedPrice && (
          <button
            onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[40px] cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Update Price to {curr}{eco.recommendedPrice}</span>
          </button>
        )}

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

        {/* Action Toolbar: Details, Edit Recipe, Delete */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
          <button
            type="button"
            onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
            className="flex-1 py-2 px-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white text-xs font-medium transition flex items-center justify-center gap-1 min-h-[40px] cursor-pointer"
            title="View detailed breakdown & what-if simulator"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Details</span>
          </button>

          {onEditService && (
            <button
              type="button"
              onClick={() => onEditService(service)}
              className="flex-1 py-2 px-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs font-medium transition flex items-center justify-center gap-1 min-h-[40px] cursor-pointer"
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
              className="py-2 px-2 rounded-xl bg-slate-800/60 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700/40 hover:border-rose-500/30 transition flex items-center justify-center min-h-[40px] min-w-[40px] cursor-pointer"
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
  hideEstimator = false,
}) {
  const { salonInfo = {}, capacity = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState('all'); // 'all' | 'loss' | 'thin' | 'healthy'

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
  }, [searchTerm, selectedCategory, activeHealthFilter]);

  // Filtered services
  const filteredServices = useMemo(() => {
    return evaluatedServices.filter((s) => {
      if (activeHealthFilter === 'loss' && s.eco.healthStatus !== 'loss') return false;
      if (activeHealthFilter === 'thin' && s.eco.healthStatus !== 'low-margin') return false;
      if (activeHealthFilter === 'healthy' && s.eco.healthStatus !== 'healthy') return false;
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        return (
          s.name.toLowerCase().includes(query) ||
          (s.category || '').toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [evaluatedServices, activeHealthFilter, selectedCategory, searchTerm]);

  // Progressive visible slice to minimize DOM nodes and paint time on low-spec PCs
  const visibleServices = useMemo(() => {
    return filteredServices.slice(0, displayLimit);
  }, [filteredServices, displayLimit]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Friendly Welcome & Plain English Summary Hero */}
      <div className="mobile-hero-tight bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-500/25 text-xs font-semibold">
              <span>🌿 Everyday Simple Mode</span>
              <span className="text-slate-600">•</span>
              <span className="font-normal">Plain English • No jargon</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Welcome, <span className="text-white">{salonInfo.stylistName || 'Paresh Sharma'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Every price covers creams & products, stylist pay for time, and shop rent & bills share — and protects the profit you keep.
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

        {/* 4 Friendly Core Indicators with Portfolio Health Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80 relative z-10">
          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Monthly Bills</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-black text-white mt-1 font-mono tracking-tight">
              {curr}{analytics.monthlyOverheads.toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">Rent, power & hygiene</span>
          </div>

          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Chair Minute Cost</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight mt-1">
              {curr}{analytics.minuteOverheadRate.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-0.5">/m</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">Shop bills per chair min</span>
          </div>

          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Break-Even Pace</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight mt-1">
              ~{analytics.breakEvenServicesPerDay}
              <span className="text-xs font-normal text-slate-400 ml-1">clients/day</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">Across {totalStations} {totalStations === 1 ? 'chair/station' : 'chairs/stations'}</span>
          </div>

          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Pricing Health</span>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap font-mono font-bold text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
                className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-rose-200 font-bold flex items-center gap-1.5 ${
                  activeHealthFilter === 'loss'
                    ? 'bg-rose-500/25 border-rose-500/60 ring-1 ring-rose-500/40'
                    : 'border-transparent hover:bg-rose-500/15'
                }`}
                title="Filter loss items"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" /> {lossCount} loss
              </button>
              <button
                type="button"
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
                className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-amber-200 font-bold flex items-center gap-1.5 ${
                  activeHealthFilter === 'thin'
                    ? 'bg-amber-500/25 border-amber-500/60 ring-1 ring-amber-500/40'
                    : 'border-transparent hover:bg-amber-500/15'
                }`}
                title="Filter thin margin items"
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
                title="Filter profitable items"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" /> {healthyCount} ok
              </button>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-1 block">
              {lossCount === 0 && thinCount === 0 ? 'All 100% healthy!' : `${lossCount + thinCount} need adjustment`}
            </span>
          </div>
        </div>
      </div>

      {/* Master 1-Click Action Bar when both Losses and Thin exist */}
      {(lossCount > 0 && thinCount > 0 && onApplyAllBelowTargetPrices) && (
        <div className="pro-card pro-accent-brand rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/15 text-indigo-200 border border-indigo-500/25 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Fix {lossCount + thinCount} underpriced services in 1 click
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Raise all {lossCount} loss-making and {thinCount} thin-margin services to safe prices that protect your {salonInfo.defaultTargetMargin || 35}% Desired Profit Margin.
              </p>
            </div>
          </div>

          <button
            onClick={onApplyAllBelowTargetPrices}
            className="w-full sm:w-auto px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm rounded-lg transition flex items-center justify-center gap-2 shrink-0 active:scale-95 min-h-[44px]"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>Fix All {lossCount + thinCount} Services Now</span>
          </button>
        </div>
      )}

      {/* 2. Critical Alert: Fix Loss-Making Services with 1 Click */}
      {lossCount > 0 && (
        <div className="pro-card pro-accent-danger rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/25 shrink-0">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {lossCount} services are selling at a loss
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Your rent, stylist pay, and products cost more than what you charge. Fix them to stop paying out-of-pocket.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition min-h-[42px] flex items-center justify-center ${
                activeHealthFilter === 'loss'
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800'
              }`}
            >
              {activeHealthFilter === 'loss' ? 'Show All Services' : `Filter ${lossCount} Loss Items`}
            </button>

            <button
              onClick={onApplyAllRecommendedPrices}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-lg shadow-md shadow-rose-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>Fix All Below-Cost Services Now</span>
            </button>
          </div>
        </div>
      )}

      {/* 2b. Thin Pricing Alert & 1-Click Fixer */}
      {thinCount > 0 && (
        <div className="pro-card pro-accent-warning rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/25 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {thinCount} services have thin margins
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                They cover costs but earn less than your {salonInfo.defaultTargetMargin || 35}% Desired Profit Margin.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition min-h-[42px] flex items-center justify-center ${
                activeHealthFilter === 'thin'
                  ? 'bg-amber-500/30 text-amber-200 border-amber-500'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800'
              }`}
            >
              {activeHealthFilter === 'thin' ? 'Show All Services' : `Filter ${thinCount} Thin Items`}
            </button>

            <button
              onClick={onApplyThinRecommendedPrices}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-amber-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>Fix Thin Margins</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Quick 10-Second Quote (Prominently Featured for Everyday Users).
          Hidden while the Quote overlay panel is open to avoid showing two
          identical quoters stacked on the same phone screen. */}
      {!hideEstimator && (
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>⚡ Instant 10-Second Price Quote</span>
            <span className="text-xs text-slate-400 font-normal hidden sm:inline">
              (Quote any custom client treatment accurately on the floor)
            </span>
          </h2>
        </div>
        <QuickPriceEstimator salonData={salonData} />
      </div>
      )}

      {/* 4. Friendly Service Price Checker & Menu */}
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
              Instant breakdown of product costs, stylist wages, shop rent, and take-home cash profit.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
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
                placeholder="Search services — try haircut, facial, waxing, keratin..."
                aria-label="Search services by name or category"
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

          {/* Categories Horizontal Scroll */}
          <div className="mobile-snap-row flex items-center gap-1.5 overflow-x-auto pb-1.5 touch-scroll scrollbar-none -mx-1 px-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition min-h-[44px] sm:min-h-[36px] inline-flex items-center active:scale-95 ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Friendly Visual Cards Grid */}
        <div className="mobile-service-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full py-14 text-center text-slate-400 bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
              <p className="font-semibold text-sm text-slate-200">No services match these filters.</p>
              <p className="text-xs text-slate-400 mt-1">Try a different search, category, or status filter.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setActiveHealthFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition min-h-[40px]"
              >
                Reset all filters
              </button>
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
