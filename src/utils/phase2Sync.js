// Phase 2 pure sync helpers (offline-first, additive, zero JSX math).
// Outbox: durable retry queue persisted in localStorage salon_outbox_v1.
// SyncState: last-write-wins comparison via updated_at ISO strings.
// Conflict: cloud-newer detection + union-merge by id (max updated_at wins).

export const OUTBOX_KEY = 'salon_outbox_v1';
export const LAST_GOOD_KEY = 'salonprice_pro_last_good';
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
