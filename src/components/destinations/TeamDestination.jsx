import React, { useEffect, useMemo, useState } from 'react';
import { UserCheck, CalendarCheck, Plus, Download, Printer } from 'lucide-react';
import {
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
} from '../../utils/pricingCalculations';
import { todayKey, getStaffLeaderboard, toFinite } from '../../utils/salesAnalytics';
import {
  attendanceSummary,
  commissionDueFor,
  salaryForMonth,
  toCSV,
  downloadCSV,
  escapeHtml,
} from '../../utils/opsExtended';
import { Button, MoneyText, EmptyState } from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'scorecards', label: 'Scorecards', Icon: UserCheck },
  { id: 'payroll', label: 'Attendance & Payouts', Icon: CalendarCheck },
];

const ATT_STATUSES = [
  { id: 'present', label: 'Present' },
  { id: 'half', label: 'Half' },
  { id: 'leave', label: 'Leave' },
  { id: 'absent', label: 'Absent' },
];

export default function TeamDestination({
  salonData,
  initialSubTab = 'scorecards',
  onAddStaff,
  onEditStaff,
  onDeleteStaff,
  onMarkAttendance,
}) {
  const { error: toastError, success: toastSuccess } = useToast();
  const salonInfo = salonData?.salonInfo || {};
  const capacity = salonData?.capacity || {};
  const curr = salonInfo.currency || '₹';
  const staff = useMemo(() => (Array.isArray(salonData?.staff) ? salonData.staff : []), [salonData?.staff]);
  const sales = useMemo(() => (Array.isArray(salonData?.sales) ? salonData.sales : []), [salonData?.sales]);
  const attendance = useMemo(
    () => (Array.isArray(salonData?.attendance) ? salonData.attendance : []),
    [salonData?.attendance]
  );

  const [sub, setSub] = useState(initialSubTab || 'scorecards');
  useEffect(() => {
    if (initialSubTab) setSub(initialSubTab);
  }, [initialSubTab]);
  // Local calendar date & month
  const [attDate, setAttDate] = useState(() => todayKey());
  const [payMonth, setPayMonth] = useState(() => todayKey().slice(0, 7));

  const blended = useMemo(
    () => calculateBlendedSalonLaborRate(staff, capacity),
    [staff, capacity]
  );
  const leaderboard = useMemo(() => getStaffLeaderboard(sales, staff), [sales, staff]);

  const attRows = useMemo(
    () => attendanceSummary(attendance, staff, payMonth),
    [attendance, staff, payMonth]
  );

  const totalBaseSalaries = useMemo(
    () => staff.reduce((s, st) => s + Math.max(0, toFinite(st?.monthlyBaseSalary, 0)), 0),
    [staff]
  );

  const dayMarksMap = useMemo(() => {
    const map = new Map();
    for (const a of attendance) {
      if (String(a?.dateISO || '').slice(0, 10) === attDate) {
        map.set(a.staffId, a.status);
      }
    }
    return map;
  }, [attendance, attDate]);

  const payrollRows = useMemo(() => {
    return attRows.map((row) => {
      const st = row.staff;
      const workingDays = Number(st?.workingDaysPerMonth || capacity?.workingDaysPerMonth || 26);
      const proratedSalary = salaryForMonth(st, row.payableDays, workingDays);
      const comm = commissionDueFor(sales, st.id, staff, payMonth);
      const totalPayable = proratedSalary + comm.due;
      return { ...row, workingDays, proratedSalary, comm, totalPayable };
    });
  }, [attRows, capacity?.workingDaysPerMonth, sales, staff, payMonth]);

  const handleExportPayroll = () => {
    const rows = payrollRows.map((r) => [
      r.staff.name,
      r.staff.role,
      r.present,
      r.half,
      r.leave,
      r.absent,
      r.proratedSalary,
      r.comm.due,
      r.totalPayable,
    ]);
    const ok = downloadCSV(
      `payroll_${payMonth}.csv`,
      toCSV(rows, [
        'Stylist',
        'Role',
        'Present',
        'Half',
        'Leave',
        'Absent',
        'BasePayDue',
        'CommissionDue',
        'TotalPayable',
      ])
    );
    if (!ok) {
      toastError('Download blocked — allow downloads to save CSV.');
    } else {
      toastSuccess(`Exported payroll CSV for ${payMonth}.`);
    }
  };

  const handlePrintSlip = (r) => {
    if (r.totalPayable <= 0) {
      toastError('No payable balance yet — mark attendance or record sales first.');
      return;
    }
    try {
      const w = window.open('', '_blank', 'width=420,height=540');
      if (!w) {
        toastError('Pop-up blocked — allow pop-ups in your browser to print payslips.');
        return;
      }
      w.opener = null;
      w.document.write(
        `<html><head><title>Payslip — ${escapeHtml(r.staff.name)}</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:8px 4px;border-bottom:1px dashed #ccc;font-size:13px}.r{text-align:right;font-weight:600}</style></head><body><h2>${escapeHtml(salonInfo.name || 'Salon')} — Payslip (${escapeHtml(payMonth)})</h2><p>${escapeHtml(r.staff.name)} (${escapeHtml(r.staff.role)})</p><table><tr><td>Payable days (${r.payableDays} of ${r.workingDays})</td><td class="r">${escapeHtml(curr)}${r.proratedSalary}</td></tr><tr><td>Commission (${r.comm.pct}% on ${escapeHtml(curr)}${Math.round(r.comm.revenue)})</td><td class="r">${escapeHtml(curr)}${r.comm.due}</td></tr><tr><td><strong>Total payout</strong></td><td class="r"><strong>${escapeHtml(curr)}${r.totalPayable}</strong></td></tr></table><script>window.onload=function(){window.print();}</script></body></html>`
      );
      w.document.close();
    } catch {
      toastError('Unable to open print window — check browser pop-up permissions.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="pro-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
              Team &amp; Pay
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)] nums-tabular">{staff.length}</strong> stylists ·{' '}
              Base monthly payroll <MoneyText value={totalBaseSalaries} currency={curr} className="font-semibold" /> ·{' '}
              Blended rate <MoneyText value={blended.hourlyRate} currency={curr} className="font-semibold" />/hr
            </p>
          </div>
          <Button variant="primary" size="md" onClick={onAddStaff} className="whitespace-nowrap shrink-0">
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Stylist</span>
          </Button>
        </div>

        <div
          role="tablist"
          aria-label="Team sections"
          className="flex items-center gap-1.5 overflow-x-auto touch-scroll sm:flex-wrap sm:overflow-visible pt-2 border-t border-[var(--border-subtle)]"
        >
          {SUBTABS.map(({ id, label, Icon }) => {
            const active = sub === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSub(id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                    : 'bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. STYLIST SCORECARDS */}
      {sub === 'scorecards' && (
        staff.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="No stylists added yet"
            description="Add your team members with salary and commission percentage to calculate accurate labor costs."
            actionLabel="Add Stylist"
            onAction={onAddStaff}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {staff.map((st) => {
              const rate = calculateStaffLaborRate(st, capacity);
              const stats = leaderboard.find((x) => x.staffId === st.id) || {
                bills: 0,
                revenue: 0,
                profit: 0,
              };
              return (
                <div key={st.id} className="pro-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-[var(--text-primary)]">
                        {st.name}
                      </h2>
                      <div className="text-xs text-[var(--text-muted)]">
                        {st.role} · {st.commissionPercent || 0}% commission
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => onEditStaff?.(st)}>
                        Edit
                      </Button>
                      <ConfirmDeleteButton
                        onConfirm={() => onDeleteStaff?.(st.id, st.name)}
                        label="Remove"
                      />
                    </div>
                  </div>

                  <div className="pro-panel p-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[var(--text-muted)]">Monthly base</div>
                      <MoneyText value={st.monthlyBaseSalary} currency={curr} className="text-sm font-semibold" />
                    </div>
                    <div>
                      <div className="text-[var(--text-muted)]">Cost per chair min</div>
                      <MoneyText value={rate.minuteRate} currency={curr} showDecimals className="text-sm font-semibold" />
                    </div>
                    <div>
                      <div className="text-[var(--text-muted)]">Sales logged ({stats.bills})</div>
                      <MoneyText value={stats.revenue} currency={curr} className="text-sm font-semibold" />
                    </div>
                    <div>
                      <div className="text-[var(--text-muted)]">Hands-on share</div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] nums-tabular">
                        {st.billableEfficiencyPercent || 65}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* 2. ATTENDANCE & PAYOUTS */}
      {sub === 'payroll' && (
        <div className="space-y-5">
          {/* 1-tap attendance bar */}
          <div className="pro-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Daily attendance register
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tap Present, Half, Leave, or Absent to compute prorated pay accurately.
                </p>
              </div>
              <input
                type="date"
                aria-label="Attendance date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="min-h-[40px] px-3 rounded-lg text-sm"
              />
            </div>

            <div className="space-y-2.5">
              {staff.map((st) => {
                const current = dayMarksMap.get(st.id) || '';
                return (
                  <div
                    key={st.id}
                    className="pro-panel p-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-[var(--text-primary)]">{st.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{st.role}</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ATT_STATUSES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() =>
                            onMarkAttendance?.({ staffId: st.id, dateISO: attDate, status: s.id })
                          }
                          className={`min-h-[38px] px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                            current === s.id
                              ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                              : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Payout Table */}
          <div className="pro-card overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Monthly payout register
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="month"
                  aria-label="Payroll month"
                  value={payMonth}
                  onChange={(e) => setPayMonth(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg text-sm"
                />
                <Button variant="secondary" size="sm" onClick={handleExportPayroll}>
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </Button>
              </div>
            </div>
            <div className="mobile-table-scroll">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Stylist</th>
                    <th scope="col" className="px-4 py-3 font-medium">Days worked</th>
                    <th scope="col" className="px-4 py-3 font-medium">Prorated pay</th>
                    <th scope="col" className="px-4 py-3 font-medium">Commission due</th>
                    <th scope="col" className="px-4 py-3 font-medium">Total payout</th>
                    <th scope="col" className="px-4 py-3 font-medium text-right">Payslip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {payrollRows.map((r) => (
                    <tr key={r.staff.id} className="hover:bg-[var(--bg-surface-2)]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[var(--text-primary)] text-sm">{r.staff.name}</div>
                        <div className="text-[var(--text-muted)]">{r.staff.role}</div>
                      </td>
                      <td className="px-4 py-3 nums-tabular text-[var(--text-secondary)]">
                        {r.payableDays} / {r.workingDays}
                      </td>
                      <td className="px-4 py-3">
                        <MoneyText value={r.proratedSalary} currency={curr} />
                      </td>
                      <td className="px-4 py-3">
                        <MoneyText value={r.comm.due} currency={curr} />
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <MoneyText value={r.totalPayable} currency={curr} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={r.totalPayable <= 0}
                          title={
                            r.totalPayable <= 0
                              ? 'Mark attendance or record sales first'
                              : 'Print payslip'
                          }
                          onClick={() => handlePrintSlip(r)}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>{r.totalPayable <= 0 ? 'No pay due' : 'Print Slip'}</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
