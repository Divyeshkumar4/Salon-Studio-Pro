import useSection from '../kit/useSection';
import SectionTabs from '../kit/SectionTabs';
import React, { useMemo, useState } from 'react';
import { UserCheck, CalendarCheck, Plus, Download, Printer, Wallet, History, Info, Check, Clock, ChevronDown } from 'lucide-react';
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
import { Button, MoneyText, EmptyState, ModalDialog, TextInput, SelectInput } from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'scorecards', label: 'Stylists', Icon: UserCheck },
  { id: 'attendance', label: 'Attendance', Icon: CalendarCheck },
  { id: 'payroll', label: 'Payroll', Icon: Wallet },
];

const ATT_STATUSES = [
  { id: 'present', label: 'Present' },
  { id: 'half', label: 'Half' },
  { id: 'leave', label: 'Leave' },
  { id: 'absent', label: 'Absent' },
];

export default function TeamDestination({
  salonData,
  onSectionChange,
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

  const [sub, setSub] = useSection(initialSubTab, onSectionChange, 'scorecards');
  // Local calendar date & month
  const [attDate, setAttDate] = useState(() => todayKey());
  const payMonth = attDate.slice(0, 7);
  const [payoutModalRow, setPayoutModalRow] = useState(null);
  const [payoutAmt, setPayoutAmt] = useState('');
  const [payoutMode, setPayoutMode] = useState('UPI');
  const [payoutDate, setPayoutDate] = useState(() => todayKey());
  const [payoutNote, setPayoutNote] = useState('');
  const [expandedId, setExpandedId] = useState('');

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
          advance: acc.advance + r.payout.overpaid,
        }),
        { earned: 0, paid: 0, balance: 0, advance: 0 }
      ),
    [payrollRows]
  );

  const openPayoutModal = (r) => {
    setPayoutModalRow({ ...r, month: payMonth });
    setPayoutAmt(String(Math.max(0, r.payout?.balanceDue ?? r.totalPayable)));
    setPayoutMode('UPI');
    setPayoutDate(todayKey());
    setPayoutNote('');
  };

  const handleConfirmPayout = (e) => {
    e.preventDefault();
    if (!payoutModalRow || !onSavePayout || payoutChanged || !payoutDate) return;
    const amt = Number(payoutAmt);
    if (!validAmount) {
      toastError('Enter a payout amount greater than zero.');
      return;
    }
    onSavePayout({
      staffId: payoutModalRow.staff.id,
      staffName: payoutModalRow.staff.name,
      monthKey: payMonth,
      amount: amt,
      paymentMode: payoutMode,
      localDate: payoutDate,
      dateISO: new Date(`${payoutDate}T12:00:00`).toISOString(),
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
      `<tr><td>Commission on ${escapeHtml(curr)}${Math.round(r.comm.revenue)} in services</td><td class="r">${escapeHtml(curr)}${r.comm.due}</td></tr>` +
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

  const unmarked = staff.filter(st => !dayMarksMap.has(st.id));
  const liveRow = payoutModalRow && payrollRows.find(r => r.staff.id === payoutModalRow.staff.id);
  const payoutChanged = payoutModalRow && (!liveRow || liveRow.staff.name !== payoutModalRow.staff.name ||
    liveRow.totalPayable !== payoutModalRow.totalPayable || liveRow.payout.paidAmount !== payoutModalRow.payout.paidAmount ||
    payoutModalRow.month !== payMonth);
  const validAmount = Number.isSafeInteger(Number(payoutAmt)) && Number(payoutAmt) > 0;
  const remaining = (liveRow?.payout.balanceDue ?? 0) - Number(payoutAmt);
  const money = value => <MoneyText value={value} currency={curr} />;
  const monthName = new Date(payMonth + '-01T12:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="destination team-workspace space-y-5">
      <section className="studio-heading">
        <div className="team-line">
          <h1>Team &amp; Pay</h1>
          {sub === 'scorecards' && staff.length > 0 && (
            <Button variant="primary" onClick={onAddStaff}><Plus size={16} />Add stylist</Button>
          )}
        </div>
        <SectionTabs label="Team sections" items={SUBTABS} value={sub} onChange={setSub} />
      </section>

      {!staff.length ? (
        <EmptyState icon={UserCheck} title="No stylists added yet"
          description="Add yourself or a team member to track attendance, pay and the time spent on each service."
          actionLabel="Add stylist" onAction={onAddStaff} />
      ) : sub === 'scorecards' ? (
        <section className="team-book">
          <header className="team-line">
            <h2>{staff.length} {staff.length === 1 ? 'stylist' : 'stylists'}</h2>
            <p>Monthly base pay {money(totalBaseSalaries)} <span aria-hidden="true"> · </span> Average labor per hour {money(blended.hourlyRate)}</p>
          </header>
          {staff.map(st => {
            const rate = calculateStaffLaborRate(st, capacity);
            const stats = leaderboard.find(x => x.staffId === st.id);
            return <article className="team-member" key={st.id}>
              <div>
                <h3>{st.name}</h3>
                <p>{st.role}</p>
              </div>
              <dl className="nums-tabular">
                <div><dt>Monthly base</dt><dd>{money(st.monthlyBaseSalary)}</dd></div>
                <div><dt>Commission</dt><dd>{rate.commissionPercent}%</dd></div>
                <div><dt>Hands-on time</dt><dd>{st.billableEfficiencyPercent || 65}%</dd></div>
                <div><dt>Cost per hands-on min</dt><dd><MoneyText value={rate.minuteRate} currency={curr} showDecimals /></dd></div>
                <div><dt>All-time sales</dt><dd>{money(stats?.revenue)} <small>({stats?.bills || 0} {stats?.bills === 1 ? 'bill' : 'bills'})</small></dd></div>
              </dl>
              <div className="team-actions">
                <Button variant="ghost" size="sm" aria-label={`Edit ${st.name}`} onClick={() => onEditStaff?.(st)}>Edit</Button>
                <ConfirmDeleteButton onConfirm={() => onDeleteStaff?.(st.id, st.name)}
                  title="Remove stylist" ariaLabel={`Remove ${st.name}`} />
              </div>
            </article>;
          })}
        </section>
      ) : sub === 'attendance' ? (
        <section className="team-book">
          <header className="team-line">
            <div>
              <h2>{staff.length - unmarked.length} of {staff.length} marked</h2>
              <p>Present adds one paid day. Half adds half a day. Select again to clear.</p>
            </div>
            <div className="team-actions">
              <input type="date" aria-label="Attendance date" value={attDate} className="focus-ring"
                onChange={e => {
                  setAttDate(e.target.value || todayKey());
                  setExpandedId('');
                }} />
              <Button size="sm" disabled={!unmarked.length} onClick={() =>
                onMarkAttendance?.(unmarked.map(st => ({ staffId: st.id, dateISO: attDate, status: 'present' })))}>
                {unmarked.length === staff.length ? 'Mark all present' : unmarked.length ? 'Mark remaining present' : 'All marked'}
              </Button>
            </div>
          </header>
          {staff.map(st => {
            const current = dayMarksMap.get(st.id);
            return <article className="team-line shift-row" key={st.id}>
              <div><h3>{st.name}</h3><p>{st.role}</p></div>
              <div role="group" aria-label={`Attendance for ${st.name}`} className="attendance-options">
                {ATT_STATUSES.map(s => <button key={s.id} type="button" className="focus-ring"
                  aria-pressed={current === s.id} onClick={() => onMarkAttendance?.({
                    staffId: st.id, dateISO: attDate, status: current === s.id ? 'clear' : s.id,
                  })}>{current === s.id && <Check size={14} />}{s.label}</button>)}
              </div>
            </article>;
          })}
        </section>
      ) : (
        <section className="team-book">
          <header>
            <div className="team-line">
              <h2>Monthly payroll</h2>
              <div className="team-actions">
                <input type="month" aria-label="Payroll month" value={payMonth} className="focus-ring"
                  onChange={e => {
                    const month = e.target.value || todayKey().slice(0, 7);
                    setExpandedId('');
                    if (month !== payMonth) setAttDate(todayKey().startsWith(month) ? todayKey() : month + '-01');
                  }} />
                <Button size="sm" variant="ghost" onClick={handleExportPayroll}><Download size={15} />CSV</Button>
              </div>
            </div>
            <dl className="pay-totals">
              <div><dt>Balance due</dt><dd>{money(payrollTotals.balance)}</dd></div>
              <div><dt>Earned</dt><dd>{money(payrollTotals.earned)}</dd></div>
              <div><dt>Paid</dt><dd>{money(payrollTotals.paid)}</dd></div>
            </dl>
            {payrollTotals.advance > 0 && <p>Paid includes {money(payrollTotals.advance)} in advances. Other stylists’ balances stay separate.</p>}
            {!payrollTotals.earned && <p>Mark attendance or record services to see earnings for this month.</p>}
          </header>
          <table className="pay-ledger" aria-label={`Payroll for ${monthName}`}>
            <thead><tr>
              {['Stylist', 'Payable days', 'Base pay', 'Commission', 'Earned', 'Paid', 'Balance due', 'Actions'].map(title =>
                <th key={title} className={title === 'Base pay' || title === 'Commission' ? 'pay-extra' : undefined} scope="col">{title}</th>)}
            </tr></thead>
            {payrollRows.map(r => {
              const { staff: person, payout } = r;
              const open = expandedId === person.id;
              const toggle = () => setExpandedId(open ? '' : person.id);
              const count = payout.records.length;
              return <tbody key={person.id}>
                <tr>
                  <th scope="row">
                    <button type="button" className="pay-name focus-ring" onClick={toggle} aria-expanded={open}
                      aria-label={`Pay details for ${person.name}`}>
                      <ChevronDown size={16} /><span>{person.name}<small>{person.role}</small></span>
                    </button>
                  </th>
                  <td data-label="Payable days" className="nums-tabular">{r.payableDays} / {r.workingDays}</td>
                  <td className="pay-extra">{money(r.proratedSalary)}</td>
                  <td className="pay-extra">{money(r.comm.due)}</td>
                  <td data-label="Earned">{money(r.totalPayable)}</td>
                  <td data-label="Paid">{count ?
                    <button className="pay-history focus-ring" type="button" onClick={toggle} aria-expanded={open}
                      aria-label={`${count} paid ${count === 1 ? 'installment' : 'installments'} for ${person.name}, ${curr}${payout.paidAmount.toLocaleString('en-IN')}`}>
                      <History size={14} />{money(payout.paidAmount)}
                    </button> : money(0)}
                  </td>
                  <td data-label="Balance due">
                    <strong>{money(payout.balanceDue)}</strong>
                    {payout.status === 'paid' && <small><Check size={14} />Paid</small>}
                    {payout.status === 'partial' && <small><Clock size={13} />Part paid</small>}
                    {payout.overpaid > 0 && <small><Info size={13} />Advance {money(payout.overpaid)}</small>}
                    {payout.status === 'zero' && <small>No earnings</small>}
                  </td>
                  <td>
                    <div className="team-actions">
                      {onSavePayout && payout.balanceDue > 0 && <Button size="sm" variant="ghost"
                        className="pay-action" aria-label={`Mark paid for ${person.name}`}
                        onClick={() => openPayoutModal(r)}>Mark paid</Button>}
                      <Button size="icon" variant="ghost" disabled={r.totalPayable <= 0}
                        title={r.totalPayable > 0 ? 'Print payslip' : 'No earnings to print'}
                        aria-label={`Print payslip for ${person.name}`} onClick={() => handlePrintSlip(r)}>
                        <Printer size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
                {open && <tr className="pay-detail"><td colSpan={8}>
                  <h3>Pay breakdown for {person.name}</h3>
                  <dl>
                    <div><dt>Base for {r.payableDays} days</dt><dd>{money(r.proratedSalary)}</dd></div>
                    <div><dt>Commission</dt><dd>{money(r.comm.due)}</dd></div>
                    <div><dt>Total earned</dt><dd>{money(r.totalPayable)}</dd></div>
                  </dl>
                  <p>{r.present} present · {r.half} half days · {r.leave} on leave · {r.absent} absent</p>
                  {count === 0 && <p>No payments recorded for {monthName}.</p>}
                  {payout.records.map(rec => <div className="team-line" key={rec.id}>
                    <div>{money(rec.amount)} · {rec.paymentMode || 'UPI'} · {rec.localDate || String(rec.dateISO || '').slice(0, 10)}
                      {rec.note && <p>{rec.note}</p>}</div>
                    {onDeletePayout && <div className="team-actions"><span>Undo payout</span>
                      <ConfirmDeleteButton label="Undo payout" onConfirm={() => onDeletePayout(rec.id)} />
                    </div>}
                  </div>)}
                </td></tr>}
              </tbody>;
            })}
          </table>
        </section>
      )}

      <ModalDialog
        isOpen={Boolean(payoutModalRow)}
        onClose={() => setPayoutModalRow(null)}
        title={`Pay ${payoutModalRow?.staff?.name || 'Stylist'}`}
        subtitle={`${monthName} · ${curr}${(liveRow?.payout.balanceDue ?? 0).toLocaleString('en-IN')} due`}
        icon={Wallet}
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button variant="secondary" onClick={() => setPayoutModalRow(null)}>
              Cancel
            </Button>
            <Button type="submit" form="payout-settle-form" variant="primary" disabled={!!payoutChanged || !payoutDate || !validAmount}>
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
            hint="Record a payment you have made. No money is transferred."
          />
          {payoutChanged ? <p role="alert" className="text-sm text-[var(--warning)]">Payroll changed. Close this window and check the updated balance before paying.</p>
            : validAmount && (
              <p role="status" className="text-sm">
                {remaining < 0 ? <>Includes an advance of {money(-remaining)}</>
                  : remaining > 0 ? <>{money(remaining)} will remain due</> : 'This clears the balance.'}
              </p>
            )}
          <div className="grid sm:grid-cols-2 gap-2.5">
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
              label="Payment date" required
              type="date"
              value={payoutDate}
              onChange={(e) => setPayoutDate(e.target.value)}
            />
          </div>
          <TextInput
            label="Note (optional)"
            value={payoutNote}
            onChange={(e) => setPayoutNote(e.target.value)}
            placeholder="Salary or commission advance"
          />
        </form>
      </ModalDialog>
    </div>
  );
}
