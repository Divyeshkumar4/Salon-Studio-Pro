// Phase 2 pure sync helpers (offline-first, additive, zero JSX math).
// Outbox: durable retry queue persisted in localStorage salon_outbox_v1.
// SyncState: last-write-wins comparison via updated_at ISO strings.
// Conflict: cloud-newer detection + union-merge by id (max updated_at wins).

export const OUTBOX_KEY = 'salon_outbox_v1';
export const LAST_GOOD_KEY = 'salonprice_pro_last_good';
export const LAST_CLOUD_SYNC_KEY = 'salonprice_pro_last_cloud_sync';
export const SYNC_CHANNEL = 'salon-sync';
export const OUTBOX_MAX_RETRIES = 5;
export const OUTBOX_BACKOFF_MS = [1000, 2000, 4000, 8000, 16000];

function safeNow() { try { return Date.now(); } catch { return 0; } }

export function isPhase2HotTablesOn(env) {
  try {
    const e = env || {};
    const v = e.VITE_PHASE2_HOT_TABLES ?? e.PHASE2_HOT_TABLES ?? '';
    return String(v).toLowerCase() === 'on';
  } catch { return false; }
}

export function loadOutbox(storage) {
  try {
    const raw = (storage || localStorage).getItem(OUTBOX_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((o) => o && typeof o === 'object') : [];
  } catch { return []; }
}

export function persistOutbox(storage, ops) {
  try {
    (storage || localStorage).setItem(OUTBOX_KEY, JSON.stringify(Array.isArray(ops) ? ops : []));
    return true;
  } catch { return false; }
}

export function enqueueOp(storage, op) {
  if (!op || typeof op !== 'object') return [];
  const ops = loadOutbox(storage);
  const entry = {
    opId: op.opId || `op-${safeNow()}-${Math.random().toString(36).slice(2, 8)}`,
    table: String(op.table || ''),
    row: op.row && typeof op.row === 'object' ? op.row : {},
    userId: String(op.userId || ''),
    ts: op.ts || new Date().toISOString(),
    retries: 0,
  };
  const deduped = ops.some((o) => o.opId === entry.opId) ? ops : [...ops, entry];
  persistOutbox(storage, deduped);
  return deduped;
}

export function backoffForAttempt(n) {
  const i = Math.max(0, Math.min(OUTBOX_BACKOFF_MS.length - 1, n | 0));
  return OUTBOX_BACKOFF_MS[i];
}

export function isCloudNewer(localUpdatedAt, cloudUpdatedAt) {
  try {
    const l = new Date(localUpdatedAt || 0).getTime();
    const c = new Date(cloudUpdatedAt || 0).getTime();
    if (!Number.isFinite(l) || !Number.isFinite(c)) return false;
    return c > l;
  } catch { return false; }
}

export function unionById(localRows, cloudRows) {
  const map = new Map();
  for (const r of [...(localRows || []), ...(cloudRows || [])]) {
    if (!r || typeof r !== 'object') continue;
    const id = r.id ?? r.billNo ?? r.code ?? JSON.stringify(r).slice(0, 64);
    const prev = map.get(id);
    if (!prev) { map.set(id, r); continue; }
    const pt = new Date(prev.updatedAt || prev.updated_at || prev.ts || 0).getTime();
    const ct = new Date(r.updatedAt || r.updated_at || r.ts || 0).getTime();
    if (Number.isFinite(ct) && (!Number.isFinite(pt) || ct >= pt)) map.set(id, r);
  }
  return [...map.values()];
}

// T-101 single-flight cloud-save sequencer: a coalescing queue in which only
// the NEWEST whole-blob payload is ever written. Contracts pinned by
// src/utils/test-sync.js (S1): performWrite is never called concurrently, an
// older write can never land after a newer one, superseded saves resolve ok
// without writing (the newer whole-blob payload contains their data), and a
// failing write rejects only its own caller while the queue keeps draining.
export function createCloudSaveSequencer(performWrite) {
  if (typeof performWrite !== 'function') {
    throw new TypeError('createCloudSaveSequencer: performWrite must be a function');
  }
  let ticket = 0; // monotonic sequence referee — the last call is the newest payload
  let active = null; // job whose performWrite is in flight
  let pending = null; // single waiting slot: only the newest waiting job survives

  function drain() {
    if (active) return;
    const job = pending;
    if (!job) return;
    pending = null;
    active = job;
    (async () => {
      try {
        const isSuperseded = () => job.ticket !== ticket;
        job.resolve(Boolean(await performWrite(job.args, isSuperseded)));
      } catch (err) {
        job.reject(err);
      } finally {
        active = null;
        drain();
      }
    })();
  }

  return {
    save(args) {
      ticket += 1;
      const job = { ticket, args };
      return new Promise((resolve, reject) => {
        job.resolve = resolve;
        job.reject = reject;
        // Whole-blob transport: any older WAITING job is fully contained in
        // this payload, so it settles ok without ever hitting the network.
        if (pending) pending.resolve(true);
        pending = job;
        drain();
      });
    },
  };
}

// T-102 per-entity LWW merge for cross-tab sync (whole-blob transport).
// Entity arrays merge via unionById (id-keyed, newest edit stamp wins, tie →
// incoming side wins — the last tab to save owns the tie). invoiceSeq and
// schemaVersion take the max (monotonic counters). Every other non-array field
// adopts the incoming value only when it actually differs (last saver wins for
// config objects; concurrent two-tab config edits are Phase 2 conflict-UX
// work). Known limitation: an entity deleted in one tab reappears if another
// tab still holds it (tombstones are Phase 2).
// The result is built from the LOCAL object, so a tab's JSON key order never
// changes across merges — converged states compare string-equal, which is what
// kills re-save/re-broadcast loops. Pure: never mutates inputs; on any
// internal error returns local unchanged.
export function mergeRemoteSalonData(localData, remoteData) {
  const localOk = localData && typeof localData === 'object' && !Array.isArray(localData);
  const remoteOk = remoteData && typeof remoteData === 'object' && !Array.isArray(remoteData);
  if (!localOk) return remoteOk ? remoteData : {};
  if (!remoteOk) return localData;
  try {
    const merged = { ...localData };
    for (const key of new Set([...Object.keys(localData), ...Object.keys(remoteData)])) {
      const l = localData[key];
      const r = remoteData[key];
      if (key === 'invoiceSeq' || key === 'schemaVersion') {
        merged[key] = Math.max(Number(l) || 0, Number(r) || 0);
      } else if (Array.isArray(l) || Array.isArray(r)) {
        merged[key] = unionById(Array.isArray(l) ? l : [], Array.isArray(r) ? r : []);
      } else if (key === 'updatedAt') {
        const lt = new Date(l || 0).getTime();
        const rt = new Date(r || 0).getTime();
        merged[key] = Number.isFinite(rt) && (!Number.isFinite(lt) || rt > lt) ? r : l;
      } else if (r != null && JSON.stringify(r) !== JSON.stringify(l)) {
        merged[key] = r;
      }
      // Remote missing the key (or carrying null/undefined) or an identical
      // value → keep local.
    }
    return merged;
  } catch {
    return localData;
  }
}

export function paginate(rows, page = 1, limit = 50) {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.max(1, Math.min(200, Number(limit) || 50));
  const arr = Array.isArray(rows) ? rows : [];
  const start = (p - 1) * l;
  return { page: p, limit: l, total: arr.length, rows: arr.slice(start, start + l) };
}

export function archiveCandidates(sales, monthsOld = 6, refNow = Date.now()) {
  const cutoff = refNow - monthsOld * 30 * 86400000;
  return (Array.isArray(sales) ? sales : []).filter((s) => {
    try {
      const t = new Date(s?.dateISO || s?.localDate || s?.createdAt || 0).getTime();
      return Number.isFinite(t) && t < cutoff;
    } catch { return false; }
  });
}

// ── T-103: Three-way login hydration & conflict resolver ─────────────────────

const FINGERPRINT_ENTITY_KEYS = [
  'salonInfo', 'capacity', 'expenses', 'staff', 'products', 'services',
  'sales', 'clients', 'appointments', 'membershipPlans', 'clientMemberships',
  'giftCards', 'coupons', 'attendance', 'purchases', 'packagePlans',
  'clientPackages', 'activityLog', 'invoiceSeq',
];

function fnv1aHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Computes a deterministic compact content fingerprint of salon entities
 * (ignoring transient updatedAt clock fields).
 */
export function stableSalonFingerprint(salonData) {
  if (!salonData || typeof salonData !== 'object') return 'empty';
  const picked = {};
  for (const key of FINGERPRINT_ENTITY_KEYS) {
    if (salonData[key] !== undefined) picked[key] = salonData[key];
  }
  try {
    const raw = JSON.stringify(picked);
    return `${raw.length}:${fnv1aHash(raw)}`;
  } catch {
    return 'unserializable';
  }
}

export function loadLastCloudSync(storage, userId = null) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return null;
    const raw = store.getItem(LAST_CLOUD_SYNC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (userId && parsed.userId && parsed.userId !== userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLastCloudSync(storage, meta) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store || !meta || typeof meta !== 'object') return false;
    const record = {
      userId: String(meta.userId || ''),
      updatedAt: String(meta.updatedAt || ''),
      fingerprint: String(meta.fingerprint || ''),
      savedAt: new Date().toISOString(),
    };
    store.setItem(LAST_CLOUD_SYNC_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function clearLastCloudSync(storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return false;
    store.removeItem(LAST_CLOUD_SYNC_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Pure three-way login hydration decision (T-103):
 * Compares local device data, the last synced anchor on this device, and the
 * incoming cloud record so offline local edits are never silently overwritten.
 * @returns {{ action: 'push-local' | 'in-sync' | 'accept-cloud' | 'conflict', reason: string, localFingerprint: string, cloudFingerprint: string }}
 */
export function resolveHydration({ localData, defaultData = null, lastSync = null, cloudRecord = null } = {}) {
  const localFp = stableSalonFingerprint(localData);
  const cloudData = cloudRecord?.salonData || null;
  if (!cloudData || typeof cloudData !== 'object') {
    return { action: 'push-local', reason: 'no-cloud-record', localFingerprint: localFp, cloudFingerprint: '' };
  }
  const cloudFp = stableSalonFingerprint(cloudData);
  if (localFp === cloudFp) {
    return { action: 'in-sync', reason: 'identical-content', localFingerprint: localFp, cloudFingerprint: cloudFp };
  }

  const defaultFp = defaultData ? stableSalonFingerprint(defaultData) : null;
  const localMatchesDefault = Boolean(defaultFp && localFp === defaultFp);
  if (localMatchesDefault) {
    return { action: 'accept-cloud', reason: 'fresh-local-install', localFingerprint: localFp, cloudFingerprint: cloudFp };
  }

  if (lastSync && typeof lastSync === 'object' && lastSync.fingerprint) {
    const localEdited = localFp !== lastSync.fingerprint;
    const cloudEdited = cloudFp !== lastSync.fingerprint
      || (cloudRecord.updatedAt && lastSync.updatedAt && isCloudNewer(lastSync.updatedAt, cloudRecord.updatedAt));
    if (!localEdited && cloudEdited) {
      return { action: 'accept-cloud', reason: 'only-cloud-changed', localFingerprint: localFp, cloudFingerprint: cloudFp };
    }
    if (localEdited && !cloudEdited) {
      return { action: 'push-local', reason: 'only-local-changed', localFingerprint: localFp, cloudFingerprint: cloudFp };
    }
    return { action: 'conflict', reason: 'both-sides-edited', localFingerprint: localFp, cloudFingerprint: cloudFp };
  }

  // First login on a device that already has custom offline local data while cloud also has data.
  return { action: 'conflict', reason: 'unanchored-divergence', localFingerprint: localFp, cloudFingerprint: cloudFp };
}

// ── T-402: Outbox drain with exponential backoff & dead-letter cap ───────────

/**
 * Drains eligible queued operations from salon_outbox_v1 using an async sender.
 * Respects per-op backoff windows and promotes ops reaching OUTBOX_MAX_RETRIES
 * to deadLetter rather than retrying endlessly or dropping silently.
 */
export async function drainOutbox(storage, sender, options = {}) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const now = Number.isFinite(Number(options.now)) ? Number(options.now) : safeNow();
  const maxRetries = Math.max(1, Number(options.maxRetries) || OUTBOX_MAX_RETRIES);
  const ops = loadOutbox(store);
  if (!ops.length) {
    return { sent: 0, retried: 0, deadLettered: 0, skipped: 0, remaining: 0 };
  }
  if (typeof sender !== 'function') {
    return { sent: 0, retried: 0, deadLettered: 0, skipped: ops.length, remaining: ops.length };
  }

  const seenOpIds = new Set();
  const nextOps = [];
  let sent = 0;
  let retried = 0;
  let deadLettered = 0;
  let skipped = 0;
  let abortNetwork = false;

  for (const op of ops) {
    if (!op || typeof op !== 'object') continue;
    const opId = op.opId || '';
    if (opId && seenOpIds.has(opId)) continue;
    if (opId) seenOpIds.add(opId);

    const attempts = Number(op.retries) || 0;
    if (op.deadLetter || attempts >= maxRetries) {
      nextOps.push({ ...op, deadLetter: true });
      skipped += 1;
      continue;
    }
    if (abortNetwork || (Number.isFinite(Number(op.nextAttemptAt)) && Number(op.nextAttemptAt) > now)) {
      nextOps.push(op);
      skipped += 1;
      continue;
    }

    try {
      await sender(op);
      sent += 1;
    } catch (err) {
      const nextRetries = attempts + 1;
      const isDead = nextRetries >= maxRetries;
      if (isDead) deadLettered += 1;
      else retried += 1;
      nextOps.push({
        ...op,
        retries: nextRetries,
        deadLetter: isDead,
        lastError: String(err?.message || err || 'sync error').slice(0, 200),
        nextAttemptAt: isDead ? null : now + backoffForAttempt(nextRetries - 1),
      });
      if (options.stopOnError !== false) {
        abortNetwork = true;
      }
    }
  }

  persistOutbox(store, nextOps);
  return { sent, retried, deadLettered, skipped, remaining: nextOps.length };
}
