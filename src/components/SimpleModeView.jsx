import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import QuickPriceEstimator from './QuickPriceEstimator';
import { calculateServiceEconomics } from '../utils/pricingCalculations';

export default function SimpleModeView({
  salonData,
  analytics,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onSelectServiceDetail,
  onAddNewService,
  onEditService,
  onOpenHowItWorks,
  onSaveAsService,
  onNavigateToTab,
}) {
  const { salonInfo, capacity, services } = salonData;
  const curr = salonInfo.currency || '₹';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState('all'); // 'all' | 'loss' | 'healthy'

  // Evaluate services economics
  const evaluatedServices = useMemo(() => {
    return services.map((s) => ({
      ...s,
      eco: calculateServiceEconomics(s, salonData),
    }));
  }, [services, salonData]);

  // Counts
  const lossCount = useMemo(() => evaluatedServices.filter((s) => s.eco.healthStatus === 'loss').length, [evaluatedServices]);
  const healthyCount = useMemo(() => evaluatedServices.filter((s) => s.eco.healthStatus === 'healthy').length, [evaluatedServices]);

  // Categories
  const categories = useMemo(() => {
    const cats = new Set(services.map((s) => s.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [services]);

  // Filtered services
  const filteredServices = useMemo(() => {
    return evaluatedServices.filter((s) => {
      if (activeHealthFilter === 'loss' && s.eco.healthStatus !== 'loss') return false;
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

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. Friendly Welcome & Plain English Summary Hero */}
      <div className="bg-gradient-to-br from-[#0B101D] via-[#0D1424] to-[#151022] border border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle Ambient Gold and Rose Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-600/10 via-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold">
              <span>🌿 Everyday Simple Mode</span>
              <span className="text-slate-500">•</span>
              <span>Zero Jargon • Pure Take-Home Profit</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
              Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-200 to-amber-300">{salonInfo.stylistName || 'Paresh Sharma'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Every haircut, facial, color, and spa price automatically covers your shop rent, electricity bills, stylist wages, and leaves a fair profit in your pocket.
            </p>
          </div>

          <button
            onClick={onOpenHowItWorks}
            className="shrink-0 flex items-center gap-2 px-5 py-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold text-xs sm:text-sm rounded-2xl border border-amber-500/30 shadow-lg shadow-amber-950/20 transition-all duration-200 hover:scale-105"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>How Pricing Works (60s Guide)</span>
          </button>
        </div>

        {/* 3 Friendly Core Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/[0.06] relative z-10">
          <div className="bg-[#060911]/70 p-4 sm:p-5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-colors">
            <span className="text-xs text-slate-400 font-medium block">Shop Monthly Bills</span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-1 font-mono tracking-tight">
              {curr}{analytics.monthlyOverheads.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Rent, AC power, water, hygiene</span>
          </div>

          <div className="bg-[#060911]/70 p-4 sm:p-5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-colors">
            <span className="text-xs text-slate-400 font-medium block">Chair Operating Cost</span>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono tracking-tight">
              {curr}{analytics.minuteOverheadRate.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-1">/ minute</span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Rent & bill share per client minute</span>
          </div>

          <div className="bg-[#060911]/70 p-4 sm:p-5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-colors">
            <span className="text-xs text-slate-400 font-medium block">Clients to Break Even</span>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight">
              ~{analytics.breakEvenServicesPerDay} clients
              <span className="text-xs font-normal text-slate-400 ml-1">/ day</span>
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Across {capacity.hairStations} styling stations</span>
          </div>
        </div>
      </div>

      {/* 2. Critical Alert: Fix Loss-Making Services with 1 Click */}
      {lossCount > 0 && (
        <div className="bg-gradient-to-r from-rose-950/80 via-rose-900/40 to-[#0B101D] border-2 border-rose-500/80 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-rose-950/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-rose-600/30 text-rose-400 border border-rose-500/40 shrink-0">
              <AlertOctagon className="w-7 h-7 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>⚠️ Action Required: {lossCount} services are priced too low!</span>
              </h3>
              <p className="text-xs sm:text-sm text-rose-200/90 leading-relaxed">
                You are paying out-of-pocket when clients book these items because your rent, stylist pay, and products exceed what you charge.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
              className={`flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold rounded-xl border transition ${
                activeHealthFilter === 'loss'
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-white/[0.1]'
              }`}
            >
              {activeHealthFilter === 'loss' ? 'Show All Services' : `Filter ${lossCount} Loss Items`}
            </button>

            <button
              onClick={onApplyAllRecommendedPrices}
              className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-amber-950/60 transition flex items-center justify-center gap-1.5 hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Fix All Below-Cost Items Now</span>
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
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <span>🏷️ Live Menu & Profit Checker</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {filteredServices.length} items
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Instant breakdown of product costs, stylist wages, shop rent, and take-home cash profit.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onAddNewService && (
              <button
                onClick={onAddNewService}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-bold rounded-xl shadow-md shadow-rose-950/40 transition hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            )}
            <button
              onClick={() => onNavigateToTab('menucard')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl border border-white/[0.08] transition"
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
                className="w-full bg-[#0D1424] border border-white/[0.08] rounded-2xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Health Chips */}
            <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => setActiveHealthFilter('all')}
                className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold transition border ${
                  activeHealthFilter === 'all'
                    ? 'bg-white/10 text-white border-white/20'
                    : 'bg-[#0D1424] text-slate-400 border-white/[0.06] hover:text-white'
                }`}
              >
                All ({evaluatedServices.length})
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'loss' ? 'all' : 'loss')}
                className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 ${
                  activeHealthFilter === 'loss'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                    : 'bg-[#0D1424] text-slate-400 border-white/[0.06] hover:text-rose-300'
                }`}
              >
                <span>🔴 Losses ({lossCount})</span>
              </button>

              <button
                onClick={() => setActiveHealthFilter(activeHealthFilter === 'healthy' ? 'all' : 'healthy')}
                className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1 ${
                  activeHealthFilter === 'healthy'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-[#0D1424] text-slate-400 border-white/[0.06] hover:text-emerald-300'
                }`}
              >
                <span>🟢 Profitable ({healthyCount})</span>
              </button>
            </div>
          </div>

          {/* Categories Horizontal Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-950/50 font-extrabold'
                    : 'bg-[#0D1424] text-slate-400 hover:text-white border border-white/[0.06]'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Friendly Visual Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400 bg-[#0D1424]/60 rounded-3xl border border-white/[0.08]">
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
            filteredServices.map((service) => {
              const { eco } = service;
              const isLoss = eco.healthStatus === 'loss';
              const isLow = eco.healthStatus === 'low-margin';

              return (
                <div
                  key={service.id}
                  className={`rounded-3xl p-5 border transition-all duration-200 flex flex-col justify-between shadow-xl relative hover:-translate-y-0.5 ${
                    isLoss
                      ? 'bg-gradient-to-b from-rose-950/30 via-[#0D1424] to-[#060911] border-rose-500/50 shadow-rose-950/20'
                      : isLow
                      ? 'bg-gradient-to-b from-[#131929] to-[#060911] border-amber-500/30'
                      : 'bg-gradient-to-b from-[#0D1424] to-[#060911] border-white/[0.08] hover:border-white/[0.15]'
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/[0.06] text-slate-300 uppercase tracking-wider">
                            {service.category}
                          </span>
                          {service.isVariableLength && (
                            <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                              Length Tiers*
                            </span>
                          )}
                        </div>
                        <h3
                          className="font-bold text-base text-white mt-2 cursor-pointer hover:text-amber-300 transition flex items-center gap-1.5 group"
                          onClick={() => onSelectServiceDetail && onSelectServiceDetail(service)}
                          title="Click to view full breakdown"
                        >
                          <span>{service.name}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition shrink-0" />
                        </h3>
                      </div>

                      {/* Status Emoji Badge */}
                      <div>
                        {isLoss ? (
                          <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                            <span>🔴 Losing Money!</span>
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                            <span>🟡 Thin Margin</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <span>🟢 Good Profit</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{service.durationMinutes} mins chair time</span>
                      <span>•</span>
                      <span>{eco.assignedStaffName}</span>
                    </div>

                    {/* Simple Cost Breakdown in Plain Everyday Language */}
                    <div className="bg-[#060911]/80 p-3.5 rounded-2xl border border-white/[0.06] my-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <FlaskConical className="w-3 h-3 text-rose-400/80" />
                          <span>Creams & Products:</span>
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.productCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <Scissors className="w-3 h-3 text-amber-400/80" />
                          <span>Hairdresser Pay:</span>
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.laborCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-sky-400/80" />
                          <span>Shop Rent & Bills Share:</span>
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.overheadCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-white/[0.06] font-bold text-slate-200">
                        <span>Total Minimum Cost:</span>
                        <span className="font-mono text-amber-400">{curr}{eco.baseCost.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Action Area */}
                  <div className="pt-2 border-t border-white/[0.06] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">Your Menu Price:</span>
                        <div className="flex items-center gap-1 bg-[#060911] border border-white/[0.12] rounded-xl px-2.5 py-1 focus-within:border-rose-500 transition-colors mt-0.5">
                          <span className="text-slate-500 text-xs">{curr}</span>
                          <input
                            type="number"
                            value={service.currentMenuPrice}
                            onChange={(e) => onUpdateServicePrice(service.id, Number(e.target.value))}
                            className="w-16 bg-transparent text-right font-black text-white text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-amber-400 font-bold block">
                          Fair Offer Price:
                        </span>
                        <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
                          {curr}{eco.recommendedPrice}/-
                        </div>
                      </div>
                    </div>

                    {/* Clear Outcome Banner */}
                    <div
                      className={`text-xs p-2.5 rounded-xl flex items-center justify-between font-medium ${
                        isLoss
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-600/40'
                          : 'bg-[#060911] text-slate-300 border border-white/[0.06]'
                      }`}
                    >
                      <span>{isLoss ? 'You lose on this client:' : 'You keep in pocket:'}</span>
                      <strong
                        className={`font-mono text-sm ${
                          isLoss ? 'text-rose-400 font-black' : 'text-emerald-400 font-bold'
                        }`}
                      >
                        {isLoss
                          ? `-${curr}${Math.abs(eco.currentNetProfit).toFixed(0)}`
                          : `+${curr}${eco.currentNetProfit.toFixed(0)} (${eco.currentNetMarginPercent.toFixed(0)}%)`}
                      </strong>
                    </div>

                    {/* Single-Click Fix Button */}
                    {service.currentMenuPrice !== eco.recommendedPrice && (
                      <button
                        onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
                        className="w-full py-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1 hover:scale-[1.02]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Update Price to {curr}{eco.recommendedPrice}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
