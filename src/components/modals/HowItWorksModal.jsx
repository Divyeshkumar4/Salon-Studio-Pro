import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Scissors } from 'lucide-react';
import { ModalDialog, Button, MoneyText, SelectInput, StatusBadge } from '../kit';
import { defaultSalonData } from '../../data/defaultSalonData';
import {
  practiceMenu, createPracticeDay, completePracticeVisit, restockPracticeProduct,
} from '../../data/practiceDay';
import { calculateServiceEconomics } from '../../utils/pricingCalculations';

const muted = 'text-[var(--text-secondary)]';
const row = 'flex items-center justify-between gap-3 py-2.5';
const divided = 'divide-y divide-[var(--border-subtle)]';
const views = ['Visits', 'Pricing', 'Stock', 'Team'];
const sum = (visits, field) => visits.reduce((total, visit) => total + visit.costs[field], 0);
const low = product => product.stockQty <= product.reorderLevel;

function Visits({ day, update, navigate, inspect }) {
  const [method, setMethod] = useState('UPI');
  const paid = day.visits.filter(v => v.paidBy);
  const next = day.visits[paid.length];
  const shortage = day.products.find(low);
  return (
    <div className="space-y-4">
      <div aria-live="polite" aria-atomic="true" className="grid grid-cols-2 gap-4">
        <div>
          <p className={muted}>Collected · {paid.length} visits</p>
          <MoneyText value={sum(paid, 'currentMenuPrice')} className="text-2xl font-semibold" />
        </div>
        <div>
          <p className={muted}>Estimated profit</p>
          <MoneyText value={sum(paid, 'currentNetProfit')} className="text-2xl font-semibold" />
        </div>
      </div>
      {day.lastPaid && (
        <div role="status" className="rounded-xl bg-[var(--success-soft)] px-3 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <CheckCircle2 className="size-4 text-[var(--success)]" aria-hidden="true" />
          <span>{day.lastPaid} checked out. {shortage ? shortage.name + ' is running low.' : 'Stock updated.'}</span>
          <Button variant="secondary" onClick={() => navigate('Stock')}>Check stock</Button>
        </div>
      )}
      {next ? (
        <section className="rounded-xl border border-[var(--brand-line)] bg-[var(--brand-soft)] p-4 space-y-3" aria-label="Next visit">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className={'text-xs ' + muted}>Next checkout · {next.time}</p>
              <h3 className="text-base font-semibold mt-1">{next.client} · {next.service.name}</h3>
              <p className={muted}>{next.staff.name} · {next.costs.durationMinutes} min</p>
            </div>
            <MoneyText value={next.costs.currentMenuPrice} className="font-semibold text-lg" />
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <SelectInput label="Practice payment" className="flex-1 min-w-28" value={method} onChange={e => setMethod(e.target.value)}>
              {['UPI', 'Cash', 'Card'].map(mode => <option key={mode}>{mode}</option>)}
            </SelectInput>
            <Button variant="primary" className="grow" onClick={() => update(d => completePracticeVisit(d, next.time, method))}>
              Check out {next.client} <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <button type="button" className="focus-ring text-[var(--brand-text)] font-medium min-h-11 underline underline-offset-4 cursor-pointer" onClick={() => inspect(next.service.id)}>
            See how this price works
          </button>
        </section>
      ) : <p className="font-medium">All six visits are complete. Check the team totals or restart the morning.</p>}
      <section aria-label="Sample appointments">
        <h3 className="font-semibold">Appointments</h3>
        <ul className={divided}>
          {day.visits.map(visit => (
            <li key={visit.time} className={row}>
              <time className={'nums-tabular text-xs ' + muted}>{visit.time}</time>
              <div className="flex-1 min-w-0">
                <span className="font-medium">{visit.client}</span>
                <p className={'text-xs ' + muted}>{visit.service.name}</p>
              </div>
              <div className="text-right">
                <MoneyText value={visit.costs.currentMenuPrice} className="font-medium" />
                <p className={'text-xs ' + muted}>{visit.paidBy ? 'Paid · ' + visit.paidBy : 'Booked'}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Pricing({ serviceId, select }) {
  const [extraTime, setExtraTime] = useState(false);
  const service = practiceMenu.find(s => s.id === serviceId);
  const original = calculateServiceEconomics(service, defaultSalonData);
  const cost = extraTime ? calculateServiceEconomics({
    ...service, durationMinutes: original.durationMinutes + 15, handsOnMinutes: original.handsOnMinutes,
  }, defaultSalonData) : original;
  const rows = [
    ['Products and supplies', cost.productCost],
    ['Stylist time · ' + cost.handsOnMinutes + ' min', cost.laborCost],
    ['Chair overhead · ' + cost.durationMinutes + ' min', cost.overheadCost],
    ['Commission · ' + cost.commissionPercent + '%', cost.currentCommissionAmt],
  ];
  return (
    <div className="space-y-4">
      <SelectInput label="Sample service" value={serviceId} onChange={e => { select(e.target.value); setExtraTime(false); }}>
        {practiceMenu.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </SelectInput>
      <div className="pro-panel px-4 py-2">
        <div className={row + ' font-semibold text-base'}>Menu price <MoneyText value={cost.currentMenuPrice} /></div>
        <dl className={divided}>
          {rows.map(([label, amount]) => (
            <div key={label} className={row}>
              <dt className={muted}>{label}</dt>
              <dd><MoneyText value={amount} showDecimals /></dd>
            </div>
          ))}
          <div className={row + ' font-medium'}><dt>Total cost</dt><dd><MoneyText value={cost.totalCurrentCost} showDecimals /></dd></div>
        </dl>
        <div className={row + ' font-semibold text-base'} aria-live="polite">
          <span>Estimated {cost.currentNetProfit < 0 ? 'loss' : 'profit'}</span>
          <MoneyText value={Math.abs(cost.currentNetProfit)} showDecimals />
        </div>
      </div>
      <div>
        <p className="font-medium">What if the chair stays occupied?</p>
        <p className={'mt-1 leading-5 ' + muted}>Rent and utilities continue while colour develops. Stylist cost only covers hands-on time.</p>
        <label className="flex items-center gap-2 min-h-11 cursor-pointer font-medium mt-1">
          <input type="checkbox" className="size-5 focus-ring accent-[var(--brand)]" checked={extraTime} onChange={e => setExtraTime(e.target.checked)} />
          Add 15 minutes of waiting time
        </label>
        <p role="status" className={muted}>{extraTime
          ? <>Extra chair cost <MoneyText value={cost.overheadCost - original.overheadCost} showDecimals />. The practice bill stays the same.</>
          : <>Try <button className="min-h-11 underline underline-offset-4 focus-ring text-[var(--brand-text)] cursor-pointer" onClick={() => select('srv-11')}>Root Touch-Up</button> for a 50-minute visit with 30 minutes of hands-on work.</>}</p>
      </div>
      <div className="space-y-2">
        <StatusBadge tone={cost.healthStatus === 'low-margin' ? 'warning' : cost.healthStatus}
          label={{ healthy: 'Healthy', 'low-margin': 'Tight', loss: 'Losing money' }[cost.healthStatus]} />
        <p className={'text-xs leading-5 ' + muted}>This price leaves a {cost.currentNetMarginPercent.toFixed(1)}% margin. For a {cost.targetMarginPercent}% target after commission, the suggested price rounds to <MoneyText value={cost.recommendedPrice} />. Tax is off in this example.</p>
      </div>
    </div>
  );
}

function Stock({ day, update }) {
  const products = [...day.products].sort((a, b) => Number(low(b)) - Number(low(a)));
  return (
    <div>
      <p className={'leading-5 ' + muted}>These are the supplies for the six visits. Each checkout deducts the recipe quantities. Try adding a pack when a product reaches its reorder point.</p>
      <p className="my-3 font-semibold" role="status">{products.filter(low).length} of {products.length} products at or below the reorder point</p>
      <ul className={divided}>
        {products.map(p => (
          <li key={p.id} className={row + ' flex-wrap'}>
            <div>
              <p className="font-medium">{p.name}</p>
              <p className={'text-xs mt-0.5 ' + muted}>Reorder at {p.reorderLevel} {p.unit}</p>
            </div>
            <span className="font-medium nums-tabular">{p.stockQty.toLocaleString('en-IN')} {p.unit}</span>
            {low(p) && <div className="flex w-full gap-2 items-center justify-between flex-wrap">
              <StatusBadge label="Low stock" tone="warning" />
              <Button onClick={() => update(d => restockPracticeProduct(d, p.id))}>Add {p.packSize.toLocaleString('en-IN')} {p.unit} pack</Button>
            </div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Team({ day }) {
  return (
    <div>
      <p className={'leading-5 ' + muted}>Booked time includes every appointment. Sales and commission only count visits that have been paid.</p>
      <ul className={divided + ' mt-2'}>
        {defaultSalonData.staff.map(person => {
          const visits = day.visits.filter(v => v.staff.id === person.id);
          const paid = visits.filter(v => v.paidBy);
          return (
            <li key={person.id} className={row + ' flex-wrap'}>
              <div>
                <h3 className="font-semibold">{person.name}</h3>
                <p className={'text-xs mt-1 ' + muted}>{sum(visits, 'durationMinutes')} min booked · {sum(visits, 'handsOnMinutes')} min hands-on</p>
              </div>
              <div className="sm:text-right">
                <MoneyText value={sum(paid, 'currentMenuPrice')} className="font-medium" /> paid
                <p className={'text-xs mt-1 ' + muted}><MoneyText value={sum(paid, 'currentCommissionAmt')} showDecimals /> commission</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PracticeSession({ initialView, onClose }) {
  const [day, update] = useState(createPracticeDay);
  const [view, navigate] = useState(initialView);
  const [serviceId, select] = useState('srv-1');
  const [session, setSession] = useState(0);
  const controls = React.useRef(null);
  React.useEffect(() => {
    controls.current?.scrollIntoView?.({ block: 'nearest' });
  }, [view, session]);
  const inspect = id => { select(id); navigate('Pricing'); };
  const reset = () => {
    update(createPracticeDay());
    select('srv-1');
    navigate(initialView);
    setSession(n => n + 1);
  };
  return (
    <ModalDialog isOpen onClose={onClose} size="lg" icon={Scissors}
      title={initialView === 'Pricing' ? 'How service pricing works' : 'Sample Salon · Practice day'}
      subtitle="Fictional visits. Nothing is charged or saved."
      footer={<div className="flex justify-between items-center gap-2">
        <Button variant="ghost" onClick={reset}><RotateCcw className="size-4" aria-hidden="true" />Restart</Button>
        <Button onClick={onClose}>Exit practice</Button>
      </div>}>
      <div className="text-[13px]">
        <div ref={controls} role="group" aria-label="Practice views" className="grid grid-cols-4 gap-1 mb-4 rounded-xl bg-[var(--bg-surface-2)] p-1">
          {views.map(name => (
            <button type="button" key={name} aria-pressed={view === name} onClick={() => navigate(name)}
              className={'focus-ring min-h-11 rounded-lg font-medium cursor-pointer ' + (view === name
                ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] shadow-sm border border-[var(--border-strong)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]')}>{name}</button>
          ))}
        </div>
        {view === 'Visits' && <Visits key={session} day={day} update={update} navigate={navigate} inspect={inspect} />}
        {view === 'Pricing' && <Pricing key={session} serviceId={serviceId} select={select} />}
        {view === 'Stock' && <Stock day={day} update={update} />}
        {view === 'Team' && <Team day={day} />}
      </div>
    </ModalDialog>
  );
}

export default function HowItWorksModal({ isOpen, onClose, initialView = 'Pricing' }) {
  return isOpen ? <PracticeSession initialView={initialView} onClose={onClose} /> : null;
}
