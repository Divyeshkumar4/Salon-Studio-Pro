import React from 'react';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Coins,
  Percent,
  Award,
  Sparkles,
  Scissors,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { calculateStaffLaborRate, calculateBlendedSalonLaborRate, calculateMonthlyFixedCommitment } from '../utils/pricingCalculations';

export default function StaffTab({
  salonData,
  onAddStaff,
  onEditStaff,
  onDeleteStaff,
}) {
  const { salonInfo = {}, capacity = {}, staff = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const { totalPayroll: totalMonthlyPayroll } = calculateMonthlyFixedCommitment(salonData);
  const blendedRate = calculateBlendedSalonLaborRate(staff, capacity);
  const serviceUseCount = (id) => (salonData?.services || []).filter((s) => s.preferredStaffId === id).length;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="surface-card rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <p className="h-kicker"><span className="h-kicker__index">01</span> Stylist payroll & labor economics</p>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
              Stylist Payroll & Billable Labor Rates
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Calculates exact hands-on styling cost per minute based on contracted base salary, scheduled shift hours, and client chair efficiency.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          <div className="bg-[#0e1017] px-3.5 py-2 rounded-xl border border-white/[0.08] shadow-inner flex-1 sm:flex-initial min-w-[140px]">
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Average Stylist Rate</span>
            <span className="text-sm font-black text-white font-mono tabular-nums">
              {curr}{blendedRate.minuteRate.toFixed(2)}/min <span className="text-xs text-slate-400 font-normal">({curr}{blendedRate.hourlyRate.toFixed(0)}/hr)</span>
            </span>
          </div>
          <div className="bg-[#0e1017] px-3.5 py-2 rounded-xl border border-white/[0.08] shadow-inner flex-1 sm:flex-initial min-w-[140px]">
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Monthly Base Payroll</span>
            <span className="text-sm font-black text-white font-mono">
              {curr}{totalMonthlyPayroll.toLocaleString('en-IN')}<span className="text-xs text-slate-400 font-normal">/month</span>
            </span>
          </div>
          <button
            onClick={onAddStaff}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] border border-gold-500 font-black text-xs sm:text-sm rounded-xl transition shadow-lg shadow-black/40 shrink-0 min-h-[40px] active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Stylist</span>
          </button>
        </div>
      </div>

      {/* Staff Cards Grid */}
      {(!staff || staff.length === 0) ? (
        <div className="bg-[#11131c] border border-dashed border-white/[0.08] rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Stylists Added</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Add your stylists and apprentices to accurately calculate hands-on direct labor costs per service minute.
          </p>
          <button
            onClick={onAddStaff}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500 hover:bg-gold-400 text-[#08090c] border border-gold-500 font-bold text-xs rounded-xl transition shadow-lg shadow-black/40 min-h-[38px] mt-2"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Add First Stylist</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {staff.map((member) => {
          const rates = calculateStaffLaborRate(member, capacity);

          return (
            <div
              key={member.id}
              className="surface-card rounded-2xl p-5 transition-colors duration-150 space-y-4 relative group"
            >
              {/* Header with Name, Role & Actions */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-lg shadow-inner">
                    <Scissors className="w-5 h-5 transform -rotate-45 text-slate-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>{member.name || 'Unnamed stylist'}</span>
                      {String(member.name || '').includes('Paresh') && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold-500/10 text-gold-200 border border-gold-500/25">
                          Lead Stylist
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">{member.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onEditStaff(member)}
                    className="p-2 rounded-xl bg-transparent text-neutral-500 hover:text-white hover:bg-white/5 transition-colors duration-150 border border-transparent hover:border-white/[0.08] min-h-[36px] min-w-[36px] flex items-center justify-center md:opacity-60 md:group-hover:opacity-100 focus:opacity-100"
                    title="Edit stylist salary, commission, and billable hours"
                    aria-label={`Edit ${member.name}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {staff.length > 1 ? (
                    <button
                      onClick={() => onDeleteStaff(member.id, `${member.name}${serviceUseCount(member.id) > 0 ? ` (used in ${serviceUseCount(member.id)} service${serviceUseCount(member.id) === 1 ? '' : 's'} — they will fall back to team average)` : ''}`)}
                      className="p-2 rounded-xl bg-transparent text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors duration-150 border border-transparent hover:border-rose-500/20 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer md:opacity-60 md:group-hover:opacity-100 focus:opacity-100"
                      title={serviceUseCount(member.id) > 0 ? `Delete stylist — ${serviceUseCount(member.id)} service(s) will fall back to team average` : 'Remove stylist from payroll'}
                      aria-label={`Delete ${member.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      aria-label="Cannot delete last remaining stylist — salon requires at least one stylist for TDABC costing"
                      title="Cannot delete last remaining stylist — salon requires at least one stylist for TDABC costing"
                      className="p-2 rounded-xl bg-slate-800/40 text-slate-600 border border-white/[0.08] min-h-[36px] min-w-[36px] flex items-center justify-center cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Salary & Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] shadow-inner">
                  <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Monthly Base Salary</span>
                  <span className="text-base font-black text-white font-mono">
                    {curr}{Number(member.monthlyBaseSalary).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] shadow-inner">
                  <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Service Commission</span>
                  <span className="text-base font-black text-slate-200 font-mono tabular-nums">
                    {member.commissionPercent || 0}%
                  </span>
                </div>

                <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] shadow-inner">
                  <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Effective Hourly Rate</span>
                  <span className="text-base font-black text-white font-mono tabular-nums">
                    {curr}{rates.hourlyRate.toFixed(1)}/hr
                  </span>
                </div>

                <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] shadow-inner">
                  <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Minute Cost Applied</span>
                  <span className="text-base font-black text-white font-mono tabular-nums">
                    {curr}{rates.minuteRate.toFixed(2)}/min
                  </span>
                </div>
              </div>

              {/* Efficiency & Working Schedule Footer */}
              <div className="pt-2.5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {member.workingDaysPerMonth || capacity.workingDaysPerMonth} days/mo ×{' '}
                    {member.workingHoursPerDay || capacity.operatingHoursPerDay} hrs/day
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <span className="text-slate-400">Billable Client Time:</span>
                  <span className="font-bold text-white">{member.billableEfficiencyPercent || 65}%</span>
                  <span className="text-[11px] text-slate-200 font-mono">
                    (~{Math.round(((member.workingHoursPerDay || capacity.operatingHoursPerDay) * (member.billableEfficiencyPercent || 65)) / 100 * 10) / 10}h/day active)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Educational Guide: Facility Occupancy vs Stylist Hands-on Time */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h3 className="text-base font-black text-white tracking-tight">
            Chair Occupancy vs. Stylist Hands-On Efficiency
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#0e1017] border border-white/[0.08] rounded-xl p-4 space-y-2 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm flex items-center gap-1.5">
                Chair Occupancy Rate (Salon Facility)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Facility Metric
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The percentage of operating hours cutting stations have clients seated in them. At 65% occupancy across a 10-hour day, each chair generates revenue for <strong>6.5 hours</strong>.
            </p>
            <div className="p-2.5 bg-[#0e1017] rounded-lg border border-white/[0.08] text-slate-300">
              <strong className="block text-white mb-0.5">Allocates:</strong>
              Premises rent, commercial electricity, air conditioning, and general salon overhead per chair-minute.
            </div>
          </div>

          <div className="bg-[#0e1017] border border-white/[0.08] rounded-xl p-4 space-y-2 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm flex items-center gap-1.5">
                Stylist Hands-On Efficiency (Personnel)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Stylist Metric
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The portion of a stylist's shift actively delivering services vs. setup, cleaning, or waiting between client appointments. At 65% efficiency, a 10-hour shift yields <strong>6.5 billable client hours</strong>.
            </p>
            <div className="p-2.5 bg-[#0e1017] rounded-lg border border-white/[0.08] text-slate-300">
              <strong className="block text-white mb-0.5">Allocates:</strong>
              Contracted stylist wages and base payroll converted into an exact cost per active hands-on minute.
            </div>
          </div>
        </div>
      </div>

      {/* Salon Best Practice Tip Card */}
      <div className="surface-card rounded-xl p-5 text-xs text-neutral-300 space-y-2">
        <h4 className="font-bold text-white text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-300" />
          <span>Why True Billable Minutes Protect Salon Profitability</span>
        </h4>
        <p className="leading-relaxed">
          Stylists naturally spend time on consultations, sectioning, cleaning bowls, and client turnover. If a stylist earns {curr}35,000/month across 260 shift hours but spends 65% of that time hands-on with clients (~169 active hours), their true labor cost is <strong>{curr}207/hour ({curr}3.45/minute)</strong>. Pricing based on unadjusted shift hours undercounts labor expense by over 35%.
        </p>
      </div>
    </div>
  );
}
