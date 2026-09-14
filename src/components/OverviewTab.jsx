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
} from 'lucide-react';
import { calculateHourlyOverheadRate, calculateServiceEconomics } from '../utils/pricingCalculations';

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

  const hairStations = Math.max(0, Number(capacity.hairStations) || 0);
  const treatmentRooms = Math.max(0, Number(capacity.treatmentRooms) || 0);
  const totalStations = Math.max(1, hairStations + treatmentRooms);
  const workingDays = Math.max(1, Number(capacity.workingDaysPerMonth) || 26);
  const hoursPerDay = Math.max(1, Number(capacity.operatingHoursPerDay) || 10);
  const actualBusy = Number(capacity.chairUtilizationPercent) || 65;

  // ── Unified what-if playground (preview only — never writes to salonData) ──
  const [simBusy, setSimBusy] = useState(actualBusy);
  const [simProfit, setSimProfit] = useState(Number(salonInfo.defaultTargetMargin) || 35);

  const simOverhead = useMemo(() => {
    return calculateHourlyOverheadRate(salonData.expenses, {
      ...capacity,
      chairUtilizationPercent: simBusy,
    });
  }, [salonData.expenses, capacity, simBusy]);

  const sampleService = useMemo(() => {
    const list = Array.isArray(salonData.services) ? salonData.services : [];
    return list.find((s) => s.name === 'Hair Cut') || list[0] || null;
  }, [salonData.services]);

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
      return { price: eco.recommendedPrice || 0, baseCost: eco.baseCost || 0 };
    } catch {
      return { price: 0, baseCost: 0 };
    }
  }, [sampleService, salonData, capacity, salonInfo, simBusy, simProfit]);

  // Baseline per-min vs simulated — proves busy% → cost → price link
  const basePerMin = Number(analytics.minuteOverheadRate) || 0;
  const simPerMin = Number(simOverhead.minuteRate) || 0;
  const perMinDelta = simPerMin - basePerMin;
  const busyLabel =
    simBusy < 40 ? 'Off-season' : simBusy < 55 ? 'Quiet days' : simBusy <= 75 ? 'Steady flow' : 'Festive rush';

  // ── Health headline ──
  const total = Math.max(1, analytics.totalServices || 0);
  const healthyPct = Math.round(((analytics.healthyCount || 0) / total) * 100);
  const needsFix = (analytics.lossCount || 0) + (analytics.lowMarginCount || 0);
  const isAllHealthy = needsFix === 0;

  const healthTone = isAllHealthy
    ? 'All prices healthy — great job protecting profit.'
    : analytics.lossCount > 0
      ? `${analytics.lossCount} price${analytics.lossCount === 1 ? ' is' : 's are'} below cost — you pay from your pocket on every booking.`
      : `${analytics.lowMarginCount} price${analytics.lowMarginCount === 1 ? ' has' : 's have'} thin profit — small cost rise wipes it out.`;

  // ── Attention + winners ──
  const attentionList = useMemo(() => {
    const list = Array.isArray(analytics.serviceEconomics) ? analytics.serviceEconomics : [];
    return list
      .filter((s) => s.healthStatus !== 'healthy')
      .sort((a, b) => {
        const rank = (s) => (s.healthStatus === 'loss' ? 0 : 1);
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        return (a.currentNetProfit || 0) - (b.currentNetProfit || 0);
      })
      .slice(0, 5);
  }, [analytics.serviceEconomics]);

  const winnersList = useMemo(() => {
    const list = Array.isArray(analytics.serviceEconomics) ? analytics.serviceEconomics : [];
    return list
      .filter((s) => s.healthStatus === 'healthy')
      .sort((a, b) => (b.currentNetProfit || 0) - (a.currentNetProfit || 0))
      .slice(0, 5);
  }, [analytics.serviceEconomics]);

  // ── Money flow: % + ₹ totals + donut ──
  const moneyTotals = useMemo(() => {
    const list = Array.isArray(analytics.serviceEconomics) ? analytics.serviceEconomics : [];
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
        label: 'Creams & products',
        proLabel: 'COGS',
        value: Number(analytics.cogsRatio) || 0,
        rupees: moneyTotals.creams,
        target: 'Healthy 8–15%',
        healthy: (Number(analytics.cogsRatio) || 0) <= 15,
        color: '#38bdf8',
        bar: 'bg-sky-500',
        text: 'text-sky-300',
        advice:
          (analytics.cogsRatio || 0) <= 15
            ? 'Portion control is working. Keep bowls exact.'
            : 'Creams eating profit — check bowl quantity & over-mixing.',
      },
      {
        key: 'pay',
        icon: <Users className="w-4 h-4" />,
        label: 'Stylist pay',
        proLabel: 'Labour + commission',
        value: Number(analytics.laborRatio) || 0,
        rupees: moneyTotals.pay,
        target: 'Healthy 30–40%',
        healthy: (Number(analytics.laborRatio) || 0) <= 40,
        color: '#a78bfa',
        bar: 'bg-violet-500',
        text: 'text-violet-300',
        advice:
          (analytics.laborRatio || 0) <= 40
            ? 'Pay balanced against menu. No change needed.'
            : 'Pay high vs menu — raise thin prices before adding staff.',
      },
      {
        key: 'bills',
        icon: <Building2 className="w-4 h-4" />,
        label: 'Shop bills',
        proLabel: 'Overhead / chair-min',
        value: Number(analytics.overheadRatio) || 0,
        rupees: moneyTotals.bills,
        target: 'Healthy 20–30%',
        healthy: (Number(analytics.overheadRatio) || 0) <= 30,
        color: '#f59e0b',
        bar: 'bg-amber-500',
        text: 'text-amber-300',
        advice:
          (analytics.overheadRatio || 0) <= 30
            ? 'Chairs covering rent well. Fill gaps to push lower.'
            : 'Rent load heavy — fill chairs, don’t raise everything.',
      },
      {
        key: 'keep',
        icon: <TrendingUp className="w-4 h-4" />,
        label: 'You keep',
        proLabel: 'Net margin',
        value: Number(analytics.profitRatio) || 0,
        rupees: moneyTotals.keep,
        target: 'Healthy 15%+',
        healthy: (Number(analytics.profitRatio) || 0) >= 15,
        color: '#10b981',
        bar: 'bg-emerald-500',
        text: 'text-emerald-300',
        advice:
          (analytics.profitRatio || 0) >= 15
            ? 'Strong take-home. Protect it — avoid flat discounts.'
            : 'Fix below-cost items first to lift take-home.',
      },
    ];
    // Bar widths use non-negative shares; donut clamps the same way.
    const positiveTotal = defs.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    return defs.map((s) => ({
      ...s,
      widthPct: Math.max(4, Math.min(100, (Math.max(0, s.value) / positiveTotal) * 100)),
    }));
  }, [analytics.cogsRatio, analytics.laborRatio, analytics.overheadRatio, analytics.profitRatio, moneyTotals]);

  const donutStyle = useMemo(() => {
    // Gaps between slices so each share is readable at a glance.
    let acc = 0;
    const stops = [];
    for (const s of flowSegments) {
      const share = Math.max(0, s.value);
      if (share <= 0) continue;
      const start = (acc / 100) * 360;
      acc += (share / Math.max(1, flowSegments.reduce((t, x) => t + Math.max(0, x.value), 0))) * 100;
      const end = (acc / 100) * 360;
      stops.push(`${s.color} ${Math.min(360, start + 1)}deg ${Math.max(start + 1, end - 1)}deg`);
    }
    if (stops.length === 0) return { background: '#1e293b' };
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            Business dashboard
          </h1>
          <p className="text-xs sm:text-sm pro-text-2 mt-0.5">
            Health · hard numbers · money flow · what-if playground · actions. Any card stands alone.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="pro-btn-secondary px-4 py-2.5 text-xs shrink-0 no-print min-h-[44px] w-fit"
        >
          Edit chairs & hours
        </button>
      </div>

      {/* ── MENU HEALTH ──────────────────────────────────────────── */}
      <section aria-label="Menu health" className="pro-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-5">
          <div className="flex-1 min-w-0">
            <p className="pro-section-label">Menu health</p>
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight mt-1">
              Is my menu healthy today? <span className="text-emerald-300">{healthyPct}%</span>
            </h2>
            <p className="text-xs sm:text-sm pro-text-2 mt-1 leading-relaxed">
              {analytics.healthyCount}/{analytics.totalServices} healthy · {healthTone}
            </p>

            <div
              className="mt-4 h-3.5 rounded-full overflow-hidden flex bg-slate-800"
              role="img"
              aria-label={`${analytics.healthyCount} healthy, ${analytics.lowMarginCount} thin, ${analytics.lossCount} loss`}
            >
              <div
                className="bg-emerald-500 h-full transition-all"
                style={{ width: `${((analytics.healthyCount || 0) / total) * 100}%` }}
              />
              <div
                className="bg-amber-500 h-full transition-all"
                style={{ width: `${((analytics.lowMarginCount || 0) / total) * 100}%` }}
              />
              <div
                className="bg-rose-500 h-full transition-all"
                style={{ width: `${((analytics.lossCount || 0) / total) * 100}%` }}
              />
            </div>
            <div className="flex items-center gap-4 mt-2 text-[11px] sm:text-xs pro-text-3 flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                <strong className="text-emerald-300">{analytics.healthyCount} healthy</strong>
                <span className="hidden sm:inline">· full profit</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                <strong className="text-amber-300">{analytics.lowMarginCount} thin</strong>
                <span className="hidden sm:inline">· just covering cost</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
                <strong className="text-rose-300">{analytics.lossCount} loss</strong>
                <span className="hidden sm:inline">· below cost</span>
              </span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 w-full lg:w-56 no-print">
            {!isAllHealthy ? (
              <button
                type="button"
                onClick={() => onNavigateToServices('loss')}
                className="pro-btn-primary px-5 py-3 text-sm flex items-center justify-center gap-2 min-h-[48px]"
              >
                <span>Review {needsFix} to fix</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="px-5 py-3 rounded-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-sm font-bold flex items-center justify-center gap-2 min-h-[48px]">
                <CheckCircle2 className="w-4 h-4" />
                <span>All healthy — nothing to fix</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigateToServices('healthy')}
              className="pro-btn-secondary px-5 py-2.5 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              <span>See what’s working</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/[0.06]">
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Shop bills per day</p>
            <p className="text-xl font-black text-white pro-money mt-1">
              {curr}{Math.round(analytics.dailyOverheadCost || 0).toLocaleString('en-IN')}
              <span className="text-[11px] font-medium pro-text-3 ml-1">/ day</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {curr}{(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}/month · {workingDays} days
            </p>
          </div>
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Each chair-minute costs</p>
            <p className="text-xl font-black text-white pro-money mt-1">
              {curr}{(analytics.minuteOverheadRate || 0).toFixed(2)}
              <span className="text-[11px] font-medium pro-text-3 ml-1">/ min</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {curr}{(analytics.hourlyOverheadRate || 0).toFixed(0)}/hour per busy chair
            </p>
          </div>
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Clients needed per day</p>
            <p className="text-xl font-black text-emerald-300 pro-money mt-1">
              ~{analytics.breakEvenServicesPerDay}
              <span className="text-[11px] font-medium pro-text-3 ml-1">/ day to cover bills</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {analytics.breakEvenServicesPerMonth}/month · fixed {curr}
              {Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </section>

      {/* ── PRO NUMBERS — always visible in Pro mode (was hidden in collapsed details) ── */}
      <section aria-label="Pro audit numbers" className="pro-card rounded-2xl p-5 sm:p-6 pro-accent-brand">
        <div className="flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-indigo-300" />
          <h2 className="text-sm sm:text-base font-extrabold text-white">Pro numbers — the hard maths</h2>
          <span className="text-[10px] font-bold pro-text-3 uppercase tracking-wider ml-1">Consultant view</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <div className="pro-panel p-3.5">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Monthly bills</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{curr}{(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}</p>
            <p className="pro-text-3 text-[11px] mt-0.5">{salonData.expenses?.length || 0} expense lines · Overheads</p>
          </div>
          <div className="pro-panel p-3.5">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Billable hours</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{Math.round(analytics.billableChairHours || 0)}h/mo</p>
            <p className="pro-text-3 text-[11px] mt-0.5">
              {curr}{(analytics.hourlyOverheadRate || 0).toFixed(1)}/station-hour · {totalStations} stations × {workingDays}d × {hoursPerDay}h × {actualBusy}%
            </p>
          </div>
          <div className="pro-panel p-3.5">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Fixed commitment</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{curr}{Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo</p>
            <p className="pro-text-3 text-[11px] mt-0.5">Bills + base salaries · breakeven ~{analytics.breakEvenServicesPerDay}/day</p>
          </div>
          <div className="pro-panel p-3.5">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Avg. margin now</p>
            <p className="text-white font-black pro-money text-lg mt-0.5">{(analytics.avgCurrentMargin || 0).toFixed(1)}%</p>
            <p className="pro-text-3 text-[11px] mt-0.5">Target {(analytics.avgTargetMargin || 0).toFixed(0)}% net · Net margin</p>
          </div>
        </div>
      </section>

      {/* ── MONEY FLOW + SIMULATOR — side by side, simulator is one merged card ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* ── WHERE MONEY GOES — donut + bar + ₹ ─────────────────── */}
        <section aria-label="Where your money goes" className="pro-card rounded-2xl p-5 sm:p-6">
          <p className="pro-section-label">Money flow</p>
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight mt-1">
            Where does each {curr}100 go?
          </h2>
          <p className="text-xs sm:text-sm pro-text-2 mt-1">
            From your real rent, wages & menu. Green is take-home per {curr}100 billed.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 mt-5">
            {/* Donut: instant share-of-wallet read */}
            <div className="shrink-0 relative" role="img" aria-label={`You keep ${keepPct.toFixed(1)} percent of every 100 rupees`}>
              <div className="w-36 h-36 rounded-full border border-white/10" style={donutStyle} />
              <div className="absolute inset-4 rounded-full bg-[#0a1122] border border-white/[0.07] flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold uppercase tracking-wider pro-text-3">You keep</span>
                <span className={`text-2xl font-black pro-money ${isOverallLoss ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {keepPct.toFixed(0)}%
                </span>
                <span className="text-[10px] pro-text-3 font-semibold">per {curr}100</span>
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
              <div className="mt-1 flex justify-between text-[10px] pro-text-3 font-semibold">
                <span>{curr}0</span>
                <span>Every {curr}100 a client pays</span>
                <span>{curr}100</span>
              </div>
              {isOverallLoss && (
                <p className="mt-2 text-[11px] font-bold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
                  Menu overall is in loss — take-home is negative. Fix loss items first.
                </p>
              )}
              <p className="mt-2 text-[11px] pro-text-3 leading-relaxed flex items-start gap-1.5">
                <Wallet className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Totals across full menu: {curr}{Math.round(moneyTotals.revenue).toLocaleString('en-IN')} billed ·{' '}
                  {curr}{Math.round(moneyTotals.keep).toLocaleString('en-IN')} you keep.
                </span>
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            {flowSegments.map((s) => (
              <li key={s.key} className="pro-panel p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span className={s.text}>{s.icon}</span>
                    {s.label}
                  </span>
                  <span className="text-[10px] pro-text-3 font-semibold">{s.proLabel}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-1.5">
                  <p className="text-xl font-black text-white pro-money">
                    {curr}{Math.round((s.value / 100) * 100)}
                    <span className="text-[11px] font-semibold pro-text-3 ml-1">of {curr}100 · {s.value.toFixed(1)}%</span>
                  </p>
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full border ${s.healthy ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/10 text-amber-300 border-amber-500/30'}`}>
                    {s.healthy ? 'OK' : 'HIGH'}
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`${s.bar} h-full rounded-full`} style={{ width: `${Math.min(100, Math.max(0, s.value))}%` }} />
                </div>
                <p className="text-[10px] pro-text-3 font-bold mt-1.5">{s.target} · {curr}{Math.round(s.rupees).toLocaleString('en-IN')} across menu</p>
                <p className="text-[11px] pro-text-2 mt-1 pt-2 border-t border-white/[0.06] leading-relaxed">{s.advice}</p>
              </li>
            ))}
          </ul>
          <p className="text-[11px] pro-text-3 mt-3 leading-relaxed">
            Healthy menu looks like: Creams 8–15% · Pay 30–40% · Bills 20–30% · Keep 15%+.
          </p>
        </section>

        {/* ── WHAT-IF PLAYGROUND — busy% + profit% TOGETHER ───────── */}
        <section aria-label="What-if playground" className="pro-card rounded-2xl p-5 sm:p-6 no-print flex flex-col">
          <p className="pro-section-label">What-if playground · preview only</p>
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-300" />
            What if chairs get fuller or I keep more?
          </h2>
          <p className="text-xs sm:text-sm pro-text-2 mt-1">
            Both sliders work together — fuller chairs lower your per-minute cost, which lowers the safe price.
            Nothing on your menu changes until you press “Review & fix”.
          </p>

          {/* Chairs visual reacts to the SAME busy slider */}
          <div className="pro-panel p-4 mt-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-bold text-white flex items-center gap-2">
                <Armchair className="w-4 h-4 text-indigo-300" />
                Your chairs · {totalStations} ({hairStations} hair · {treatmentRooms} room)
              </p>
              <span className="text-xs font-black text-white pro-money bg-indigo-500/15 border border-indigo-500/30 rounded-lg px-2.5 py-1">
                {simBusy}% · {busyLabel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-3" aria-hidden="true">
              {chairIcons.map((i) => (
                <span
                  key={i}
                  className={`p-1.5 rounded-lg border ${
                    i / Math.max(1, chairIcons.length) < simBusy / 100
                      ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-500'
                  }`}
                >
                  <Armchair className="w-4 h-4" />
                </span>
              ))}
              {totalStations > 8 && (
                <span className="text-xs pro-text-3 font-bold ml-1">+{totalStations - 8} more</span>
              )}
            </div>
            <div className="flex items-center justify-between mt-3 text-xs rounded-xl bg-slate-950/70 border border-white/[0.07] px-3 py-2.5">
              <span className="pro-text-2 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Chair-minute cost</span>
              <span className="text-right">
                <strong className="text-white pro-money text-base">{curr}{simPerMin.toFixed(2)}/min</strong>
                <span className={`block text-[10px] font-bold pro-money ${perMinDelta <= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {perMinDelta === 0 ? `same as today (${curr}${basePerMin.toFixed(2)})` : `${perMinDelta < 0 ? '↓ saves' : '↑ costs'} ${curr}${Math.abs(perMinDelta).toFixed(2)}/min vs today`}
                </span>
              </span>
            </div>
          </div>

          {/* Both controls in one place */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <div className="pro-panel p-4">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>How busy?</span>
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
                aria-label="How busy are your chairs, percent"
              />
              <div className="flex justify-between text-[10px] pro-text-3 mt-1">
                <span>15% low</span>
                <span>65% steady</span>
                <span>95% full</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                {[25, 45, 65, 85].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSimBusy(v)}
                    className={`px-1 py-2 rounded-lg text-[11px] font-bold border transition min-h-[44px] ${
                      simBusy === v
                        ? 'bg-indigo-500/20 border-indigo-400/50 text-white'
                        : 'bg-slate-950/60 border-white/[0.07] pro-text-2'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>Profit to keep?</span>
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
                aria-label="Profit you want to keep, percent"
              />
              <div className="flex justify-between text-[10px] pro-text-3 mt-1">
                <span>15% budget</span>
                <span>35% std</span>
                <span>65% luxury</span>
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
                        : 'bg-slate-950/60 border-white/[0.07] pro-text-2'
                    }`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Combined result: effect of BOTH sliders */}
          <div className="mt-3 rounded-xl p-4 bg-indigo-500/[0.08] border border-indigo-500/25 flex items-center justify-between gap-3 flex-1">
            <div className="min-w-0">
              <p className="text-[11px] pro-text-2 font-semibold leading-relaxed">
                Safe price for {sampleService ? `“${sampleService.name}”` : 'sample service'} at {simBusy}% busy + {simProfit}% profit
              </p>
              <p className="text-2xl sm:text-3xl font-black text-white pro-money mt-1">
                {curr}{Number(simSample.price).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] pro-text-3 mt-0.5">
                Covers creams + stylist time + chair share ({curr}{simPerMin.toFixed(2)}/min × duration) + your {simProfit}% profit.
                {simOverhead.billableHours ? ` · ${Math.round(simOverhead.billableHours)} billable hrs/mo in this scenario.` : ''}
              </p>
            </div>
            <Sparkles className="w-8 h-8 text-indigo-300 shrink-0" />
          </div>
          <p className="text-[11px] pro-text-3 mt-2 leading-relaxed flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Try 85% busy: per-minute drops, safe price drops — you can earn the same profit without overcharging.
              Maths: Safe price = Base cost ÷ (1 − profit% − commission%). Rounded per Settings ({salonInfo.roundingMethod || 'nearest-10'}, {salonInfo.pricingModel || 'margin'}).
            </span>
          </p>
        </section>
      </div>

      {/* ── ACTIONS — needs attention + winners ──────────────────── */}
      <section aria-label="What to fix next" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="pro-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              {isAllHealthy
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <AlertTriangle className="w-4 h-4 text-rose-400" />}
              {isAllHealthy ? 'Everything healthy — keep it up' : `Needs your attention (${needsFix})`}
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
            <p className="py-8 text-center text-xs pro-text-2">
              🎉 Zero loss or thin items. Your menu fully protects profit.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {attentionList.map((s) => (
                <li key={s.serviceId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.serviceName}</p>
                    <p className="text-[11px] pro-text-3 mt-0.5">
                      You charge {curr}{s.currentMenuPrice} · costs {curr}{Math.round(s.totalCurrentCost)} · safe is {curr}{s.recommendedPrice}
                    </p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-black px-2 py-1 rounded-full border ${
                    s.healthStatus === 'loss'
                      ? 'bg-rose-500/15 text-rose-200 border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                  }`}>
                    {s.healthStatus === 'loss' ? 'LOSS' : 'THIN'}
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
              Review & fix these prices
            </button>
          )}
        </div>

        <div className="pro-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Your winners ({analytics.healthyCount})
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
            <p className="py-8 text-center text-xs pro-text-2">
              No winners yet — fix one loss item to create your first winner.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {winnersList.map((s) => (
                <li key={s.serviceId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.serviceName}</p>
                    <p className="text-[11px] pro-text-3 mt-0.5">
                      Keeps {curr}{Math.round(s.currentNetProfit)} profit ({s.currentNetMarginPercent.toFixed(0)}%) per booking
                    </p>
                  </div>
                  <strong className="shrink-0 text-sm font-black text-emerald-300 pro-money">
                    {curr}{s.currentMenuPrice}
                  </strong>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] pro-text-3 mt-3 leading-relaxed">
            💡 Protect winners — don’t discount them flat. Use combos instead.
          </p>
        </div>
      </section>
    </div>
  );
}
