import { expect, test, vi } from 'vitest';
import { defaultSalonData } from '../../data/defaultSalonData.js';

const cloud = vi.hoisted(() => ({ auth: { getSession: vi.fn() }, from: vi.fn(), rpc: vi.fn() }));
vi.mock('../supabaseClient.js', () => ({ supabase: cloud, isSupabaseConfigured: true }));

test('billing requires an account match and a trusted salon ID, and times out without issuing a second number', async () => {
  const { allocateSalonBillNo, billingSalonFor } = await import('../supabaseStorage.js');
  const salonId = '00000000-0000-0000-0000-000000000123';
  const user = { id: 'owner', app_metadata: { billing_salon_id: salonId } };
  expect(billingSalonFor({ id: 'owner', user_metadata: user.app_metadata })).toBeNull();
  cloud.auth.getSession.mockResolvedValue({ data: { session: { user } } });
  expect(await allocateSalonBillNo(salonId, 'sale1', 'different')).toBeNull();
  expect(await allocateSalonBillNo('other-salon', 'sale1', 'owner')).toBeNull();
  expect(cloud.rpc).not.toHaveBeenCalled();
  const query = { abortSignal: vi.fn().mockReturnThis(), single: vi.fn() };
  cloud.rpc.mockReturnValue(query);
  query.single.mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValue({ data: { bill_no: 'INV-0005', seq_num: '5' } });
  vi.useFakeTimers();
  try {
    const slow = allocateSalonBillNo(salonId, 'sale1', 'owner');
    await vi.advanceTimersByTimeAsync(8001);
    expect(await slow).toBeNull();
    expect(query.abortSignal.mock.calls[0][0].aborted).toBe(true);
    expect(await allocateSalonBillNo(salonId, 'sale1', 'owner')).toEqual({ billNo: 'INV-0005', seqNum: 5 });
    expect(cloud.rpc.mock.calls[0]).toEqual(['allocate_salon_bill_no', { p_salon_id: salonId, p_client_bill_id: 'sale1' }]);
    expect(cloud.rpc.mock.calls[1]).toEqual(cloud.rpc.mock.calls[0]);
  } finally { vi.useRealTimers(); }
});

test('overlapping account saves keep each salon and its own acknowledged stamp', async () => {
  const { saveCloudSalonData, getLastCloudWriteUpdatedAt } = await import('../supabaseStorage.js');
  let resumeFirst;
  cloud.auth.getSession.mockImplementationOnce(() => new Promise((resolve) => { resumeFirst = resolve; }));
  cloud.auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'other' } } } });
  const savedIds = [];
  cloud.from.mockReturnValue({
    upsert(payload) {
      savedIds.push(payload.user_id);
      return { select: () => ({ single: async () => ({ data: { updated_at: payload.user_id + '-stamp' } }) }) };
    },
  });
  const first = saveCloudSalonData('first', defaultSalonData);
  const second = saveCloudSalonData('other', defaultSalonData);
  resumeFirst({ data: { session: { user: { id: 'first' } } } });
  await Promise.all([first, second]);
  expect(savedIds.sort()).toEqual(['first', 'other']);
  expect(getLastCloudWriteUpdatedAt('first')).toBe('first-stamp');
  expect(getLastCloudWriteUpdatedAt('other')).toBe('other-stamp');
});

test('incomplete writes fail before replacing an existing cloud salon', async () => {
  const { saveCloudSalonData } = await import('../supabaseStorage.js');
  cloud.from.mockClear();
  await expect(saveCloudSalonData('other', { sales: [] })).rejects.toThrow();
  expect(cloud.from).not.toHaveBeenCalled();
});

test('prevents stale updates and first-backup races from replacing another device’s bills', async () => {
  const { saveCloudSalonData } = await import('../supabaseStorage.js');
  cloud.auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'owner' } } } });
  const ack = { data: null, error: null };
  const query = { eq: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: async () => ack };
  cloud.from.mockReturnValue({ update: () => query, insert: () => query });
  await expect(saveCloudSalonData('owner', defaultSalonData, 'pro', { exists: true, updatedAt: '2026-06-01T01:00:00Z' }))
    .rejects.toMatchObject({ code: 'SALON_CLOUD_CHANGED' });
  expect(query.eq.mock.calls).toEqual([['user_id', 'owner'], ['updated_at', '2026-06-01T01:00:00Z']]);
  ack.error = { code: '23505' };
  await expect(saveCloudSalonData('owner', defaultSalonData, 'pro', { exists: false })).rejects.toMatchObject({ code: 'SALON_CLOUD_CHANGED' });
});
