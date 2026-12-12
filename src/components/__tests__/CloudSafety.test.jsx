// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../../App.jsx';
import { useSalonCloudSync } from '../../services/useSalonCloudSync.js';
import { allocateSalonBillNo } from '../../services/dataAccess.js';
import { supabase } from '../../utils/supabaseClient.js';
import { defaultSalonData } from '../../data/defaultSalonData.js';
import { LAST_GOOD_KEY, STORAGE_KEY, enqueueOp, loadOutbox, loadCloudSalonData, saveCloudSalonData, saveLastCloudSync } from '../../services/dataAccess.js';

vi.mock('../../utils/supabaseClient.js', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: {
    getSession: vi.fn(),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
  } },
}));
vi.mock('../../services/dataAccess.js', async (original) => ({
  ...(await original()), loadCloudSalonData: vi.fn(), saveCloudSalonData: vi.fn(), allocateSalonBillNo: vi.fn(),
}));

const salon = (name) => ({ ...defaultSalonData, salonInfo: { ...defaultSalonData.salonInfo, name } });
const local = salon('Device salon');
const remote = salon('Cloud salon');
const tick = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(local));
  vi.useFakeTimers();
  vi.resetAllMocks();
  supabase.auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'owner' } } } });
  saveCloudSalonData.mockResolvedValue(true);
});
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

const invoiceSalonId = '00000000-0000-0000-0000-000000000123';
const pending = { id: 'sale1', billNo: 'OFF-REGISTER-0001', invoiceSalonId, paymentMode: 'Pending' };

function mountRegister(sales = [pending], persist = vi.fn(() => true)) {
  const snapshot = { ...local, sales };
  const user = { id: 'owner', app_metadata: { billing_salon_id: invoiceSalonId } };
  supabase.auth.getSession.mockResolvedValue({ data: { session: { user } } });
  loadCloudSalonData.mockResolvedValue({ salonData: snapshot });
  return renderHook(() => {
    const [salon, setSalon] = React.useState(snapshot);
    const sync = useSalonCloudSync(salon, setSalon, persist);
    return { salon, setSalon, sync };
  });
}

it('allows an existing short password to sign in but requires a longer new password', async () => {
  supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
  render(<App />);
  await tick();
  fireEvent.click(screen.getByRole('button', { name: 'On this device' }));
  const password = document.getElementById('auth-password');
  expect(password.hasAttribute('minlength')).toBe(false);
  fireEvent.click(screen.getAllByRole('button', { name: 'Create Account' })[0]);
  expect(document.getElementById('auth-password').minLength).toBe(12);
});

it('shows syncing immediately after an edit and until the save finishes', async () => {
  const { result } = mountRegister([]);
  await tick();
  expect(result.current.sync.syncStatus).toBe('synced');
  act(() => result.current.setSalon(salon('Changed')));
  await tick(1999);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  expect(result.current.sync.syncStatus).toBe('syncing');
  await tick(1);
  expect(saveCloudSalonData).toHaveBeenCalledTimes(1);
  expect(result.current.sync.syncStatus).toBe('synced');
});

it('resumes a saved receipt after a connection failure and keeps a payment received during allocation', async () => {
  let complete;
  allocateSalonBillNo.mockResolvedValueOnce(null).mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
  const { result } = mountRegister();
  await tick();
  expect(allocateSalonBillNo).toHaveBeenCalledWith(invoiceSalonId, pending.id, 'owner');
  await tick(5000);
  expect(allocateSalonBillNo).toHaveBeenCalledTimes(2);
  act(() => result.current.setSalon({ ...local, sales: [{ ...pending, paymentMode: 'Cash' }] }));
  await act(async () => complete({ billNo: 'INV-0007', seqNum: 7 }));
  expect(result.current.salon.sales).toEqual([{ ...pending, billNo: 'INV-0007', provisionalBillNo: pending.billNo, paymentMode: 'Cash' }]);
  expect(result.current.salon.invoiceSeq).toBe(7);
  await tick(3000);
  expect(allocateSalonBillNo).toHaveBeenCalledTimes(2);
});

it('does not allocate a foreign or unsaved receipt and ignores the response after a void', async () => {
  let complete;
  const foreign = { ...pending, id: 'other', invoiceSalonId: 'different' };
  const persist = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
  allocateSalonBillNo.mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
  const { result } = mountRegister([foreign, pending], persist);
  await tick();
  expect(allocateSalonBillNo).not.toHaveBeenCalled();
  await tick(5000);
  expect(allocateSalonBillNo).toHaveBeenCalledWith(invoiceSalonId, pending.id, 'owner');
  act(() => result.current.setSalon({ ...local, sales: [foreign] }));
  await act(async () => complete({ billNo: 'INV-0007', seqNum: 7 }));
  await tick(10000);
  expect(allocateSalonBillNo).toHaveBeenCalledTimes(1);
  expect(result.current.salon.sales).toEqual([foreign]);
});

it('quarantines a conflicting number without blocking the next receipt', async () => {
  const issued = { id: 'legacy', billNo: 'INV-0001' };
  const next = { ...pending, id: 'sale2', billNo: 'OFF-REGISTER-0002' };
  allocateSalonBillNo.mockResolvedValueOnce({ billNo: 'INV-0001', seqNum: 1 })
    .mockResolvedValueOnce({ billNo: 'INV-0002', seqNum: 2 });
  const { result } = mountRegister([issued, pending, next]);
  await tick();
  await tick();
  expect(result.current.salon.sales.map(s => s.billNo)).toEqual(['INV-0001', pending.billNo, 'INV-0002']);
  expect(result.current.sync.syncStatus).toBe('error');
  expect(allocateSalonBillNo).toHaveBeenCalledTimes(2);
});

it('leaves the cloud untouched through a slow login, conflict and reconnect until the owner chooses', async () => {
  let finishRead;
  loadCloudSalonData.mockImplementationOnce(() => new Promise((resolve) => { finishRead = resolve; }))
    .mockResolvedValue({ salonData: remote });
  render(<App />);
  await tick();
  await tick(2500);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  await act(async () => finishRead({ salonData: remote }));
  expect(screen.getByText('Resolve sync difference')).toBeTruthy();
  fireEvent(window, new Event('online'));
  await tick(3000);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /keep this device/i }));
  await tick();
  expect(saveCloudSalonData).toHaveBeenCalledWith('owner', expect.objectContaining({ salonInfo: local.salonInfo }), 'pro', { exists: true, updatedAt: null });
});

it('asks before copying a different account’s device data to an empty cloud account', async () => {
  saveLastCloudSync(null, { userId: 'previous-owner', fingerprint: 'old' });
  loadCloudSalonData.mockResolvedValue(null);
  render(<App />);
  await tick(3000);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  expect(screen.getByText(/another account/i)).toBeTruthy();
});

it('requires a fresh choice if another device changes the cloud after comparison', async () => {
  loadCloudSalonData.mockResolvedValueOnce({ salonData: remote, updatedAt: '2026-05-05T01:00:00Z' })
    .mockResolvedValue({ salonData: salon('Later cloud edit'), updatedAt: '2026-05-05T01:02:00Z' });
  saveCloudSalonData.mockRejectedValueOnce(Object.assign(new Error('Concurrent edit'), { code: 'SALON_CLOUD_CHANGED' }));
  render(<App />);
  await tick();
  fireEvent.click(screen.getByRole('button', { name: /keep this device/i }));
  await tick(3000);
  expect(saveCloudSalonData).toHaveBeenCalledTimes(1);
  expect(loadCloudSalonData).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole('button', { name: /use cloud copy/i }));
  await tick();
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).salonInfo.name).toBe('Later cloud edit');
});

it('requires a choice before first uploading an existing offline salon to an empty account', async () => {
  loadCloudSalonData.mockResolvedValue(null);
  render(<App />);
  await tick(3000);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  expect(screen.getByText(/first backup/i)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /continue locally/i }));
  await tick(3000);
  expect(saveCloudSalonData).not.toHaveBeenCalled();
});

it('accepts the chosen cloud copy without replaying an obsolete device snapshot', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSalonData));
  enqueueOp(localStorage, { opId: 'old', table: 'user_salons', userId: 'owner' });
  enqueueOp(localStorage, { opId: 'other', table: 'user_salons', userId: 'other-owner' });
  loadCloudSalonData.mockResolvedValue({ salonData: remote });
  render(<App />);
  await tick(3000);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).salonInfo.name).toBe('Cloud salon');
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  expect(loadOutbox(localStorage).map((op) => op.opId)).toEqual(['other']);
});

it('flushes an edit when the page closes inside the local save debounce', async () => {
  loadCloudSalonData.mockImplementation(() => new Promise(() => {}));
  render(<App />);
  await tick();
  const changed = salon('Edited in second tab');
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(changed) }));
  fireEvent(window, new Event('pagehide'));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).salonInfo.name).toBe('Edited in second tab');
});

it('preserves unreadable device data until an owner chooses recovery', async () => {
  localStorage.setItem(STORAGE_KEY, 'unfinished salon backup');
  localStorage.setItem(LAST_GOOD_KEY, JSON.stringify({ salonData: local }));
  render(<App />);
  await tick(3000);
  expect(localStorage.getItem(STORAGE_KEY)).toBe('unfinished salon backup');
  expect(loadCloudSalonData).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /use saved recovery copy/i }));
  await tick();
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).salonInfo.name).toBe('Device salon');
});
