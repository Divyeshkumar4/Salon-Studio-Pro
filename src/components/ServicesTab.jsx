import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { calculateServiceEconomics } from '../utils/pricingCalculations';

export default function ServicesTab({
  salonData,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onSelectServiceDetail,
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

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(salonData.services.map((s) => s.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [salonData.services]);

  // Calculate economics for all services
  const evaluatedServices = useMemo(() => {
    return salonData.services.map((service) => {
      const eco = calculateServiceEconomics(service, salonData);
      return {
        ...service,
        eco,
      };
    });
  }, [salonData]);

  // Filtered & sorted list
  const filteredServices = useMemo(() => {
    return evaluatedServices
      .filter((item) => {
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchName = item.name.toLowerCase().includes(term);
          const matchCat = (item.category || '').toLowerCase().includes(term);
          const matchDesc = (item.description || '').toLowerCase().includes(term);
          if (!matchName && !matchCat && !matchDesc) return false;
        }

        if (selectedCategory !== 'all' && item.category !== selectedCategory) {
          return false;
        }

        if (healthFilter === 'loss' && item.eco.healthStatus !== 'loss') return false;
        if (healthFilter === 'low-margin' && item.eco.healthStatus !== 'low-margin') return false;
        if (healthFilter === 'healthy' && item.eco.healthStatus !== 'healthy') return false;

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

  const lossCount = evaluatedServices.filter((s) => s.eco.healthStatus === 'loss').length;
  const lowMarginCount = evaluatedServices.filter((s) => s.eco.healthStatus === 'low-margin').length;
  const healthyCount = evaluatedServices.filter((s) => s.eco.healthStatus === 'healthy').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 bg-slate-900/80 border border-slate-800 p-4 sm:p-5 rounded-xl sm:rounded-2xl shadow-xl">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <span>Salon Menu & Fair Pricing Engine</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
              {filteredServices.length} items
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1">
            Plain-English view of what each service costs your salon in products, staff pay, and rent — and the fair price to offer clients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start sm:justify-end">
          {/* Card vs Table View Switcher */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition min-h-[34px] ${
                viewMode === 'cards'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Friendly visual cards view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition min-h-[34px] ${
                viewMode === 'table'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Dense spreadsheet table view"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            onClick={onApplyAllRecommendedPrices}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-amber-950/40 min-h-[38px] active:scale-95"
            title="Automatically update prices so no service runs at a loss"
          >
            <Sparkles className="w-4 h-4 text-slate-950 shrink-0" />
            <span>Fix All Loss Prices</span>
          </button>

          <button
            onClick={onAddNewService}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-rose-950/40 min-h-[38px] active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search service, e.g. Kera-Smooth, Wash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition min-h-[42px]"
            />
          </div>

          {/* Health Status Quick Filters */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 touch-scroll scrollbar-none">
            <button
              onClick={() => setHealthFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                healthFilter === 'all'
                  ? 'bg-slate-700 text-white border border-slate-600'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All ({salonData.services.length})
            </button>
            <button
              onClick={() => setHealthFilter('healthy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1 ${
                healthFilter === 'healthy'
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 font-bold'
                  : 'bg-slate-900/60 text-slate-400 hover:text-emerald-300 border border-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Good Profit ({healthyCount})</span>
            </button>
            <button
              onClick={() => setHealthFilter('low-margin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1 ${
                healthFilter === 'low-margin'
                  ? 'bg-amber-600/30 text-amber-300 border border-amber-500/50 font-bold'
                  : 'bg-slate-900/60 text-slate-400 hover:text-amber-300 border border-slate-800'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Thin Profit ({lowMarginCount})</span>
            </button>
            <button
              onClick={() => setHealthFilter('loss')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1 ${
                healthFilter === 'loss'
                  ? 'bg-rose-600/30 text-rose-300 border border-rose-500/50 font-bold'
                  : 'bg-slate-900/60 text-slate-400 hover:text-rose-300 border border-slate-800'
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              <span>Losing Money ({lossCount})</span>
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 hidden lg:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              <option value="default">Menu Order (Default)</option>
              <option value="diff-desc">Underpriced Items First</option>
              <option value="margin-asc">Lowest Profit First</option>
              <option value="price-desc">Highest Price First</option>
              <option value="duration-desc">Longest Duration First</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* ================= VIEW 1: FRIENDLY VISUAL CARDS VIEW (DEFAULT) ================= */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-full text-center py-16 text-slate-500 bg-slate-900/60 rounded-2xl border border-slate-800">
              No services found matching your search.
            </div>
          ) : (
            filteredServices.map((service) => {
              const { eco } = service;
              const isLoss = eco.healthStatus === 'loss';
              const isLow = eco.healthStatus === 'low-margin';

              return (
                <div
                  key={service.id}
                  className={`rounded-2xl p-5 border transition-all flex flex-col justify-between shadow-lg relative group ${
                    isLoss
                      ? 'bg-gradient-to-b from-rose-950/30 to-slate-900 border-rose-600/50 hover:border-rose-500'
                      : isLow
                      ? 'bg-slate-900/90 border-amber-500/40 hover:border-amber-400'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase tracking-wider">
                          {service.category}
                        </span>
                        <h3 className="font-bold text-base text-white mt-1.5 group-hover:text-rose-400 transition">
                          {service.name}
                        </h3>
                      </div>

                      {/* Health Status Pill */}
                      <div>
                        {isLoss ? (
                          <span className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                            <span>Losing Money!</span>
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                            <span>Thin Profit</span>
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Good Profit</span>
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
                      <span>Stylist: {eco.assignedStaffName}</span>
                    </div>

                    {/* Plain English Cost Breakdown */}
                    <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 my-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <FlaskConical className="w-3 h-3 text-rose-400" />
                          Creams & Products:
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.productCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-400" />
                          Stylist Wage:
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.laborCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-sky-400" />
                          Rent & Power share:
                        </span>
                        <span className="font-mono text-slate-200">{curr}{eco.overheadCost.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-slate-800 font-semibold text-slate-300">
                        <span>Total Salon Cost (Floor):</span>
                        <span className="font-mono text-white font-bold">{curr}{eco.baseCost.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Action Area */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Your Current Price:</span>
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 focus-within:border-rose-500 mt-0.5">
                          <span className="text-slate-500 text-xs">{curr}</span>
                          <input
                            type="number"
                            value={service.currentMenuPrice}
                            onChange={(e) => onUpdateServicePrice(service.id, Number(e.target.value))}
                            className="w-16 bg-transparent text-right font-bold text-white text-sm focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-amber-400 font-semibold block">
                          Suggested Offer:
                        </span>
                        <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
                          {curr}{eco.recommendedPrice}/-
                        </div>
                      </div>
                    </div>

                    {/* Net Profit Human Explainer */}
                    <div
                      className={`text-xs p-2 rounded-xl flex items-center justify-between ${
                        isLoss
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-700/50'
                          : 'bg-slate-950 text-slate-300 border border-slate-800'
                      }`}
                    >
                      <span>{isLoss ? 'Loss on this client:' : 'You keep in pocket:'}</span>
                      <strong
                        className={`font-mono ${
                          isLoss ? 'text-rose-400 font-black' : 'text-emerald-400 font-bold'
                        }`}
                      >
                        {isLoss
                          ? `-${curr}${Math.abs(eco.currentNetProfit).toFixed(0)}`
                          : `+${curr}${eco.currentNetProfit.toFixed(0)} (${eco.currentNetMarginPercent.toFixed(0)}%)`}
                      </strong>
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      {service.currentMenuPrice !== eco.recommendedPrice && (
                        <button
                          onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
                          className="flex-1 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Use {curr}{eco.recommendedPrice}</span>
                        </button>
                      )}

                      <button
                        onClick={() => onSelectServiceDetail(service)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        title="Inspect chemicals and recipe"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onEditService(service)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        title="Edit service details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteService(service.id)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                        title="Delete service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ================= VIEW 2: COMPACT TABLE VIEW ================= */}
      {viewMode === 'table' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3.5 px-4 sticky left-0 bg-slate-950 z-20 shadow-[2px_0_6px_rgba(0,0,0,0.6)] min-w-[180px]">
                    Service & Category
                  </th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Time</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Creams & Products</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Stylist Wage</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Rent/AC Share</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Total Salon Cost</th>
                  <th className="py-3.5 px-3 text-center whitespace-nowrap">Current Price</th>
                  <th className="py-3.5 px-3 text-center whitespace-nowrap">Suggested Offer</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Profit Status</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredServices.map((service) => {
                  const { eco } = service;
                  const isLoss = eco.healthStatus === 'loss';
                  const isLow = eco.healthStatus === 'low-margin';

                  return (
                    <tr
                      key={service.id}
                      className={`hover:bg-slate-800/40 transition-colors group ${
                        isLoss ? 'bg-rose-950/15' : ''
                      }`}
                    >
                      <td className={`py-3.5 px-4 sticky left-0 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)] min-w-[180px] ${
                        isLoss ? 'bg-slate-900/95 group-hover:bg-slate-850' : 'bg-slate-900/95 group-hover:bg-slate-850'
                      }`}>
                        <button
                          onClick={() => onSelectServiceDetail(service)}
                          className="font-bold text-slate-100 hover:text-rose-400 transition text-left flex flex-col"
                        >
                          <span className="text-xs sm:text-sm">{service.name}</span>
                          <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 mt-0.5">
                            {service.category} • {eco.assignedStaffName}
                          </span>
                        </button>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-300">
                        {service.durationMinutes} mins
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-300 font-mono">
                        {curr}{eco.productCost.toFixed(1)}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-300 font-mono">
                        {curr}{eco.laborCost.toFixed(1)}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-300 font-mono">
                        {curr}{eco.overheadCost.toFixed(1)}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap font-bold text-slate-200 font-mono">
                        {curr}{eco.baseCost.toFixed(1)}
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 bg-slate-950 border border-slate-700/80 rounded-lg px-2 py-1 focus-within:border-rose-500">
                          <span className="text-slate-500 text-xs">{curr}</span>
                          <input
                            type="number"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={service.currentMenuPrice}
                            onChange={(e) =>
                              onUpdateServicePrice(service.id, Number(e.target.value))
                            }
                            className="w-16 bg-transparent text-right font-bold text-white text-xs sm:text-sm focus:outline-none"
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <div className="font-extrabold text-amber-400 font-mono text-xs sm:text-base">
                          {curr}{eco.recommendedPrice}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {isLoss ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                            <span>Loss (-{curr}{Math.abs(eco.currentNetProfit).toFixed(0)})</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                            <span>Thin (+{curr}{eco.currentNetProfit.toFixed(0)})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Profit (+{curr}{eco.currentNetProfit.toFixed(0)})</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {service.currentMenuPrice !== eco.recommendedPrice && (
                            <button
                              onClick={() => onUpdateServicePrice(service.id, eco.recommendedPrice)}
                              title="Update to recommended price"
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition text-xs flex items-center gap-1 min-h-[34px]"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span className="hidden xl:inline text-[11px]">Apply</span>
                            </button>
                          )}

                          <button
                            onClick={() => onSelectServiceDetail(service)}
                            title="Inspect complete chemical & labor recipe"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition min-h-[34px] min-w-[34px] flex items-center justify-center"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => onEditService(service)}
                            title="Edit Service Details"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition min-h-[34px] min-w-[34px] flex items-center justify-center"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => onDeleteService(service.id)}
                            title="Delete Service"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition min-h-[34px] min-w-[34px] flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
