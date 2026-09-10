import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
  Clock,
  Coins,
  Building2,
  Armchair,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Percent,
  Sliders,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { calculateHourlyOverheadRate, calculateServiceEconomics } from '../utils/pricingCalculations';

export default function OverviewTab({ salonData, analytics, onNavigateToServices, onOpenSettings }) {
  const { salonInfo, capacity } = salonData;
  const curr = salonInfo.currency || '₹';

  // Interactive quick simulation sliders on the dashboard
  const [simUtilization, setSimUtilization] = useState(capacity.chairUtilizationPercent || 65);
  const [simTargetMargin, setSimTargetMargin] = useState(salonInfo.defaultTargetMargin || 35);

  // Compute simulated overhead per minute dynamically using standard TDABC engine
  const simOverheadRates = useMemo(() => {
    return calculateHourlyOverheadRate(salonData.expenses, {
      ...capacity,
      chairUtilizationPercent: simUtilization,
    });
  }, [salonData.expenses, capacity, simUtilization]);
  const simMinuteOverhead = simOverheadRates.minuteRate;

  // Sample haircut dynamic pricing simulation
  const sampleHairCut = useMemo(() => {
    const services = Array.isArray(salonData.services) ? salonData.services : [];
    return services.find((s) => s.name === 'Hair Cut') || services[0];
  }, [salonData.services]);

  const simHairCutPrice = useMemo(() => {
    if (!sampleHairCut) return 0;
    const simSalonData = {
      ...salonData,
      capacity: { ...capacity, chairUtilizationPercent: simUtilization },
      salonInfo: { ...salonInfo, defaultTargetMargin: simTargetMargin },
    };
    const simEco = calculateServiceEconomics(
      { ...sampleHairCut, targetMarginPercent: simTargetMargin },
      simSalonData
    );
    return simEco.recommendedPrice;
  }, [sampleHairCut, salonData, capacity, salonInfo, simUtilization, simTargetMargin]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Banner & Quick Salon Health Alert */}
      {analytics.lossCount > 0 && (
        <div className="bg-gradient-to-r from-rose-950/80 via-rose-900/40 to-slate-900 border border-rose-600/50 rounded-2xl p-4 sm:p-5 shadow-xl shadow-rose-950/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 shrink-0">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Action Required: {analytics.lossCount} Services Selling Below True Cost!
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Based on your actual salon rent, staff wages, and electricity bills, these menu items are losing money every time a client books them.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateToServices('loss')}
            className="shrink-0 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-semibold rounded-xl transition shadow-md shadow-rose-900/50 flex items-center gap-1.5"
          >
            <span>Review Loss Services</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main KPI Grid with Luxury Styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* KPI 1: Monthly Overheads */}
        <div className="bg-gradient-to-b from-slate-900/90 via-slate-900/70 to-slate-950 border border-sky-500/30 hover:border-sky-400/70 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-sky-950/30 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Monthly Overheads</span>
            <div className="p-2 sm:p-2.5 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 group-hover:scale-110 transition-transform">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-mono tracking-tight">
              {curr}{analytics.monthlyOverheads.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-medium flex-wrap">
              <span className="text-sky-300">{curr}{Math.round(analytics.dailyOverheadCost).toLocaleString('en-IN')}/day</span>
              <span className="text-slate-600">•</span>
              <span>{capacity.workingDaysPerMonth} days/mo</span>
            </p>
          </div>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Fixed Salon Bills</span>
            <span className="text-sky-400 font-semibold">{salonData.expenses.length} Items</span>
          </div>
        </div>

        {/* KPI 2: Station Overhead Cost Per Minute */}
        <div className="bg-gradient-to-b from-slate-900/90 via-slate-900/70 to-slate-950 border border-amber-500/30 hover:border-amber-400/70 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-amber-950/30 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Chair Overhead / Min</span>
            <div className="p-2 sm:p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-black text-amber-400 font-mono tracking-tight">
              {curr}{analytics.minuteOverheadRate.toFixed(2)}
              <span className="text-xs sm:text-sm font-semibold text-slate-400 ml-1">/ chair min</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {curr}{analytics.hourlyOverheadRate.toFixed(1)} / active station-hour
            </p>
          </div>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Seat Utilization</span>
            <span className="text-amber-400 font-semibold">{capacity.chairUtilizationPercent}% Occupancy</span>
          </div>
        </div>

        {/* KPI 3: Breakeven Volume */}
        <div className="bg-gradient-to-b from-slate-900/90 via-slate-900/70 to-slate-950 border border-emerald-500/30 hover:border-emerald-400/70 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-emerald-950/30 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Break-Even Target</span>
            <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-black text-emerald-400 font-mono tracking-tight">
              {analytics.breakEvenServicesPerMonth}
              <span className="text-xs sm:text-sm font-semibold text-slate-400 ml-1">services/mo</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              ~{analytics.breakEvenServicesPerDay} clients/day to break even
            </p>
          </div>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Overheads + Payroll</span>
            <span className="text-emerald-400 font-semibold">{curr}{Math.round(analytics.totalFixedMonthlyCommitment).toLocaleString('en-IN')}/mo</span>
          </div>
        </div>

        {/* KPI 4: Menu Health Score */}
        <div className="bg-gradient-to-b from-slate-900/90 via-slate-900/70 to-slate-950 border border-rose-500/30 hover:border-rose-400/70 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl shadow-rose-950/30 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-rose-400 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Menu Pricing Health</span>
            <div className="p-2 sm:p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 group-hover:scale-110 transition-transform">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-mono tracking-tight">
              {Math.round((analytics.healthyCount / Math.max(1, analytics.totalServices)) * 100)}%
              <span className="text-xs sm:text-sm font-bold text-emerald-400 ml-2">Healthy</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {analytics.healthyCount} Safe
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {analytics.lowMarginCount} Thin
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {analytics.lossCount} Loss
              </span>
            </div>
          </div>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Target Profit Margin</span>
            <span className="text-rose-400 font-semibold">{salonInfo.defaultTargetMargin}% Net</span>
          </div>
        </div>
      </div>

      {/* Interactive What-If Simulator & Sensitivity Analysis */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-amber-400" />
              <span>Real-Time Salon Profitability Simulator</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Simulate how chair utilization or target profit margins impact your salon costs and service prices.
            </p>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4"
          >
            Edit Base Salon Parameters
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          {/* Slider 1: Utilization Rate */}
          <div className="bg-slate-950/60 p-4 sm:p-5 rounded-xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-200">Chair Occupancy / Utilization</span>
              <span className="font-bold text-amber-400 text-base">{simUtilization}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="95"
              step="5"
              value={simUtilization}
              onChange={(e) => setSimUtilization(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>30% (Slow Season)</span>
              <span>65% (Typical Salon Avg)</span>
              <span>95% (Peak Festive/Wedding)</span>
            </div>
            <div className="pt-2 text-xs text-slate-300 flex items-center justify-between bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span>Simulated Overhead Cost/Minute:</span>
              <span className="font-bold text-amber-300">{curr}{simMinuteOverhead.toFixed(2)}/min</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              💡 <em>Insight:</em> When chair occupancy increases from 50% to 75%, your overhead cost per service drops by ~33%, instantly increasing your salon's net take-home profit without raising prices!
            </p>
          </div>

          {/* Slider 2: Target Desired Net Margin */}
          <div className="bg-slate-950/60 p-4 sm:p-5 rounded-xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-200">Target Profit Margin Target</span>
              <span className="font-bold text-rose-400 text-base">{simTargetMargin}%</span>
            </div>
            <input
              type="range"
              min="15"
              max="65"
              step="5"
              value={simTargetMargin}
              onChange={(e) => setSimTargetMargin(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>15% (Budget Tier)</span>
              <span>35% (Industry Standard)</span>
              <span>65% (Luxury Boutique)</span>
            </div>
            <div className="pt-2 text-xs text-slate-300 flex items-center justify-between bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span>Sample 35-min Hair Cut Price @ {simTargetMargin}%:</span>
              <span className="font-bold text-rose-300">
                {curr}{simHairCutPrice}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              💡 <em>Formula:</em> Price = Base Cost ÷ (1 - Margin% - Commission%). Every rupee above break-even is pure salon owner profit.
            </p>
          </div>
        </div>
      </div>

      {/* Critical Highlight Tables: Underpriced vs Top Healthy Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Underpriced / Loss Services */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Underpriced / Loss Services</span>
            </h3>
            <button
              onClick={() => onNavigateToServices('loss')}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <span>View All ({analytics.lossCount + analytics.lowMarginCount})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/80 mt-2 max-h-80 overflow-y-auto pr-1">
            {analytics.serviceEconomics
              .filter((s) => s.healthStatus !== 'healthy')
              .slice(0, 5)
              .map((service) => (
                <div key={service.serviceId} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-100 text-sm">{service.serviceName}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {service.category} • {service.durationMinutes} mins • Cost: {curr}{service.totalCurrentCost.toFixed(0)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-300">
                      Current: <span className="line-through text-slate-500">{curr}{service.currentMenuPrice}</span>
                    </div>
                    <div className="text-xs font-bold text-rose-400 flex items-center justify-end gap-1 mt-0.5">
                      Rec: {curr}{service.recommendedPrice}
                      <span className="text-[10px] px-1 py-0.2 rounded bg-rose-500/20 text-rose-300">
                        {service.healthStatus === 'loss' ? 'LOSS' : 'THIN'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* High Performing / Healthy Services */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Healthy Margin Services (Top Starters)</span>
            </h3>
            <button
              onClick={() => onNavigateToServices('healthy')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              <span>View All ({analytics.healthyCount})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/80 mt-2 max-h-80 overflow-y-auto pr-1">
            {analytics.serviceEconomics
              .filter((s) => s.healthStatus === 'healthy')
              .slice(0, 5)
              .map((service) => (
                <div key={service.serviceId} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-100 text-sm">{service.serviceName}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {service.category} • {service.durationMinutes} mins • Net Profit: {curr}{service.currentNetProfit.toFixed(0)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-400">
                      {curr}{service.currentMenuPrice}
                    </div>
                    <div className="text-xs font-semibold text-slate-400 mt-0.5">
                      Margin: <span className="text-emerald-300 font-bold">{service.currentNetMarginPercent.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Salon Industry Financial Health Benchmark Scorecard */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Salon Financial Health vs Global Industry Benchmarks</span>
            </h3>
            <p className="text-xs text-slate-400">
              Evaluated across your entire current menu pricing and operational cost structure.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-semibold border border-slate-700">
            Professional Business Audit
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* COGS */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Product COGS Ratio</span>
              <span className="text-slate-500">Target: 8% - 15%</span>
            </div>
            <div className="text-2xl font-black text-rose-400 font-mono">
              {analytics.cogsRatio.toFixed(1)}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, (analytics.cogsRatio / 20) * 100)}%` }}
                className={`h-full ${analytics.cogsRatio <= 15 ? 'bg-emerald-500' : 'bg-rose-500'}`}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {analytics.cogsRatio <= 15
                ? '✅ Excellent chemical inventory control & product yield.'
                : '⚠️ Product usage is slightly high; review portion control & wastage.'}
            </p>
          </div>

          {/* Labor */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Stylist Labor Ratio</span>
              <span className="text-slate-500">Target: 30% - 40%</span>
            </div>
            <div className="text-2xl font-black text-amber-400 font-mono">
              {analytics.laborRatio.toFixed(1)}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, (analytics.laborRatio / 50) * 100)}%` }}
                className={`h-full ${analytics.laborRatio <= 42 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {analytics.laborRatio <= 40
                ? '✅ Healthy labor cost alignment with service revenue.'
                : 'ℹ️ Stylist wages + commissions are high relative to low service prices.'}
            </p>
          </div>

          {/* Overheads */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Salon Overhead Ratio</span>
              <span className="text-slate-500">Target: 20% - 30%</span>
            </div>
            <div className="text-2xl font-black text-sky-400 font-mono">
              {analytics.overheadRatio.toFixed(1)}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, (analytics.overheadRatio / 40) * 100)}%` }}
                className={`h-full ${analytics.overheadRatio <= 30 ? 'bg-emerald-500' : 'bg-sky-500'}`}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {analytics.overheadRatio <= 30
                ? '✅ Fixed overheads are efficiently covered by chair capacity.'
                : 'ℹ️ Increase chair occupancy to spread rent over more services.'}
            </p>
          </div>

          {/* Net Profit */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Salon Net Margin Ratio</span>
              <span className="text-slate-500">Target: 15% - 30%+</span>
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {analytics.profitRatio.toFixed(1)}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, (analytics.profitRatio / 40) * 100)}%` }}
                className={`h-full ${analytics.profitRatio >= 15 ? 'bg-emerald-500' : 'bg-rose-500'}`}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {analytics.profitRatio >= 20
                ? '🏆 Outstanding business profitability for salon owners.'
                : '⚠️ Several loss services are eroding your overall salon take-home profit.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
