// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SettingsModal from '../modals/SettingsModal';
import SalonSetup from '../modals/SalonSetup';
import { numericFields, problems, formValues } from '../modals/salonConfiguration';
import { newSalon } from '../../data/sampleSalon';

afterEach(cleanup);
const click = name => fireEvent.click(screen.getByRole('button', { name }));
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

function settings(data = newSalon('Fig Studio')) {
  const save = vi.fn();
  const draw = salonData => <SettingsModal isOpen salonData={salonData} onSaveSettings={save} onClose={() => {}} />;
  const { rerender } = render(draw(data));
  return { save, refresh: next => rerender(draw(next)) };
}

describe('Salon settings', () => {
  it.each([
    ['Salon Identity', 'Salon name', '   '],
    ['Chairs & Hours', 'Hair chairs', '0'],
    ['Chairs & Hours', 'Hair chairs', '51'],
    ['Chairs & Hours', 'Treatment rooms', '1.5'],
    ['Chairs & Hours', 'Wash stations', ''],
    ['Pricing & Tax', 'Front-desk discount cap (%)', '91'],
    ['Loyalty', 'Min points needed to redeem', ''],
  ])('returns to %s when %s is invalid (%s) after switching sections', (tab, label, input) => {
    const { save } = settings();
    click(tab);
    change(new RegExp(label.replace(' (%)', '')), input);
    click(tab === 'Loyalty' ? 'Salon Identity' : 'Loyalty');
    click('Save Settings');
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByRole('button', { name: tab }).getAttribute('aria-pressed')).toBe('true');
  });
});

const toggle = name => fireEvent.click(screen.getByRole('switch', { name }));

describe('Editing and saving across sections', () => {
  it('preserves edits across sections and warns before discarding', () => {
    const { save } = settings();
    change(/Salon name/, '  Fig & Co.  ');
    click('Chairs & Hours');
    change(/Open hours/, '8.5');
    click('Cancel');
    click('Keep editing');
    click('Salon Identity');
    expect(screen.getByLabelText(/Salon name/).value).toBe('  Fig & Co.  ');
    click('Save Settings');
    expect(save.mock.calls[0][0].salonInfo.name).toBe('Fig & Co.');
    expect(save.mock.calls[0][0].capacity.operatingHoursPerDay).toBe(8.5);
  });

  it('preserves incoming changes and blocks simultaneous edits to the same field', () => {
    const data = newSalon('Fig Studio');
    const { save, refresh } = settings(data);
    change(/Salon name/, 'Fig Two');
    refresh({ ...data, salonInfo: { ...data.salonInfo, phone: '9876500000' } });
    expect(screen.getByLabelText('Phone number').value).toBe('9876500000');
    refresh(newSalon('Other tab'));
    expect(screen.getByRole('alert').textContent).toMatch(/Another tab/);
    fireEvent.submit(screen.getByLabelText(/Salon name/).form);
    expect(save).not.toHaveBeenCalled();
    click(/Discard my edits/);
    expect(screen.getByLabelText(/Salon name/).value).toBe('Other tab');
  });

  it('refuses an unavailable stylist and keeps bulk changes opt-in', () => {
    const salon = newSalon('Fig', true);
    salon.salonInfo.defaultCostingStaffId = 'removed';
    const { save } = settings(salon);
    click('Save Settings');
    expect(save).not.toHaveBeenCalled();
    change(/Default stylist/, 'blended');
    click('Save Settings');
    expect(save.mock.calls[0][0].applyStaffToAllServices).toBeUndefined();
    fireEvent.click(screen.getByLabelText(/Replace the costing stylist/));
    click('Save Settings');
    expect(save.mock.calls[1][0].applyStaffToAllServices).toBe('blended');
  });

  it('checks GSTIN, rate, discount and currency, including invalid hidden tax fields', () => {
    const { save } = settings();
    change('Currency symbol', 'AED');
    change('Phone number', 'call 1234567890');
    click('Save Settings');
    expect(document.activeElement.name).toBe('phone');
    change('Phone number', ' +91 98765 00000 ');
    click('Pricing & Tax');
    change(/Front-desk/, '0');
    toggle('Toggle GST');
    change(/GSTIN/, 'ABCDE');
    change(/GST rate/, '29');
    click('Salon Identity');
    click('Save Settings');
    expect(save).not.toHaveBeenCalled();
    expect(document.activeElement.name).toBe('gstin');
    change(/GSTIN/, '27abcde1234f1z5');
    click('Save Settings');
    expect(document.activeElement.name).toBe('taxRatePercent');
    change(/GST rate/, '12');
    fireEvent.click(screen.getByLabelText(/Tax-exclusive/));
    click('Save Settings');
    expect(save.mock.calls[0][0].salonInfo).toMatchObject({
      phone: '+91 98765 00000', currency: 'AED', gstin: '27ABCDE1234F1Z5', gstEnabled: true,
      taxInclusive: false, taxRatePercent: 12, maxManualDiscount: 0,
    });
  });

  it('does not round up fractional point discounts or ignore the minimum balance', () => {
    const { save } = settings();
    click('Loyalty');
    change(/Value per 1 point/, '0.25');
    expect(screen.getByText(/That can take/).textContent).toContain('₹2 off');
    change(/Min points/, '11');
    expect(screen.getByText(/need more points/)).toBeTruthy();
    change(/Value per 1 point/, '');
    toggle('Toggle Loyalty points');
    click('Save Settings');
    expect(save.mock.calls[0][0].salonInfo).toMatchObject({ loyaltyEnabled: false, loyaltyRupeePerPoint: 1 });
  });

  it('rejects impossible occupancy, ignores unused calculator fields and allows room-only salons', () => {
    const { save } = settings();
    click('Chairs & Hours');
    change(/Hair chairs/, '0');
    change(/Treatment rooms/, '1');
    change(/Wash stations/, '0');
    click('Estimate from clients');
    change('Avg daily clients across salon', '12');
    change('Avg appointment length (min)', '60');
    expect(screen.getByRole('alert').textContent).toMatch(/more time/);
    expect(screen.queryByRole('button', { name: /Apply/ })).toBeNull();
    change('Avg daily clients across salon', '6');
    click('Apply 60%');
    click('Save Settings');
    expect(save.mock.calls[0][0].capacity).toMatchObject({ hairStations: 0, washStations: 0, treatmentRooms: 1, chairUtilizationPercent: 60 });
  });
});

describe('First salon setup', () => {
  function setup() {
    const onBegin = vi.fn();
    const onClose = vi.fn();
    render(<SalonSetup open onBegin={onBegin} onClose={onClose} clearMessage={() => {}} />);
    return { onBegin, onClose };
  }

  it('guards accidental close and never commits an incomplete draft', () => {
    const { onBegin, onClose } = setup();
    change(/Salon name/, 'Birch');
    click('Cancel');
    click('Keep editing');
    expect(screen.getByLabelText(/Salon name/).value).toBe('Birch');
    click('Continue');
    click('Close dialog');
    click('Discard setup');
    expect(onClose).toHaveBeenCalledOnce();
    expect(onBegin).not.toHaveBeenCalled();
  });

  it('carries a real draft through review, itemized costs, staff, starter edits and revisions', () => {
    const { onBegin } = setup();
    change(/Salon name/, '  Birch  ');
    change(/Owner or lead/, 'River');
    change('Address', 'Shop 5, Test City');
    change('Currency symbol', '$');
    click('Continue');
    change(/Open hours per day/, '8.5');
    click('Continue');
    change(/Monthly overheads/, '1.234');
    expect(screen.getByRole('button', { name: 'Continue' }).disabled).toBe(true);
    change(/Monthly overheads/, '5000');
    click('List each expense');
    click('Add expense');
    change(/Expense name/, 'Equipment');
    change(/Amount/, '1200');
    change(/Billing frequency/, 'annual');
    click('Add Overhead');
    click('Continue');
    click('Add myself');
    expect(screen.getByLabelText(/Full name/).value).toBe('River');
    change(/Monthly base salary/, '0');
    change(/Service commission/, '30');
    click('Add Stylist');
    click('Continue');
    change(/Default target profit/, '40');
    toggle('Toggle GST');
    change(/GST rate/, '5');
    click('Continue');
    toggle('Toggle Loyalty points');
    click('Continue');
    fireEvent.click(screen.getByText(/Keep 16/));
    change('Price for Haircut & finish', '');
    expect(screen.getByRole('button', { name: 'Review salon' }).disabled).toBe(true);
    change('Price for Haircut & finish', '71');
    fireEvent.click(screen.getByLabelText('Include Full colour'));
    click('Review salon');
    expect(screen.getByText('$100.00')).toBeTruthy();
    click('Edit Salon');
    change(/Salon name/, 'Birch Beauty');
    click('Review salon');
    expect(onBegin).not.toHaveBeenCalled();
    click('Create salon');
    const { draft } = onBegin.mock.calls[0][0];
    expect(draft.salonInfo).toMatchObject({ name: 'Birch Beauty', stylistName: 'River', address: 'Shop 5, Test City',
      currency: '$', gstEnabled: true, taxRatePercent: 5, defaultTargetMargin: 40, loyaltyEnabled: false });
    expect(draft.capacity.operatingHoursPerDay).toBe(8.5);
    expect(draft.expenses).toHaveLength(1);
    expect(draft.expenses[0]).toMatchObject({ name: 'Equipment', amount: 1200, frequency: 'annual' });
    expect(draft.staff[0]).toMatchObject({ name: 'River', workingHoursPerDay: 8.5, monthlyBaseSalary: 0, commissionPercent: 30 });
    expect(draft.services).toHaveLength(15);
    expect(draft.services[0]).toMatchObject({ currentMenuPrice: 71, targetMarginPercent: 40 });
    expect(draft.services.some(s => s.name === 'Full colour')).toBe(false);
    expect(new Set(draft.products.map(p => p.id))).toEqual(new Set(draft.services.flatMap(s => s.materials.map(m => m.productId))));
    expect([...draft.sales, ...draft.clients]).toEqual([]);
  });
});

describe('Shared setup and settings limits', () => {
  it.each(Object.entries(numericFields))('checks both boundaries and missing values for %s', (key, [, , min, max, step = 1]) => {
    const values = { ...formValues(newSalon('Oak')), gstEnabled: true, treatmentRooms: 1 };
    const check = value => problems({ ...values, [key]: value }, [])[key];
    for (const input of [String(min), max]) expect(check(input)).toBeUndefined();
    for (const input of ['', min - 1, max + 1, 'Infinity', 'NaN']) expect(check(input)).toBeDefined();
    if (step !== 'any') expect(check(min + step / 2)).toBeDefined();
  });

  it('lets someone edit a change received before they started typing', () => {
    const { refresh, save } = settings();
    refresh(newSalon('Updated name'));
    change(/Salon name/, 'New branch');
    click('Save Settings');
    expect(save.mock.calls[0][0].salonInfo.name).toBe('New branch');
  });

  it('keeps dormant tax information on an unrelated edit and displays the configured GSTIN', () => {
    const data = newSalon('Test');
    Object.assign(data.salonInfo, { gstEnabled: false, taxRatePercent: 5, taxInclusive: false, gstin: '27ABCDE1234F1Z5' });
    const { save } = settings(data);
    change('Tagline', 'By appointment');
    click('Pricing & Tax');
    expect(screen.getByLabelText(/GSTIN/).value).toBe('27ABCDE1234F1Z5');
    click('Save Settings');
    expect(save.mock.calls[0][0].salonInfo).toMatchObject({ gstEnabled: false, taxRatePercent: 5, taxInclusive: false });
  });
});
