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
  Users,
  FlaskConical,
} from 'lucide-react';
import { calculateHourlyOverheadRate, calculateServiceEconomics } from '../utils/pricingCalculations';

export default function OverviewTab({
  salonData,
  analytics,
  onNavigateToServices,
  onOpenSettings,
}) {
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
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Quick Salon Health Alert */}
      {analytics.lossCount > 0 && (
        <div className="pro-card pro-accent-danger rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/25 shrink-0">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                {analytics.lossCount} services selling below true cost
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Based on your actual salon rent, staff wages, and electricity bills, these menu items lose money on every booking.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateToServices('loss')}
            className="shrink-0 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-lg shadow-md shadow-rose-950/40 transition flex items-center gap-1.5 min-h-[40px] active:scale-95"
          >
            <span>Review Loss Services</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main KPI Grid — 2 columns even on phones so Pro dashboard shows
          4 KPIs in 2 rows instead of 4 tall stacked rows on 390px screens */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {/* KPI 1: Monthly Overheads */}
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Monthly Overheads</span>
            <div className="p-2 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums tracking-tight">
              {curr}{analytics.monthlyOverheads.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-200">{curr}{Math.round(analytics.dailyOverheadCost).toLocaleString('en-IN')}/day</span>
              <span className="text-slate-600">•</span>
              <span>{capacity.workingDaysPerMonth} days/mo</span>
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Fixed Salon Bills</span>
            <span className="text-slate-200 font-medium">{salonData.expenses.length} Items</span>
          </div>
        </div>

        {/* KPI 2: Station Overhead Cost Per Minute */}
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Chair Overhead / Min</span>
            <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-200 border border-indigo-500/25">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums tracking-tight">
              {curr}{analytics.minuteOverheadRate.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-1">/ chair min</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {curr}{analytics.hourlyOverheadRate.toFixed(1)} / active station-hour
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Seat Utilization</span>
            <span className="text-slate-200 font-medium">{capacity.chairUtilizationPercent}% Occupancy</span>
          </div>
        </div>

        {/* KPI 3: Breakeven Volume */}
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Break-Even Target</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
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
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Overheads + Payroll</span>
            <span className="text-emerald-400 font-semibold">{curr}{Math.round(analytics.totalFixedMonthlyCommitment).toLocaleString('en-IN')}/mo</span>
          </div>
        </div>

        {/* KPI 4: Menu Health Score */}
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Menu Pricing Health</span>
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/25">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-mono tracking-tight">
              {Math.round((analytics.healthyCount / Math.max(1, analytics.totalServices)) * 100)}%
              <span className="text-xs sm:text-sm font-bold text-emerald-400 ml-2">Healthy</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {analytics.healthyCount} Healthy
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {analytics.lowMarginCount} Thin
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                {analytics.lossCount} Loss
              </span>
            </div>
          </div>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Target Profit Margin</span>
            <span className="text-white font-semibold font-mono tabular-nums">{salonInfo.defaultTargetMargin}% Net</span>
          </div>
        </div>
      </div>

      {/* Interactive What-If Simulator & Sensitivity Analysis */}
      <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-300" />
              <span>Real-Time Salon Profitability Simulator</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Simulate how chair utilization or target profit margins impact your salon costs and service prices.
            </p>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-xs text-indigo-200 hover:text-white font-semibold px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-400/50 transition min-h-[32px] active:scale-95"
          >
            Edit Base Salon Parameters
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          {/* Slider 1: Utilization Rate */}
          <div className="bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-200">Chair Occupancy / Utilization</span>
              <span className="font-bold text-white font-mono tabular-nums text-base">{simUtilization}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="95"
              step="5"
              value={simUtilization}
              onChange={(e) => setSimUtilization(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>30% (Slow Season)</span>
              <span>65% (Typical Salon Avg)</span>
              <span>95% (Peak Festive/Wedding)</span>
            </div>
            <div className="pt-2 text-xs text-slate-300 flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
              <span>Simulated Overhead Cost/Minute:</span>
              <span className="font-bold text-white font-mono tabular-nums">{curr}{simMinuteOverhead.toFixed(2)}/min</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              💡 <em>Insight:</em> When chair occupancy increases from 50% to 75%, your overhead cost per service drops by ~33%, instantly increasing your salon's net take-home profit without raising prices!
            </p>
          </div>

          {/* Slider 2: Target Desired Net Margin */}
          <div className="bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-slate-200">Target Profit Margin</span>
              <span className="font-bold text-white font-mono tabular-nums text-base">{simTargetMargin}%</span>
            </div>
            <input
              type="range"
              min="15"
              max="65"
              step="5"
              value={simTargetMargin}
              onChange={(e) => setSimTargetMargin(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>15% (Budget Tier)</span>
              <span>35% (Industry Standard)</span>
              <span>65% (Luxury Boutique)</span>
            </div>
            <div className="pt-2 text-xs text-slate-300 flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
              <span>Sample 35-min Hair Cut Price @ {simTargetMargin}%:</span>
              <span className="font-bold text-white font-mono tabular-nums">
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
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-lg">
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
            {analytics.lossCount + analytics.lowMarginCount === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                <p className="font-semibold text-emerald-400">🎉 All services are healthy!</p>
                <p className="text-[11px] text-slate-500 mt-1">Zero loss-making or thin margin items in your menu.</p>
              </div>
            ) : (
              analytics.serviceEconomics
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
                ))
            )}
          </div>
        </div>

        {/* High Performing / Healthy Services */}
        <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-lg">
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
            {analytics.healthyCount === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                <p className="font-semibold text-amber-400">No healthy margin services yet.</p>
                <p className="text-[11px] text-slate-500 mt-1">Review your cost structure or use the 1-Click Fixer.</p>
              </div>
            ) : (
              analytics.serviceEconomics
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
                      <div className="text-sm font-bold text-emerald-400 font-mono">
                        {curr}{service.currentMenuPrice}
                      </div>
                      <div className="text-xs font-semibold text-slate-400 mt-0.5">
                        Margin: <span className="text-emerald-300 font-bold">{service.currentNetMarginPercent.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Salon Industry Financial Health Benchmark Scorecard — unified professional theme */}
      {(() => {
        const costStatus = (value, max) => {
          if (value <= max) return 'success';
          if (value <= max * 1.2) return 'warning';
          return 'danger';
        };
        const profitStatus = (value, min) => {
          if (value >= min + 5) return 'success';
          if (value >= min) return 'warning';
          return 'danger';
        };
        const tone = {
          success: {
            bar: 'bg-emerald-500',
            badge: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
            dot: 'bg-emerald-400',
            icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
            label: 'On track',
          },
          warning: {
            bar: 'bg-amber-500',
            badge: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
            dot: 'bg-amber-400',
            icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
            label: 'Watch',
          },
          danger: {
            bar: 'bg-rose-500',
            badge: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
            dot: 'bg-rose-400',
            icon: <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
            label: 'Needs action',
          },
        };
        const cards = [
          {
            key: 'cogs',
            icon: <FlaskConical className="w-4 h-4 text-indigo-300" />,
            title: 'Product Cost',
            sub: 'Creams, colours & disposables',
            direction: 'Lower is better',
            value: analytics.cogsRatio,
            targetLabel: 'Target 8–15%',
            scaleMax: 24,
            targetAt: 15,
            status: costStatus(analytics.cogsRatio, 15),
            advice:
              analytics.cogsRatio <= 15
                ? 'Portion control is working. Keep weighing bowls exact.'
                : 'Creams are eating profit. Check bowl quantity, wastage & over-mixing.',
          },
          {
            key: 'labor',
            icon: <Users className="w-4 h-4 text-indigo-300" />,
            title: 'Stylist Pay',
            sub: 'Salaries + commissions',
            direction: 'Lower is better',
            value: analytics.laborRatio,
            targetLabel: 'Target 30–40%',
            scaleMax: 55,
            targetAt: 40,
            status: costStatus(analytics.laborRatio, 40),
            advice:
              analytics.laborRatio <= 20
                ? 'Very lean pay cost. Great for profit — ensure good stylists stay rewarded.'
                : analytics.laborRatio <= 40
                  ? 'Pay is well balanced against menu prices. No change needed.'
                  : 'Pay is high vs menu prices. Raise thin prices before adding staff.',
          },
          {
            key: 'overhead',
            icon: <Building2 className="w-4 h-4 text-indigo-300" />,
            title: 'Shop Running Cost',
            sub: 'Rent, power, bills per chair',
            direction: 'Lower is better',
            value: analytics.overheadRatio,
            targetLabel: 'Target 20–30%',
            scaleMax: 45,
            targetAt: 30,
            status: costStatus(analytics.overheadRatio, 30),
            advice:
              analytics.overheadRatio <= 30
                ? 'Chairs are covering rent well. Fill gaps to push this even lower.'
                : 'Rent load is heavy. Increase bookings per chair instead of raising all prices.',
          },
          {
            key: 'profit',
            icon: <TrendingUp className="w-4 h-4 text-indigo-300" />,
            title: 'Profit You Keep',
            sub: 'Net take-home per ₹100 billed',
            direction: 'Higher is better',
            value: analytics.profitRatio,
            targetLabel: 'Target 15–30%+',
            scaleMax: 60,
            targetAt: 15,
            status: profitStatus(analytics.profitRatio, 15),
            advice:
              analytics.profitRatio >= 20
                ? 'Strong, bankable profit. Protect it — avoid flat discounts.'
                : 'Loss services are eating take-home. Fix below-cost items first.',
          },
        ];
        return (
          <div className="bg-[#0d1528] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-300" />
                  <span>Salon Financial Health vs Industry Benchmarks</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Full-menu view from your real rent, wages &amp; menu prices. One colour language: green = on track, amber = watch, red = fix now.
                </p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-200 font-semibold border border-indigo-500/30 whitespace-nowrap">
                Professional Business Audit
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {cards.map((c) => {
                const t = tone[c.status];
                const fillPct = Math.max(4, Math.min(100, (c.value / c.scaleMax) * 100));
                const targetPct = Math.min(100, (c.targetAt / c.scaleMax) * 100);
                return (
                  <div key={c.key} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/25 shrink-0">
                          {c.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-white leading-tight truncate">{c.title}</div>
                          <div className="text-[11px] text-slate-400 leading-tight truncate">{c.sub}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${t.badge}`}>
                        {t.label}
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="text-[26px] leading-none font-black text-white font-mono tabular-nums tracking-tight">
                        {c.value.toFixed(1)}
                        <span className="text-sm font-bold text-slate-400">%</span>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-slate-300 whitespace-nowrap">{c.targetLabel}</div>
                        <div className="text-[10px] text-slate-500 whitespace-nowrap">{c.direction}</div>
                      </div>
                    </div>

                    <div className="relative pt-1">
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-visible relative">
                        <div style={{ width: `${fillPct}%` }} className={`h-2 rounded-full transition-all ${t.bar}`} />
                        <div
                          style={{ left: `${targetPct}%` }}
                          className="absolute -top-1 -bottom-1 w-0.5 bg-white/70 rounded"
                          title={`Target boundary: ${c.targetAt}%`}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                        <span>0%</span>
                        <span>Target line ≤{c.key === 'profit' ? '≥' : ''}{c.targetAt}%</span>
                        <span>{c.scaleMax}%</span>
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-300 flex items-start gap-1.5 pt-1 border-t border-slate-800/70">
                      {t.icon}
                      <span>{c.advice}</span>
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap pt-1">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> On track</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Watch — review this month</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> Needs action — fix prices or costs</span>
              <span className="text-slate-600">•</span>
              <span>White vertical line = top of healthy range.</span>
            </p>
          </div>
        );
      })()}
    </div>
  );
}
