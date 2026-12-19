// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createSampleSalon } from '../../data/sampleSalon';
import { appointmentConflict, todayKey } from '../../utils/salesAnalytics';
import { checkoutProblem } from '../../utils/billEffects';
import { phoneError, validateCoupon } from '../../utils/opsExtended';
import { calculateComboEconomics, calculateServiceEconomics, getServiceLengthTiers, saleTenderAmounts } from '../../utils/pricingCalculations';
import { ToastProvider } from '../Toast';
import Today from '../destinations/TodayDestination';
import Clients from '../destinations/ClientsDestination';
import Menu from '../destinations/MenuDestination';
import Editor from '../modals/ServiceEditorDrawer';
import Matrix from '../modals/HairLengthMatrixModal';
import Staff from '../modals/AddEditStaffModal';

afterEach(cleanup);
const show = component => render(<ToastProvider>{component}</ToastProvider>);
const button = name => screen.getByRole('button', { name });
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = name => fireEvent.click(button(name));
const client = { id: 'one', name: 'Guest One', phone: '2125550100', points: 48 };
const other = { id: 'two', name: 'Guest Two', phone: '2125550101', points: 25 };
function sample() {
  const data = createSampleSalon();
  data.salonInfo.currency = '$';
  data.services = data.services.filter(s => s.name === 'Haircut & finish');
  data.clients = [client, other];
  data.clientPackages = [{ id: 'pack', name: 'Test wallet', clientName: client.name, phone: client.phone, balance: 500 }];
  data.clientMemberships = [];
  return data;
}

it('previews the same split payment the receipt uses and keeps the full sale', async () => {
  const data = sample();
  const save = vi.fn(async () => 'QA-1');
  show(<Today salonData={data} onCreateSale={save} />);
  click(/Haircut & finish/);
  click(/Add coupon code/);
  change('Gift card code', ' willowgift ');
  expect(button(/Complete Bill/).textContent).toContain('$0');
  change('Gift card code', '');
  click(/Pick existing client/);
  click(/Guest One/);
  change(/Use package balance/, '500');
  expect(button(/Complete Bill/).textContent).toContain('$150');
  change('Redeem loyalty amount', '48');
  expect(button(/Complete Bill/).textContent).toContain('$102');
  click(/Complete Bill/);
  const sale = save.mock.calls[0][0];
  expect(sale).toMatchObject({ total: 602, packageRedeemed: 500, loyaltyRedeemed: 48 });
  expect(saleTenderAmounts(sale).received).toBe(102);
  await screen.findByText(/QA-1/);
});

it('clears the old wallet and points when the client changes', () => {
  show(<Today salonData={sample()} />);
  click(/Haircut & finish/);
  click(/Add coupon code/);
  click(/Pick existing client/);
  click(/Guest One/);
  change('Redeem loyalty amount', '48');
  change(/Use package balance/, '200');
  change(/Client name/, '');
  change(/Phone/, '');
  click(/Pick existing client/);
  click(/Guest Two/);
  expect(screen.getByLabelText('Redeem loyalty amount').value).toBe('0');
  expect(screen.queryByLabelText(/Use package balance/)).toBeNull();
  expect(button(/Complete Bill/).textContent).toContain('$650');
});

it('never charges the suggested medium tier for a consultation service', () => {
  const data = sample();
  data.services[0].currentMenuPrice = 0;
  data.services[0].lengthTiers = { medium: 220 };
  show(<Today salonData={data} />);
  click(/Haircut & finish/);
  expect(button(/Complete Bill/).disabled).toBe(true);
  expect(button(/Complete Bill/).textContent).toContain('$0');
  change(/Consultation price/, '1200');
  expect(button(/Complete Bill/).textContent).toContain('$1,200');
  expect(button(/Complete Bill/).disabled).toBe(false);
});

it('blocks overlap across midnight and completed slots but allows boundaries, cancellations and other staff', () => {
  const data = sample();
  const visit = { id: 'old', staffId: 'a', dateISO: '2030-01-01', time: '23:45', durationMinutes: 45, status: 'done' };
  data.appointments = [visit];
  const next = { id: 'new', staffId: 'a', dateISO: '2030-01-02', time: '00:15' };
  expect(appointmentConflict(data, next)).toBe(visit);
  expect(appointmentConflict(data, { ...next, time: '00:30' })).toBeNull();
  expect(appointmentConflict(data, { ...next, staffId: 'b' })).toBeNull();
  expect(checkoutProblem(data, { linkedAppointmentId: visit.id })).toMatch(/no longer available/);
  for (const status of ['cancelled', 'no-show']) {
    data.appointments = [{ ...visit, status }];
    expect(appointmentConflict(data, next)).toBeNull();
  }
});

it('rejects a past booking, blocks a stylist overlap and shows live profile edits', () => {
  const data = sample();
  const save = vi.fn();
  data.appointments = ['done', 'cancelled', 'no-show'].map(status => ({
    id: status, status, time: '11:00', dateISO: todayKey(), serviceId: data.services[0].id, staffId: data.staff[0].id,
  }));
  const agenda = salon => <ToastProvider><Today salonData={salon} initialSubTab="appts" onSaveAppointment={save} /></ToastProvider>;
  const { rerender } = render(agenda(data));
  expect(screen.queryByRole('button', { name: 'Bill now' })).toBeNull();
  click(/Choose from saved/);
  rerender(agenda({ ...data, clients: [{ ...client, name: 'Edited profile', phone: '2125550199' }] }));
  click(/Edited profile/);
  expect(screen.getByLabelText(/Phone/).value).toBe('2125550199');
  click('Add Booking');
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByText(/already has/)).toBeTruthy();
  change(/^Date/, '2000-01-01');
  expect(screen.getByText(/Choose today or a later date/)).toBeTruthy();
  click('Add Booking');
  expect(save).not.toHaveBeenCalled();
});

it('rejects malformed numbers and requires an explicit choice for shared phones', () => {
  for (const value of ['Jane', '-2125550100', '123', '1234567890123456', '212x5550100']) expect(phoneError(value)).toBeTruthy();
  const save = vi.fn();
  show(<Clients salonData={sample()} onSaveClient={save} />);
  click('Add Client');
  const submit = () => within(screen.getByRole('dialog')).getByRole('button', { name: 'Add Client' });
  change(/Client name/, '<b>qa</b>');
  change('Phone', '+1 (212) 555-0100');
  expect(screen.getByRole('alert').textContent).toContain(client.name);
  expect(submit().disabled).toBe(true);
  fireEvent.click(screen.getByLabelText(/Keep separate/));
  fireEvent.click(submit());
  expect(save.mock.calls[0][0].id).not.toBe(client.id);
});

it('prevents duplicate coupons, membership tiers and active benefits and reuses a unique client', async () => {
  const data = sample();
  data.coupons = [{ code: 'TEST', percent: 10 }];
  const save = vi.fn();
  const sale = vi.fn(async () => 'receipt');
  show(<Clients salonData={data} initialSubTab="coupons" onSaveCoupon={save} onSaveMembershipPlan={save} onCreateSale={sale} />);
  change(/Code/, ' test ');
  click('Save Promo Code');
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('tab', { name: 'Memberships' }));
  change(/Tier name/, data.membershipPlans[0].name.toLowerCase());
  click('Create Plan');
  expect(save).not.toHaveBeenCalled();
  change(/Client name/, client.name);
  click('Activate Membership');
  expect(sale.mock.calls[0][0]).toMatchObject({ selectedClientId: client.id, clientPhone: client.phone });
  await screen.findByText(/Membership assigned & bill recorded/);
  expect(checkoutProblem({ ...data, clientMemberships: [sale.mock.calls[0][1].prepaid] }, sale.mock.calls[0][0])).toMatch(/already/);
});

it('blocks invalid loyalty rules in both the preview and submit path', () => {
  const save = vi.fn();
  show(<Clients salonData={sample()} initialSubTab="loyalty" onSaveSettings={save} />);
  for (const [field, value] of [[/Max bill %/, '150'], [/Max bill %/, '-10'], [/1 point value/, '-50']]) {
    change(field, value);
    expect(button('Save Loyalty Rules').disabled).toBe(true);
    expect(screen.queryByText(/Preview:/)).toBeNull();
    fireEvent.submit(button('Save Loyalty Rules').form);
    expect(save).not.toHaveBeenCalled();
  }
  expect(validateCoupon({ minBill: 1200 }, 650, undefined, '$').reason).toContain('$1,200');
});

it('keeps the saved price on edit and never marks a zero or negative margin healthy', () => {
  const data = createSampleSalon();
  const service = data.services.find(s => s.name === 'Full colour');
  show(<Editor isOpen salonData={data} serviceToEdit={service} />);
  click(/4\. Pricing/);
  expect(screen.getByLabelText(/Your menu price/).value).toBe(String(service.currentMenuPrice));
  for (const price of ['0','1','-20']) {
    change(/Your menu price/, price);
    expect(screen.getByText(/% margin$/).closest('[class*="success"]')).toBeNull();
  }
});

it('quotes the same four menu rates as the Rate Card and respects custom tiers', () => {
  const data = sample();
  data.services[0].lengthTiers = { short: 500, medium: 650, long: 820, extraLong: 1000 };
  show(<Matrix isOpen salonData={data} />);
  const tiers = getServiceLengthTiers(data.services[0], 650, data);
  const rows = screen.getAllByRole('row').slice(1);
  expect(rows.map(row => row.cells[1].querySelector('[data-money]').textContent))
    .toEqual(Object.values(tiers).map(price => '$' + price.toLocaleString('en-US')));
});

it('saves the combo name, cost and profit shown in the builder', () => {
  const save = vi.fn();
  const data = createSampleSalon();
  show(<Menu salonData={data} initialSubTab="tools" onApplyComboAsService={save} />);
  expect(screen.getByLabelText('Combo name').value).not.toMatch(/& (?:\+|Combo)/);
  change('Combo name', 'Cut and wash');
  click('Save Combo to Menu');
  const saved = save.mock.calls[0][0];
  expect(saved).toMatchObject({ name: 'Cut and wash', regularPrice: 900, currentMenuPrice: 770 });
  const eco = calculateServiceEconomics(saved, data);
  expect(Math.round(eco.currentNetProfit)).toBe(425);
  for (const [label, amount] of [['Profit kept', eco.currentNetProfit], ['Salon cost', eco.totalCurrentCost]]) {
    expect(screen.getByText(label).parentElement.textContent).toContain(String(Math.round(amount)));
  }
});

it('rejects duplicate stylist names ignoring case and spaces', () => {
  const data = sample();
  const save = vi.fn();
  show(<Staff isOpen staff={data.staff} capacity={data.capacity} onSave={save} />);
  change(/Full name/, '  asha RAO ');
  click('Add Stylist');
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByText(/already exists/)).toBeTruthy();
});

it.each([true, false])('matches a saved combo with mixed staff, processing time and inclusive tax = %s', taxInclusive => {
  const data = createSampleSalon();
  Object.assign(data.salonInfo, { gstEnabled: true, taxRatePercent: 18, taxInclusive, defaultCostingStaffId: data.staff[1].id });
  const ids = [data.services[0].id, 'removed', data.services[5].id];
  for (const discount of [0, 15, 90]) {
    const preview = calculateComboEconomics(ids, data, discount);
    const saved = JSON.parse(JSON.stringify(preview.service));
    expect(saved.comboServiceIds).toEqual([ids[0], ids[2]]);
    expect(saved.handsOnMinutes).toBeLessThan(saved.durationMinutes);
    const audit = calculateServiceEconomics(saved, data);
    expect(preview).toMatchObject({
      comboNetProfit: audit.currentNetProfit, comboMarginPercent: audit.currentNetMarginPercent,
      commissionAmt: audit.currentCommissionAmt, taxAmount: audit.currentTaxAmount,
      netRevenue: audit.currentNetRevenue, totalCurrentCost: audit.totalCurrentCost,
    });
  }
});

it('keeps a blended service, a zero discount and a zero target when reopened', () => {
  const data = createSampleSalon();
  delete data.salonInfo.defaultCostingStaffId;
  data.salonInfo.defaultTargetMargin = 0;
  const combo = calculateComboEconomics(data.services.slice(0, 2).map(s => s.id), data, 0);
  const service = { ...combo.service, name: 'Salon combo', id: 'combo' };
  const save = vi.fn();
  show(<Editor isOpen salonData={data} serviceToEdit={service} onSave={save} />);
  expect(screen.getByText(`${Math.round(combo.comboMarginPercent)}% margin`)).toBeTruthy();
  click('Save Service');
  expect(save.mock.calls[0][0]).toMatchObject({ ...service, preferredStaffId: 'blended' });
});

it('keeps manual prices when changing targets and distinguishes an empty price from zero', () => {
  const data = sample();
  const save = vi.fn();
  show(<Editor isOpen salonData={data} serviceToEdit={data.services[0]} onSave={save} />);
  click('4. Pricing');
  change(/Your menu price/, '723');
  click('45%');
  expect(screen.getByLabelText(/Your menu price/).value).toBe('723');
  change(/Your menu price/, '');
  click('Save Service');
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByRole('alert').textContent).toMatch(/menu price/);
  change(/Your menu price/, '0');
  click('Save Service');
  expect(save.mock.calls[0][0].currentMenuPrice).toBe(0);
});
