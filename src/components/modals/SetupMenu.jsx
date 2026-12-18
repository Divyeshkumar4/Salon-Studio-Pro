import React, { lazy, Suspense, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, MoneyText, TextInput } from '../kit';
import { calculateServiceEconomics } from '../../utils/pricingCalculations';
import { SetupList } from './SetupDetails';

const ServiceEditorDrawer = lazy(() => import('./ServiceEditorDrawer'));

export function invalidPrice(value) {
  return value === '' || !Number.isInteger(Number(value)) || value < 0 || value > 100000;
}

export default function SetupMenu({ excluded, setExcluded, draft, starter, keep, choose, prices, setPrices, custom, setCustom }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const { currency } = draft.salonInfo;
  const selected = new Map(draft.services.map(s => [s.id, s]));
  function remove(service) {
    const combo = custom.services.find(s => s.comboServiceIds?.includes(service.id));
    if (combo) {
      setNotice('Remove this service from ' + combo.name + ' first.');
      return;
    }
    setNotice('');
    const services = custom.services.filter(s => s.id !== service.id);
    setCustom({ ...custom, services });
  }

  return <>
    <p>Choose one starting menu. Only the selected list will be saved. Demo bills, staff and clients stay in the demo.</p>
    <fieldset className="space-y-2">
      <legend className="sr-only">Service menu</legend>
      {[false, true].map(option => <label className="menu-choice" key={String(option)}>
        <input type="radio" className="focus-ring" name="menu" checked={keep === option} onChange={() => choose(option)} />
        <span><strong>{option ? 'Keep 16 editable services or select a few' : 'Start with my own menu'}</strong>
          <small>{option ? 'Hair, beauty and waxing with example prices and products.' : 'Add services now or leave the menu empty until later.'}</small>
        </span>
      </label>)}
    </fieldset>
    {keep ? <div>
      <h3>What do you charge?</h3>
      <p>Untick services you don’t offer. Edit the example prices and check product costs in Menu before billing. {currency !== '₹' && 'Examples are in rupees and haven’t been converted.'}</p>
      <p aria-live="polite" className="mt-2">{selected.size ? selected.size + ' of 16 selected' : 'Select at least one service or start with your own menu.'}</p>
      {starter.services.map(s => {
        const active = selected.get(s.id);
        const price = prices[s.id] ?? s.currentMenuPrice;
        const cost = active && !invalidPrice(price) ? calculateServiceEconomics(active, draft) : null;
        return <div className="setup-price" key={s.id}>
          <label className="salon-check">
            <input type="checkbox" className="focus-ring" aria-label={'Include ' + s.name} checked={!!active}
              onChange={() => setExcluded(active ? [...excluded, s.id] : excluded.filter(id => id !== s.id))} />
            <span>{s.name}<small>{s.durationMinutes} min</small></span>
          </label>
          {active && <TextInput aria-label={'Price for ' + s.name} type="number" inputMode="numeric" required min="0" max="100000" prefix={currency}
            value={price} error={invalidPrice(price) ? 'Use 0–100,000, whole units.' : undefined}
            onChange={e => setPrices({ ...prices, [s.id]: e.target.value })} />}
          {cost?.healthStatus === 'loss' && <p className="col-span-full">Estimated loss per visit · <MoneyText currency={currency} value={Math.abs(cost.currentNetProfit)} showDecimals /></p>}
        </div>;
      })}
    </div> : <div>
      <SetupList items={custom.services} edit={s => setEditing({ service: s, products: [] })} remove={remove}>
        {s => <>{s.durationMinutes} min · <MoneyText currency={currency} value={s.currentMenuPrice} /></>}
      </SetupList>
      {notice && <p role="alert">{notice}</p>}
      <Button className="w-full mt-2" onClick={() => setEditing({ products: [] })}><Plus size={16} />Add a service</Button>
    </div>}
    {editing && <Suspense fallback={<p role="status">Opening service editor…</p>}>
      <ServiceEditorDrawer isOpen salonData={{ ...draft, ...custom }} serviceToEdit={editing.service}
        onClose={() => setEditing(null)} onSaveProduct={product => setEditing(prev => ({ ...prev, products: [...prev.products, product] }))}
        onSave={service => {
          setNotice('');
          const services = editing.service ? custom.services.map(s => s.id === service.id ? service : s) : [...custom.services, service];
          setCustom({ services, products: [...custom.products, ...editing.products] });
        }} />
    </Suspense>}
  </>;
}
