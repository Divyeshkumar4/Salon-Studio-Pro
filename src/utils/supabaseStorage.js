import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { assertCompleteSalonSnapshot, sanitizeAndCapSalonData } from './storage.js';
import { createCloudSaveSequencer, enqueueOp } from './phase2Sync.js';

export const SUPABASE_TABLE_SETUP_SQL = `-- Run this in your Supabase SQL Editor (supabase.com -> SQL Editor):

begin;
create table if not exists public.user_salons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  salon_data jsonb not null,
  user_mode text default 'pro',
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS)
alter table public.user_salons enable row level security;
revoke all on public.user_salons from public, anon, authenticated;
grant select, insert, update on public.user_salons to authenticated;

-- Policies for strictly private user salon access
create policy "Users can view own salon"
  on public.user_salons for select
  using ((select auth.uid()) = user_id);

create policy "Users can insert own salon"
  on public.user_salons for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update own salon"
  on public.user_salons for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
`;

export const CLOUD_PAYLOAD_MAX_BYTES = 800 * 1024;

// This opt-in belongs to the authenticated account, never a salon import,
// editable user_metadata, or a guessed first membership. Postgres checks the
// active membership and role again for every allocation.
export function billingSalonFor(user) {
  const id = user?.app_metadata?.billing_salon_id;
  return user?.id && typeof id === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
    ? id.toLowerCase() : null;
}

export async function allocateSalonBillNo(salonId, clientBillId, userId) {
  if (!isSupabaseConfigured || !supabase || !salonId || !clientBillId || !userId ||
      globalThis.navigator?.onLine === false) return null;
  const controller = new AbortController();
  let timer;
  const request = async () => {
    const { data } = await supabase.auth.getSession();
    const user = data?.session?.user;
    if (controller.signal.aborted || user?.id !== userId || billingSalonFor(user) !== salonId) return null;
    const result = await supabase.rpc('allocate_salon_bill_no', {
      p_salon_id: salonId, p_client_bill_id: clientBillId,
    }).abortSignal(controller.signal).single();
    if (result.error || !result.data) return null;
    return { billNo: result.data.bill_no, seqNum: Number(result.data.seq_num) };
  };
  try {
    return await Promise.race([request(), new Promise(resolve => {
      timer = setTimeout(() => { controller.abort(); resolve(null); }, 8000);
    })]);
  } catch {
    return null; // The saved OFF receipt remains queued for the next sync.
  } finally {
    clearTimeout(timer);
  }
}

export function estimateCloudPayloadBytes(payload) {
  try {
    return new Blob([JSON.stringify(payload)]).size;
  } catch {
    try {
      return JSON.stringify(payload).length;
    } catch {
      return Number.POSITIVE_INFINITY;
    }
  }
}

/**
 * Loads the user's salon data and preference from Supabase cloud database.
 * Returns null if no record exists yet (e.g. brand new user).
 */
export function validateCloudSnapshot(data) {
  const { salonData, truncated } = sanitizeAndCapSalonData(assertCompleteSalonSnapshot(data));
  if (truncated.length) {
    throw Object.assign(new Error('Cloud copy exceeds the supported record limit. Your local copy is preserved.'), { code: 'SUPABASE_SNAPSHOT_LIMIT' });
  }
  return salonData;
}

export async function loadCloudSalonData(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('user_salons')
      .select('salon_data, user_mode, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading cloud salon data:', error);
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      salonData: validateCloudSnapshot(data.salon_data),
      capWarnings: [],
      userMode: data.user_mode || 'pro',
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.error('Cloud load exception:', err);
    throw err;
  }
}

let _lastCloudWriteUpdatedAt = '';
const lastWriteByUser = new Map();
export function getLastCloudWriteUpdatedAt(userId) {
  return userId ? lastWriteByUser.get(userId) || '' : _lastCloudWriteUpdatedAt;
}

/**
 * Upserts complete salon data to Supabase for the current authenticated user.
 * Explicitly serializes 100% of settings, capacity, expenses, staff, products, and services.
 * Single-flight sequenced (T-101): only the newest payload is ever written; an
 * older save can never land after a newer one (see createCloudSaveSequencer).
 */
async function performCloudWrite({ userId, salonData, userMode, expected }, isSuperseded) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return false;
  }
  try {
    const { data: { session } = {} } = await supabase.auth.getSession();
    if (!session || !session.user || session.user.id !== userId) {
      const err = new Error('Supabase session expired or mismatched. Please sign in again.');
      err.code = 'SUPABASE_SESSION_MISMATCH';
      throw err;
    }
    // Explicit full-fidelity payload ensuring no nested configuration is ever dropped.
    // Every ops array is listed explicitly so future entities can never fall out of cloud sync.
    const arr = (k) => (Array.isArray(salonData[k]) ? salonData[k] : []);
    const payload = {
      user_id: userId,
      salon_data: {
        ...salonData,
        salonInfo: salonData.salonInfo || {},
        capacity: salonData.capacity || {},
        expenses: arr('expenses'),
        staff: arr('staff'),
        products: arr('products'),
        services: arr('services'),
        sales: arr('sales'),
        clients: arr('clients'),
        appointments: arr('appointments'),
        membershipPlans: arr('membershipPlans'),
        clientMemberships: arr('clientMemberships'),
        giftCards: arr('giftCards'),
        coupons: arr('coupons'),
        attendance: arr('attendance'),
        payouts: arr('payouts'),
        purchases: arr('purchases'),
        packagePlans: arr('packagePlans'),
        clientPackages: arr('clientPackages'),
        activityLog: arr('activityLog'),
        invoiceSeq: Number.isFinite(Number(salonData.invoiceSeq)) ? Number(salonData.invoiceSeq) : 0,
      },
      user_mode: userMode,
      updated_at: new Date().toISOString(),
    };

    const payloadBytes = estimateCloudPayloadBytes(payload);
    if (payloadBytes > CLOUD_PAYLOAD_MAX_BYTES) {
      const err = new Error(`Cloud payload ${(payloadBytes / 1024).toFixed(0)}KB exceeds 800KB scale guard. Archive old sales/appointments before syncing.`);
      err.code = 'SUPABASE_PAYLOAD_TOO_LARGE';
      err.payloadBytes = payloadBytes;
      throw err;
    }

    // T-101 sequence check: a newer whole-blob save queued while this one was
    // preparing — the newer flight carries this data, so never write stale.
    if (isSuperseded()) return true;

    const table = supabase.from('user_salons');
    let query;
    if (expected?.exists) {
      // Equal clocks must still produce distinct revisions for subsequent edits.
      const previousMs = Date.parse(expected.updatedAt);
      if (Number.isFinite(previousMs)) payload.updated_at = new Date(Math.max(Date.now(), previousMs + 1)).toISOString();
      const update = table.update(payload).eq('user_id', userId);
      query = expected.updatedAt == null ? update.is('updated_at', null) : update.eq('updated_at', expected.updatedAt);
    } else if (expected) {
      query = table.insert(payload);
    } else {
      query = table.upsert(payload, { onConflict: 'user_id' });
    }
    const result = query.select('updated_at');
    const { data: saved, error } = expected ? await result.maybeSingle() : await result.single();
    if (expected && ((!saved && !error) || (!expected.exists && error?.code === '23505'))) {
      throw Object.assign(new Error('The cloud copy changed on another device. Compare both copies before saving.'), {
        code: 'SALON_CLOUD_CHANGED',
      });
    }

    if (error) {
      console.error('Error saving salon data to Supabase:', error);
      throw error;
    }

    // Read the stamp from this write. A later SELECT could observe another device's save.
    _lastCloudWriteUpdatedAt = saved?.updated_at || payload.updated_at;
    lastWriteByUser.set(userId, _lastCloudWriteUpdatedAt);

    return true;
  } catch (err) {
    console.error('Cloud save exception:', err);
    throw err;
  }
}

const cloudSaveQueues = new Map();

export async function saveCloudSalonData(userId, salonData, userMode = 'pro', expected) {
  if (!userId || !salonData || typeof salonData !== 'object' || Array.isArray(salonData)) return false;
  // An invalid snapshot must never displace a valid pending save.
  const fullSalon = assertCompleteSalonSnapshot(salonData);
  if (!cloudSaveQueues.has(userId)) cloudSaveQueues.set(userId, createCloudSaveSequencer(performCloudWrite));
  return cloudSaveQueues.get(userId).save({ userId, salonData: fullSalon, userMode, expected });
}

export const HOT_TABLE_NAMES = ['user_sales', 'user_appointments', 'user_clients', 'user_purchases', 'user_attendance', 'user_activity_log'];

/**
 * T-404: Column whitelist per HOT table matching supabase/phase2-hot-tables.sql
 * so arbitrary domain properties stay in `payload` and never collide with
 * DB-managed columns (`id`, `created_at`, `updated_at`, `user_id`).
 */
export function buildHotInsertRecord(table, row, userId) {
  if (!HOT_TABLE_NAMES.includes(table)) throw new Error(`Unknown HOT table ${table}`);
  const safeRow = row && typeof row === 'object' && !Array.isArray(row) ? row : {};
  const uid = String(userId || '');
  if (table === 'user_sales') {
    return {
      user_id: uid,
      bill_no: String(safeRow.billNo || safeRow.id || ''),
      items: Array.isArray(safeRow.items) ? safeRow.items : [],
      total: Number.isFinite(Number(safeRow.total)) ? Number(safeRow.total) : 0,
      payload: safeRow,
    };
  }
  if (table === 'user_appointments') {
    return {
      user_id: uid,
      date_iso: String(safeRow.dateISO || ''),
      payload: safeRow,
    };
  }
  return { user_id: uid, payload: safeRow };
}

export async function insertHotRow(table, row, userId, { enqueueOnFailure = true } = {}) {
  if (!HOT_TABLE_NAMES.includes(table)) throw new Error(`Unknown HOT table ${table}`);
  const record = buildHotInsertRecord(table, row, userId);
  if (!isSupabaseConfigured || !supabase || !userId) {
    if (enqueueOnFailure) enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, { table, row, userId });
    return { queued: true };
  }
  const { data: { session } = {} } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw Object.assign(new Error('Session mismatch'), { code: 'SUPABASE_SESSION_MISMATCH' });
  const { error } = await supabase.from(table).insert(record);
  if (error) {
    if (enqueueOnFailure) enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, { table, row, userId });
    throw error;
  }
  return { queued: false };
}

export async function fetchHotPage(table, userId, page = 1, limit = 50) {
  if (!HOT_TABLE_NAMES.includes(table)) throw new Error(`Unknown HOT table ${table}`);
  if (!isSupabaseConfigured || !supabase || !userId) return { page, limit, total: 0, rows: [], offline: true };
  const p = Math.max(1, Number(page) || 1);
  const l = Math.max(1, Math.min(200, Number(limit) || 50));
  const from = (p - 1) * l;
  const { data, error, count } = await supabase.from(table).select('*', { count: 'exact' }).eq('user_id', userId).order('created_at', { ascending: false }).range(from, from + l - 1);
  if (error) throw error;
  return { page: p, limit: l, total: count ?? (data || []).length, rows: data || [] };
}

export function splitConfigFromHot(salonData) {
  const d = salonData || {};
  const arr = (k) => (Array.isArray(d[k]) ? d[k] : []);
  return {
    ...d,
    salonInfo: d.salonInfo || {}, capacity: d.capacity || {},
    expenses: arr('expenses'), staff: arr('staff'), products: arr('products'), services: arr('services'),
    membershipPlans: arr('membershipPlans'), coupons: arr('coupons'), packagePlans: arr('packagePlans'),
    sales: [], clients: [], appointments: [], purchases: [], attendance: [], payouts: [], activityLog: [],
  };
}
