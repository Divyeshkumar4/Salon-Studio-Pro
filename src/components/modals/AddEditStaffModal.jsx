import React, { useState, useEffect } from 'react';
import { X, Users, Sparkles, Clock, Check } from 'lucide-react';

export default function AddEditStaffModal({
  isOpen,
  onClose,
  onSave,
  staffToEdit,
  capacity,
  currency = '₹',
}) {
  const [name, setName] = useState(staffToEdit?.name || '');
  const [role, setRole] = useState(staffToEdit?.role || 'Senior Stylist');
  const [monthlyBaseSalary, setMonthlyBaseSalary] = useState(staffToEdit?.monthlyBaseSalary ?? 25000);
  const [commissionPercent, setCommissionPercent] = useState(staffToEdit?.commissionPercent ?? 8);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState(
    staffToEdit?.workingDaysPerMonth ?? capacity?.workingDaysPerMonth ?? 26
  );
  const [workingHoursPerDay, setWorkingHoursPerDay] = useState(
    staffToEdit?.workingHoursPerDay ?? capacity?.operatingHoursPerDay ?? 10
  );
  const [billableEfficiencyPercent, setBillableEfficiencyPercent] = useState(
    staffToEdit?.billableEfficiencyPercent ?? 65
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(staffToEdit?.name || '');
      setRole(staffToEdit?.role || 'Senior Stylist');
      setMonthlyBaseSalary(staffToEdit?.monthlyBaseSalary ?? 25000);
      setCommissionPercent(staffToEdit?.commissionPercent ?? 8);
      setWorkingDaysPerMonth(staffToEdit?.workingDaysPerMonth ?? capacity?.workingDaysPerMonth ?? 26);
      setWorkingHoursPerDay(staffToEdit?.workingHoursPerDay ?? capacity?.operatingHoursPerDay ?? 10);
      setBillableEfficiencyPercent(staffToEdit?.billableEfficiencyPercent ?? 65);
      setFormError('');
      setShowEffWizard(false);
    }
  }, [isOpen, staffToEdit?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  // Smart Stylist Efficiency Calculator Wizard state (hooks must stay above early return)
  const [showEffWizard, setShowEffWizard] = useState(false);
  const [staffDailyClients, setStaffDailyClients] = useState(6);
  const [staffAvgMins, setStaffAvgMins] = useState(60);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter the stylist name.');
      return;
    }
    const salary = Number(monthlyBaseSalary);
    if (!Number.isFinite(salary) || salary <= 0) {
      setFormError('Monthly salary must be a positive number greater than zero.');
      return;
    }
    if (salary > 500000) {
      setFormError('Salary looks unusually high — please double-check (max ₹5,00,000).');
      return;
    }
    const comm = Number(commissionPercent);
    if (!Number.isFinite(comm) || comm < 0 || comm > 50) {
      setFormError('Commission must be between 0% and 50%. Higher values make prices unachievable.');
      return;
    }
    const days = Number(workingDaysPerMonth);
    if (!Number.isFinite(days) || days < 1 || days > 31) {
      setFormError('Working days must be between 1 and 31 per month.');
      return;
    }
    const hrs = Number(workingHoursPerDay);
    if (!Number.isFinite(hrs) || hrs < 1 || hrs > 16) {
      setFormError('Shift hours must be between 1 and 16 per day.');
      return;
    }
    const eff = Number(billableEfficiencyPercent);
    if (!Number.isFinite(eff) || eff < 10 || eff > 95) {
      setFormError('Hands-on time must be between 10% and 95%.');
      return;
    }

    onSave({
      id: staffToEdit?.id || `staff-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      name: name.trim().slice(0, 100),
      role: (role || 'Stylist').trim().slice(0, 60) || 'Stylist',
      monthlyBaseSalary: salary,
      commissionPercent: comm,
      workingDaysPerMonth: Math.round(days),
      workingHoursPerDay: hrs,
      billableEfficiencyPercent: eff,
      avatarColor: staffToEdit?.avatarColor || 'amber',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={staffToEdit ? 'Edit stylist profile and compensation' : 'Add new stylist profile'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141110] border border-white/[0.08] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#100e0c] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {staffToEdit ? 'Edit Stylist Profile & Compensation' : 'Add New Stylist to Team'}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Configure base monthly payroll, service commission rate, and billable chair occupancy
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto touch-scroll">
          {formError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="staff-name" className="text-xs font-medium text-slate-400 block mb-1.5">Stylist Full Name *</label>
            <input
              id="staff-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Paresh Sharma, Rahul Verma"
              className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
            />
          </div>

          <div>
            <label htmlFor="staff-role" className="text-xs font-medium text-slate-400 block mb-1.5">Role &amp; Specialization</label>
            <input
              id="staff-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Master Stylist, Senior Colorist, Barber"
              className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="staff-salary" className="text-xs font-medium text-slate-400 block mb-1.5">Contracted Monthly Salary ({currency}) *</label>
              <input
                id="staff-salary"
                type="number"
                required
                min="1"
                step="any"
                value={monthlyBaseSalary}
                onChange={(e) => setMonthlyBaseSalary(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>

            <div>
              <label htmlFor="staff-commission" className="text-xs font-medium text-slate-400 block mb-1.5">Service Performance Commission (%)</label>
              <input
                id="staff-commission"
                type="number"
                min="0"
                max="50"
                step="any"
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="staff-days" className="text-xs font-medium text-slate-400 block mb-1.5">Working Days per Month (1–31)</label>
              <input
                id="staff-days"
                type="number"
                min="1"
                max="31"
                value={workingDaysPerMonth}
                onChange={(e) => setWorkingDaysPerMonth(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-mono outline-none"
              />
            </div>

            <div>
              <label htmlFor="staff-hours" className="text-xs font-medium text-slate-400 block mb-1.5">Shift Hours per Day (1–16)</label>
              <input
                id="staff-hours"
                type="number"
                min="1"
                max="16"
                step="any"
                value={workingHoursPerDay}
                onChange={(e) => setWorkingHoursPerDay(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-mono outline-none"
              />
            </div>
          </div>

          {/* Stylist Hands-On Time Card with Presets and Helper Wizard */}
          <div className="bg-[#100e0c]/90 p-4 rounded-2xl border border-amber-500/25 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Billable Chair Occupancy &amp; Hands-On Time:</span>
                  <span className="text-amber-400 font-mono text-sm">{billableEfficiencyPercent}%</span>
                  <span className="text-[11px] text-slate-400">
                    (~{((Number(workingHoursPerDay) || 10) * (billableEfficiencyPercent / 100)).toFixed(1)}h active client styling)
                  </span>
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Percentage of the shift spent directly styling clients versus consultation, breaks, sanitation, and waiting.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEffWizard(!showEffWizard)}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 underline underline-offset-2 shrink-0 cursor-pointer"
              >
                <span>{showEffWizard ? 'Hide Workload Calculator' : 'Help Me Estimate Efficiency %'}</span>
              </button>
            </div>

            {/* 1-Click Stylist Workload Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setBillableEfficiencyPercent(50)}
                className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                  billableEfficiencyPercent === 50
                    ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                    : 'bg-[#141110] border-white/[0.06] text-slate-400 hover:text-white'
                }`}
              >
                <span className="block text-xs font-bold text-slate-200">☕ Relaxed Pace (50%)</span>
                <span className="block text-[10px] text-slate-500 mt-0.5">~5 hrs active styling / 10h shift</span>
              </button>

              <button
                type="button"
                onClick={() => setBillableEfficiencyPercent(65)}
                className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                  billableEfficiencyPercent === 65
                    ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-sm'
                    : 'bg-[#141110] border-white/[0.06] text-slate-400 hover:text-white'
                }`}
              >
                <span className="block text-xs font-bold text-emerald-300">✂️ Balanced Standard (65%)</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">~6.5 hrs active styling + breaks</span>
              </button>

              <button
                type="button"
                onClick={() => setBillableEfficiencyPercent(75)}
                className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                  billableEfficiencyPercent === 75
                    ? 'bg-rose-500/20 border-rose-400 text-white shadow-sm'
                    : 'bg-[#141110] border-white/[0.06] text-slate-400 hover:text-white'
                }`}
              >
                <span className="block text-xs font-bold text-rose-300">⚡ High Capacity (75%)</span>
                <span className="block text-[10px] text-slate-500 mt-0.5">~7.5 hrs back-to-back appointments</span>
              </button>
            </div>

            {/* Interactive 2-Question Smart Wizard for Stylist */}
            {showEffWizard && (
              <div className="bg-[#100e0c] p-3.5 rounded-xl border border-amber-500/40 space-y-3 animate-in fade-in duration-200">
                <span className="text-xs font-bold text-amber-300 block">
                  ⚡ 15-Second Chair Workload Calculator:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Average client appointments attended per day:</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={staffDailyClients}
                      onChange={(e) => setStaffDailyClients(Number(e.target.value))}
                      className="w-full bg-[#100e0c] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white font-bold text-base sm:text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Average hands-on minutes per appointment:</label>
                    <input
                      type="number"
                      min="15"
                      max="240"
                      value={staffAvgMins}
                      onChange={(e) => setStaffAvgMins(Number(e.target.value))}
                      className="w-full bg-[#100e0c] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white font-bold text-base sm:text-xs outline-none"
                    />
                  </div>
                </div>

                {(() => {
                  const shiftMinutes = (Number(workingHoursPerDay) || 10) * 60;
                  const clientMinutes = staffDailyClients * staffAvgMins;
                  const computedEff = Math.min(95, Math.max(20, Math.round((clientMinutes / Math.max(1, shiftMinutes)) * 100)));
                  const clientHours = (clientMinutes / 60).toFixed(1);
                  const breakHours = 1.5;
                  const idleHours = Math.max(0, (shiftMinutes - clientMinutes) / 60 - breakHours).toFixed(1);

                  return (
                    <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs">
                      {/* Visual Shift Timeline */}
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-400">Shift Schedule Breakdown ({workingHoursPerDay}h Shift):</span>
                        <div className="h-3 w-full bg-slate-950 rounded-full flex overflow-hidden border border-white/[0.06]">
                          <div
                            style={{ width: `${computedEff}%` }}
                            className="bg-emerald-500 h-full"
                            title={`Client Work: ${clientHours} hrs`}
                          />
                          <div
                            style={{ width: '15%' }}
                            className="bg-amber-500 h-full"
                            title="Lunch & Rest: 1.5 hrs"
                          />
                          <div
                            style={{ width: `${Math.max(0, 85 - computedEff)}%` }}
                            className="bg-gold-500 h-full"
                            title={`Prep & Waiting: ${idleHours} hrs`}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span className="text-emerald-400 font-semibold">🟩 {clientHours}h Client Work ({computedEff}%)</span>
                          <span>🟨 1.5h Lunch & Rest</span>
                          <span>🟦 {idleHours}h Sanitation/Wait</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-200">
                          Calculated Efficiency: <strong className="text-amber-300 font-bold">{computedEff}% Billable Time</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setBillableEfficiencyPercent(computedEff);
                            setShowEffWizard(false);
                          }}
                          className="px-3.5 py-1.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] font-bold rounded-xl text-xs min-h-[36px] transition shadow-md shadow-black/50 cursor-pointer active:scale-95"
                        >
                          Apply {computedEff}%
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-black/50 min-h-[44px] flex items-center justify-center transition cursor-pointer active:scale-95"
            >
              Save Stylist Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
