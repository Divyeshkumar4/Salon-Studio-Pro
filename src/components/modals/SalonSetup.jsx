import React, { useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, FileUp, Plus } from 'lucide-react';
import { Button, ModalDialog, MoneyText, TextInput } from '../kit';
import AddEditStaffModal from './AddEditStaffModal';
import { newSalon } from '../../data/sampleSalon';
import { calculateBlendedSalonLaborRate, verifyMathematicalIntegrity } from '../../utils/pricingCalculations';
import { makeUniqueId } from '../../utils/opsExtended';

const steps = ['Your salon', 'Hours & space', 'Costs & team', 'Review your salon'];
const fields = [
  ['workingDaysPerMonth', 'Open days per month', 1, 31],
  ['operatingHoursPerDay', 'Open hours per day', 1, 16],
  ['hairStations', 'Styling chairs', 0, 50],
  ['treatmentRooms', 'Treatment rooms', 0, 20],
  ['washStations', 'Wash stations', 0, 20],
  ['chairUtilizationPercent', 'Chair occupancy (%)', 10, 100],
];

export default function SalonSetup({ open, busy, message, clearMessage, onBegin, onClose }) {
  const [reviewed, setReviewed] = useState(null);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [menu, setMenu] = useState(false);
  const [capacity, setCapacity] = useState(() => newSalon('').capacity);
  const [overhead, setOverhead] = useState('');
  const [staff, setStaff] = useState([]);
  const [editing, setEditing] = useState(null);
  const [estimate, setEstimate] = useState(false);
  const form = useRef(null);
  const review = step === steps.length - 1;
  const noStations = !Number(capacity.hairStations) && !Number(capacity.treatmentRooms);
  const valid = [!!name.trim(), !noStations, overhead !== '' && (estimate || staff.length > 0), true][step];
  const rate = calculateBlendedSalonLaborRate(staff, capacity);
  useLayoutEffect(() => {
    if (!open) {
      setStep(0);
      return;
    }
    form.current.parentElement.scrollTop = 0;
    if (step) form.current.focus({ preventScroll: true });
  }, [step, open]);

  function buildDraft() {
    const draft = newSalon(name, menu);
    draft.capacity = Object.fromEntries(Object.entries(capacity).map(([key, value]) => [key, Number(value)]));
    draft.staff = staff;
    if (Number(overhead) > 0) draft.expenses.push({
      id: makeUniqueId('exp'), name: 'Monthly salon overheads', category: 'Other',
      amount: Number(overhead), frequency: 'monthly', isEssential: true,
    });
    return draft;
  }

  function submit(event) {
    event.preventDefault();
    if (busy || !valid) return;
    clearMessage();
    if (!review) {
      if (step === 2) {
        const draft = buildDraft();
        setReviewed({ draft, check: verifyMathematicalIntegrity(draft).errors[0] });
      }
      setStep(step + 1);
      return;
    }
    onBegin({ draft: reviewed.draft });
  }

  return <>
    <ModalDialog isOpen={open} title={steps[step]} className="salon-setup" size="md"
      subtitle={`Set up my salon · Step ${step + 1} of ${steps.length}`}
      onClose={busy ? undefined : onClose} closeOnBackdrop={!busy}
      footer={<div className="flex items-center justify-between gap-2">
        <Button variant="ghost" disabled={busy} onClick={() => {
          clearMessage();
          if (step) setStep(step - 1);
          else onClose();
        }}>{step ? 'Back' : 'Cancel'}</Button>
        <Button type="submit" form="salon-setup-form" variant="primary" disabled={busy || !valid}>
          {busy ? 'Opening…' : review ? 'Create salon' : step === 2 ? 'Review salon' : 'Continue'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>}>
      <form id="salon-setup-form" ref={form} tabIndex={-1} aria-label={steps[step]}
        className="space-y-4 text-sm outline-none" onSubmit={submit}>
        <div className="setup-progress" aria-hidden="true">
          {steps.map((label, i) => <span key={label} data-done={i <= step} />)}
        </div>
        {step === 0 && <>
          <p>Your salon will be saved in this browser. Sample clients, team members and bills stay in the demo.</p>
          <TextInput label="Salon name" required autoComplete="organization" maxLength={80}
            value={name} disabled={busy} onChange={e => setName(e.target.value)} placeholder="Name on your bills" />
          <fieldset disabled={busy} className="space-y-2">
            <legend className="font-medium mb-1">Service menu</legend>
            {[false, true].map(keep => (
              <label className="menu-choice" key={String(keep)}>
                <input type="radio" className="focus-ring" name="menu" checked={menu === keep} onChange={() => setMenu(keep)} />
                <span>
                  <strong>{keep ? 'Keep 16 editable services' : 'Start with an empty menu'}</strong>
                  <small>{keep ? 'Check sample prices and product costs before billing.' : 'Add your first service after setup.'}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <label className="backup-link">
            <FileUp size={17} /> Restore from a backup
            <input type="file" accept=".json,application/json" disabled={busy} className="sr-only"
              onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onBegin({ file }); }} />
          </label>
        </>}
        {step === 1 && <>
          <p>Adjust these estimates to match your salon. We spread overheads across the hours your chairs and rooms are in use.</p>
          <div className="setup-fields">
            {fields.map(([key, label, min, max]) => (
              <TextInput key={key} label={label} type="number" required min={min} max={max}
                value={capacity[key]} onChange={e => setCapacity({ ...capacity, [key]: e.target.value })} />
            ))}
          </div>
          {noStations && <p role="alert">Include at least one styling chair or treatment room.</p>}
          <p>Chair occupancy is the share of open hours spent serving clients. Use your best estimate between 10% and 100%.</p>
        </>}
        {step === 2 && <>
          <TextInput label="Monthly overheads" type="number" required min="0" max="10000000" step="0.01"
            prefix="₹" value={overhead} onChange={e => setOverhead(e.target.value)}
            hint="Include rent, utilities and other running costs. Leave out stylist pay and service products. Enter 0 if you have no overheads." />
          <div>
            <h3 className="font-semibold">Who provides services?</h3>
            <p className="mt-1">Add yourself or a stylist to use actual pay rates for pricing.</p>
          </div>
          {staff.map(person => <div className="setup-person" key={person.id}>
            <span>{person.name}<small><MoneyText value={person.monthlyBaseSalary} /> per month · {person.commissionPercent}% commission</small></span>
            <Button size="sm" variant="ghost" onClick={() => setEditing(person)}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={() => setStaff(staff.filter(s => s.id !== person.id))}>Remove</Button>
          </div>)}
          <Button className="w-full" onClick={() => setEditing({})}><Plus size={16} />Add stylist</Button>
          {!staff.length && <label className="menu-choice">
            <input type="checkbox" className="focus-ring" checked={estimate} onChange={e => setEstimate(e.target.checked)} />
            <span><strong>Use an estimate for now</strong>
              <small>Labor costs use <MoneyText value={rate.hourlyRate} /> per hour with no commission until you add a stylist in Team.</small>
            </span>
          </label>}
        </>}
        {review && <>
          <dl className="setup-review">
            <div><dt>Salon</dt><dd>{name.trim()}</dd></div>
            <div><dt>Menu</dt><dd>{menu ? '16 starter services' : 'Empty'}</dd></div>
            <div><dt>Open</dt><dd>{capacity.workingDaysPerMonth} days/month · {capacity.operatingHoursPerDay} hours/day</dd></div>
            <div><dt>Space</dt><dd>Chairs {capacity.hairStations} · Rooms {capacity.treatmentRooms} · Wash {capacity.washStations}</dd></div>
            <div><dt>Occupancy</dt><dd>{capacity.chairUtilizationPercent}%</dd></div>
            <div><dt>Overheads</dt><dd><MoneyText value={overhead} showDecimals={Number(overhead) % 1 !== 0} /> per month</dd></div>
            <div><dt>Team</dt><dd>{staff.length ? staff.map(s => s.name).join(', ') : 'No stylists added'}</dd></div>
            <div><dt>Labor per hour</dt><dd>{!staff.length && 'Estimated '}<MoneyText value={rate.hourlyRate} showDecimals /></dd></div>
          </dl>
          {reviewed.check && <p className="setup-check"><AlertTriangle size={16} />{reviewed.check}</p>}
          {Number(overhead) > 0 && <p>We’ll save one expense called “Monthly salon overheads”. Edit it in Money before adding any of the same costs separately.</p>}
          <p>{menu ? 'Next, check menu prices and enter your opening stock in Money.' : 'Next, add your first service to start billing.'}</p>
        </>}
        {message && <p role="alert">{message}</p>}
      </form>
    </ModalDialog>
    {editing && <AddEditStaffModal isOpen capacity={capacity} staffToEdit={editing.id ? editing : null}
      onClose={() => setEditing(null)} onSave={person => {
        setEstimate(false);
        setStaff(editing.id ? staff.map(s => s.id === person.id ? person : s) : [...staff, person]);
      }} />}
  </>;
}
