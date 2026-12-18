import React from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button, MoneyText, TextInput } from '../kit';
import { calculateBlendedSalonLaborRate, calculateServiceEconomics, calculateHourlyOverheadRate, verifyMathematicalIntegrity } from '../../utils/pricingCalculations';
import { roundingOptions } from './salonConfiguration';

export function SetupList({ items, edit, remove, children }) {
  return items.map(item => <div className="setup-person" key={item.id}>
    <div className="flex-1 min-w-0">{item.name}<small>{children(item)}</small></div>
    <Button size="sm" variant="ghost" aria-label={'Edit ' + item.name} onClick={() => edit(item)}>Edit</Button>
    <Button size="sm" variant="ghost" aria-label={'Remove ' + item.name} onClick={() => remove(item)}>Remove</Button>
  </div>);
}

export function Expenses({ itemized, choose, total, setTotal, invalid, draft, edit, remove }) {
  const { salonInfo: { currency }, expenses, capacity } = draft;
  const cost = calculateHourlyOverheadRate(expenses, capacity);
  return <>
    <p>Include rent, electricity, laundry and reception pay. You’ll enter stylist pay and service products separately.</p>
    <div className="salon-choices two" role="group" aria-label="Enter running costs">
      <button type="button" className="focus-ring" aria-pressed={!itemized} onClick={() => choose(false)}>One monthly total</button>
      <button type="button" className="focus-ring" aria-pressed={itemized} onClick={() => choose(true)}>List each expense</button>
    </div>
    {itemized ? <div>
      <SetupList items={expenses} edit={edit} remove={remove}>
        {e => <><MoneyText value={e.amount} currency={currency} showDecimals /> · {e.frequency}</>}
      </SetupList>
      <Button className="w-full mt-3" onClick={() => edit({})}><Plus size={16} />Add expense</Button>
      <p className="mt-2">Use a separate entry for each bill. We’ll work out the monthly cost, even for a yearly payment.</p>
    </div> : <TextInput label="Monthly overheads" required type="number" inputMode="decimal" min={0} max={10000000} step="0.01"
      value={total} prefix={currency} onChange={e => setTotal(e.target.value)} placeholder="0.00"
      error={total !== '' && invalid ? 'Enter 0 to 10,000,000 with up to two decimal places.' : undefined}
      hint="An estimate is fine. Enter 0 if you have no running costs." />}
    {!invalid && <div className="salon-note">
      <h3><MoneyText currency={currency} value={cost.monthlyTotal} showDecimals /> per month</h3>
      <p>Each booked hour carries <MoneyText currency={currency} value={cost.hourlyRate} showDecimals /> of these costs.</p>
    </div>}
    <p>Only the selected method will be saved in Money. You can change the amounts there later.</p>
  </>;
}

export function Team({ draft, estimate, setEstimate, edit, remove }) {
  const { staff, capacity, salonInfo: { currency, stylistName } } = draft;
  const rate = calculateBlendedSalonLaborRate(staff, capacity);
  return <>
    <p>Add everyone who works directly with clients. If you work alone, add yourself and use what you’d pay someone to do your work.</p>
    <div>
      <SetupList items={staff} edit={edit} remove={remove}>
        {s => <><MoneyText currency={currency} value={s.monthlyBaseSalary} showDecimals /> per month · {s.commissionPercent}% commission</>}
      </SetupList>
      <div className="flex flex-wrap gap-2 mt-2">
        {stylistName && !staff.some(s => s.name === stylistName) &&
          <Button onClick={() => edit({ name: stylistName })}><Plus size={16} />Add myself</Button>}
        <Button onClick={() => edit({})}><Plus size={16} />Add stylist</Button>
      </div>
    </div>
    {staff.length === 0 ? <label className="menu-choice">
      <input type="checkbox" className="focus-ring" checked={estimate} onChange={e => setEstimate(e.target.checked)} />
      <span><strong>Use an estimate for now</strong>
        <small>Allow <MoneyText currency={currency} value={rate.hourlyRate} /> per hour with no commission. Add real pay in Team when you’re ready.</small>
      </span>
    </label> : <div className="salon-note">
      <h3>Team average</h3>
      <p><MoneyText currency={currency} value={rate.hourlyRate} showDecimals /> per hour of hands-on work, plus {Number(rate.commissionPercent.toFixed(2))}% commission.</p>
    </div>}
    <p>The pay and hours in the form are examples. Replace them with your own figures. Adding a person doesn’t give them access to your records.</p>
  </>;
}

export function Review({ draft, edit, itemized, starterCount }) {
  const { salonInfo: info, staff, capacity, expenses, services } = draft;
  const { currency } = info;
  const cost = calculateHourlyOverheadRate(expenses, capacity);
  const rate = calculateBlendedSalonLaborRate(staff, capacity);
  const warning = verifyMathematicalIntegrity(draft).errors[0];
  const estimates = services.map(service => calculateServiceEconomics(service, draft));
  const losses = estimates.filter(s => s.healthStatus === 'loss');
  const rows = [
    ['identity', 'Salon', <>{info.name} · {currency}<small>{[info.stylistName, info.phone, info.address, info.tagline].filter(Boolean).join(' · ') || 'No optional contact details'}</small></>],
    ['capacity', 'Hours & space', <>{capacity.workingDaysPerMonth} days/month · {capacity.operatingHoursPerDay} hours/day
      <small>Chairs {capacity.hairStations} · Rooms {capacity.treatmentRooms} · Wash {capacity.washStations} · {capacity.chairUtilizationPercent}% occupied</small></>],
    ['expenses', 'Overheads', <><MoneyText currency={currency} value={cost.monthlyTotal} showDecimals /> per month
      <small>{itemized ? expenses.map(e => e.name).join(', ') : expenses.length ? 'One expense in Money' : 'No expenses added'}</small></>],
    ['team', 'Team', <>{staff.length ? staff.map(s => s.name).join(', ') : 'No stylists added'}
      <small>{staff.length ? 'Team average' : 'Estimated labor'} · <MoneyText currency={currency} value={rate.hourlyRate} showDecimals /> per hour</small></>],
    ['pricing', 'Pricing & tax', <>{info.defaultTargetMargin}% {info.pricingModel} · {roundingOptions(currency)[info.roundingMethod]} · {info.maxManualDiscount}% discount limit
      <small>{info.gstEnabled ? info.taxRatePercent + '% GST ' + (info.taxInclusive ? 'included' : 'added at checkout') : 'GST off'} {info.gstin}
        {' · '}{staff.find(s => s.id === info.defaultCostingStaffId)?.name || 'Team average'} for new services</small></>],
    ['loyalty', 'Loyalty', info.loyaltyEnabled ? <>1 point per {currency}{info.loyaltyPointsPerRs} spent
      <small>{currency}{info.loyaltyRupeePerPoint} per point · {info.loyaltyMaxRedeemPercent}% bill limit · {info.loyaltyMinPoints} points minimum</small></> : 'Off'],
    ['menu', 'Services', <>{services.length ? services.length + (starterCount ? ' starter' : ' custom') + (services.length === 1 ? ' service' : ' services') : 'Empty menu'}
      <small>{services.slice(0, 3).map(s => s.name).join(', ')}{services.length > 3 && ' and ' + (services.length - 3) + ' more'}</small></>],
  ];
  return <>
    <p>Check these details before you create your salon. You can change them later in Studio, Money, Team and Menu.</p>
    <dl className="setup-review">{rows.map(([key, label, summary]) =>
      <div key={key}><dt>{label}</dt><dd>{summary}</dd>
        <Button variant="ghost" size="sm" onClick={() => edit(key)} aria-label={'Edit ' + label}>Edit</Button>
      </div>)}</dl>
    {losses.length > 0 && <p className="setup-check"><AlertTriangle size={16} />{losses.length === 1 ? 'One service is' : losses.length + ' services are'} priced below estimated cost. Check your menu before billing.</p>}
    {estimates.some(s => s.priceWarning) && <p className="setup-check"><AlertTriangle size={16} />The target margin and commission leave too little for costs. Review pricing and pay before using suggestions.</p>}
    {warning && <p className="setup-check"><AlertTriangle size={16} />{warning}</p>}
    <div className="salon-note"><h3>Before your first bill</h3>
      <p>{!services.length ? 'Add a service in Menu with its price and duration.' : starterCount
        ? 'Check the example prices and product costs in Menu, then enter opening stock in Money.'
        : 'Check your services in Menu and enter opening stock in Money.'} Download a backup from Studio before changing devices.</p>
    </div>
  </>;
}
