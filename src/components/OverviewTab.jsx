import React, { useState, useMemo } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Clock,
  Building2,
  Armchair,
  TrendingUp,
  Sliders,
  Sparkles,
  FlaskConical,
  Users,
  ArrowUpRight,
  Info,
  Wallet,
  Target,
  Flame,
} from 'lucide-react';
import { calculateHourlyOverheadRate, calculateServiceEconomics, calculateBreakEvenSensitivity } from '../utils/pricingCalculations';

/**
 * OverviewTab — Pro Dashboard (no stepwise flow)
 *
 * Team decisions (Salon Business + UX + Senior Eng):
 * 1. NO steps: owners scan a dashboard, they don't follow a tutorial.
 *    Sections are independent cards: Health → Pro numbers → Money flow + Simulator → Actions.
 * 2. Simulator is ONE card: "How busy?" and "Profit you want" live together
 *    because busy% changes overhead/min which changes the safe price.
 *    Splitting them hid cause → effect.
 * 3. Pro audit numbers are always visible (Pro mode = consultants want hard
 *    numbers without expanding a collapsed section at the page end).
 * 4. Money flow uses triple encoding: donut + segmented bar + ₹ amounts per
 *    segment, so % is never abstract.
 *
 * Math: only calls pricingCalculations helpers. Never writes to salonData.
 * Props API unchanged: { salonData, analytics, onNavigateToServices, onOpenSettings }
 */
export default function OverviewTab({
  salonData,
  analytics,
  onNavigateToServices,
  onOpenSettings,
}) {
  const { salonInfo = {}, capacity = {} } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const safeAnalytics = analytics || {};
  const hasServices = (safeAnalytics.totalServices || 0) > 0;
  const hairStations = Math.max(0, Number(capacity.hairStations) || 0);
  const treatmentRooms = Math.max(0, Number(capacity.treatmentRooms) || 0);
  const totalStations = Math.max(1, hairStations + treatmentRooms);
  const workingDays = Math.max(1, Number(capacity.workingDaysPerMonth) || 26);
  const hoursPerDay = Math.max(1, Number(capacity.operatingHoursPerDay) || 10);
  // 0% busy is a valid edge (closed/test) — do not force it to 65%.
  const rawBusy = Number(capacity.chairUtilizationPercent);
  const actualBusy = Number.isFinite(rawBusy) ? Math.max(0, Math.min(100, rawBusy)) : 65;

  const dailyTotalFixed = useMemo(() => {
    const v = safeAnalytics.dailyFixedCommitment;
    if (Number.isFinite(Number(v))) return Number(v);
    return Math.round((Number(safeAnalytics.totalFixedMonthlyCommitment) || 0) / workingDays);
  }, [analytics, workingDays]);

  const dailyBills = useMemo(() => {
    return Math.round(Number(safeAnalytics.dailyOverheadCost) || 0);
  }, [analytics]);

  const dailyPayroll = useMemo(() => {
    return Math.max(0, dailyTotalFixed - dailyBills);
  }, [dailyTotalFixed, dailyBills]);

  const clientsPerChairDay = useMemo(() => {
    const v = safeAnalytics.breakEvenClientsPerChairDay;
    if (Number.isFinite(Number(v))) return Number(v);
    const perDay = Number(safeAnalytics.breakEvenServicesPerDay) || 0;
    return Number((perDay / totalStations).toFixed(1));
  }, [analytics, totalStations]);

  // No phantom defaults: empty catalog shows 0 with an explicit empty-state, not fake ₹724.
  const avgTicket = useMemo(() => {
    const v = Number(safeAnalytics.avgCurrentPrice);
    return hasServices && Number.isFinite(v) ? Math.round(v) : 0;
  }, [analytics]);

  const avgCM = useMemo(() => {
    const v = Number(safeAnalytics.avgContributionMargin);
    return hasServices && Number.isFinite(v) ? Math.round(v) : 0;
  }, [analytics]);

  const dailyBERevenue = useMemo(() => {
    const v = Number(safeAnalytics.breakEvenRevenuePerDay);
    if (Number.isFinite(v) && v > 0) return Math.round(v);
    if (dailyTotalFixed > 0 && avgCM > 0 && avgTicket > 0) {
      const cmr = avgCM / avgTicket;
      return Math.round(dailyTotalFixed / cmr);
    }
    return 0;
  }, [analytics, dailyTotalFixed, avgCM, avgTicket]);

  const monthlyBERevenue = useMemo(() => {
    const v = Number(safeAnalytics.breakEvenRevenuePerMonth);
    if (Number.isFinite(v) && v > 0) return Math.round(v);
    return dailyBERevenue * workingDays;
  }, [analytics, dailyBERevenue, workingDays]);

  const cmrPercent = useMemo(() => {
    const v = Number(safeAnalytics.contributionMarginRatio);
    if (Number.isFinite(v)) return v.toFixed(1);
    if (!hasServices) return '0.0';
    return avgTicket > 0 ? ((avgCM / avgTicket) * 100).toFixed(1) : '0.0';
  }, [analytics, avgCM, avgTicket]);

  const avgNetMargin = useMemo(() => {
    const v = Number(safeAnalytics.avgCurrentMargin);
    if (!hasServices) return 0;
    return Number.isFinite(v) ? Math.round(v) : 0;
  }, [analytics]);

  const [selectedTicketTier, setSelectedTicketTier] = useState('avg'); // 'low' | 'mix' | 'avg'
  const [showBreakEvenDetails, setShowBreakEvenDetails] = useState(false);

  // Dynamic ticket sensitivity calculations for salon owner decision-making
  const sensitivityData = useMemo(() => {
    if (analytics?.breakEvenSensitivity) {
      return analytics.breakEvenSensitivity;
    }
    return calculateBreakEvenSensitivity(salonData, {
      ...analytics,
      dailyFixedCommitment: dailyTotalFixed,
      avgCurrentPrice: avgTicket,
      avgContributionMargin: avgCM,
      contributionMarginRatio: Number(cmrPercent),
      breakEvenServicesPerDay: analytics?.breakEvenServicesPerDay,
    });
  }, [analytics, salonData, dailyTotalFixed, avgTicket, avgCM, cmrPercent]);

  // ── Unified what-if playground (preview only — never writes to salonData) ──
  const [simBusy, setSimBusy] = useState(actualBusy);
  const [simProfit, setSimProfit] = useState(Number(salonInfo.defaultTargetMargin) || 35);

  const safeSalonData = salonData || {};
  const simOverhead = useMemo(() => {
    return calculateHourlyOverheadRate(safeSalonData.expenses, {
      ...capacity,
      chairUtilizationPercent: simBusy,
    });
  }, [safeSalonData.expenses, capacity, simBusy]);

  const sampleService = useMemo(() => {
    const list = Array.isArray(safeSalonData.services) ? safeSalonData.services : [];
    return list.find((s) => s.name === 'Hair Cut') || list[0] || null;
  }, [safeSalonData.services]);

  const simSample = useMemo(() => {
    if (!sampleService) return { price: 0, baseCost: 0 };
    const simData = {
      ...salonData,
      capacity: { ...capacity, chairUtilizationPercent: simBusy },
      salonInfo: { ...salonInfo, defaultTargetMargin: simProfit },
    };
    try {
      const eco = calculateServiceEconomics(
        { ...sampleService, targetMarginPercent: simProfit },
        simData
      );
      const price = Number(eco?.recommendedPrice);
      return {
        price: Number.isFinite(price) ? price : 0,
        baseCost: Number(eco?.baseCost) || 0,
      };
    } catch {
      return { price: 0, baseCost: 0 };
    }
  }, [sampleService, salonData, capacity, salonInfo, simBusy, simProfit]);

  // Baseline per-min vs simulated — proves busy% → cost → price link
  const basePerMin = Number(safeAnalytics.minuteOverheadRate) || 0;
  const simPerMin = Number(simOverhead.minuteRate) || 0;
  const perMinDelta = simPerMin - basePerMin;
  const busyLabel =
    simBusy < 40 ? 'Off-season' : simBusy < 55 ? 'Quiet days' : simBusy <= 75 ? 'Steady flow' : 'Festive rush';

  // ── Health headline ──
  const total = Math.max(1, safeAnalytics.totalServices || 0);
  const healthyPct = Math.round(((safeAnalytics.healthyCount || 0) / total) * 100);
  const needsFix = (safeAnalytics.lossCount || 0) + (safeAnalytics.lowMarginCount || 0);
  const isAllHealthy = needsFix === 0;

  const healthTone = !hasServices
    ? 'Add your first service to start tracking real-time salon profitability and unit economics.'
    : isAllHealthy
    ? 'All catalog services generate healthy, protected net profit above operational delivery costs.'
    : safeAnalytics.lossCount > 0
      ? `${safeAnalytics.lossCount} service${safeAnalytics.lossCount === 1 ? ' is' : 's are'} currently priced below delivery cost — each booking causes a direct unrecovered loss.`
      : `${safeAnalytics.lowMarginCount} service${safeAnalytics.lowMarginCount === 1 ? ' has' : 's have'} a razor-thin profit margin — minor cost fluctuations or stylist commissions will eliminate net earnings.`;

  // ── Attention + winners ──
  const attentionList = useMemo(() => {
    const list = Array.isArray(safeAnalytics.serviceEconomics) ? safeAnalytics.serviceEconomics : [];
    return list
      .filter((s) => s.healthStatus !== 'healthy')
      .sort((a, b) => {
        const rank = (s) => (s.healthStatus === 'loss' ? 0 : 1);
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        return (a.currentNetProfit || 0) - (b.currentNetProfit || 0);
      })
      .slice(0, 5);
  }, [analytics]);

  const winnersList = useMemo(() => {
    const list = Array.isArray(safeAnalytics.serviceEconomics) ? safeAnalytics.serviceEconomics : [];
    return list
      .filter((s) => s.healthStatus === 'healthy')
      .sort((a, b) => (b.currentNetProfit || 0) - (a.currentNetProfit || 0))
      .slice(0, 5);
  }, [analytics]);

  // ── Money flow: % + ₹ totals + donut ──
  const moneyTotals = useMemo(() => {
    const list = Array.isArray(safeAnalytics.serviceEconomics) ? safeAnalytics.serviceEconomics : [];
    let revenue = 0;
    let creams = 0;
    let pay = 0;
    let bills = 0;
    let keep = 0;
    for (const s of list) {
      const net = Number(s.currentNetRevenue ?? s.currentMenuPrice) || 0;
      revenue += net;
      creams += Number(s.productCost) || 0;
      pay += (Number(s.laborCost) || 0) + (Number(s.currentCommissionAmt) || 0);
      bills += Number(s.overheadCost) || 0;
      keep += Number(s.currentNetProfit) || 0;
    }
    return { revenue, creams, pay, bills, keep };
  }, [analytics.serviceEconomics]);

  const flowSegments = useMemo(() => {
    const defs = [
      {
        key: 'creams',
        icon: <FlaskConical className="w-4 h-4" />,
        label: 'Products & Materials',
        proLabel: 'Direct Chemical Costs',
        value: Number(analytics.cogsRatio) || 0,
        rupees: moneyTotals.creams,
        target: 'Benchmark 8–15%',
        healthy: (Number(analytics.cogsRatio) || 0) <= 15,
        color: '#e5b842',
        bar: 'bg-gold-500',
        text: 'text-gold-200',
        advice:
          (analytics.cogsRatio || 0) <= 15
            ? 'Chemical portion control is optimal. Bowl mixing ratios and material usage are well calibrated.'
            : 'Product costs are elevated. Audit color bowl formulas, developer ratios, and dispensing waste.',
      },
      {
        key: 'pay',
        icon: <Users className="w-4 h-4" />,
        label: 'Stylist Direct Labor',
        proLabel: 'Base Payroll & Commission',
        value: Number(analytics.laborRatio) || 0,
        rupees: moneyTotals.pay,
        target: 'Benchmark 30–40%',
        healthy: (Number(analytics.laborRatio) || 0) <= 40,
        color: '#94a3b8',
        bar: 'bg-slate-400',
        text: 'text-slate-300',
        advice:
          (analytics.laborRatio || 0) <= 40
            ? 'Direct labor and commissions are well balanced against service billing rates.'
            : 'Labor share is high relative to menu rates. Consider adjusting pricing on thin-margin services.',
      },
      {
        key: 'bills',
        icon: <Building2 className="w-4 h-4" />,
        label: 'Facility & Chair Overhead',
        proLabel: 'Premises & Utilities / Chair-Min',
        value: Number(analytics.overheadRatio) || 0,
        rupees: moneyTotals.bills,
        target: 'Benchmark 20–30%',
        healthy: (Number(analytics.overheadRatio) || 0) <= 30,
        color: '#fbbf24',
        bar: 'bg-amber-500',
        text: 'text-amber-300',
        advice:
          (analytics.overheadRatio || 0) <= 30
            ? 'Station occupancy is effectively absorbing premises rent, electricity, and salon upkeep.'
            : 'Overhead share is elevated. Increasing chair occupancy or daily booking density will lower per-minute costs.',
      },
      {
        key: 'keep',
        icon: <TrendingUp className="w-4 h-4" />,
        label: 'Retained Net Profit',
        proLabel: 'Net Profit Margin',
        value: Number(analytics.profitRatio) || 0,
        rupees: moneyTotals.keep,
        target: 'Benchmark 15%+',
        healthy: (Number(analytics.profitRatio) || 0) >= 15,
        color: '#34d399',
        bar: 'bg-emerald-500',
        text: 'text-emerald-300',
        advice:
          (analytics.profitRatio || 0) >= 15
            ? 'Strong net take-home earnings. Maintain pricing discipline and avoid broad flat discounts.'
            : 'Net margin is compressed. Review below-cost and thin-margin services to lift retained salon earnings.',
      },
    ];
    // Bar widths use non-negative shares; donut clamps the same way.
    // Zero-value segments render 0% (no phantom 4%) so bar and donut agree.
    const positiveTotal = defs.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    return defs.map((s) => ({
      ...s,
      widthPct: Math.min(100, (Math.max(0, s.value) / positiveTotal) * 100),
    }));
  }, [analytics]);

  const donutStyle = useMemo(() => {
    const positiveSum = flowSegments.reduce((t, x) => t + Math.max(0, x.value), 0) || 1;
    let acc = 0;
    const stops = [];
    for (const s of flowSegments) {
      const share = Math.max(0, s.value);
      if (share <= 0) continue;
      const startDeg = (acc / 100) * 360;
      acc += (share / positiveSum) * 100;
      const endDeg = (acc / 100) * 360;
      stops.push(`${s.color} ${startDeg.toFixed(1)}deg ${endDeg.toFixed(1)}deg`);
    }
    if (stops.length === 0) return { background: '#191d29' };
    return { background: `conic-gradient(${stops.join(', ')})` };
  }, [flowSegments]);

  const keepPct = Number(analytics.profitRatio) || 0;
  const isOverallLoss = moneyTotals.keep < 0;

  // Chair visual — max 8 icons, then +n
  const chairIcons = useMemo(() => {
    const show = Math.min(totalStations, 8);
    return Array.from({ length: show }, (_, i) => i);
  }, [totalStations]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ── DASHBOARD HEADER ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot inline-block" aria-hidden="true" />
            Live Salon Economics
          </p>
          <h1 className="font-display text-[24px] sm:text-[28px] font-semibold text-[var(--text-primary)] tracking-[-0.02em] leading-[1.15]">
            Executive Dashboard
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · capacity, unit economics &amp; break-even telemetry.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="pro-btn-secondary px-4 py-2.5 text-xs shrink-0 no-print min-h-[44px] w-fit"
        >
          Salon Settings
        </button>
      </div>

      {/* ── MENU HEALTH ──────────────────────────────────────────── */}
      <section aria-label="Menu profitability health" className="surface-card rounded-2xl p-4 sm:p-6 overflow-hidden relative">
        <div className="relative flex flex-col lg:flex-row lg:items-start gap-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold tracking-[0.12em] text-slate-500 uppercase">Catalog Profitability</span>
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full border ${
                  isAllHealthy
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : (analytics.lossCount || 0) > 0
                      ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isAllHealthy ? 'bg-emerald-400 animate-pulse-dot' : (analytics.lossCount || 0) > 0 ? 'bg-rose-400 animate-pulse-dot' : 'bg-amber-400 animate-pulse-dot'}`} />
                {isAllHealthy ? 'Protected' : (analytics.lossCount || 0) > 0 ? `${analytics.lossCount} Below Cost` : `${analytics.lowMarginCount} Narrow Margin`}
              </span>
            </div>
            <div className="flex items-start gap-4 mt-3.5">
              {/* Score ring — glanceable health, tabular % */}
              <div className="shrink-0 relative w-[80px] h-[80px]" role="img" aria-label={`Catalog health score ${healthyPct} percent`}>
                <svg viewBox="0 0 80 80" className="w-[80px] h-[80px] -rotate-90">
                  <circle cx="40" cy="40" r="33" fill="none" stroke="#151926" strokeWidth="7" />
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke={isAllHealthy ? '#34d399' : (analytics.lossCount || 0) > 0 ? '#fb7185' : '#fbbf24'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${(healthyPct / 100) * 207.3} 207.3`}
                    className="transition-all duration-700"
                    style={{ filter: 'drop-shadow(0 0 6px rgba(255, 255, 255, 0.08))' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-xl font-black pro-money leading-none ${isAllHealthy ? 'text-emerald-300' : (analytics.lossCount || 0) > 0 ? 'text-rose-300' : 'text-amber-300'}`}>
                    {healthyPct}%
                  </span>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                  {analytics.healthyCount} of {analytics.totalServices} services protect net profit
                </h2>
                <p className="text-xs sm:text-[13px] text-neutral-400 mt-1 leading-relaxed max-w-xl">
                  {healthTone}
                </p>
              </div>
            </div>

            <div
              className="mt-4 h-2.5 rounded-full overflow-hidden flex bg-black/40 border border-white/[0.05]"
              role="img"
              aria-label={`${analytics.healthyCount} healthy, ${analytics.lowMarginCount} narrow margin, ${analytics.lossCount} below cost`}
            >
              <div
                className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full transition-all progress-animated"
                style={{ width: `${((analytics.healthyCount || 0) / total) * 100}%` }}
              />
              {(analytics.lowMarginCount || 0) > 0 && (
                <div
                  className="bg-gradient-to-r from-amber-500 to-amber-400 h-full transition-all progress-animated"
                  style={{ width: `${((analytics.lowMarginCount || 0) / total) * 100}%`, animationDelay: '120ms' }}
                />
              )}
              {(analytics.lossCount || 0) > 0 && (
                <div
                  className="bg-gradient-to-r from-rose-500 to-rose-400 h-full transition-all progress-animated"
                  style={{ width: `${((analytics.lossCount || 0) / total) * 100}%`, animationDelay: '220ms' }}
                />
              )}
            </div>
            <div className="flex items-center gap-2 mt-3 text-[11px] sm:text-xs flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                <strong className="text-emerald-200 font-extrabold">{analytics.healthyCount} Healthy</strong>
                <span className="text-emerald-200/70 font-medium">· Full margin protected</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${(analytics.lowMarginCount || 0) > 0 ? 'bg-amber-500/10 border-amber-500/25' : 'bg-white/[0.03] border-white/[0.07] opacity-60'}`}>
                <span className={`w-2 h-2 rounded-full inline-block ${(analytics.lowMarginCount || 0) > 0 ? 'bg-amber-400' : 'bg-slate-500'}`} />
                <strong className={(analytics.lowMarginCount || 0) > 0 ? 'text-amber-200 font-extrabold' : 'text-slate-400 font-bold'}>{analytics.lowMarginCount} Narrow Margin</strong>
                <span className="text-stone-300 font-medium">· Barely clears cost</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${(analytics.lossCount || 0) > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-white/[0.03] border-white/[0.07] opacity-60'}`}>
                <span className={`w-2 h-2 rounded-full inline-block ${(analytics.lossCount || 0) > 0 ? 'bg-rose-400' : 'bg-slate-500'}`} />
                <strong className={(analytics.lossCount || 0) > 0 ? 'text-rose-200 font-extrabold' : 'text-slate-400 font-bold'}>{analytics.lossCount} Below Cost</strong>
                <span className="text-stone-300 font-medium">· Unrecovered direct loss</span>
              </span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col gap-2 w-full lg:w-60 no-print lg:pt-7">
            {!isAllHealthy ? (
              <button
                type="button"
                onClick={() => onNavigateToServices('loss')}
                className="pro-btn-primary btn-dominant px-5 py-3 text-sm flex items-center justify-center gap-2 min-h-[48px] btn-press"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Review {needsFix} Underpriced Service{needsFix === 1 ? '' : 's'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="px-5 py-3 rounded-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-sm font-bold flex items-center justify-center gap-2 min-h-[48px]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All Services Healthy — Margin Protected</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigateToServices('healthy')}
              disabled={!safeAnalytics.healthyCount}
              className="pro-btn-secondary px-5 py-2.5 text-xs flex items-center justify-center gap-1.5 min-h-[44px] btn-press disabled:opacity-50"
            >
              <span>{safeAnalytics.healthyCount > 0 ? `View Top ${Math.min(5, safeAnalytics.healthyCount)} Margin Leaders` : 'No Services Configured'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-[10px] text-stone-300 text-center leading-relaxed hidden lg:block">
              {isAllHealthy ? 'Protect margin leaders — avoid flat percentage discounts.' : 'Underpriced services are sorted by smallest price adjustment needed.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/[0.06] items-stretch">
          {/* Card 1 — fixed commitments · split bar shows premises overhead vs base payroll */}
          <div
            className="pro-panel p-4 flex flex-col h-full sm:min-h-[200px]"
            title={`Total fixed daily operating commitments: ${curr}${Math.round(dailyBills).toLocaleString('en-IN')}/day premises overhead (rent, electricity, WiFi, AC) + ${curr}${Math.round(dailyPayroll).toLocaleString('en-IN')}/day contracted base payroll = ${curr}${Math.round(dailyTotalFixed).toLocaleString('en-IN')}/day across ${workingDays} operating days.`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[10px] bg-gold-500/12 border border-gold-400/25 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 text-gold-200" />
              </span>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-300 leading-snug">Fixed Commitments / Day</p>
            </div>
            <p className="text-[27px] leading-none font-bold text-white pro-money mt-3 tracking-[-0.01em]">
              {curr}{Math.round(dailyTotalFixed).toLocaleString('en-IN')}
              <span className="text-xs font-semibold text-stone-300 ml-1.5">/ day</span>
            </p>
            <div className="flex h-1.5 rounded-full overflow-hidden bg-black/40 mt-3" role="img" aria-label={`Premises overhead ${curr}${Math.round(dailyBills)} of ${curr}${Math.round(dailyTotalFixed)} daily fixed costs`}>
              <div className="bg-gold-400 h-full" style={{ width: `${dailyTotalFixed > 0 ? Math.round((dailyBills / dailyTotalFixed) * 100) : 0}%` }} />
              <div className="bg-stone-400 h-full flex-1" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2.5 text-[11px] leading-snug">
              <p className="flex items-center justify-between gap-2 text-neutral-400">
                <span className="flex items-center gap-1.5 min-w-0"><span className="w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />Premises</span>
                <strong className="text-white pro-money text-[13px]">{curr}{Math.round(dailyBills).toLocaleString('en-IN')}</strong>
              </p>
              <p className="flex items-center justify-between gap-2 text-neutral-400">
                <span className="flex items-center gap-1.5 min-w-0"><span className="w-1.5 h-1.5 rounded-full bg-stone-400 shrink-0" />Base Payroll</span>
                <strong className="text-white pro-money text-[13px]">{curr}{Math.round(dailyPayroll).toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <p className="text-[11px] text-stone-300 mt-auto pt-3 border-t border-white/[0.06]">
              {curr}{Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo committed · {workingDays} operating days
            </p>
          </div>

          {/* Card 2 — chair rate · per-min hero, per-hour context */}
          <div
            className="pro-panel p-4 flex flex-col h-full sm:min-h-[200px]"
            title={`Station overhead allocation: ${curr}${Math.round(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}/month ÷ ${Math.round(analytics.billableChairHours || 0)} billable chair-hours = ${curr}${(analytics.hourlyOverheadRate || 0).toFixed(0)}/hr (${curr}${(analytics.minuteOverheadRate || 0).toFixed(2)}/min). Stylist hands-on labor is calculated separately.`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[10px] bg-gold-500/12 border border-gold-400/25 flex items-center justify-center shrink-0">
                <Armchair className="w-4 h-4 text-gold-200" />
              </span>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-300 leading-snug">Chair Overhead Rate / Min</p>
            </div>
            <p className="text-[27px] leading-none font-bold text-white pro-money mt-3 tracking-[-0.01em]">
              {curr}{(analytics.minuteOverheadRate || 0).toFixed(2)}
              <span className="text-xs font-semibold text-stone-300 ml-1.5">/ min</span>
            </p>
            <p className="text-[12px] text-neutral-400 mt-2 leading-relaxed">
              ≈ <strong className="text-white pro-money">{curr}{Math.round(analytics.hourlyOverheadRate || 0)}/hr</strong> per occupied station
            </p>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] text-stone-300">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>At {actualBusy}% chair utilization · {Math.round(analytics.billableChairHours || 0).toLocaleString('en-IN')} billable station-hrs/mo</span>
            </div>
            <p className="text-[11px] text-stone-300 mt-auto pt-3 border-t border-white/[0.06]">
              Premises rent, power & upkeep · Stylist labor added separately
            </p>
          </div>

          {/* Card 3 — break even · ticket switcher shows prices, net vs gross split */}
          <div
            className="pro-panel p-4 flex flex-col h-full sm:min-h-[200px] relative"
            style={{ borderColor: 'rgba(229, 184, 66, 0.22)' }}
            title={`Break-even footfall: ${curr}${Math.round(dailyTotalFixed).toLocaleString('en-IN')}/day ÷ ${curr}${avgCM}/service contribution = ~${analytics.breakEvenServicesPerDay} clients/day (~${clientsPerChairDay}/chair). Requires ${curr}${Math.round(dailyBERevenue).toLocaleString('en-IN')}/day gross register billing. ${cmrPercent}% covers fixed overhead first (gross contribution); true take-home is ~${avgNetMargin}% net profit.`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-[10px] bg-gold-500/12 border border-gold-400/25 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4 text-gold-200" />
                </span>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-300 leading-snug">Break-Even Footfall / Day</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBreakEvenDetails(!showBreakEvenDetails)}
                className="text-[11px] font-bold text-gold-300 hover:text-gold-200 transition cursor-pointer flex items-center gap-1 shrink-0 min-h-[32px] px-2 rounded-lg hover:bg-gold-500/10"
                aria-expanded={showBreakEvenDetails}
                aria-label="Toggle break-even service mix details"
              >
                <span>{showBreakEvenDetails ? 'Hide Breakdown' : 'Cost Breakdown'}</span>
                <span aria-hidden="true" className="text-[10px]">{showBreakEvenDetails ? '▴' : '▾'}</span>
              </button>
            </div>

            <div
              className="grid grid-cols-3 gap-1 rounded-[10px] bg-slate-950/70 p-1 border border-white/[0.07] mt-3"
              role="group"
              aria-label="Break-even ticket tier selector"
            >
              {[
                { key: 'low', label: 'Everyday', sub: `${curr}${sensitivityData.lowTicket}`, hint: `Essential cuts & grooming (~${curr}${sensitivityData.lowTicket} average ticket)` },
                { key: 'mix', label: 'Salon Mix', sub: `${curr}${sensitivityData.mixTicket}`, hint: `Representative footfall mix (~${curr}${sensitivityData.mixTicket} blended ticket)` },
                { key: 'avg', label: 'Mean', sub: `${curr}${avgTicket}`, hint: `Catalog unweighted average ticket (~${curr}${avgTicket} ticket)` },
              ].map((t) => {
                const active = selectedTicketTier === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    title={t.hint}
                    aria-pressed={active}
                    onClick={() => setSelectedTicketTier(t.key)}
                    className={`px-1 py-1.5 rounded-lg transition cursor-pointer min-h-[44px] flex flex-col items-center justify-center leading-none gap-0.5 ${
                      active
                        ? 'bg-gold-500/15 text-gold-100 border border-gold-400/40 shadow-[0_0_0_1px_rgba(212,168,83,0.25)]'
                        : 'text-slate-400 border border-transparent hover:text-slate-200 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">{t.label}</span>
                    <span className={`text-[10px] pro-money font-semibold ${active ? 'text-gold-300' : 'text-stone-300'}`}>{t.sub}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[27px] leading-none font-bold text-white pro-money mt-3 tracking-[-0.01em]">
              ~{selectedTicketTier === 'low'
                ? sensitivityData.dailyClientsLow
                : selectedTicketTier === 'mix'
                  ? sensitivityData.dailyClientsMix
                  : (analytics.breakEvenServicesPerDay || sensitivityData.dailyClientsAvg)}
              <span className="text-xs font-semibold text-stone-300 ml-1">/ day</span>
              <span className="text-xs font-bold text-gold-200 ml-2">
                ~{selectedTicketTier === 'low'
                  ? sensitivityData.perChairLow
                  : selectedTicketTier === 'mix'
                    ? sensitivityData.perChairMix
                    : (clientsPerChairDay || sensitivityData.perChairAvg)} / chair
              </span>
            </p>

            <p className="text-[11px] text-neutral-400 mt-1.5 leading-relaxed">
              {curr}{Math.round(dailyBERevenue).toLocaleString('en-IN')}/day in register billing clears fixed commitments
            </p>

            <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-500/30" title={`${curr}${avgCM} per service is available after direct products & commission to cover fixed costs. True retained take-home is ~${avgNetMargin}% net.`}>
                Retain ~{avgNetMargin}% Net
              </span>
              <span className="text-[10px] text-stone-300 pro-money" title={`${cmrPercent}% of every client rupee (${curr}${avgCM}) first funds premises overhead & base payroll — it is NOT take-home profit.`}>
                {cmrPercent}% covers fixed first
              </span>
            </div>
          </div>
        </div>

        {/* Expandable Breakeven & Ticket Sensitivity Drawer — same card language as above */}
        {showBreakEvenDetails && (
          <div className="mt-3 pro-panel p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gold-400" />
                <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  Break-Even Dynamics by Ticket Architecture
                </h3>
              </div>
              <span className="text-[11px] text-stone-300 pro-money">
                Fixed Commitments: {curr}{Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo ({curr}{Math.round(dailyTotalFixed).toLocaleString('en-IN')}/day)
              </span>
            </div>

            {/* The "Where did 79.7% come from?" Educational Card */}
            <div className="p-3.5 rounded-[10px] bg-slate-950/60 border border-white/[0.07] text-xs space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <span className="font-bold text-white uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                  Understanding the Gross Contribution Margin ({cmrPercent}%)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-gold-500/12 text-gold-200 border border-gold-500/25">
                  Gross Contribution · Not Retained Net Profit
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                <strong className="text-white">{cmrPercent}% is your Gross Contribution Margin, NOT your retained net profit.</strong> After deducting direct products/materials and stylist commissions (~{curr}{avgCM} per service), this is the revenue remaining to cover salon rent, electricity, and contracted base payroll. Your projected <strong className="text-white">retained net profit is ~{avgNetMargin}%</strong>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-[10px] bg-slate-900/60 border border-white/[0.06] space-y-1">
                  <div className="text-[10px] font-bold text-stone-300 uppercase tracking-wider">Unit Economics on Average Client Bill (~{curr}{avgTicket})</div>
                  <div className="flex justify-between text-neutral-400"><span>Gross Client Billing:</span><span className="pro-money">{curr}{avgTicket}</span></div>
                  {(() => {
                    const cogsFrac = Number.isFinite(Number(safeAnalytics.cogsRatio)) ? Number(safeAnalytics.cogsRatio) / 100 : 0;
                    const staffList = Array.isArray(salonData.staff) ? salonData.staff : [];
                    const avgCommFrac = staffList.length > 0
                      ? (staffList.reduce((s, st) => s + (Number(st.commissionPercent) || 0), 0) / staffList.length) / 100
                      : 0.08;
                    return (
                      <>
                        <div className="flex justify-between text-rose-300"><span>− Products & Materials:</span><span className="pro-money">−~{curr}{Math.round(avgTicket * cogsFrac)}</span></div>
                        <div className="flex justify-between text-amber-300"><span>− Stylist Commission ({Math.round(avgCommFrac * 100)}% avg):</span><span className="pro-money">−~{curr}{Math.round(avgTicket * avgCommFrac)}</span></div>
                      </>
                    );
                  })()}
                  <div className="flex justify-between text-emerald-300 font-bold pt-1.5 mt-1 border-t border-white/[0.06]">
                    <span>= Available to Cover Salon Overhead:</span>
                    <span className="pro-money">~{curr}{avgCM} ({cmrPercent}%)</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-[10px] bg-slate-900/60 border border-white/[0.06] space-y-1">
                  <div className="text-[10px] font-bold text-stone-300 uppercase tracking-wider">Fixed Monthly Operating Commitments</div>
                  <div className="flex justify-between text-neutral-400"><span>Premises Rent & Utilities:</span><span className="pro-money">{curr}{Math.round(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}/mo</span></div>
                  <div className="flex justify-between text-neutral-400"><span>Stylist Base Payroll:</span><span className="pro-money">{curr}{Math.round(analytics.totalStaffSalaries || 0).toLocaleString('en-IN')}/mo</span></div>
                  <div className="flex justify-between text-neutral-400"><span>Total Committed Overhead:</span><span className="pro-money font-bold text-white">{curr}{Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo</span></div>
                  <div className="flex justify-between text-gold-200 font-bold pt-1.5 mt-1 border-t border-white/[0.06]">
                    <span>Projected Retained Net Profit:</span>
                    <span className="pro-money">~{avgNetMargin}% net</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footfall Sensitivity by Ticket Size — one shared card style */}
            <div>
              <p className="text-[11px] font-bold text-stone-300 uppercase tracking-wider mb-2">
                Daily Client Footfall Required by Service Tier
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
                {/* 1. Everyday Cuts & Grooming Ticket */}
                <div className="pro-panel p-3 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-neutral-400 truncate">{sensitivityData.lowName || 'Essential Grooming'}</span>
                    <span className="pro-money text-stone-300 shrink-0">{curr}{sensitivityData.lowTicket}</span>
                  </div>
                  <div className="text-lg font-black text-white pro-money mt-1.5">
                    ~{sensitivityData.dailyClientsLow} <span className="text-xs font-medium text-stone-300">/ day</span>
                  </div>
                  <div className="text-[10px] text-stone-300 mt-1">
                    ~{sensitivityData.perChairLow} / chair · {totalStations} chairs
                  </div>
                </div>

                {/* 2. Realistic Salon Mix (recommended — single indigo accent) */}
                <div className="pro-panel p-3 flex flex-col h-full !border-gold-400/40 !bg-gold-500/[0.08]">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-gold-200 truncate">Representative Mix</span>
                    <span className="pro-money text-gold-200 shrink-0">{curr}{sensitivityData.mixTicket}</span>
                  </div>
                  <div className="text-lg font-black text-white pro-money mt-1.5">
                    ~{sensitivityData.dailyClientsMix} <span className="text-xs font-medium text-stone-300">/ day</span>
                  </div>
                  <div className="text-[10px] text-neutral-400 mt-1">
                    ~{sensitivityData.perChairMix} / chair · recommended target
                  </div>
                  <span className="mt-2 w-fit text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold-500/15 text-gold-200 border border-gold-400/40">
                    Most Realistic
                  </span>
                </div>

                {/* 3. Catalog Average Ticket */}
                <div className="pro-panel p-3 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-neutral-400 truncate">Catalog Arithmetic Mean</span>
                    <span className="pro-money text-stone-300 shrink-0">{curr}{sensitivityData.avgTkt}</span>
                  </div>
                  <div className="text-lg font-black text-white pro-money mt-1.5">
                    ~{sensitivityData.dailyClientsAvg} <span className="text-xs font-medium text-stone-300">/ day</span>
                  </div>
                  <div className="text-[10px] text-stone-300 mt-1">
                    ~{sensitivityData.perChairAvg} / chair · {analytics.breakEvenServicesPerMonth}/mo
                  </div>
                </div>

                {/* 4. Chemical / Keratin Ticket */}
                <div className="pro-panel p-3 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-neutral-400 truncate">{sensitivityData?.highName || 'Chemical & Texture'}</span>
                    <span className="pro-money text-stone-300 shrink-0">{curr}{(Number(sensitivityData?.highTicket) || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-lg font-black text-white pro-money mt-1.5">
                    ~{sensitivityData.dailyClientsHigh} <span className="text-xs font-medium text-stone-300">/ day</span>
                  </div>
                  <div className="text-[10px] text-stone-300 mt-1">
                    ~{sensitivityData.perChairHigh} / chair · 1–2 bookings clears daily burn
                  </div>
                </div>
              </div>
            </div>

            {/* Practical Salon Feasibility Insight */}
            <div className="pt-3 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="pro-badge-success shrink-0 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full">
                  Achievable Footfall
                </span>
                <span className="text-[11px] text-neutral-400 leading-relaxed">
                  Each styling chair requires only <strong className="text-white">~{sensitivityData?.chairCapacityPercent ?? 0}%</strong> active occupancy (~{(Math.round((Number(sensitivityData?.perChairMix || 0) * 45) / 6) / 10).toFixed(1)}h of an {hoursPerDay}h operating day, assuming ~45 min average chair duration) to clear salon rent, power, and base payroll.
                </span>
              </div>
              <div className="text-[11px] text-white pro-money font-bold shrink-0">
                Target: {curr}{dailyBERevenue.toLocaleString('en-IN')} / day
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── PRO NUMBERS — always visible in Pro mode ── */}
      <section aria-label="Audited salon metrics" className="surface-card rounded-2xl p-4 sm:p-6 pro-accent-brand">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-[10px] bg-gold-500/12 border border-gold-400/25 flex items-center justify-center shrink-0">
            <AlertOctagon className="w-4 h-4 text-gold-200" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight leading-tight">Executive Salon Economics &amp; Capacity Telemetry</h2>
            <span className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.12em]">Audited Baseline</span>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <div
            className="pro-panel p-3.5"
            title={`Total normalized monthly salon overhead expenses across premises, utilities, hygiene, software and administrative lines (${curr}${dailyBills.toLocaleString('en-IN')}/day).`}
          >
            <p className="text-stone-300 font-bold uppercase text-[10px] tracking-wider">Facility Overheads</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{curr}{(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}</p>
            <p className="text-stone-300 text-[11px] mt-0.5">{salonData.expenses?.length || 0} active line items · {curr}{dailyBills.toLocaleString('en-IN')}/day</p>
          </div>
          <div
            className="pro-panel p-3.5"
            title={`Total billable chair capacity: ${totalStations} physical stations × ${workingDays} days × ${hoursPerDay} hours/day × ${actualBusy}% utilization = ${Math.round(analytics.billableChairHours || 0)} billable chair-hours/month.`}
          >
            <p className="text-stone-300 font-bold uppercase text-[10px] tracking-wider">Billable Station Capacity</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{Math.round(safeAnalytics.billableChairHours || 0)}h/mo</p>
            <p className="text-stone-300 text-[11px] mt-0.5">
              {curr}{(Number(safeAnalytics.hourlyOverheadRate) || 0).toFixed(1)}/chair-hr · {totalStations} stn × {workingDays}d × {hoursPerDay}h × {actualBusy}%
            </p>
          </div>
          <div
            className="pro-panel p-3.5"
            title={`Total fixed contractual obligations combining facility overheads (${curr}${(Number(safeAnalytics.monthlyOverheads) || 0).toLocaleString('en-IN')}) and stylist base salaries (${curr}${(Number(safeAnalytics.totalStaffSalaries) || (Number(safeAnalytics.totalFixedMonthlyCommitment) - Number(safeAnalytics.monthlyOverheads)) || 0).toLocaleString('en-IN')}).`}
          >
            <p className="text-stone-300 font-bold uppercase text-[10px] tracking-wider">Total Fixed Commitments</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{curr}{Math.round(safeAnalytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo</p>
            <p className="text-stone-300 text-[11px] mt-0.5">{curr}{dailyTotalFixed.toLocaleString('en-IN')}/day · premises {curr}{Math.round((Number(safeAnalytics.monthlyOverheads) || 0) / 1000)}k + payroll {curr}{Math.round(dailyPayroll * workingDays / 1000)}k</p>
          </div>
          <div
            className="pro-panel p-3.5"
            title={`The unweighted arithmetic average of net margins across all ${safeAnalytics.totalServices || 0} menu catalog services. Dragged lower by micro services (threading, waxing). Turnover-weighted portfolio margin is ${(Number(safeAnalytics.profitRatio) || 0).toFixed(1)}%.`}
          >
            <p className="text-stone-300 font-bold uppercase text-[10px] tracking-wider">Catalog Mean Margin</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{(Number(safeAnalytics.avgCurrentMargin) || 0).toFixed(1)}%</p>
            <p className="text-stone-300 text-[11px] mt-0.5">Unweighted mean across {safeAnalytics.totalServices || 0} catalog services · Target ~{(Number(safeAnalytics.avgTargetMargin) || 0).toFixed(0)}%</p>
          </div>
        </div>
      </section>

      {/* ── MONEY FLOW + SIMULATOR — side by side ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* ── WHERE MONEY GOES ── */}
        <section aria-label="Revenue allocation breakdown" className="surface-card rounded-2xl p-4 sm:p-6">
          <p className="pro-section-label">Unit Economics</p>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-1">
            Revenue Allocation Architecture (Per {curr}100 Billed)
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Normalized distribution across direct materials, stylist compensation, premises overhead, and retained net profit.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 mt-5">
            {/* Donut: instant share-of-wallet read */}
            <div className="shrink-0 relative" role="img" aria-label={`Retained net profit is ${keepPct.toFixed(1)} percent per 100 rupees billed`}>
              <div className="w-36 h-36 rounded-full border border-white/[0.08]" style={donutStyle} />
              <div className="absolute inset-[14px] rounded-full bg-[#0b0d13] border border-white/[0.07] flex flex-col items-center justify-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.45)]">
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-300">Retained Profit</span>
                <span className={isOverallLoss ? 'text-rose-300 text-5xl font-black tracking-tight tabular-nums' : 'text-white text-5xl font-black tracking-tight tabular-nums'}>
                  {keepPct.toFixed(0)}%
                </span>
                <span className="text-[10px] text-stone-300 font-semibold">per {curr}100 billed</span>
              </div>
            </div>
            {/* Segmented bar mirrors donut for exact order */}
            <div className="flex-1 w-full min-w-0">
              <div
                className="h-4 rounded-full overflow-hidden flex bg-slate-800 border border-white/[0.06]"
                role="img"
                aria-label={flowSegments.map((s) => `${s.label} ${s.value.toFixed(1)} percent`).join(', ')}
              >
                {flowSegments.map((s) => (
                  <div key={s.key} className={`${s.bar} h-full`} style={{ width: `${s.widthPct}%` }} title={`${s.label}: ${s.value.toFixed(1)}%`} />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-stone-300 font-semibold">
                <span>{curr}0</span>
                <span>Every {curr}100 collected at the register</span>
                <span>{curr}100</span>
              </div>
              {isOverallLoss && (
                <p className="mt-2 text-[11px] font-bold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
                  Overall menu economics operate at a net loss — retained earnings are negative. Immediate price calibration required on loss-making services.
                </p>
              )}
              <p className="mt-2 text-[11px] text-stone-300 leading-relaxed flex items-start gap-1.5">
                <Wallet className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Totals across full catalog: {curr}{Math.round(moneyTotals.revenue).toLocaleString('en-IN')} aggregate menu billing ·{' '}
                  {curr}{Math.round(moneyTotals.keep).toLocaleString('en-IN')} retained net profit ({keepPct.toFixed(1)}% portfolio net margin).
                </span>
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            {flowSegments.map((s) => (
              <li key={s.key} className="pro-panel p-4 sm:p-5 transition-colors hover:border-white/[0.12]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span className={s.text}>{s.icon}</span>
                    {s.label}
                  </span>
                  <span className="text-[10px] text-stone-300 font-semibold">{s.proLabel}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-1.5">
                  <p className="text-white text-2xl sm:text-[26px] font-extrabold tabular-nums tracking-tight pro-money">
                    {curr}{Math.round((s.value / 100) * 100)}
                    <span className="text-[11px] font-semibold text-stone-300 ml-1">of {curr}100 · {s.value.toFixed(1)}%</span>
                  </p>
                  <span className={`font-semibold px-2.5 py-0.5 rounded-full text-[10px] border ${s.healthy ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' : 'bg-amber-500/10 border-amber-500/25 text-amber-400'}`}>
                    {s.healthy ? 'OPTIMAL' : 'ELEVATED'}
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-black/40 overflow-hidden">
                  <div className={`${s.bar} h-full rounded-full`} style={{ width: `${Math.min(100, Math.max(0, s.value))}%` }} />
                </div>
                <p className="text-[10px] text-stone-300 font-bold mt-1.5">{s.target} · {curr}{Math.round(s.rupees).toLocaleString('en-IN')} catalog total</p>
                <p className="text-[11px] text-neutral-400 mt-1 pt-2 border-t border-white/[0.06] leading-relaxed">{s.advice}</p>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-stone-300 mt-3 leading-relaxed">
            Industry Benchmark Allocation: Products &amp; Materials 8–15% · Stylist Direct Labor 30–40% · Chair Overhead 20–30% · Retained Net Profit 15%+.
          </p>
        </section>

        {/* ── WHAT-IF PLAYGROUND — busy% + profit% TOGETHER ───────── */}
        <section aria-label="Interactive sensitivity simulator" className="surface-card rounded-2xl p-4 sm:p-6 no-print flex flex-col">
          <p className="pro-section-label">Interactive Sensitivity Simulator · Preview Only</p>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-gold-300" />
            Station Utilization &amp; Target Margin Simulator
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Model how variations in chair occupancy and profit targets recalibrate station minute costs and recommended pricing.
          </p>

          {/* Chairs visual reacts to the SAME busy slider */}
          <div className="pro-panel p-4 mt-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-bold text-white flex items-center gap-2">
                <Armchair className="w-4 h-4 text-gold-300" />
                Styling Stations · {totalStations} Total ({hairStations} Hair Styling · {treatmentRooms} Treatment Rooms)
              </p>
              <span className="text-xs font-black text-white pro-money bg-gold-500/12 border border-gold-500/25 rounded-lg px-2.5 py-1">
                {simBusy}% · {busyLabel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-3" aria-hidden="true">
              {chairIcons.map((i) => (
                <span
                  key={i}
                  className={`p-1.5 rounded-lg border ${
                    i / Math.max(1, chairIcons.length) < simBusy / 100
                      ? 'bg-gold-500/15 border-gold-400/40 text-gold-200'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-500'
                  }`}
                >
                  <Armchair className="w-4 h-4" />
                </span>
              ))}
              {totalStations > 8 && (
                <span className="text-xs text-stone-300 font-bold ml-1">+{totalStations - 8} more</span>
              )}
            </div>
            <div className="flex items-center justify-between mt-3 text-xs rounded-xl bg-slate-950/70 border border-white/[0.07] px-3 py-2.5">
              <span className="text-neutral-400 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Station Overhead Rate / Minute</span>
              <span className="text-right">
                <strong className="text-white pro-money text-base">{curr}{simPerMin.toFixed(2)}/min</strong>
                <span className={`block text-[10px] font-bold pro-money ${perMinDelta <= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {perMinDelta === 0 ? `same as baseline (${curr}${basePerMin.toFixed(2)})` : `${perMinDelta < 0 ? '↓ reduces overhead by' : '↑ increases overhead by'} ${curr}${Math.abs(perMinDelta).toFixed(2)}/min vs current baseline`}
                </span>
              </span>
            </div>
          </div>

          {/* Both controls in one place */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <div className="pro-panel p-4">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>Station Occupancy</span>
                <span className="pro-money">{simBusy}%</span>
              </div>
              <input
                type="range"
                min="15"
                max="95"
                step="5"
                value={simBusy}
                onChange={(e) => setSimBusy(Number(e.target.value))}
                className="w-full mt-3"
                aria-label="Station occupancy percentage"
                aria-valuetext={`${simBusy}% ${simBusy < 40 ? 'off-season' : simBusy < 55 ? 'quiet days' : simBusy <= 75 ? 'steady flow' : 'festive rush'}`}
              />
              <div className="flex justify-between text-[10px] text-stone-300 mt-1">
                <span>20% Off-peak</span>
                <span>65% Standard</span>
                <span>90% Peak rush</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                {[25, 45, 65, 85].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSimBusy(v)}
                    className={`px-1 py-2 rounded-lg text-[11px] font-bold border transition min-h-[44px] ${
                      simBusy === v
                        ? 'bg-gold-500/15 border-gold-400/50 text-white'
                        : 'bg-slate-950/60 border-white/[0.07] text-neutral-400'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>Target Net Profit Margin</span>
                <span className="pro-money">{simProfit}%</span>
              </div>
              <input
                type="range"
                min="15"
                max="65"
                step="5"
                value={simProfit}
                onChange={(e) => setSimProfit(Number(e.target.value))}
                className="w-full mt-3"
                aria-label="Target net profit margin percentage"
                aria-valuetext={`${simProfit}% profit margin`}
              />
              <div className="flex justify-between text-[10px] text-stone-300 mt-1">
                <span>15% Introductory</span>
                <span>35% Standard</span>
                <span>50% Premium</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                {[25, 35, 50].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSimProfit(v)}
                    className={`px-1 py-2 rounded-lg text-[11px] font-bold border transition min-h-[44px] ${
                      simProfit === v
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-white'
                        : 'bg-slate-950/60 border-white/[0.07] text-neutral-400'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Combined result: effect of BOTH sliders */}
          <div className="mt-3 rounded-xl p-4 flex items-center justify-between gap-3 flex-1 relative overflow-hidden" style={{ background: 'rgba(229, 184, 66, 0.07)', border: '1px solid rgba(229, 184, 66, 0.22)' }}>
            <div className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b from-gold-300 to-gold-600" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
                Recommended safe price for {sampleService ? `“${sampleService.name}”` : 'selected service'} at {simBusy}% chair occupancy and {simProfit}% target profit margin:
              </p>
              <p className="text-2xl sm:text-3xl font-black text-white pro-money mt-1 tracking-[-0.01em]">
                {curr}{(Number.isFinite(Number(simSample.price)) ? Number(simSample.price) : 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-stone-300 mt-0.5">
                Covers direct chemical products + stylist hands-on time + allocated chair overhead ({curr}{simPerMin.toFixed(2)}/min × {sampleService?.durationMinutes || 35} mins chair duration) + your {simProfit}% profit margin.
                {simOverhead.billableHours ? ` · ${Math.round(simOverhead.billableHours)} billable station-hours/month in this simulation.` : ''}
              </p>
            </div>
            <Sparkles className="w-8 h-8 text-gold-300 shrink-0" />
          </div>
          <p className="text-[11px] text-stone-300 mt-2 leading-relaxed flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Tip: Increasing chair utilization from 45% to 75% reduces hourly overhead per chair, lowering your break-even cost and enabling competitive pricing without sacrificing net profit margins. Formula: Target Price = Total Base Cost ÷ (1 − Profit% − Commission%). Rounded according to Salon Settings ({salonInfo.roundingMethod || 'nearest-10'}, {salonInfo.pricingModel || 'margin'}).
            </span>
          </p>
        </section>
      </div>

      {/* ── ACTIONS — needs attention + winners ──────────────────── */}
      <section aria-label="Action priorities" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              {isAllHealthy
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <AlertTriangle className="w-4 h-4 text-rose-400" />}
              {isAllHealthy ? 'All Catalog Services Profitable' : `Services Requiring Price Calibration (${needsFix})`}
            </h3>
            {!isAllHealthy && (
              <button
                type="button"
                onClick={() => onNavigateToServices('loss')}
                className="text-[11px] font-bold text-rose-300 hover:text-rose-200 flex items-center gap-1 no-print"
              >
                View all <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {attentionList.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-400">
              All menu services currently meet or exceed their target profit margins.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {attentionList.map((s) => (
                <li key={s.serviceId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.serviceName}</p>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      Menu Price {curr}{s.currentMenuPrice} · Delivery Cost {curr}{Math.round(Number(s.totalCurrentCost) || 0)} · Recommended Safe Price {curr}{Number.isFinite(Number(s.recommendedPrice)) ? Number(s.recommendedPrice).toLocaleString('en-IN') : '—'}
                    </p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-black px-2 py-1 rounded-full border ${
                    s.healthStatus === 'loss'
                      ? 'bg-rose-500/15 text-rose-200 border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                  }`}>
                    {s.healthStatus === 'loss' ? 'BELOW COST' : 'NARROW MARGIN'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {!isAllHealthy && (
            <button
              type="button"
              onClick={() => onNavigateToServices('loss')}
              className="mt-3 w-full py-2.5 rounded-[10px] bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition min-h-[44px] no-print"
            >
              Review All Below-Cost Services in Service Matrix
            </button>
          )}
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Top Profit Margin Performers ({safeAnalytics.healthyCount || 0})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateToServices('healthy')}
              className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1 no-print"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {winnersList.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-400">
              No high-margin services identified yet. Calibrate below-cost services to establish your first profit leader.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {winnersList.map((s) => (
                <li key={s.serviceId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.serviceName}</p>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      Generates {curr}{Math.round(Number(s.currentNetProfit) || 0)} net profit ({(Number(s.currentNetMarginPercent) || 0).toFixed(0)}% margin) per appointment
                    </p>
                  </div>
                  <strong className="shrink-0 text-sm font-black text-emerald-300 pro-money">
                    {curr}{s.currentMenuPrice}
                  </strong>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-stone-300 mt-3 leading-relaxed">
            💡 Strategic Insight: Safeguard high-margin hero services from flat percentage discounts. Package them into curated service bundles to drive higher client spend.
          </p>
        </div>
      </section>
    </div>
  );
}
