import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowRight, Check, AlertTriangle, ChevronDown, X } from 'lucide-react';
import { MoneyText } from '../kit';
import WorkspaceOverlay from '../kit/WorkspaceOverlay';

function paymentColor(mode) {
  switch (mode.toLowerCase()) {
    case 'upi': return 'var(--chart-1)';
    case 'cash': return 'var(--chart-2)';
    case 'card': return 'var(--chart-5)';
    default: return 'var(--text-muted)';
  }
}

function TargetRing({ progress }) {
  return (
    <div className="target-ring" role="progressbar" aria-label="Daily break-even progress" aria-valuenow={progress}>
      <svg viewBox="0 0 44 44" fill="none" strokeWidth="4" aria-hidden="true">
        <circle cx="22" cy="22" r="19" stroke="var(--border-subtle)" />
        <circle cx="22" cy="22" r="19" pathLength="100" stroke="currentColor" transform="rotate(-90 22 22)"
          strokeDasharray={`${progress} 100`} />
      </svg>
      {progress === 100 ? <Check size={19} aria-hidden="true" /> : <span className="nums-tabular">{progress}%</span>}
    </div>
  );
}

export default function TodayTotals({ open, setOpen, accounting, currency, hasMenu, target, achievable,
  earned, progress, menuKeep, todayKeep, lossCount, onReview, onReport }) {
  const trigger = useRef(null);
  const panel = useRef(null);
  const close = () => setOpen(false);

  // The desktop popover follows the trigger even if the navigation rail changes width.
  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current;
    const sheet = panel.current;
    const position = () => {
      const rect = button.getBoundingClientRect();
      sheet.style.setProperty('--trigger-bottom', rect.bottom + 'px');
      sheet.style.setProperty('--trigger-right', window.innerWidth - rect.right + 'px');
    };
    position();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(position) : null;
    observer?.observe(button.parentElement);
    window.addEventListener('resize', position);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', position);
    };
  }, [open]);

  // Use actual receipts, including payments on older bills. Redeemed credit isn't new cash.
  const payments = useMemo(() => {
    const totals = new Map();
    for (const { sale, received } of accounting.entries) {
      if (received <= 0) continue;
      const mode = sale.paymentMode || 'Cash';
      const row = totals.get(mode) || { mode, total: 0, count: 0, color: paymentColor(mode) };
      row.total += received;
      row.count++;
      totals.set(mode, row);
    }
    return [...totals.values()].sort((a, b) => b.total - a.total);
  }, [accounting]);

  const money = value => <MoneyText value={value} currency={currency} showDecimals={Math.round(value * 100) % 100 !== 0} />;
  const count = accounting.receiptCount;
  const reached = earned >= target;
  const hasTarget = hasMenu && achievable && target > 0;
  return <>
    <button ref={trigger} type="button" className="day-toggle focus-ring" aria-haspopup="dialog"
      aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className="collection-label">Collected today</span>
      {money(accounting.receiptsCollected)}
      <ChevronDown size={16} aria-hidden="true" />
    </button>
    {open && (
      <WorkspaceOverlay label="Collected today" className="collection-overlay" onClose={close}>
        <section ref={panel} className="day-book" aria-label="Today’s totals">
          <header>
            <div>
              <h2>Collected today</h2>
              <div className="collection-sum">
                {money(accounting.receiptsCollected)}
                <span>{count} {count === 1 ? 'payment' : 'payments'}</span>
              </div>
            </div>
            <button className="focus-ring" type="button" aria-label="Close totals" onClick={close}><X size={18} /></button>
          </header>
          <div className="collection-body" tabIndex={0} aria-label="Payment and billing details" role="group">
            {count > 0 ? <>
              <div className="payment-mix" aria-hidden="true">
                {payments.map(({ mode, total, color }) => (
                  <span key={mode} style={{ flexGrow: total, backgroundColor: color }} />
                ))}
              </div>
              <dl className="payment-list">
                {payments.map(({ mode, count, total, color }) => (
                  <div key={mode}>
                    <dt><i style={{ backgroundColor: color }} />{mode}<span className="nums-tabular">{count} {count === 1 ? 'payment' : 'payments'}</span></dt>
                    <dd>{money(total)}</dd>
                  </div>
                ))}
              </dl>
            </> : <p>No payments received today.</p>}
            {accounting.entries.some(e => !e.billed && e.received > 0) && <p>Includes payments for earlier bills.</p>}
            {accounting.prepaidCollected > 0 && <p>Includes {money(accounting.prepaidCollected)} in prepaid sales.</p>}
            <dl className="collection-bills">
              <div><dt>Total billed</dt><dd>{money(accounting.billedTotal)}</dd></div>
              <div><dt>Still unpaid</dt><dd>{money(accounting.pendingAtClose)}</dd></div>
              <div><dt>Service profit</dt><dd>{money(accounting.recognizedProfit)}</dd></div>
            </dl>
            <p>After products, labor, overheads and commission.{accounting.prepaidBills > 0 && ' Prepaid deposits are excluded.'}</p>
            <div className="collection-target">
              {hasTarget && <TargetRing progress={progress} />}
              <div>
                <h3>Daily break-even</h3>
                {!hasMenu ? <p>Add a service to estimate your daily sales target.</p>
                  : !achievable ? <p>Current prices leave nothing to cover fixed costs after products and commission.</p>
                  : !target ? <p>No fixed costs recorded. Check overheads in Money and base pay in Team.</p>
                  : <>
                    <div className="target-amount">
                      {earned === target ? 'Target reached' : <>{money(Math.abs(earned - target))} {reached ? 'above target' : 'left to bill'}</>}
                    </div>
                    <p>{money(earned)} of {money(target)} billed before added tax.</p>
                  </>}
                {hasMenu && achievable && <p>{todayKeep !== null
                  ? `${todayKeep}% kept today after products & commission`
                  : `Estimated ${menuKeep}% of menu mix kept after products & commission`}</p>}
              </div>
            </div>
            {lossCount > 0 && onReview && <button type="button" className="focus-ring" onClick={() => { close(); onReview(); }}>
              <AlertTriangle size={15} />Review {lossCount} {lossCount === 1 ? 'service' : 'services'} below cost
            </button>}
          </div>
          <footer>
            <button type="button" className="focus-ring" onClick={() => { close(); onReport(); }}>
              View today’s report <ArrowRight size={16} />
            </button>
          </footer>
        </section>
      </WorkspaceOverlay>
    )}
  </>;
}
