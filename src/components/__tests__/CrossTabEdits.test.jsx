// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../../App';
import { defaultSalonData } from '../../data/defaultSalonData';
import { STORAGE_KEY, mergeRemoteSalonData } from '../../services/dataAccess';
import * as dataAccess from '../../services/dataAccess';

afterEach(() => { cleanup(); localStorage.clear(); });

it('does not let an untouched tab flush its initial copy over a newer sale', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSalonData));
  render(<App />);
  const next = { ...defaultSalonData, sales: [{ id: 'other-tab', billNo: 'INV-OTHER01-0001', total: 400 }] };
  // The storage notification hasn't arrived when this tab is hidden.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  fireEvent(window, new Event('pagehide'));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).sales).toEqual(next.sales);
});

it('preserves an unseen bill when another tab flushes its own edits', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSalonData));
  render(<App />);
  const edited = { ...defaultSalonData, clients: [{ id: 'client-1', name: 'New client' }] };
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(edited) }));
  const sale = { id: 'other-tab', billNo: 'INV-OTHER01-0001', total: 400 };
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...defaultSalonData, sales: [sale] }));
  fireEvent(window, new Event('pagehide'));
  const result = JSON.parse(localStorage.getItem(STORAGE_KEY));
  expect(result.sales).toEqual([sale]);
  expect(result.clients[0].name).toBe('New client');
});

it('keeps a voided bill out of Reports when an older open tab saves', async () => {
  const seed = {
    ...defaultSalonData,
    sales: [{ id: 'receipt-1', billNo: 'B-VOID', localDate: '2026-10-01', total: 380, paymentMode: 'Cash' }],
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  render(<App />);
  fireEvent.click(await screen.findByRole('tab', { name: 'Reports' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Void' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm Void' }));
  expect(screen.queryByText('B-VOID')).toBeNull();
  const stale = { ...seed, clients: [{ id: 'client-2', name: 'New client from another tab' }] };
  act(() => window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(stale) })));
  expect(screen.queryByText('B-VOID')).toBeNull();
  await vi.waitFor(() => {
    const disk = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(disk.sales).toEqual([]);
    expect(disk.tombstones.sales['receipt-1']).toBeTruthy();
    expect(disk.clients[0].id).toBe('client-2');
  });
});

it('retains independent edits, including delete then re-create when the device clock moves backward', () => {
  const apply = dataAccess.stampLocalSalonChanges;
  expect(typeof apply).toBe('function');
  const original = { services: [{ id: 's', price: 100 }], sales: [{ id: 'b' }], salonInfo: { name: 'A', phone: '111' } };
  const a = apply(original, { ...original, services: [{ id: 's', price: 200 }], salonInfo: { name: 'B', phone: '111' } }, 4000, 'tab-A');
  const b = apply(original, { ...original, sales: [], salonInfo: { name: 'A', phone: '222' } }, 4000, 'tab-B');
  for (const merged of [mergeRemoteSalonData(a, b), mergeRemoteSalonData(b, a)]) {
    expect(merged.services[0].price).toBe(200);
    expect(merged.sales).toEqual([]);
    expect(merged.salonInfo).toEqual({ name: 'B', phone: '222' });
  }
  const recreated = apply(b, { ...b, sales: [{ id: 'b' }] }, 1000, 'tab-B');
  expect(mergeRemoteSalonData(recreated, b).sales[0].id).toBe('b');
  expect(mergeRemoteSalonData(b, recreated).sales[0].id).toBe('b');
  expect(Object.hasOwn(original.services[0], 'updatedAt')).toBe(false);
});
