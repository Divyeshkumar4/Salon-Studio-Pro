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
      className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between shadow-lg relative group optimize-card-render ${
        isLoss
          ? 'bg-gradient-to-b from-rose-950/30 to-slate-900 border-rose-600/40 hover:border-rose-500/70 shadow-rose-950/20'
          : isLow
          ? 'bg-slate-900 border-amber-500/30 hover:border-amber-400/60 shadow-amber-950/10'
          : 'bg-slate-900 border-slate-800 hover:border-slate-700/90'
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
                <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                  Length Tiers*
                </span>
              )}
            </div>
            <h3
              className="font-bold text-base text-white mt-2 cursor-pointer hover:text-amber-300 transition flex items-center gap-1.5 group break-words"
              onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
              title="Click to view full breakdown"
            >
              <span className="truncate">{service.name}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition shrink-0" />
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
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 flex items-center gap-1 transition">
                <span>🔴 Loss</span>
              </span>
            ) : isLow ? (
              <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 flex items-center gap-1 transition">
                <span>🟡 Thin</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 transition">
                <span>🟢 Profit</span>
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
        <div className="bg-slate-950/90 p-3.5 rounded-xl sm:rounded-2xl border border-slate-800/80 my-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-400">
            <span className="flex items-center gap-1 truncate mr-2">
              <FlaskConical className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="truncate">Creams & Products:</span>
            </span>
            <span className="font-mono text-slate-200 shrink-0">{curr}{eco.productCost.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span className="flex items-center gap-1 truncate mr-2">
              <Scissors className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">Hairdresser Pay:</span>
            </span>
            <span className="font-mono text-slate-200 shrink-0">{curr}{eco.laborCost.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span className="flex items-center gap-1 truncate mr-2">
              <Building2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">Shop Rent & Bills:</span>
            </span>
            <span className="font-mono text-slate-200 shrink-0">{curr}{eco.overheadCost.toFixed(0)}</span>
          </div>
          {eco.commissionPercent > 0 && (
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-1 truncate mr-2">
                <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">Stylist Comm ({eco.commissionPercent}%):</span>
              </span>
              <span className="font-mono text-amber-400 shrink-0">{curr}{eco.currentCommissionAmt.toFixed(0)}</span>
            </div>
          )}
          <div className="flex justify-between pt-1.5 border-t border-slate-800 font-bold text-slate-200">
            <span>Total Cost:</span>
            <span
              className="font-mono text-white"
              title={`Base Floor: ${curr}${eco.baseCost.toFixed(1)}${eco.commissionPercent > 0 ? ` + Comm: ${curr}${eco.currentCommissionAmt.toFixed(1)}` : ''}`}
            >
              {curr}{eco.totalCurrentCost.toFixed(0)}
            </span>
          </div>
        </div>
      </div>

      {/* Price & Action Area */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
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
            <span className="text-[11px] text-amber-400 font-bold block">
              Fair Offer Price:
            </span>
            <div className="text-lg sm:text-xl font-black text-amber-400 font-mono mt-0.5">
              {curr}{eco.recommendedPrice}/-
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
            {isLoss ? 'You lose:' : isLow ? 'Thin profit:' : 'You pocket:'}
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
            className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1 active:scale-95 min-h-[40px] cursor-pointer"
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
            className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-98"
          >
            <Scissors className="w-3.5 h-3.5 text-amber-400" />
            <span>Short, Long & Thick Hair Rates</span>
          </button>
        )}

        {/* Action Toolbar: Details, Edit Recipe, Delete */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
          <button
            type="button"
            onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
            className="flex-1 py-1.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white text-xs font-semibold transition flex items-center justify-center gap-1 min-h-[34px] cursor-pointer"
            title="View detailed breakdown & what-if simulator"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Details</span>
          </button>

          {onEditService && (
            <button
              type="button"
              onClick={() => onEditService(service)}
              className="flex-1 py-1.5 px-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-xs font-semibold transition flex items-center justify-center gap-1 min-h-[34px] cursor-pointer"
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
              className="py-1.5 px-2 rounded-xl bg-slate-800/60 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700/40 hover:border-rose-500/30 transition flex items-center justify-center min-h-[34px] min-w-[34px] cursor-pointer"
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
  onSaveAsService,
  onNavigateToTab,
}) {
  const { salonInfo = {}, capacity = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const totalStations = Math.max(1, (Number(capacity?.hairStations) || 0) + (Number(capacity?.treatmentRooms) || 0));

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState('all'); // 'all' | 'loss' | 'thin' | 'healthy'

  // Progressive rendering batch size for smooth performance on lower-spec hardware
  const INITIAL_BATCH = 24;
  const [displayLimit, setDisplayLimit] = useState(INITIAL_BATCH);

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
    setDisplayLimit(INITIAL_BATCH);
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
      <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 shadow-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 text-xs font-bold">
              <span>🌿 Everyday Simple Mode</span>
              <span className="text-slate-600">•</span>
              <span>Zero Jargon • Pure Take-Home Profit</span>
            </div>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
              Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-200">{salonInfo.stylistName || 'Paresh Sharma'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Every haircut, facial, color, and spa price automatically covers your shop rent, electricity bills, stylist wages, and leaves a fair profit in your pocket.
            </p>
          </div>

          <button
            onClick={onOpenHowItWorks}
            className="shrink-0 flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs sm:text-sm rounded-xl sm:rounded-2xl border border-amber-500/30 shadow-md transition-all duration-150 hover:border-amber-500/50 w-full md:w-auto min-h-[42px]"
          >
            <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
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
            <div className="text-lg sm:text-2xl lg:text-3xl font-black text-amber-400 font-mono tracking-tight mt-1">
              {curr}{analytics.minuteOverheadRate.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-0.5">/m</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 block">Shop bills per chair min</span>
          </div>

          <div className="bg-slate-950/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider block">Break-Even Pace</span>
            <div className="text-lg sm:text-2xl lg:text-3xl font-black text-emerald-400 font-mono tracking-tight mt-1">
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
                className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-rose-400 font-black ${
                  activeHealthFilter === 'loss'
                    ? 'bg-rose-500/25 border-rose-500/60 ring-1 ring-rose-500/40'
                    : 'border-transparent hover:bg-rose-500/15'
                }`}
                title="Filter loss items"
              >
                🔴 {lossCount}
              </button>
              <button
                type="button"
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
                className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-amber-400 font-black ${
                  activeHealthFilter === 'thin'
                    ? 'bg-amber-500/25 border-amber-500/60 ring-1 ring-amber-500/40'
                    : 'border-transparent hover:bg-amber-500/15'
                }`}
                title="Filter thin margin items"
              >
                🟡 {thinCount}
              </button>
              <button
                type="button"
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
                className={`px-2 py-0.5 rounded-lg border transition cursor-pointer text-emerald-400 font-black ${
                  activeHealthFilter === 'healthy'
                    ? 'bg-emerald-500/25 border-emerald-500/60 ring-1 ring-emerald-500/40'
                    : 'border-transparent hover:bg-emerald-500/15'
                }`}
                title="Filter profitable items"
              >
                🟢 {healthyCount}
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
        <div className="bg-gradient-to-r from-purple-950/70 via-rose-950/50 to-slate-900 border border-purple-500/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
              <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-lg font-black text-white flex items-center gap-2">
                <span>⚡ 1-Click Master Fixer: Update {lossCount + thinCount} underpriced services</span>
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
                Instantly elevate all {lossCount} loss-making and {thinCount} thin-margin services to fair market prices that guarantee your target {salonInfo.defaultTargetMargin || 35}% profit margin.
              </p>
            </div>
          </div>

          <button
            onClick={onApplyAllBelowTargetPrices}
            className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-purple-500 via-rose-500 to-amber-500 hover:from-purple-400 hover:to-amber-400 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 shrink-0 active:scale-95 min-h-[44px]"
          >
            <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
            <span>Fix All {lossCount + thinCount} Services Now</span>
          </button>
        </div>
      )}

      {/* 2. Critical Alert: Fix Loss-Making Services with 1 Click */}
      {lossCount > 0 && (
        <div className="bg-gradient-to-r from-rose-950/70 via-rose-950/40 to-slate-900 border border-rose-500/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-rose-950/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
              <AlertOctagon className="w-6 h-6 sm:w-7 sm:h-7 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-lg font-black text-white flex items-center gap-2">
                <span>⚠️ Action Required: {lossCount} services are priced below cost!</span>
              </h3>
              <p className="text-xs sm:text-sm text-rose-200/90 leading-relaxed">
                You are paying out-of-pocket when clients book these items because your rent, stylist pay, and products exceed what you charge.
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
              className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-amber-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-slate-950 shrink-0" />
              <span>Fix All Below-Cost Items Now</span>
            </button>
          </div>
        </div>
      )}

      {/* 2b. Thin Pricing Alert & 1-Click Fixer */}
      {thinCount > 0 && (
        <div className="bg-gradient-to-r from-amber-950/70 via-amber-950/40 to-slate-900 border border-amber-500/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-amber-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <AlertCircle className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-lg font-black text-white flex items-center gap-2">
                <span>🟡 Notice: {thinCount} services have thin profit margins!</span>
              </h3>
              <p className="text-xs sm:text-sm text-amber-200/90 leading-relaxed">
                These services cover your direct costs, but earn less than your {salonInfo.defaultTargetMargin || 35}% target profit margin. Boost them to standard fair prices in 1 click.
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
              className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-amber-950/40 transition flex items-center justify-center gap-1.5 active:scale-95 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-slate-950 shrink-0" />
              <span>Fix All Thin Margin Services</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Quick 10-Second Estimator (Prominently Featured for Everyday Users) */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>⚡ Instant 10-Second Price Estimator</span>
            <span className="text-xs text-slate-400 font-normal hidden sm:inline">
              (Quote any custom client treatment accurately on the floor)
            </span>
          </h2>
        </div>
        <QuickPriceEstimator salonData={salonData} onSaveAsService={onSaveAsService} />
      </div>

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
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs font-bold rounded-xl shadow-md shadow-rose-950/30 transition active:scale-95 min-h-[40px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            )}
            <button
              onClick={() => onNavigateToTab('menucard')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl border border-slate-800 transition min-h-[40px]"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Rate Card</span>
            </button>
          </div>
        </div>

        {/* Search, Filter Pills & Categories */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search haircut, facial, color, waxing, kera-smooth..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors min-h-[42px]"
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
            <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 touch-scroll scrollbar-none">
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
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'loss'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-black'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-rose-300'
                }`}
              >
                <span>🔴 Losses ({lossCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'thin' ? 'all' : 'thin')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'thin'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-black'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-amber-300'
                }`}
              >
                <span>🟡 Thin ({thinCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 min-h-[38px] whitespace-nowrap ${
                  activeHealthFilter === 'healthy'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-black'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-emerald-300'
                }`}
              >
                <span>🟢 Profitable ({healthyCount})</span>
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
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 touch-scroll scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition min-h-[34px] active:scale-95 ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40 font-extrabold'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Friendly Visual Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400 bg-slate-900/60 rounded-2xl sm:rounded-3xl border border-slate-800 p-4">
              <p className="font-semibold text-sm">No services found matching your search.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setActiveHealthFilter('all');
                }}
                className="mt-3 text-xs text-rose-400 hover:underline font-bold"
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-800/80">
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
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold rounded-xl transition cursor-pointer"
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
