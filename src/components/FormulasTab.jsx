import React, { useState } from 'react';
import {
  Calculator,
  Divide,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  HeartHandshake,
  Lightbulb,
} from 'lucide-react';
import {
  calculateHourlyOverheadRate,
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
  calculateServiceEconomics,
} from '../utils/pricingCalculations';

export default function FormulasTab({ salonData }) {
  const { salonInfo, capacity, expenses, staff, services } = salonData;
  const curr = salonInfo.currency || '₹';

  const [explainMode, setExplainMode] = useState('simple'); // 'simple' | 'advanced'

  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);
  const leadStylist = staff[0] || {};
  const stylistRates = calculateStaffLaborRate(leadStylist, capacity);
  const blendedRate = calculateBlendedSalonLaborRate(staff, capacity);

  const hairCutService = (services || []).find((s) => s.name === 'Hair Cut') || services?.[0];
  const hairCutEco = hairCutService ? calculateServiceEconomics(hairCutService, salonData) : null;

  // Interactive Margin vs Markup demo calculator
  const [calcCost, setCalcCost] = useState(250);
  const [calcPercent, setCalcPercent] = useState(35);

  const priceMargin = calcCost / Math.max(0.05, 1 - calcPercent / 100);
  const profitMargin = priceMargin - calcCost;

  const priceMarkup = calcCost * (1 + calcPercent / 100);
  const profitMarkup = priceMarkup - calcCost;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header with Switcher */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl shadow-black/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Calculator className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              How Your Prices Are Calculated
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Choose between a plain-English everyday guide or the full mathematical TDABC proofs.
          </p>
        </div>

        {/* View Switcher */}
        <div className="bg-slate-950 p-1.5 rounded-xl border border-slate-800 flex items-center shrink-0 w-full sm:w-auto shadow-inner">
          <button
            onClick={() => setExplainMode('simple')}
            className={`flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all text-center min-h-[36px] ${
              explainMode === 'simple'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🌿 Plain English (Beginner)
          </button>
          <button
            onClick={() => setExplainMode('advanced')}
            className={`flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all text-center min-h-[36px] ${
              explainMode === 'advanced'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🔬 Advanced Math (TDABC)
          </button>
        </div>
      </div>

      {/* ================= MODE 1: PLAIN ENGLISH EVERYDAY GUIDE ================= */}
      {explainMode === 'simple' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl shadow-black/20">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-lg shadow-inner">
                🧴
              </div>
              <h3 className="font-bold text-base text-white">1. Product Creams</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Shampoos, hair color tubes, developers, and facial creams cost money per bottle. We figure out exactly how many grams/ml you squeeze into the bowl for this client.
              </p>
              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[11px] text-rose-300 font-mono font-medium shadow-inner">
                Haircut wash: ~{curr}32 in shampoo + serum
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl shadow-black/20">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-lg shadow-inner">
                ✂️
              </div>
              <h3 className="font-bold text-base text-white">2. Hairdresser Minutes</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                You pay your staff monthly salaries. If a stylist spends 35 minutes cutting and styling hair, we calculate the exact salary cost for those 35 minutes.
              </p>
              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[11px] text-amber-300 font-mono font-medium shadow-inner">
                Paresh's time: ~{curr}105 for 35 mins
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 space-y-3 shadow-xl shadow-black/20">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-lg shadow-inner">
                💡
              </div>
              <h3 className="font-bold text-base text-white">3. Rent & AC Electricity</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Your shop rent, air conditioner, warm water geyser, and helpers cost money every minute. Every client in your chair pays their tiny fair share of that bill.
              </p>
              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[11px] text-sky-300 font-mono font-medium shadow-inner">
                Chair share: ~{curr}62 for 35 mins
              </div>
            </div>
          </div>

          {/* Simple Story Walkthrough */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <span>Putting it all together (Real Story Example)</span>
            </h3>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 text-xs sm:text-sm text-slate-300 space-y-3 leading-relaxed shadow-inner">
              <p className="font-medium">
                Imagine a client walks in for a <strong>Hair Cut with Wash and Blow Dry</strong>:
              </p>
              <div className="p-3.5 bg-slate-900/90 rounded-xl space-y-1.5 font-mono text-xs border border-slate-800 shadow-inner">
                <div>+ {curr}{hairCutEco ? hairCutEco.productCost.toFixed(2) : '32.32'} on shampoo, conditioner, serum & neck strip (Product)</div>
                <div>+ {curr}{hairCutEco ? hairCutEco.laborCost.toFixed(2) : '104.70'} on stylist wages for {hairCutEco ? hairCutEco.handsOnMinutes : 35} minutes hands-on time (Labor)</div>
                <div>+ {curr}{hairCutEco ? hairCutEco.overheadCost.toFixed(2) : '62.41'} on shop rent, AC electric bill, and water geyser (Chair Overhead)</div>
                <div className="pt-2 border-t border-slate-800 font-bold text-amber-400">
                  = {curr}{hairCutEco ? hairCutEco.baseCost.toFixed(2) : '199.43'} is what this haircut ACTUALLY costs your salon to perform!
                </div>
              </div>

              <div className="p-4 bg-emerald-950/30 rounded-xl border border-emerald-500/30 space-y-1.5 text-emerald-300 text-xs">
                <strong className="block text-sm font-bold text-emerald-400">Where does your profit come from?</strong>
                <p>
                  If you charge the client <strong>{curr}{hairCutEco ? hairCutEco.currentMenuPrice : 500}</strong> (your current menu price):
                  <br />
                  {curr}{hairCutEco ? hairCutEco.currentMenuPrice : 500} minus {curr}{hairCutEco ? Math.round(hairCutEco.baseCost) : 199} cost minus {curr}{hairCutEco ? Math.round(hairCutEco.currentCommissionAmt) : 50} stylist commission = <strong className="text-white text-sm font-bold">+{curr}{hairCutEco ? Math.round(hairCutEco.currentNetProfit) : 251} pure cash in your pocket!</strong>
                </p>
                <p className="text-[11px] text-emerald-400/80 font-medium">
                  That is a healthy <strong>{hairCutEco ? hairCutEco.currentNetMarginPercent.toFixed(1) : '50.1'}% net profit margin</strong>!
                </p>
              </div>
            </div>
          </div>

          {/* Demystifying Salon Utilization */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>Chair Occupancy vs. Stylist Hands-On Time: What's the Difference?</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950/80 p-4 rounded-xl border border-sky-500/30 space-y-2.5 shadow-inner">
                <span className="font-bold text-sky-400 text-sm block">
                  🪑 1. Shop Chair Occupancy (The Shop's Furniture)
                </span>
                <p className="text-slate-300 leading-relaxed font-medium">
                  Your physical cutting chairs are open 10 hours a day. But a chair doesn't have a client in it every single minute.
                </p>
                <div className="p-3 bg-slate-900/90 rounded-xl space-y-1 font-mono text-[11px] text-sky-200 border border-slate-800">
                  <div>• Quiet day: 45% of hours occupied (~4.5 hrs/chair)</div>
                  <div>• Steady day: 65% of hours occupied (~6.5 hrs/chair)</div>
                  <div>• Busy day: 85% of hours occupied (~8.5 hrs/chair)</div>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  💡 <strong>Why it matters:</strong> Rent and electricity run 10 hours regardless. The fewer hours chairs are occupied, the higher the overhead share each paying client must cover so you don't lose money.
                </p>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-xl border border-amber-500/30 space-y-2.5 shadow-inner">
                <span className="font-bold text-amber-400 text-sm block">
                  ✂️ 2. Stylist Hands-On Time (The Person's Day)
                </span>
                <p className="text-slate-300 leading-relaxed font-medium">
                  Hairdressers are humans, not machines. In an 8-hour shift, they do not hold scissors 480 minutes non-stop.
                </p>
                <div className="p-3 bg-slate-900/90 rounded-xl space-y-1 font-mono text-[11px] text-amber-200 border border-slate-800">
                  <div>• 50% Hands-On: ~4 hours cutting, rest on lunch/prep</div>
                  <div>• 65% Hands-On: ~5.2 hours active client time (Normal)</div>
                  <div>• 75% Hands-On: ~6 hours cutting back-to-back (Peak)</div>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  💡 <strong>Why it matters:</strong> If you divide a ₹35,000 salary by 260 total shift hours instead of the 169 actual cutting hours, you underestimate your labor cost by 35% on every service!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 2: ADVANCED FINANCIAL TDABC MATH ================= */}
      {explainMode === 'advanced' && (
        <div className="space-y-6">
          {/* Step 1: Overhead Rate per Minute */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-4">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-base">
              <span className="w-7 h-7 rounded-lg bg-sky-500/20 flex items-center justify-center text-sm border border-sky-500/30 font-bold">1</span>
              <span>Salon Overhead Rate per Chair-Minute</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              Distributes your monthly overhead expenses across total available billable chair hours.
            </p>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 font-mono text-xs sm:text-sm space-y-2 text-slate-300 shadow-inner">
              <div className="text-slate-400"># Formula:</div>
              <div>Overhead Hourly Rate = Total Monthly Expenses ÷ Total Billable Station Hours</div>
              <div className="pt-2 text-slate-400"># Live Substitution for {salonInfo.name}:</div>
              <div className="text-sky-300">
                Total Monthly Expenses = {curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')}
              </div>
              <div>
                Total Billable Hours = ({capacity.hairStations} hair chairs + {capacity.treatmentRooms} rooms) × {capacity.workingDaysPerMonth} days × {capacity.operatingHoursPerDay} hrs × {capacity.chairUtilizationPercent}% occupancy = <span className="text-amber-400 font-bold">{overheadRates.billableHours.toFixed(1)} hrs/month</span>
              </div>
              <div className="pt-2 border-t border-slate-800 text-emerald-400 font-bold">
                Overhead Rate = {curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')} ÷ {overheadRates.billableHours.toFixed(1)} = {curr}{overheadRates.hourlyRate.toFixed(2)}/hour ({curr}{overheadRates.minuteRate.toFixed(2)} per chair-minute)
              </div>
            </div>
          </div>

          {/* Step 2: Stylist Labor Rate per Minute */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-base">
              <span className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-sm border border-amber-500/30 font-bold">2</span>
              <span>Effective Stylist Labor Cost per Minute</span>
            </div>
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 font-mono text-xs sm:text-sm space-y-2 text-slate-300 shadow-inner">
              <div>Base Monthly Salary = {curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')}</div>
              <div>
                Billable Working Hours = {leadStylist.workingDaysPerMonth || capacity.workingDaysPerMonth} days × {leadStylist.workingHoursPerDay || capacity.operatingHoursPerDay} hrs × {leadStylist.billableEfficiencyPercent || 75}% efficiency = <span className="text-amber-400 font-bold">{stylistRates.billableHours.toFixed(1)} hrs/mo</span>
              </div>
              <div className="pt-2 border-t border-slate-800 text-amber-400 font-bold">
                Stylist Labor Rate = {curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')} ÷ {stylistRates.billableHours.toFixed(1)} = {curr}{stylistRates.hourlyRate.toFixed(2)}/hour ({curr}{stylistRates.minuteRate.toFixed(2)} per service-minute)
              </div>
            </div>
          </div>

          {/* Step 2B: Salon Team Blended Labor Rate */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-base">
              <span className="w-7 h-7 rounded-lg bg-rose-500/20 flex items-center justify-center text-sm border border-rose-500/30 font-bold">2B</span>
              <span>Salon Team Blended Labor Rate (Default Menu Costing)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              When standard walk-in clients are served by whichever stylist is available (or stylists have varying salaries), salons use the weighted average blended labor rate across all active stylists.
            </p>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 font-mono text-xs sm:text-sm space-y-2 text-slate-300 shadow-inner">
              <div className="text-slate-400"># Formula:</div>
              <div>Blended Hourly Rate = Σ (All Monthly Base Salaries) ÷ Σ (All Stylist Billable Hours)</div>
              <div className="pt-2 text-slate-400"># Live Substitution for {salonInfo.name} ({blendedRate.staffCount} Stylists):</div>
              <div className="text-rose-300">
                Total Monthly Payroll = {curr}{blendedRate.totalMonthlySalaries.toLocaleString('en-IN')}/month
              </div>
              <div>
                Total Billable Hours = <span className="text-amber-400 font-bold">{blendedRate.totalBillableHours.toFixed(1)} billable hrs/month</span>
              </div>
              <div className="pt-2 border-t border-slate-800 text-rose-400 font-bold">
                Blended Labor Rate = {curr}{blendedRate.totalMonthlySalaries.toLocaleString('en-IN')} ÷ {blendedRate.totalBillableHours.toFixed(1)} = {curr}{blendedRate.hourlyRate.toFixed(2)}/hour ({curr}{blendedRate.minuteRate.toFixed(2)} per minute)
              </div>
            </div>
          </div>

          {/* Step 3: Margin vs Markup */}
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/20 space-y-5">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-base">
              <span className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center text-sm border border-purple-500/30 font-bold">3</span>
              <span>Target Margin % vs Markup %</span>
            </div>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 space-y-4 shadow-inner">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Base Break-Even Cost ({curr})</label>
                  <input
                    type="number"
                    value={calcCost}
                    onChange={(e) => setCalcCost(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-white font-black text-sm focus:outline-none focus:border-purple-500 font-mono shadow-inner"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Desired Percentage (%)</label>
                  <input
                    type="number"
                    value={calcPercent}
                    onChange={(e) => setCalcPercent(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-white font-black text-sm focus:outline-none focus:border-purple-500 font-mono shadow-inner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
                <div className="bg-slate-900/90 p-4 rounded-xl border border-emerald-500/40 shadow-inner">
                  <span className="text-xs font-bold text-emerald-400 block uppercase tracking-wider">True Margin Model</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(priceMargin)}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    Net Profit: {curr}{Math.round(profitMargin)} ({calcPercent}% of bill)
                  </p>
                </div>

                <div className="bg-slate-900/90 p-4 rounded-xl border border-amber-500/40 shadow-inner">
                  <span className="text-xs font-bold text-amber-400 block uppercase tracking-wider">Markup Model</span>
                  <div className="text-2xl font-black text-white mt-1 font-mono">
                    {curr}{Math.round(priceMarkup)}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    Net Profit: {curr}{Math.round(profitMarkup)} (Only {((profitMarkup / priceMarkup) * 100).toFixed(1)}% of bill!)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
