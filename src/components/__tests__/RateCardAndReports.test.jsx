// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createSampleSalon } from '../../data/sampleSalon';
import { calculateSalonAnalytics, getServiceLengthTiers } from '../../utils/pricingCalculations';
import { getLast7DaysSeries } from '../../utils/salesAnalytics';
import { ToastProvider } from '../Toast';
import MenuCardTab from '../MenuCardTab';
import TodayDestination from '../destinations/TodayDestination';

afterEach(cleanup);

it('uses checkout prices on both client sheets and keeps internal suggestions off unpriced services', () => {
  const data = createSampleSalon();
  const haircut = data.services[0];
  data.services = [haircut, { ...haircut, id: 'quote', name: 'Custom style', currentMenuPrice: 0 }];
  const rates = getServiceLengthTiers(haircut, haircut.currentMenuPrice, data);
  render(<MenuCardTab salonData={data} />);
  const money = value => '₹' + value.toLocaleString('en-IN');
  const item = screen.getByText(haircut.name).closest('li');
  for (const value of Object.values(rates)) expect(item.textContent).toContain(money(value));
  expect(screen.getByText('Custom style').closest('li').textContent).toContain('On Consultation');
  fireEvent.click(screen.getByRole('tab', { name: 'Hair Length Matrix' }));
  const row = screen.getByText(haircut.name).closest('tr');
  expect(within(row).getAllByRole('cell').slice(0, 4).map(cell => cell.textContent))
    .toEqual([rates.short, 650, rates.long, rates.extraLong].map(money));
  expect(screen.getByText('Custom style').closest('tr').textContent).toContain('On Consultation');
});

it('keeps the owner’s custom rates, shared services and the full-menu escape from an empty filter', () => {
  const data = createSampleSalon();
  data.services = [{ ...data.services[0], gender: 'unisex',
    lengthTiers: { short: 425, medium: 650, long: 850, extraLong: 970 } }];
  const { rerender } = render(<MenuCardTab salonData={data} />);
  fireEvent.click(screen.getByRole('button', { name: /^men · 1/i }));
  expect(screen.getByText('₹425')).toBeTruthy();
  rerender(<MenuCardTab salonData={{ ...data, services: [{ ...data.services[0], gender: 'women' }] }} />);
  expect(screen.getByRole('button', { name: 'Print / PDF' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: /View full menu/ }));
  expect(screen.getByText('₹970')).toBeTruthy();
});

it('opens a local day from Overview, scopes every breakdown and resets receipt search between dates', () => {
  const data = createSampleSalon();
  const week = getLast7DaysSeries(data);
  const bill = (id, day, total) => ({
    id, localDate: week[day].key, dateISO: week[0].key + 'T23:30:00Z', billNo: id,
    total, profit: 90, paymentMode: 'Cash', staffId: data.staff[0].id,
    items: [{ name: 'Style ' + id, serviceName: 'Style ' + id, qty: 1, price: total }],
  });
  data.sales = [
    { ...bill('EARLY', 1, 600), paymentReceivedDate: week[2].key },
    { ...bill('VOID', 1, 300), voided: true },
    { ...bill('PLAN', 6, 200), kind: 'package-sale', paymentMode: 'Card' },
  ];
  render(<ToastProvider><TodayDestination initialSubTab="overview"
    salonData={data} analytics={calculateSalonAnalytics(data)} /></ToastProvider>);
  const days = () => screen.getAllByRole('button', { name: /View report for/ });
  expect(days()).toHaveLength(7);
  fireEvent.click(days()[1]);
  expect(days()[1].getAttribute('aria-pressed')).toBe('true');
  const summary = () => screen.getByText('Billed').closest('dl');
  expect(summary().textContent).toContain('Billed₹600Collected₹0Service profit₹90');
  expect(screen.getByText('EARLY')).toBeTruthy();
  expect(screen.queryByText('PLAN')).toBeNull();
  expect(screen.queryByText('VOID')).toBeNull();
  expect(screen.getByText(/Style EARLY/)).toBeTruthy();
  expect(screen.getByText(data.staff[0].name + ' (1)')).toBeTruthy();
  const search = screen.getByRole('searchbox');
  fireEvent.change(search, { target: { value: 'missing' } });
  expect(screen.getByText('No bills match this search.')).toBeTruthy();
  fireEvent.click(days()[2]);
  expect(search.value).toBe('');
  expect(screen.getByText('No bills issued on this day.')).toBeTruthy();
  expect(summary().textContent).toContain('Billed₹0Collected₹600');
  expect(screen.queryByText(/Style EARLY/)).toBeNull();
  fireEvent.click(days()[6]);
  expect(screen.getByText('PLAN')).toBeTruthy();
  expect(summary().textContent).toContain('Service profit₹0');
  fireEvent.click(screen.getByRole('button', { name: 'All dates' }));
  expect(screen.getByText('EARLY')).toBeTruthy();
  expect(screen.getByText('PLAN')).toBeTruthy();
  expect(screen.queryByText('VOID')).toBeNull();
});
