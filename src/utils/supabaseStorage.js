import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { mergeWithDefaultSalonData, sanitizeAndCapSalonData } from './storage.js';
import { createCloudSaveSequencer, enqueueOp } from './phase2Sync.js';

export const SUPABASE_TABLE_SETUP_SQL = `-- Run this in your Supabase SQL Editor (supabase.com -> SQL Editor):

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

-- Policies for strictly private user salon access
create policy "Users can view own salon"
  on public.user_salons for select
  using (auth.uid() = user_id);

create policy "Users can insert own salon"
  on public.user_salons for insert
  with check (auth.uid() = user_id);

create policy "Users can update own salon"
  on public.user_salons for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own salon"
  on public.user_salons for delete
  using (auth.uid() = user_id);
`;

export const CLOUD_PAYLOAD_MAX_BYTES = 800 * 1024;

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

    if (!data || !data.salon_data) {
      return null;
    }

    const capped = sanitizeAndCapSalonData(data.salon_data);
    return {
      salonData: capped.salonData,
      capWarnings: capped.truncated,
      userMode: data.user_mode || 'pro',
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.error('Cloud load exception:', err);
    throw err;
  }
}

let _lastCloudWriteUpdatedAt = '';
export function getLastCloudWriteUpdatedAt() {
  return _lastCloudWriteUpdatedAt;
}

/**
 * Upserts complete salon data to Supabase for the current authenticated user.
 * Explicitly serializes 100% of settings, capacity, expenses, staff, products, and services.
 * Single-flight sequenced (T-101): only the newest payload is ever written; an
 * older save can never land after a newer one (see createCloudSaveSequencer).
 */
async function performCloudWrite({ userId, salonData, userMode }, isSuperseded) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return false;
  }
  if (!salonData || typeof salonData !== 'object' || Array.isArray(salonData)) {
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

    const { error } = await supabase
      .from('user_salons')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) {
      console.error('Error saving salon data to Supabase:', error);
      throw error;
    }

    // T-403: adopt server DB updated_at if readable so LWW clock skew cannot break next login.
    let recordedTs = payload.updated_at;
    try {
      const readback = await supabase
        .from('user_salons')
        .select('updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (readback?.data?.updated_at) recordedTs = readback.data.updated_at;
    } catch {}
    _lastCloudWriteUpdatedAt = recordedTs;

    return true;
  } catch (err) {
    console.error('Cloud save exception:', err);
    throw err;
  }
}

const cloudSaveQueue = createCloudSaveSequencer(performCloudWrite);

export function saveCloudSalonData(userId, salonData, userMode = 'pro') {
  return cloudSaveQueue.save({ userId, salonData, userMode });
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

export async function insertHotRow(table, row, userId) {
  if (!HOT_TABLE_NAMES.includes(table)) throw new Error(`Unknown HOT table ${table}`);
  const record = buildHotInsertRecord(table, row, userId);
  if (!isSupabaseConfigured || !supabase || !userId) {
    enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, { table, row, userId });
    return { queued: true };
  }
  const { data: { session } = {} } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw Object.assign(new Error('Session mismatch'), { code: 'SUPABASE_SESSION_MISMATCH' });
  const { error } = await supabase.from(table).insert(record);
  if (error) {
    enqueueOp(typeof localStorage !== 'undefined' ? localStorage : null, { table, row, userId });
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
