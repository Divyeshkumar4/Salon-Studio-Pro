import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileUp } from 'lucide-react';
import { Button, ConfirmDialog, ModalDialog } from '../kit';
import AddEditStaffModal from './AddEditStaffModal';
import AddEditExpenseModal from './AddEditExpenseModal';
import { newSalon } from '../../data/sampleSalon';
import { makeUniqueId } from '../../utils/opsExtended';
import { configuration, formValues, problems } from './salonConfiguration';
import SalonFields from './SalonFields';
import { Expenses, Review, Team } from './SetupDetails';
import SetupMenu, { invalidPrice } from './SetupMenu';

const steps = [
  ['identity', 'Your salon'], ['capacity', 'Hours & space'], ['expenses', 'Running costs'],
  ['team', 'Your team'], ['pricing', 'Pricing & tax'], ['loyalty', 'Client loyalty'],
  ['menu', 'Service menu'], ['review', 'Review your salon'],
];
const last = steps.length - 1;

export default function SalonSetup({ open, ...props }) {
  return open ? <Setup {...props} /> : null;
}

function Setup({ busy, message, clearMessage, onBegin, onClose }) {
  const [base] = useState(() => newSalon(''));
  const [starter] = useState(() => newSalon('', true));
  const [initial] = useState(() => formValues(base));
  const [values, setValues] = useState(initial);
  const [step, setStep] = useState(0);
  const [revisiting, setRevisiting] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [editing, setEditing] = useState(null);
  const [overhead, setOverhead] = useState('');
  const [expenseId] = useState(() => makeUniqueId('exp'));
  const [itemized, setItemized] = useState(false);
  const [bills, setBills] = useState([]);
  const [staff, setStaff] = useState([]);
  const [estimate, setEstimate] = useState(false);
  const [keep, setKeep] = useState(false);
  const [excluded, setExcluded] = useState([]);
  const [prices, setPrices] = useState({});
  const [custom, setCustom] = useState({ services: [], products: [] });
  const content = useRef(null);
  const [section, title] = steps[step];
  const review = step === last;
  const errors = problems(values, staff);
  const dirty = values !== initial || step > 0;
  const invalidTotal = itemized ? !bills.length : overhead === '' || !Number.isFinite(Number(overhead))
    || overhead < 0 || overhead > 10000000 || Number(Number(overhead).toFixed(2)) !== Number(overhead);
  const invalid = new Set(Object.values(errors).map(error => error.section));
  if (invalidTotal) invalid.add('expenses');
  if (!estimate && !staff.length) invalid.add('team');
  const selected = starter.services.filter(s => !excluded.includes(s.id));
  if (keep && (!selected.length || selected.some(s => invalidPrice(prices[s.id] ?? s.currentMenuPrice)))) invalid.add('menu');

  const { salonInfo, capacity } = configuration(values, initial);
  const expenses = itemized ? bills : Number(overhead) > 0 ? [{
    id: expenseId, name: 'Monthly salon overheads', category: 'Other',
    amount: Number(overhead), frequency: 'monthly', isEssential: true,
  }] : [];
  const services = keep ? selected.map(s => ({
    ...s, currentMenuPrice: Number(prices[s.id] ?? s.currentMenuPrice),
    targetMarginPercent: salonInfo.defaultTargetMargin, preferredStaffId: salonInfo.defaultCostingStaffId,
  })) : custom.services;
  const productIds = new Set(services.flatMap(s => s.materials.map(m => m.productId)));
  const products = (keep ? starter.products : custom.products).filter(p => productIds.has(p.id));
  const draft = { ...base, salonInfo: { ...base.salonInfo, ...salonInfo }, capacity, staff, expenses, services, products };

  useLayoutEffect(() => {
    const body = content.current.closest('.dialog-body');
    body.scrollTop = 0;
    body.closest('dialog')?.scrollTo?.(0, 0);
    content.current.focus({ preventScroll: true });
  }, [step]);
  useLayoutEffect(() => {
    if (message) content.current.querySelector('[data-save-error]')?.focus();
  }, [message]);
  useEffect(() => {
    if (!dirty) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function go(index) {
    clearMessage();
    setRevisiting(review && index < last);
    setStep(index);
  }
  function set(key, value) {
    setValues(prev => ({ ...prev, [key]: value }));
  }
  function submit(event) {
    event.preventDefault();
    if (busy || invalid.has(section)) return;
    if (review) {
      if (invalid.size === 0) onBegin({ draft });
    } else if (revisiting && invalid.size === 0) go(last);
    else go(step + 1);
  }
  function removeStaff(person) {
    setStaff(staff.filter(s => s.id !== person.id));
    if (values.defaultCostingStaffId === person.id) set('defaultCostingStaffId', 'blended');
    setCustom(prev => ({ ...prev, services: prev.services.map(s =>
      s.preferredStaffId === person.id ? { ...s, preferredStaffId: 'blended' } : s) }));
  }
  function saveItem(item) {
    const update = items => editing.id ? items.map(s => s.id === item.id ? item : s) : [...items, item];
    if (section === 'team') {
      setStaff(update);
      setEstimate(false);
    } else setBills(update);
  }
  const close = () => dirty ? setDiscard(true) : onClose();
  const nextLabel = busy ? 'Opening…' : review ? 'Create salon' : revisiting || step === last - 1 ? 'Review salon' : 'Continue';
  return <>
    <ModalDialog isOpen title={title} className="salon-setup" size="xl" confirmClose
      subtitle={`Set up my salon · Step ${step + 1} of ${steps.length}`}
      onClose={busy ? undefined : close} closeOnBackdrop={!busy}
      footer={<div className="flex items-center justify-between gap-2">
        <Button variant="ghost" disabled={busy} onClick={() => step ? go(step - 1) : close()}>{step ? 'Back' : 'Cancel'}</Button>
        <Button type="submit" form="salon-setup-form" variant="primary" disabled={busy || invalid.has(section) || (review && invalid.size > 0)}>
          {nextLabel}<ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>}>
      <div className="setup-layout">
        <ol aria-label="Setup progress" className="setup-progress">
          {steps.map(([key, label], i) => <li key={key} data-done={i < step} aria-current={step === i ? 'step' : undefined}>
            <button type="button" className="focus-ring" disabled={i >= step || busy} onClick={() => go(i)}>
              <span>{i < step ? <Check size={14} /> : i + 1}</span>{label}
            </button>
          </li>)}
        </ol>
        <div ref={content} tabIndex={-1} aria-label={title} role="group" className="min-w-0 outline-none">
          <form id="salon-setup-form" aria-label={title} noValidate onSubmit={submit}>
            <fieldset disabled={busy} className="salon-fields min-w-0">
              {section === 'identity' && <p className="font-medium">Keep this page open. Your salon saves in this browser after review.</p>}
              <SalonFields section={section} values={values} set={set} staff={staff} setup
                errors={values === initial ? {} : errors} />
              {section === 'identity' && <label className="backup-link">
                <FileUp size={17} /> Restore from a backup
                <input type="file" accept=".json,application/json" className="sr-only"
                  onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onBegin({ file }); }} />
              </label>}
              {section === 'expenses' && <Expenses itemized={itemized} choose={setItemized} total={overhead} setTotal={setOverhead}
                invalid={invalidTotal} draft={draft} edit={setEditing} remove={item => setBills(bills.filter(e => e.id !== item.id))} />}
              {section === 'team' && <Team draft={draft} edit={setEditing} remove={removeStaff} estimate={estimate} setEstimate={setEstimate} />}
              {review && <Review draft={draft} itemized={itemized} starterCount={keep ? services.length : 0}
                edit={key => go(steps.findIndex(([id]) => key === id))} />}
            </fieldset>
          </form>
          {section === 'menu' && <div className="salon-fields">
            <SetupMenu excluded={excluded} setExcluded={setExcluded} draft={draft} starter={starter} keep={keep} choose={setKeep} prices={prices} setPrices={setPrices} custom={custom} setCustom={setCustom} />
          </div>}
          {message && <p role="alert" data-save-error tabIndex={-1} className="mt-3">{message}</p>}
        </div>
      </div>
    </ModalDialog>
    {editing && section === 'team' && <AddEditStaffModal isOpen capacity={capacity} currency={salonInfo.currency}
      initialName={editing.name} staffToEdit={editing.id ? editing : null} onClose={() => setEditing(null)} onSave={saveItem} />}
    {editing && section === 'expenses' && <AddEditExpenseModal isOpen currency={salonInfo.currency}
      expenseToEdit={editing.id ? editing : null} onClose={() => setEditing(null)} onSave={saveItem} />}
    <ConfirmDialog isOpen={discard} title="Leave setup?" description="Closing now will discard your answers. No salon has been saved."
      cancelLabel="Keep editing" confirmLabel="Discard setup" onClose={() => setDiscard(false)} onConfirm={onClose} />
  </>;
}
