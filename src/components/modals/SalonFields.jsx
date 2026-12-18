import React, { useState } from 'react';
import { Button, MoneyText, SelectInput, TextInput } from '../kit';
import { loyaltyEarnedFor, maxLoyaltyRedeemRs } from '../../utils/opsExtended';
import { currencies, numericFields, roundingOptions } from './salonConfiguration';

function Switch({ label, title, children, checked, onChange }) {
  return <div className="salon-switch">
    <div><h3>{title}</h3><p>{children}</p></div>
    <button type="button" className="focus-ring" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)}>
      {checked ? 'On' : 'Off'}<span aria-hidden="true" />
    </button>
  </div>;
}

function Occupancy({ values, set, number }) {
  const [clients, setClients] = useState('');
  const [minutes, setMinutes] = useState('');
  const [open, setOpen] = useState(false);
  const stations = Number(values.hairStations) + Number(values.treatmentRooms);
  const available = stations * Number(values.operatingHoursPerDay) * 60;
  const valid = available > 0 && clients >= 1 && clients <= 200 && Number.isInteger(Number(clients))
    && minutes >= 10 && minutes <= 240 && Number.isInteger(Number(minutes));
  const percent = valid ? clients * minutes / available * 100 : 0;
  const estimate = Math.min(95, Math.max(15, Math.round(percent)));

  return <div className="salon-block">
    <h3>How busy are you?</h3>
    <p>Count the time each chair or room is in use. Five booked hours in a ten-hour day is 50%. The busier you are, the less rent each visit needs to cover.</p>
    <div className="salon-pair items-end">
      {number('chairUtilizationPercent', { suffix: '%' })}
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide calculator' : 'Estimate from clients'}</Button>
    </div>
    <div className="salon-choices">
      {[25, 45, 65, 85].map((n, i) => <button type="button" className="focus-ring" key={n}
        aria-pressed={Number(values.chairUtilizationPercent) === n} onClick={() => set('chairUtilizationPercent', n)}>
        {['Quiet', 'Building', 'Steady', 'Busy'][i]} · {n}%
      </button>)}
    </div>
    {open && <div className="salon-note space-y-3" onKeyDown={event => {
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault();
      }}>
      <div className="salon-pair">
        <TextInput label="Avg daily clients across salon" type="number" min="1" max="200" value={clients} placeholder="1–200" onChange={e => setClients(e.target.value)} />
        <TextInput label="Avg appointment length (min)" type="number" min="10" max="240" value={minutes} placeholder="10–240" onChange={e => setMinutes(e.target.value)} />
      </div>
      {!valid ? <p>Use 1–200 clients and 10–240 minutes per visit. Check your chairs and hours above.</p>
        : percent > 100 ? <p role="alert">These visits need more time than you have. Check client numbers, hours and work spaces.</p>
        : <div className="flex flex-wrap items-center justify-between gap-2">
          <p>About {Math.round(percent)}% occupied. {estimate !== Math.round(percent) && 'Estimates use 15–95%. You can enter 10–100% above.'}</p>
          <Button onClick={() => { set('chairUtilizationPercent', estimate); setOpen(false); }}>Apply {estimate}%</Button>
        </div>}
    </div>}
  </div>;
}

export default function SalonFields({ section, values: v, set, staff, errors, setup, applyAll, onApplyAll, serviceCount }) {
  const currency = v.currency;
  function bind(key) {
    return {
      name: key, value: v[key], error: errors[key]?.message,
      onChange: event => set(key, event.target.value),
    };
  }
  function number(key, options) {
    const [, label, min, max, step = 1] = numericFields[key];
    return <TextInput {...bind(key)} type="number" inputMode={step === 1 ? 'numeric' : 'decimal'}
      label={label} min={min} max={max} step={step} required {...options} />;
  }

  if (section === 'identity') return <>
    <p>Only the salon name is required. The other details can appear on bills and your printed menu.</p>
    <div className="salon-pair">
      <TextInput {...bind('name')} label="Salon name" required autoComplete="organization" maxLength={100} placeholder="Name on your bills" />
      <TextInput {...bind('stylistName')} label="Owner or lead stylist" autoComplete="name" maxLength={100} placeholder="Your name" />
      <TextInput {...bind('phone')} label="Phone number" type="tel" autoComplete="tel" maxLength={30} placeholder="Salon contact number" />
      <SelectInput {...bind('currency')} label="Currency symbol">
        {Object.entries(currencies).map(([code, title]) => <option key={code} value={code}>{code} ({title})</option>)}
      </SelectInput>
    </div>
    {(!setup || currency !== '₹') && <p>Changing the symbol keeps all amounts the same. There’s no currency conversion.</p>}
    <TextInput {...bind('address')} label="Address" maxLength={250} autoComplete="street-address" placeholder="Shop, street, area and city" />
    <TextInput {...bind('tagline')} label="Tagline" maxLength={150} placeholder="A short line for your menu" />
  </>;

  if (section === 'capacity') return <>
    <p>Use a typical month. If you close one day a week, try 26 days. For 10 am to 7 pm, enter 9 hours.</p>
    <div className="salon-pair">{number('workingDaysPerMonth')}{number('operatingHoursPerDay')}</div>
    <div className="salon-block">
      <h3>Where do clients receive services?</h3>
      <p>Count each work space once. For a home studio, one chair or one room is enough. Enter 0 for anything you don’t have.</p>
      <div className="salon-pair salon-trio">
        {number('hairStations', { label: setup ? 'Styling chairs' : 'Hair chairs' })}
        {number('treatmentRooms')}{number('washStations')}
      </div>
    </div>
    <Occupancy values={v} set={set} number={number} />
  </>;

  if (section === 'pricing') return <>
    <p>These settings guide suggested prices. Your menu prices stay as entered.</p>
    <div className="salon-pair">
      <SelectInput {...bind('pricingModel')} label="Profit calculation mode">
        <option value="margin">Target profit margin</option>
        <option value="markup">Markup on cost</option>
      </SelectInput>
      {number('defaultTargetMargin', { label: v.pricingModel === 'markup' ? 'Default markup (%)' : 'Default target profit (%)', suffix: '%' })}
    </div>
    <p>{v.pricingModel === 'markup' ? 'Markup is the percentage you add to your costs.' : 'Margin is the share of the selling price you want to keep after costs.'} This target is for new services.</p>
    <div className="salon-pair">
      <SelectInput {...bind('roundingMethod')} label="Menu price rounding">
        {Object.entries(roundingOptions(currency)).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </SelectInput>
      {number('maxManualDiscount', { suffix: '%', hint: 'Limits manual discounts at checkout. Coupons are separate.' })}
    </div>
    {(!setup || staff.length > 0) && <div>
      <SelectInput {...bind('defaultCostingStaffId')} label="Default stylist used to price new services">
        <option value="blended">Team average rate</option>
        {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
        {v.defaultCostingStaffId !== 'blended' && !staff.some(s => s.id === v.defaultCostingStaffId) &&
          <option value={v.defaultCostingStaffId} disabled>Stylist unavailable</option>}
      </SelectInput>
      {!setup && serviceCount > 0 && <label className="salon-check">
        <input type="checkbox" className="focus-ring" checked={applyAll} onChange={e => onApplyAll(e.target.checked)} />
        Replace the costing stylist on all {serviceCount} existing services when saving
      </label>}
    </div>}
    <div className="salon-block">
      <Switch title="GST on bills" label="Toggle GST" checked={v.gstEnabled} onChange={value => set('gstEnabled', value)}>
        {v.gstEnabled ? 'Use the rate that applies to your salon.' : 'No GST will be calculated at checkout.'}
      </Switch>
      {v.gstEnabled && <>
        <div className="salon-pair items-end">
          {number('taxRatePercent', { suffix: '%' })}
          <div className="salon-choices rates" role="group" aria-label="Tax rate shortcuts">
            {[5, 12, 18].map(rate => <button type="button" className="focus-ring" key={rate}
              aria-pressed={Number(v.taxRatePercent) === rate} onClick={() => set('taxRatePercent', rate)}>{rate}%</button>)}
          </div>
        </div>
        <fieldset>
          <legend>How are menu prices shown?</legend>
          {[true, false].map(included => <label key={String(included)} className="salon-check">
            <input type="radio" className="focus-ring" name="taxMode" checked={v.taxInclusive === included} onChange={() => set('taxInclusive', included)} />
            {included ? 'Tax-inclusive · GST is in the menu price' : 'Tax-exclusive · Add GST at checkout'}
          </label>)}
        </fieldset>
      </>}
      {(v.gstEnabled || v.gstin) && <TextInput {...bind('gstin')} label="GSTIN (prints on invoices)" maxLength={15} placeholder="Optional · 15 characters"
        hint={!v.gstEnabled ? 'This number still prints on bills. Clear it to remove it.' : undefined} />}
    </div>
  </>;

  if (section === 'loyalty') {
    const points = loyaltyEarnedFor(1000, v);
    const discount = maxLoyaltyRedeemRs(1000, points, v);
    return <>
      <Switch title="Loyalty points" label="Toggle Loyalty points" checked={v.loyaltyEnabled} onChange={value => set('loyaltyEnabled', value)}>
        {v.loyaltyEnabled ? 'Clients earn points on paid bills and can spend them on future visits.' : 'Earning and spending points are paused. Existing balances stay on file.'}
      </Switch>
      {v.loyaltyEnabled && <>
        <div className="salon-pair">
          {number('loyaltyPointsPerRs', { label: 'Spend ' + currency + ' per 1 point earned', prefix: currency })}
          {number('loyaltyRupeePerPoint', { label: 'Value per 1 point (' + currency + ')', prefix: currency })}
          {number('loyaltyMaxRedeemPercent', { suffix: '%' })}
          {number('loyaltyMinPoints', { hint: 'Enter 0 for no minimum balance.' })}
        </div>
        {!Object.values(errors).some(error => error.section === 'loyalty') && <div className="salon-note" aria-live="polite">
          <h3>Example for a new client</h3>
          <p>Paying <MoneyText currency={currency} value={1000} /> earns {points} {points === 1 ? 'point' : 'points'}. {discount > 0
            ? <>That can take up to <MoneyText currency={currency} value={discount} /> off another <MoneyText currency={currency} value={1000} /> bill.</>
            : 'They’ll need more points before they can get a discount.'}</p>
        </div>}
      </>}
    </>;
  }
  return null;
}
