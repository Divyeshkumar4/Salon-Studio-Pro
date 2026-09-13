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
} from 'lucide-react';
import { calculateHourlyOverheadRate, calculateServiceEconomics } from '../utils/pricingCalculations';

/**
 * OverviewTab — Redesigned Dashboard & Capacity
 *
 * Design goals (Senior Eng + UX + Salon Business):
 * 1. At-a-glance for beginners: Are we OK? What needs fixing? (plain English first)
 * 2. Why? — Chairs & time visual + Where each Rs.100 goes (stacked flow)
 * 3. What to do? — Top attention list + winners + what-if simulator
 * 4. Pro details preserved via secondary labels + expandable audit section
 *
 * Math: only calls pricingCalculations helpers. No re-implemented formulas.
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

  // Interactive what-if (preview only — never writes to salonData)
  const [simBusy, setSimBusy] = useState(Number(capacity.chairUtilizationPercent) || 65);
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

  const simSamplePrice = useMemo(() => {
    if (!sampleService) return 0;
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
      return eco.recommendedPrice || 0;
    } catch {
      return 0;
    }
  }, [sampleService, salonData, capacity, salonInfo, simBusy, simProfit]);

  // Health headline
  const total = Math.max(1, analytics.totalServices || 0);
  const healthyPct = Math.round(((analytics.healthyCount || 0) / total) * 100);
  const needsFix = (analytics.lossCount || 0) + (analytics.lowMarginCount || 0);
  const isAllHealthy = needsFix === 0;

  const healthTone = isAllHealthy
    ? 'All prices healthy — great job protecting profit.'
    : analytics.lossCount > 0
      ? `${analytics.lossCount} price${analytics.lossCount === 1 ? ' is' : 's are'} below cost — you pay from your pocket on every booking.`
      : `${analytics.lowMarginCount} price${analytics.lowMarginCount === 1 ? ' has' : 's have'} thin profit — small cost rise wipes it out.`;

  // Attention + winners (sorted, top 5)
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

  // Where each Rs.100 goes (stacked flow)
  const flowSegments = useMemo(() => {
    const segs = [
      {
        key: 'creams',
        icon: <FlaskConical className="w-3.5 h-3.5" />,
        label: 'Creams & products',
        proLabel: 'COGS',
        value: Number(analytics.cogsRatio) || 0,
        target: 'Healthy: 8–15%',
        color: 'bg-sky-500',
        text: 'text-sky-300',
        advice:
          (analytics.cogsRatio || 0) <= 15
            ? 'Portion control is working. Keep bowls exact.'
            : 'Creams eating profit — check bowl quantity & over-mixing.',
      },
      {
        key: 'pay',
        icon: <Users className="w-3.5 h-3.5" />,
        label: 'Stylist pay',
        proLabel: 'Labour incl. commission',
        value: Number(analytics.laborRatio) || 0,
        target: 'Healthy: 30–40%',
        color: 'bg-violet-500',
        text: 'text-violet-300',
        advice:
          (analytics.laborRatio || 0) <= 40
            ? 'Pay balanced against menu. No change needed.'
            : 'Pay high vs menu — raise thin prices before adding staff.',
      },
      {
        key: 'bills',
        icon: <Building2 className="w-3.5 h-3.5" />,
        label: 'Shop bills',
        proLabel: 'Overhead / chair-min',
        value: Number(analytics.overheadRatio) || 0,
        target: 'Healthy: 20–30%',
        color: 'bg-amber-500',
        text: 'text-amber-300',
        advice:
          (analytics.overheadRatio || 0) <= 30
            ? 'Chairs covering rent well. Fill gaps to push lower.'
            : 'Rent load heavy — fill chairs, don’t raise everything.',
      },
      {
        key: 'keep',
        icon: <TrendingUp className="w-3.5 h-3.5" />,
        label: 'You keep',
        proLabel: 'Net margin',
        value: Number(analytics.profitRatio) || 0,
        target: 'Healthy: 15%+',
        color: 'bg-emerald-500',
        text: 'text-emerald-300',
        advice:
          (analytics.profitRatio || 0) >= 15
            ? 'Strong take-home. Protect it — avoid flat discounts.'
            : 'Fix below-cost items first to lift take-home.',
      },
    ];
    const positiveTotal = segs.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    return segs.map((s) => ({
      ...s,
      widthPct: Math.max(3, Math.min(100, (Math.max(0, s.value) / positiveTotal) * 100)),
    }));
  }, [analytics.cogsRatio, analytics.laborRatio, analytics.overheadRatio, analytics.profitRatio]);

  // Chair visual — max 8 icons, then +n
  const chairIcons = useMemo(() => {
    const show = Math.min(totalStations, 8);
    return Array.from({ length: show }, (_, i) => i);
  }, [totalStations]);

  const busyLabel =
    simBusy < 40 ? 'Off-season' : simBusy < 55 ? 'Quiet days' : simBusy <= 75 ? 'Steady flow' : 'Festive rush';

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* ── 1. AT A GLANCE — Are we OK today? ─────────────────────────── */}
      <section aria-label="Salon health at a glance" className="pro-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-5">
          <div className="flex-1 min-w-0">
            <p className="pro-section-label">Step 1 · At a glance</p>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mt-1">
              Is my menu healthy today?
            </h2>
            <p className="text-xs sm:text-sm pro-text-2 mt-1 leading-relaxed">
              {healthyPct}% healthy ({analytics.healthyCount}/{analytics.totalServices}) · {healthTone}
            </p>

            {/* Traffic-light bar: green / amber / red proportional */}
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
                <span className="hidden sm:inline">· earning full profit</span>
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

        {/* 3 plain-English KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/[0.06]">
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Shop bills per day</p>
            <p className="text-xl font-black text-white pro-money mt-1">
              {curr}{Math.round(analytics.dailyOverheadCost || 0).toLocaleString('en-IN')}
              <span className="text-[11px] font-medium pro-text-3 ml-1">/ day · rent + power + staff help</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {curr}{(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}/month across {workingDays} days
            </p>
          </div>
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Each chair-minute costs</p>
            <p className="text-xl font-black text-white pro-money mt-1">
              {curr}{(analytics.minuteOverheadRate || 0).toFixed(2)}
              <span className="text-[11px] font-medium pro-text-3 ml-1">/ min · while client sits</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {curr}{(analytics.hourlyOverheadRate || 0).toFixed(0)}/hour per busy chair
            </p>
          </div>
          <div className="pro-panel p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider pro-text-3">Clients needed per day</p>
            <p className="text-xl font-black text-emerald-300 pro-money mt-1">
              ~{analytics.breakEvenServicesPerDay}
              <span className="text-[11px] font-medium pro-text-3 ml-1">clients / day to cover all bills</span>
            </p>
            <p className="text-[11px] pro-text-3 mt-1">
              {analytics.breakEvenServicesPerMonth}/month · bills + salaries {curr}
              {Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. CAPACITY — Your chairs & time, made visual ──────────────── */}
      <section aria-label="Chairs and time capacity" className="pro-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <p className="pro-section-label">Step 2 · Your chairs & time</p>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mt-1">
              How busy are your chairs?
            </h2>
            <p className="text-xs sm:text-sm pro-text-2 mt-1 max-w-2xl leading-relaxed">
              Empty chairs still pay rent and AC. Fuller chairs = each service costs you less.
              Move the slider to see your real cost change.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="pro-btn-secondary px-4 py-2.5 text-xs shrink-0 no-print min-h-[44px]"
          >
            Edit chairs & hours
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
          {/* Left: your setup */}
          <div className="pro-panel p-4 sm:p-5">
            <p className="text-xs font-bold text-white flex items-center gap-2">
              <Armchair className="w-4 h-4 text-indigo-300" />
              Your setup today
            </p>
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
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="bg-slate-950/60 rounded-xl p-2.5 border border-white/[0.06]">
                <p className="text-lg font-black text-white pro-money">{totalStations}</p>
                <p className="text-[10px] pro-text-3 font-semibold uppercase tracking-wide">Chairs + rooms</p>
                <p className="text-[10px] pro-text-3">{hairStations} hair · {treatmentRooms} room</p>
              </div>
              <div className="bg-slate-950/60 rounded-xl p-2.5 border border-white/[0.06]">
                <p className="text-lg font-black text-white pro-money">{workingDays} × {hoursPerDay}h</p>
                <p className="text-[10px] pro-text-3 font-semibold uppercase tracking-wide">Open time</p>
                <p className="text-[10px] pro-text-3">{Math.round(analytics.billableChairHours || 0)} billable hrs/mo</p>
              </div>
              <div className="bg-slate-950/60 rounded-xl p-2.5 border border-white/[0.06]">
                <p className="text-lg font-black text-white pro-money">{curr}{simOverhead.minuteRate.toFixed(2)}</p>
                <p className="text-[10px] pro-text-3 font-semibold uppercase tracking-wide">Per min now</p>
                <p className="text-[10px] pro-text-3">at {simBusy}% busy</p>
              </div>
            </div>
            <p className="text-[11px] pro-text-3 mt-3 flex items-start gap-1.5 leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Maths pros: {totalStations} stations × {workingDays} days × {hoursPerDay}h × {capacity.chairUtilizationPercent}% ={' '}
                {Math.round(analytics.billableChairHours || 0)} billable hours. Bills ÷ hours = cost per minute.
              </span>
            </p>
          </div>

          {/* Right: busy slider */}
          <div className="pro-panel p-4 sm:p-5 no-print">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-300" />
                Try: how busy?
              </p>
              <span className="text-xs font-black text-white pro-money bg-indigo-500/15 border border-indigo-500/30 rounded-lg px-2.5 py-1">
                {simBusy}% · {busyLabel}
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="95"
              step="5"
              value={simBusy}
              onChange={(e) => setSimBusy(Number(e.target.value))}
              className="w-full mt-4"
              aria-label="How busy are your chairs, percent"
            />
            <div className="flex justify-between text-[10px] pro-text-3 mt-1">
              <span>15% off-season low</span>
              <span>95% full house</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              {[
                { v: 25, l: '🍂 Off-season 25%' },
                { v: 45, l: '🐢 Quiet 45%' },
                { v: 65, l: '🌿 Steady 65%' },
                { v: 85, l: '🚀 Busy 85%' },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setSimBusy(p.v)}
                  className={`flex-1 px-2 py-2 rounded-lg text-[11px] font-bold border transition min-h-[44px] ${
                    simBusy === p.v
                      ? 'bg-indigo-500/20 border-indigo-400/50 text-white'
                      : 'bg-slate-950/60 border-white/[0.07] pro-text-2'
                  }`}
                >
                  {p.l}
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-slate-950/70 border border-white/[0.07] p-3 flex items-center justify-between text-xs">
              <span className="pro-text-2">Each chair-minute costs you</span>
              <strong className="text-white pro-money text-base">{curr}{simOverhead.minuteRate.toFixed(2)}/min</strong>
            </div>
            <p className="text-[11px] pro-text-3 mt-2 leading-relaxed">
              💡 Fuller chairs share rent across more clients — your cost per haircut drops without cutting quality.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. MONEY FLOW — Where does each Rs.100 go? ────────────────── */}
      <section aria-label="Where your money goes" className="pro-card rounded-2xl p-5 sm:p-6">
        <p className="pro-section-label">Step 3 · Where money goes</p>
        <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mt-1">
          Where does each {curr}100 go?
        </h2>
        <p className="text-xs sm:text-sm pro-text-2 mt-1">
          From your real rent, wages & menu prices. Green “You keep” is your take-home per {curr}100 billed.
        </p>

        {/* Stacked bar */}
        <div
          className="mt-4 h-5 rounded-full overflow-hidden flex bg-slate-800 border border-white/[0.06]"
          role="img"
          aria-label={`Creams ${flowSegments[0].value.toFixed(1)} percent, pay ${flowSegments[1].value.toFixed(1)} percent, bills ${flowSegments[2].value.toFixed(1)} percent, keep ${flowSegments[3].value.toFixed(1)} percent`}
        >
          {flowSegments.map((s) => (
            <div key={s.key} className={`${s.color} h-full`} style={{ width: `${s.widthPct}%` }} title={`${s.label}: ${s.value.toFixed(1)}%`} />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {flowSegments.map((s) => (
            <div key={s.key} className="pro-panel p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`flex items-center gap-1.5 text-xs font-bold text-white`}>
                  <span className={`${s.text}`}>{s.icon}</span>
                  {s.label}
                </span>
                <span className="text-[10px] pro-text-3 font-semibold">{s.proLabel}</span>
              </div>
              <p className="text-2xl font-black text-white pro-money mt-1.5">
                {s.value.toFixed(1)}<span className="text-sm pro-text-3">%</span>
              </p>
              <p className="text-[10px] pro-text-3 font-bold">{s.target}</p>
              <p className="text-[11px] pro-text-2 mt-1.5 pt-2 border-t border-white/[0.06] leading-relaxed">{s.advice}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. WHAT-IF — Plain-English simulator ───────────────────────── */}
      <section aria-label="Try what-if simulator" className="pro-card rounded-2xl p-5 sm:p-6 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="pro-section-label">Step 4 · Try safely (preview only)</p>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-300" />
              What if chairs get fuller, or I keep more profit?
            </h2>
            <p className="text-xs sm:text-sm pro-text-2 mt-1">
              Move sliders — nothing on your menu changes until you press “Review & fix”.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <div className="pro-panel p-4">
            <div className="flex justify-between text-xs font-bold text-white">
              <span>Profit you want to keep</span>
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
              <span>35% standard</span>
              <span>65% luxury</span>
            </div>
          </div>
          <div className="rounded-xl p-4 bg-indigo-500/[0.08] border border-indigo-500/25 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] pro-text-2 font-semibold">
                Safe price for {sampleService ? `“${sampleService.name}”` : 'sample service'} at {simBusy}% busy + {simProfit}% profit
              </p>
              <p className="text-2xl sm:text-3xl font-black text-white pro-money mt-1">
                {curr}{Number(simSamplePrice).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] pro-text-3 mt-0.5">Covers creams + stylist time + chair share + your profit.</p>
            </div>
            <Sparkles className="w-8 h-8 text-indigo-300 shrink-0" />
          </div>
        </div>

        <details className="mt-3 text-[11px] pro-text-3">
          <summary className="cursor-pointer font-bold pro-text-2 hover:text-white w-fit">Show maths for my consultant</summary>
          <p className="mt-1.5 leading-relaxed">
            Safe price = Base cost ÷ (1 − profit% − commission%). Base cost = creams + stylist hands-on pay + chair-minute share × full duration.
            Rounded per your Settings rule ({salonInfo.roundingMethod || 'nearest-10'}, {salonInfo.pricingModel || 'margin'} model).
          </p>
        </details>
      </section>

      {/* ── 5. ACT — Needs attention + Winners ─────────────────────────── */}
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

      {/* ── 6. PRO AUDIT (collapsed by default — consultants only) ─────── */}
      <details className="pro-card rounded-2xl p-5 no-print">
        <summary className="cursor-pointer text-sm font-bold text-white flex items-center gap-2 w-fit">
          <AlertOctagon className="w-4 h-4 text-slate-400" />
          Pro audit numbers (for consultants)
        </summary>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
          <div className="pro-panel p-3">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Monthly bills</p>
            <p className="text-white font-black pro-money text-base mt-0.5">{curr}{(analytics.monthlyOverheads || 0).toLocaleString('en-IN')}</p>
            <p className="pro-text-3 text-[10px]">{salonData.expenses?.length || 0} expense lines</p>
          </div>
          <div className="pro-panel p-3">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Billable hours</p>
            <p className="text-white font-black pro-money text-base mt-0.5">{Math.round(analytics.billableChairHours || 0)}h/mo</p>
            <p className="pro-text-3 text-[10px]">{curr}{(analytics.hourlyOverheadRate || 0).toFixed(1)}/station-hour</p>
          </div>
          <div className="pro-panel p-3">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Fixed commitment</p>
            <p className="text-white font-black pro-money text-base mt-0.5">{curr}{Math.round(analytics.totalFixedMonthlyCommitment || 0).toLocaleString('en-IN')}/mo</p>
            <p className="pro-text-3 text-[10px]">Bills + base salaries</p>
          </div>
          <div className="pro-panel p-3">
            <p className="pro-text-3 font-bold uppercase text-[10px] tracking-wider">Avg. margin now</p>
            <p className="text-white font-black pro-money text-base mt-0.5">{(analytics.avgCurrentMargin || 0).toFixed(1)}%</p>
            <p className="pro-text-3 text-[10px]">Target {(analytics.avgTargetMargin || 0).toFixed(0)}% net</p>
          </div>
        </div>
      </details>
    </div>
  );
}
