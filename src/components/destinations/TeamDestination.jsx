import React, { useEffect, useMemo, useState } from 'react';
import { UserCheck, CalendarCheck, Plus, Download, Printer, Wallet, History } from 'lucide-react';
import {
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
} from '../../utils/pricingCalculations';
import { todayKey, getStaffLeaderboard, toFinite } from '../../utils/salesAnalytics';
import {
  attendanceSummary,
  commissionDueFor,
  salaryForMonth,
  payoutSummaryFor,
  toCSV,
  downloadCSV,
  escapeHtml,
} from '../../utils/opsExtended';
import { openPrintDocument } from '../../utils/printTemplate';
import { Button, MoneyText, EmptyState, StatusBadge, ModalDialog, TextInput, SelectInput } from '../kit';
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
  onSavePayout,
  onDeletePayout,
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
  const payouts = useMemo(
    () => (Array.isArray(salonData?.payouts) ? salonData.payouts : []),
    [salonData?.payouts]
  );

  const [sub, setSub] = useState(initialSubTab || 'scorecards');
  useEffect(() => {
    if (initialSubTab) setSub(initialSubTab);
  }, [initialSubTab]);
  // Local calendar date & month
  const [attDate, setAttDate] = useState(() => todayKey());
  const [payMonth, setPayMonth] = useState(() => todayKey().slice(0, 7));
  const [payoutModalRow, setPayoutModalRow] = useState(null);
  const [payoutAmt, setPayoutAmt] = useState('');
  const [payoutMode, setPayoutMode] = useState('UPI');
  const [payoutDate, setPayoutDate] = useState(() => todayKey());
  const [payoutNote, setPayoutNote] = useState('');
  const [historyRowId, setHistoryRowId] = useState('');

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
      const payout = payoutSummaryFor(payouts, st.id, payMonth, totalPayable);
      return { ...row, workingDays, proratedSalary, comm, totalPayable, payout };
    });
  }, [attRows, capacity?.workingDaysPerMonth, sales, staff, payMonth, payouts]);

  const payrollTotals = useMemo(
    () =>
      payrollRows.reduce(
        (acc, r) => ({
          earned: acc.earned + r.totalPayable,
          paid: acc.paid + r.payout.paidAmount,
          balance: acc.balance + r.payout.balanceDue,
        }),
        { earned: 0, paid: 0, balance: 0 }
      ),
    [payrollRows]
  );

  const openPayoutModal = (r) => {
    setPayoutModalRow(r);
    setPayoutAmt(String(Math.max(0, r.payout?.balanceDue ?? r.totalPayable)));
    setPayoutMode('UPI');
    setPayoutDate(todayKey());
    setPayoutNote('');
  };

  const handleConfirmPayout = (e) => {
    e.preventDefault();
    if (!payoutModalRow || !onSavePayout) return;
    const amt = Math.round(Number(payoutAmt) || 0);
    if (amt <= 0) {
      toastError('Enter a payout amount greater than zero.');
      return;
    }
    const cleanDate = payoutDate || todayKey();
    onSavePayout({
      staffId: payoutModalRow.staff.id,
      staffName: payoutModalRow.staff.name,
      monthKey: payMonth,
      amount: amt,
      paymentMode: payoutMode,
      localDate: cleanDate,
      dateISO: new Date(`${cleanDate}T12:00:00`).toISOString(),
      note: payoutNote.trim(),
    });
    toastSuccess(`Recorded ${curr}${amt.toLocaleString('en-IN')} payout for ${payoutModalRow.staff.name}.`);
    setPayoutModalRow(null);
  };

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
      r.payout.paidAmount,
      r.payout.balanceDue,
      r.payout.status,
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
        'PaidAmount',
        'BalanceDue',
        'PayoutStatus',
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
    const bodyHtml =
      `<h2>${escapeHtml(salonInfo.name || 'Salon')} — Payslip (${escapeHtml(payMonth)})</h2>` +
      `<p>${escapeHtml(r.staff.name)} (${escapeHtml(r.staff.role)})</p>` +
      `<table>` +
      `<tr><td>Payable days (${r.payableDays} of ${r.workingDays})</td><td class="r">${escapeHtml(curr)}${r.proratedSalary}</td></tr>` +
      `<tr><td>Commission (${r.comm.pct}% on ${escapeHtml(curr)}${Math.round(r.comm.revenue)})</td><td class="r">${escapeHtml(curr)}${r.comm.due}</td></tr>` +
      `<tr><td>Total earned</td><td class="r">${escapeHtml(curr)}${r.totalPayable}</td></tr>` +
      `<tr><td>Already paid</td><td class="r">${escapeHtml(curr)}${r.payout?.paidAmount || 0}</td></tr>` +
      `<tr><td><strong>Balance due (${escapeHtml(String(r.payout?.status || 'unpaid').toUpperCase())})</strong></td><td class="r"><strong>${escapeHtml(curr)}${r.payout?.balanceDue ?? r.totalPayable}</strong></td></tr>` +
      `</table>`;
    const opened = openPrintDocument({
      title: `Payslip — ${r.staff.name}`,
      bodyHtml,
      width: 420,
      height: 540,
      onBlocked: 'return-false',
    });
    if (!opened) {
      toastError('Pop-up blocked — allow pop-ups in your browser to print payslips.');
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
              <div className="flex flex-wrap items-center gap-2">
                {staff.length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onMarkAttendance?.(
                        staff.map((st) => ({ staffId: st.id, dateISO: attDate, status: 'present' }))
                      )
                    }
                  >
                    Mark all present
                  </Button>
                )}
                <input
                  type="date"
                  aria-label="Attendance date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg text-sm"
                />
              </div>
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
                            onMarkAttendance?.({
                              staffId: st.id,
                              dateISO: attDate,
                              status: current === s.id ? 'clear' : s.id,
                            })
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
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Monthly payout register
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Earned: <MoneyText value={payrollTotals.earned} currency={curr} className="font-semibold" /> · Paid:{' '}
                  <MoneyText value={payrollTotals.paid} currency={curr} className="font-semibold" /> · Balance due:{' '}
                  <MoneyText value={payrollTotals.balance} currency={curr} tone={payrollTotals.balance > 0 ? 'warning' : 'ink'} className="font-semibold" />
                </p>
              </div>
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
                    <th scope="col" className="px-4 py-3 font-medium">Days</th>
                    <th scope="col" className="px-4 py-3 font-medium">Prorated pay</th>
                    <th scope="col" className="px-4 py-3 font-medium">Commission</th>
                    <th scope="col" className="px-4 py-3 font-medium">Earned</th>
                    <th scope="col" className="px-4 py-3 font-medium">Paid</th>
                    <th scope="col" className="px-4 py-3 font-medium">Balance / Status</th>
                    <th scope="col" className="px-4 py-3 font-medium text-right">Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {payrollRows.map((r) => {
                    const pStatus = r.payout.status;
                    const badgeTone =
                      pStatus === 'paid'
                        ? 'healthy'
                        : pStatus === 'partial' || pStatus === 'overpaid'
                        ? 'low'
                        : pStatus === 'unpaid'
                        ? 'neutral'
                        : 'neutral';
                    const badgeLabel =
                      pStatus === 'paid'
                        ? 'Paid'
                        : pStatus === 'partial'
                        ? 'Partial'
                        : pStatus === 'overpaid'
                        ? 'Advance'
                        : pStatus === 'zero'
                        ? 'No pay due'
                        : 'Unpaid';
                    return (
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
                        <td className="px-4 py-3">
                          <MoneyText value={r.payout.paidAmount} currency={curr} />
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <div>
                            <StatusBadge tone={badgeTone} label={badgeLabel} />
                          </div>
                          {r.payout.balanceDue > 0 && (
                            <div className="text-[11px] text-[var(--text-secondary)] nums-tabular">
                              Due: {curr}{r.payout.balanceDue.toLocaleString('en-IN')}
                            </div>
                          )}
                          {r.payout.overpaid > 0 && (
                            <div className="text-[11px] text-[var(--warning)] nums-tabular">
                              +{curr}{r.payout.overpaid.toLocaleString('en-IN')} advance
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            {onSavePayout && r.totalPayable > 0 && r.payout.balanceDue > 0 && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => openPayoutModal(r)}
                              >
                                <Wallet className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                                <span>Mark Paid</span>
                              </Button>
                            )}
                            {r.payout.records.length > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setHistoryRowId(historyRowId === r.staff.id ? '' : r.staff.id)}
                              >
                                <History className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                                <span>{r.payout.records.length} paid</span>
                              </Button>
                            )}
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
                              <Printer className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                              <span>Slip</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {historyRowId && (() => {
              const targetRow = payrollRows.find((r) => r.staff.id === historyRowId);
              if (!targetRow || targetRow.payout.records.length === 0) return null;
              return (
                <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Payout history for {targetRow.staff.name} ({payMonth})
                    </span>
                    <button
                      type="button"
                      onClick={() => setHistoryRowId('')}
                      className="text-[var(--brand-text)] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2">
                    {targetRow.payout.records.map((rec) => (
                      <div key={rec.id} className="pro-panel p-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[var(--text-primary)] nums-tabular">
                            {curr}{Math.round(toFinite(rec.amount, 0)).toLocaleString('en-IN')}
                          </span>{' '}
                          <span className="text-[var(--text-secondary)]">
                            via {rec.paymentMode || 'UPI'} on {rec.localDate || String(rec.dateISO || '').slice(0, 10)}
                          </span>
                          {rec.note && <span className="text-[var(--text-muted)]"> · {rec.note}</span>}
                        </div>
                        {onDeletePayout && (
                          <ConfirmDeleteButton
                            onConfirm={() => onDeletePayout(rec.id)}
                            label="Undo payout"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <ModalDialog
        isOpen={Boolean(payoutModalRow)}
        onClose={() => setPayoutModalRow(null)}
        title={`Pay ${payoutModalRow?.staff?.name || 'Stylist'}`}
        subtitle={`Month ${payMonth} · Balance remaining: ${curr}${(payoutModalRow?.payout?.balanceDue ?? 0).toLocaleString('en-IN')}`}
        icon={Wallet}
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button variant="secondary" onClick={() => setPayoutModalRow(null)}>
              Cancel
            </Button>
            <Button type="submit" form="payout-settle-form" variant="primary">
              Confirm Payment
            </Button>
          </div>
        }
      >
        <form id="payout-settle-form" onSubmit={handleConfirmPayout} className="space-y-3.5">
          <TextInput
            label={`Amount to pay (${curr})`}
            prefix={curr}
            type="number"
            min="1"
            required
            value={payoutAmt}
            onChange={(e) => setPayoutAmt(e.target.value)}
            hint="Pay full remaining balance or enter a partial installment / advance."
          />
          <div className="grid grid-cols-2 gap-2.5">
            <SelectInput
              label="Payment mode"
              value={payoutMode}
              onChange={(e) => setPayoutMode(e.target.value)}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash (drawer)</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </SelectInput>
            <TextInput
              label="Payment date"
              type="date"
              value={payoutDate}
              onChange={(e) => setPayoutDate(e.target.value)}
            />
          </div>
          <TextInput
            label="Note (optional)"
            value={payoutNote}
            onChange={(e) => setPayoutNote(e.target.value)}
            placeholder="e.g. Oct salary + commission"
          />
        </form>
      </ModalDialog>
    </div>
  );
}
