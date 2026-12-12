// Phase 2 pure sync helpers (offline-first, additive, zero JSX math).
// Outbox: durable retry queue persisted in localStorage salon_outbox_v1.
// SyncState: last-write-wins comparison via updated_at ISO strings.
// Conflict: cloud-newer detection + union-merge by id (max updated_at wins).
import { jsonParseSecure } from './security.js';
import { localDayKey } from './calendar.js';
import { isProvisionalBill } from './invoiceNumbers.js';

export const OUTBOX_KEY = 'salon_outbox_v1';
export const LAST_GOOD_KEY = 'salonprice_pro_last_good';
export const IMPORT_UNDO_KEY = 'salonprice_pro_import_undo';
export const LAST_CLOUD_SYNC_KEY = 'salonprice_pro_last_cloud_sync';
export const SYNC_CHANNEL = 'salon-sync';
export const OUTBOX_MAX_RETRIES = 5;
export const OUTBOX_BACKOFF_MS = [1000, 2000, 4000, 8000, 16000];
export const TOMBSTONE_RETENTION_DAYS = 90;
export const TOMBSTONE_RETENTION_MS = TOMBSTONE_RETENTION_DAYS * 86400000;

const POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONFIG_OBJECT_KEYS = new Set(['salonInfo', 'capacity']);

function safeNow() { try { return Date.now(); } catch { return 0; } }

function parseFiniteStampMs(val) {
  if (val === null || val === undefined || val === '') return Number.NaN;
  if (typeof val === 'number') return Number.isFinite(val) ? val : Number.NaN;
  if (typeof val === 'object') {
    const nested = val.deletedAt ?? val.updatedAt ?? val.updated_at ?? val.ts ?? '';
    return parseFiniteStampMs(nested);
  }
  const t = Date.parse(String(val));
  return Number.isFinite(t) ? t : Number.NaN;
}

function entityEditMs(row) {
  if (!row || typeof row !== 'object') return 0;
  const raw = row.updatedAt ?? row.updated_at ?? row.ts;
  const parsed = parseFiniteStampMs(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function deepValEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (a === undefined || b === undefined) return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

// Stamp only the rows and settings touched by a local user action. Incoming
// sync snapshots keep their original stamps, even when they arrive much later.
export function stampLocalSalonChanges(previous, next, now, deviceId) {
  if (previous === next) return previous;
  const result = { ...next };
  const tombstones = previous.tombstones === next.tombstones
    ? previous.tombstones : mergeTombstones(previous.tombstones, next.tombstones);
  const removed = Object.create(null);
  const stampAfter = (...seen) => new Date(Math.max(now, ...seen.map(ms => Number.isFinite(ms) ? ms + 1 : 0))).toISOString();
  const rowKey = row => row?.id ?? row?.billNo ?? row?.code;

  for (const key of Object.keys(next)) {
    const rows = next[key];
    if (!Array.isArray(rows) || rows === previous[key] || POISON_KEYS.has(key)) continue;
    const old = new Map((previous[key] || []).map(row => [rowKey(row), row]));
    const bucket = tombstones?.[key];
    result[key] = rows.map(row => {
      const id = rowKey(row);
      const prior = old.get(id);
      old.delete(id);
      if (id == null || POISON_KEYS.has(String(id))) return row;
      const deletion = parseFiniteStampMs(bucket?.[id]);
      if (deepValEqual(prior, row) && !(entityEditMs(row) <= deletion)) return row;
      return { ...row, updatedAt: stampAfter(entityEditMs(prior), entityEditMs(row), deletion), deviceId };
    });
    for (const [id, row] of old) {
      if (id == null || POISON_KEYS.has(String(id))) continue;
      removed[key] ??= Object.create(null);
      removed[key][id] = stampAfter(entityEditMs(row), parseFiniteStampMs(bucket?.[id]));
    }
  }
  if (Object.keys(removed).length) result.tombstones = mergeTombstones(tombstones, removed);
  else if (tombstones && Object.keys(tombstones).length) result.tombstones = tombstones;

  for (const section of CONFIG_OBJECT_KEYS) {
    if (!next[section] || next[section] === previous[section]) continue;
    const stamps = { ...next.configStamps?.[section] };
    for (const field of Object.keys(next[section])) {
      if (POISON_KEYS.has(field)) continue;
      const priorStamp = parseFiniteStampMs(previous.configStamps?.[section]?.[field]);
      const incomingStamp = parseFiniteStampMs(stamps[field]);
      if (!deepValEqual(previous[section]?.[field], next[section][field])) {
        stamps[field] = stampAfter(priorStamp, incomingStamp);
      } else if (Number.isFinite(priorStamp) && !(incomingStamp >= priorStamp)) {
        stamps[field] = new Date(priorStamp).toISOString();
      }
    }
    if (Object.keys(stamps).length) result.configStamps = { ...result.configStamps, [section]: stamps };
  }
  return result;
}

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
    if (Number.isFinite(ct)) {
      if (!Number.isFinite(pt) || ct > pt) {
        map.set(id, r);
      } else if (ct === pt) {
        // Multi-device commutative tie-break when both carry deviceId; legacy
        // payloads without deviceId preserve S3.3 incoming-wins rule.
        if (prev.deviceId && r.deviceId) {
          if (String(r.deviceId) >= String(prev.deviceId)) map.set(id, r);
        } else {
          map.set(id, r);
        }
      }
    }
    // Finalization is independent of edits like accepting payment in another tab.
    const winner = map.get(id);
    const other = winner === r ? prev : r;
    if (isProvisionalBill(winner) && winner.billNo === other.provisionalBillNo &&
        /^INV-\d+$/.test(other.billNo) && winner.invoiceSalonId === other.invoiceSalonId) {
      map.set(id, { ...winner, billNo: other.billNo, provisionalBillNo: winner.billNo });
    }
  }
  return [...map.values()];
}

/**
 * Pure deletion tombstone recorder (T-602).
 * Stores monotonic ISO timestamps in `{ [collectionKey]: { [entityId]: iso } }`
 * and ignores prototype-pollution keys or older timestamps.
 */
export function recordTombstone(tombstones, collectionKey, entityId, deletedAt) {
  const col = typeof collectionKey === 'string' ? collectionKey.trim() : '';
  const id = entityId === null || entityId === undefined ? '' : String(entityId).trim();
  const base = {};
  if (tombstones && typeof tombstones === 'object' && !Array.isArray(tombstones)) {
    for (const k of Object.keys(tombstones)) {
      if (POISON_KEYS.has(k)) continue;
      const bucket = tombstones[k];
      if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) {
        const cleanBucket = {};
        for (const eid of Object.keys(bucket)) {
          if (POISON_KEYS.has(eid)) continue;
          const ms = parseFiniteStampMs(bucket[eid]);
          if (Number.isFinite(ms)) cleanBucket[eid] = new Date(ms).toISOString();
        }
        if (Object.keys(cleanBucket).length > 0) base[k] = cleanBucket;
      }
    }
  }
  if (!col || !id || POISON_KEYS.has(col) || POISON_KEYS.has(id)) return base;

  const nextMs = deletedAt === undefined ? safeNow() : parseFiniteStampMs(deletedAt);
  if (!Number.isFinite(nextMs)) return base;

  const existingBucket = base[col] || {};
  const prevMs = parseFiniteStampMs(existingBucket[id]);
  const winMs = Number.isFinite(prevMs) && prevMs >= nextMs ? prevMs : nextMs;
  base[col] = { ...existingBucket, [id]: new Date(winMs).toISOString() };
  return base;
}

/**
 * Removes tombstones older than the retention window (default 90 days) without
 * mutating the caller's object (T-602).
 */
export function pruneTombstones(tombstones, options = {}) {
  if (!tombstones || typeof tombstones !== 'object' || Array.isArray(tombstones)) return {};
  const nowMs = Number.isFinite(Number(options.now)) ? Number(options.now) : safeNow();
  const retentionMs = Number.isFinite(Number(options.retentionMs))
    ? Math.max(0, Number(options.retentionMs))
    : TOMBSTONE_RETENTION_MS;
  const cutoffMs = nowMs - retentionMs;

  const out = {};
  for (const col of Object.keys(tombstones)) {
    if (POISON_KEYS.has(col)) continue;
    const bucket = tombstones[col];
    if (!bucket || typeof bucket !== 'object' || Array.isArray(bucket)) continue;
    const kept = {};
    for (const id of Object.keys(bucket)) {
      if (POISON_KEYS.has(id)) continue;
      const ms = parseFiniteStampMs(bucket[id]);
      if (Number.isFinite(ms) && ms >= cutoffMs) {
        kept[id] = new Date(ms).toISOString();
      }
    }
    if (Object.keys(kept).length > 0) out[col] = kept;
  }
  return out;
}

/**
 * Pure commutative union of two tombstone maps (newest deletion timestamp wins).
 */
export function mergeTombstones(localTombstones, remoteTombstones) {
  const out = {};
  const sources = [localTombstones, remoteTombstones];
  for (const src of sources) {
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    for (const col of Object.keys(src)) {
      if (POISON_KEYS.has(col)) continue;
      const bucket = src[col];
      if (!bucket || typeof bucket !== 'object' || Array.isArray(bucket)) continue;
      if (!out[col]) out[col] = {};
      for (const id of Object.keys(bucket)) {
        if (POISON_KEYS.has(id)) continue;
        const ms = parseFiniteStampMs(bucket[id]);
        if (!Number.isFinite(ms)) continue;
        const prevMs = parseFiniteStampMs(out[col][id]);
        if (!Number.isFinite(prevMs) || ms > prevMs) {
          out[col][id] = new Date(ms).toISOString();
        }
      }
      if (Object.keys(out[col]).length === 0) delete out[col];
    }
  }
  return out;
}

/**
 * Field-level merge for scalar configuration objects (`salonInfo`, `capacity`) (T-602).
 * Keeps uncontested changes from both devices and returns explicit `conflicts`
 * when both devices edited the same setting concurrently.
 */
export function mergeConfigObjects(localConfig, remoteConfig, options = {}) {
  const lOk = localConfig && typeof localConfig === 'object' && !Array.isArray(localConfig);
  const rOk = remoteConfig && typeof remoteConfig === 'object' && !Array.isArray(remoteConfig);
  const localObj = lOk ? localConfig : {};
  const remoteObj = rOk ? remoteConfig : {};
  const localStamps = (options.localFieldStamps && typeof options.localFieldStamps === 'object') ? options.localFieldStamps : {};
  const remoteStamps = (options.remoteFieldStamps && typeof options.remoteFieldStamps === 'object') ? options.remoteFieldStamps : {};
  const baseObj = (options.baseConfig && typeof options.baseConfig === 'object' && !Array.isArray(options.baseConfig))
    ? options.baseConfig
    : null;

  if (!rOk) return { merged: localObj, fieldStamps: { ...localStamps }, conflicts: [] };
  if (!lOk) return { merged: remoteObj, fieldStamps: { ...remoteStamps }, conflicts: [] };

  const merged = { ...localObj };
  const fieldStamps = {};
  const conflicts = [];

  for (const key of new Set([...Object.keys(localObj), ...Object.keys(remoteObj)])) {
    if (POISON_KEYS.has(key)) continue;
    const lv = localObj[key];
    const rv = remoteObj[key];
    const lMs = parseFiniteStampMs(localStamps[key]);
    const rMs = parseFiniteStampMs(remoteStamps[key]);

    if (deepValEqual(lv, rv)) {
      merged[key] = lv !== undefined ? lv : rv;
      const maxMs = Math.max(Number.isFinite(lMs) ? lMs : -1, Number.isFinite(rMs) ? rMs : -1);
      if (maxMs >= 0) fieldStamps[key] = new Date(maxMs).toISOString();
      continue;
    }

    if (baseObj) {
      const bv = baseObj[key];
      const lChanged = !deepValEqual(lv, bv);
      const rChanged = !deepValEqual(rv, bv);
      if (lChanged && !rChanged) {
        if (lv === undefined) delete merged[key];
        else merged[key] = lv;
        if (Number.isFinite(lMs)) fieldStamps[key] = new Date(lMs).toISOString();
        continue;
      }
      if (!lChanged && rChanged) {
        if (rv === undefined) delete merged[key];
        else merged[key] = rv;
        if (Number.isFinite(rMs)) fieldStamps[key] = new Date(rMs).toISOString();
        continue;
      }
      if (lChanged && rChanged) {
        const pickLocal = Number.isFinite(lMs) && (!Number.isFinite(rMs) || lMs > rMs);
        const winnerVal = pickLocal ? lv : rv;
        const winMs = pickLocal ? lMs : rMs;
        if (winnerVal === undefined) delete merged[key];
        else merged[key] = winnerVal;
        if (Number.isFinite(winMs)) fieldStamps[key] = new Date(winMs).toISOString();
        conflicts.push({
          section: String(options.section || ''),
          key,
          baseValue: bv,
          localValue: lv,
          remoteValue: rv,
          localUpdatedAt: Number.isFinite(lMs) ? new Date(lMs).toISOString() : '',
          remoteUpdatedAt: Number.isFinite(rMs) ? new Date(rMs).toISOString() : '',
        });
        continue;
      }
    }

    // No base ancestor: resolve per-field using timestamps when present,
    // falling back to remote-wins for un-stamped legacy fields (S3.5 compat).
    if (Number.isFinite(lMs) && Number.isFinite(rMs)) {
      if (lMs > rMs) {
        merged[key] = lv;
        fieldStamps[key] = new Date(lMs).toISOString();
      } else if (rMs > lMs) {
        merged[key] = rv;
        fieldStamps[key] = new Date(rMs).toISOString();
      } else {
        // Simultaneous edits of one field need the same answer in both tabs.
        merged[key] = (JSON.stringify(lv) ?? '') > (JSON.stringify(rv) ?? '') ? lv : rv;
        fieldStamps[key] = new Date(rMs).toISOString();
        conflicts.push({
          section: String(options.section || ''),
          key,
          baseValue: undefined,
          localValue: lv,
          remoteValue: rv,
          localUpdatedAt: new Date(lMs).toISOString(),
          remoteUpdatedAt: new Date(rMs).toISOString(),
        });
      }
    } else if (Number.isFinite(lMs) && !Number.isFinite(rMs)) {
      merged[key] = lv;
      fieldStamps[key] = new Date(lMs).toISOString();
    } else if (Number.isFinite(rMs) && !Number.isFinite(lMs)) {
      merged[key] = rv;
      fieldStamps[key] = new Date(rMs).toISOString();
    } else if (rv !== undefined) {
      merged[key] = rv;
    }
  }

  return {
    merged: deepValEqual(merged, localObj) ? localConfig : merged,
    fieldStamps,
    conflicts,
  };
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
// config objects on legacy saves). Current saves carry per-field config stamps
// and deletion markers so an old tab cannot reintroduce a removed row.
// The result is built from the LOCAL object, so a tab's JSON key order never
// changes across merges — converged states compare string-equal, which is what
// kills re-save/re-broadcast loops. Pure: never mutates inputs; on any
// internal error returns local unchanged.
export function mergeRemoteSalonData(localData, remoteData, options = {}) {
  const localOk = localData && typeof localData === 'object' && !Array.isArray(localData);
  const remoteOk = remoteData && typeof remoteData === 'object' && !Array.isArray(remoteData);
  if (!localOk) return remoteOk ? remoteData : {};
  if (!remoteOk) return localData;
  try {
    const hasTombstones = Boolean(
      (localData.tombstones && typeof localData.tombstones === 'object' && !Array.isArray(localData.tombstones)) ||
      (remoteData.tombstones && typeof remoteData.tombstones === 'object' && !Array.isArray(remoteData.tombstones))
    );
    const mergedTombstones = hasTombstones ? mergeTombstones(localData.tombstones, remoteData.tombstones) : null;

    const hasConfigStamps = Boolean(
      (localData.configStamps && typeof localData.configStamps === 'object' && !Array.isArray(localData.configStamps)) ||
      (remoteData.configStamps && typeof remoteData.configStamps === 'object' && !Array.isArray(remoteData.configStamps))
    );
    const mergedConfigStamps = hasConfigStamps ? {} : null;

    const merged = { ...localData };
    for (const key of new Set([...Object.keys(localData), ...Object.keys(remoteData)])) {
      if (POISON_KEYS.has(key)) continue;
      if (key === 'tombstones' || key === 'configStamps') continue;
      const l = localData[key];
      const r = remoteData[key];
      if (key === 'invoiceSeq' || key === 'schemaVersion') {
        merged[key] = Math.max(Number(l) || 0, Number(r) || 0);
      } else if (Array.isArray(l) || Array.isArray(r)) {
        const combined = unionById(Array.isArray(l) ? l : [], Array.isArray(r) ? r : []);
        const tombBucket = mergedTombstones?.[key];
        if (tombBucket) {
          merged[key] = combined.filter((item) => {
            const id = item?.id ?? item?.billNo ?? item?.code;
            if (id === null || id === undefined) return true;
            const tombMs = parseFiniteStampMs(tombBucket[String(id)]);
            if (!Number.isFinite(tombMs)) return true;
            // Re-creation with strictly newer edit timestamp beats the tombstone;
            // otherwise deletion wins and prevents offline resurrection.
            return entityEditMs(item) > tombMs;
          });
        } else {
          merged[key] = combined;
        }
      } else if (key === 'updatedAt') {
        const lt = new Date(l || 0).getTime();
        const rt = new Date(r || 0).getTime();
        merged[key] = Number.isFinite(rt) && (!Number.isFinite(lt) || rt > lt) ? r : l;
      } else if (
        CONFIG_OBJECT_KEYS.has(key) &&
        l && r && typeof l === 'object' && typeof r === 'object' &&
        !Array.isArray(l) && !Array.isArray(r) &&
        (hasConfigStamps || options?.baseData?.[key])
      ) {
        const res = mergeConfigObjects(l, r, {
          section: key,
          baseConfig: options?.baseData?.[key],
          localFieldStamps: localData?.configStamps?.[key],
          remoteFieldStamps: remoteData?.configStamps?.[key],
        });
        merged[key] = res.merged;
        if (mergedConfigStamps && Object.keys(res.fieldStamps).length > 0) {
          mergedConfigStamps[key] = res.fieldStamps;
        }
        if (Array.isArray(options?.conflictsOut) && res.conflicts.length > 0) {
          options.conflictsOut.push(...res.conflicts);
        }
      } else if (r != null && JSON.stringify(r) !== JSON.stringify(l)) {
        merged[key] = r;
      }
      // Remote missing the key (or carrying null/undefined) or an identical
      // value → keep local.
    }
    if (hasTombstones) {
      merged.tombstones = mergedTombstones;
    }
    if (hasConfigStamps) {
      merged.configStamps = mergedConfigStamps;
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
  const cutoff = new Date(refNow);
  const originalDay = cutoff.getDate();
  cutoff.setDate(1);
  cutoff.setMonth(cutoff.getMonth() - Math.max(1, Math.floor(monthsOld) || 6));
  const lastDay = new Date(cutoff.getFullYear(), cutoff.getMonth() + 1, 0).getDate();
  cutoff.setDate(Math.min(originalDay, lastDay));
  const cutoffDay = localDayKey(cutoff);
  return (Array.isArray(sales) ? sales : []).filter((s) => {
    try {
      if (isProvisionalBill(s) || String(s?.paymentMode).trim().toLowerCase() === 'pending') return false;
      const raw = s?.localDate || s?.dateISO || s?.createdAt;
      const day = raw && localDayKey(raw);
      const payment = s?.paymentReceivedDate || s?.paymentReceivedAt;
      if (payment && (!Number.isFinite(Date.parse(payment)) || localDayKey(payment) >= cutoffDay)) return false;
      return Boolean(day && day < cutoffDay && Number.isFinite(Date.parse(raw)));
    } catch { return false; }
  });
}

// ── T-103: Three-way login hydration & conflict resolver ─────────────────────

const FINGERPRINT_ENTITY_KEYS = [
  'salonInfo', 'capacity', 'expenses', 'staff', 'products', 'services',
  'sales', 'clients', 'appointments', 'membershipPlans', 'clientMemberships',
  'giftCards', 'coupons', 'attendance', 'payouts', 'purchases', 'packagePlans',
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
function fingerprint(salonData, legacy = false) {
  if (!salonData || typeof salonData !== 'object') return 'empty';
  const picked = {};
  const keys = legacy ? FINGERPRINT_ENTITY_KEYS : Object.keys(salonData).filter((key) => !['updatedAt', 'updated_at', 'schemaVersion'].includes(key));
  for (const key of keys) {
    if (salonData[key] !== undefined) picked[key] = salonData[key];
  }
  try {
    const raw = JSON.stringify(picked, legacy ? undefined : (_key, value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
      return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]));
    });
    return `${legacy ? '' : 'v2:'}${raw.length}:${fnv1aHash(raw)}`;
  } catch {
    return 'unserializable';
  }
}

export function stableSalonFingerprint(salonData) {
  return fingerprint(salonData);
}

function matchesAnchor(data, current, anchor) {
  if (current === anchor) return true;
  // A legacy anchor has no information about new fields such as deletion markers.
  if (anchor.startsWith('v2:') || Object.keys(data).some((key) =>
    !FINGERPRINT_ENTITY_KEYS.includes(key) && !['schemaVersion', 'updatedAt', 'updated_at'].includes(key))) return false;
  return fingerprint(data, true) === anchor;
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
  if (localMatchesDefault && !lastSync?.fingerprint) {
    return { action: 'accept-cloud', reason: 'fresh-local-install', localFingerprint: localFp, cloudFingerprint: cloudFp };
  }

  if (typeof lastSync?.fingerprint === 'string' && lastSync.fingerprint) {
    const localEdited = !matchesAnchor(localData, localFp, lastSync.fingerprint);
    const cloudEdited = !matchesAnchor(cloudData, cloudFp, lastSync.fingerprint)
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
const activeDrains = new WeakMap();

export async function drainOutbox(storage, sender, options = {}) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return { sent: 0, retried: 0, deadLettered: 0, skipped: 0, remaining: 0 };
  const run = () => drainStoredOps(store, sender, options);
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(OUTBOX_KEY, run);
  }
  const previous = activeDrains.get(store) || Promise.resolve();
  const pending = previous.catch(() => {}).then(run);
  activeDrains.set(store, pending);
  try { return await pending; }
  finally { if (activeDrains.get(store) === pending) activeDrains.delete(store); }
}

async function drainStoredOps(store, sender, options) {
  const now = Number.isFinite(Number(options.now)) ? Number(options.now) : safeNow();
  const maxRetries = Math.max(1, Number(options.maxRetries) || OUTBOX_MAX_RETRIES);
  const ops = loadOutbox(store).filter((op) => !options.userId || op.userId === options.userId);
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

  // Merge just this batch's outcomes into the latest queue. An edit may have
  // enqueued another operation (or reset a failed one) during the network wait.
  const originals = new Map(ops.map((op) => [op.opId, op]));
  const retries = new Map(nextOps.map((op) => [op.opId, op]));
  const remaining = loadOutbox(store).flatMap((op) => {
    const original = originals.get(op.opId);
    if (!original || !deepValEqual(original, op)) return [op];
    return retries.has(op.opId) ? [retries.get(op.opId)] : [];
  });
  if (!persistOutbox(store, remaining)) throw new Error('Device storage could not save the offline queue.');
  return { sent, retried, deadLettered, skipped, remaining: remaining.length };
}

/**
 * Summarizes queued & dead-lettered outbox operations for Settings / Backup UI (T-402).
 */
export function getOutboxSummary(storage, userId) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return { total: 0, pending: 0, deadLetter: 0, lastError: '', items: [] };
  const ops = loadOutbox(store).filter((op) => !userId || op.userId === userId);
  const dead = ops.filter((o) => o?.deadLetter || (Number(o?.retries) || 0) >= OUTBOX_MAX_RETRIES);
  const pending = ops.length - dead.length;
  const lastError = String((dead[dead.length - 1] || ops[ops.length - 1])?.lastError || '');
  return { total: ops.length, pending, deadLetter: dead.length, lastError, items: ops };
}

/**
 * Removes dead-lettered operations after the user acknowledges or clears them (T-402).
 */
export function clearDeadLetterOps(storage, userId) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return 0;
  const ops = loadOutbox(store);
  const kept = ops.filter((o) => (userId && userId !== o.userId) || (!o?.deadLetter && (Number(o?.retries) || 0) < OUTBOX_MAX_RETRIES));
  persistOutbox(store, kept);
  return kept.length;
}

/**
 * Drops superseded whole-blob retry markers once a fresh saveCloudSalonData succeeds (T-402).
 */
export function clearPendingWholeBlobOps(storage, userId) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return 0;
  const ops = loadOutbox(store);
  const kept = ops.filter((o) => o?.table !== 'user_salons' || (userId && o.userId !== userId));
  if (kept.length !== ops.length) persistOutbox(store, kept);
  return kept.length;
}

/**
 * Re-arms dead-lettered operations for another immediate retry pass (T-402).
 */
export function retryDeadLetterOps(storage, userId) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return 0;
  const ops = loadOutbox(store);
  const reset = ops.map((o) => userId && o.userId !== userId ? o : { ...o, deadLetter: false, retries: 0, nextAttemptAt: 0 });
  persistOutbox(store, reset);
  return reset.length;
}

// ── T-104 & T-106: Quarantine & pre-import undo snapshot seam ─────────────────

function resolveStorage(storage) {
  try { return storage || (typeof localStorage !== 'undefined' ? localStorage : null); }
  catch { return null; }
}

function unwrapSalonEnvelope(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const candidate =
    parsed.salonData && typeof parsed.salonData === 'object' && !Array.isArray(parsed.salonData)
      ? parsed.salonData
      : parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)
      ? parsed.data
      : parsed;
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
  const hasKnownShape =
    Array.isArray(candidate.services) ||
    Array.isArray(candidate.products) ||
    Array.isArray(candidate.expenses) ||
    Array.isArray(candidate.sales) ||
    (candidate.salonInfo && typeof candidate.salonInfo === 'object');
  if (!hasKnownShape) return null;
  return {
    salonData: candidate,
    quarantinedAt: typeof parsed.quarantinedAt === 'string'
      ? parsed.quarantinedAt
      : typeof parsed.savedAt === 'string'
      ? parsed.savedAt
      : '',
  };
}

function readSnapshotSlot(storage, key, errorCode) {
  const store = resolveStorage(storage);
  if (!store) return { status: 'empty', salonData: null, quarantinedAt: '' };
  let raw = null;
  try {
    raw = store.getItem(key);
  } catch {
    return { status: 'empty', salonData: null, quarantinedAt: '' };
  }
  if (!raw) return { status: 'empty', salonData: null, quarantinedAt: '' };
  const parsed = jsonParseSecure(raw);
  const unwrapped = unwrapSalonEnvelope(parsed);
  if (!unwrapped) {
    return {
      status: 'corrupt',
      error: errorCode,
      salonData: null,
      quarantinedAt: '',
    };
  }
  return {
    status: 'ok',
    salonData: unwrapped.salonData,
    quarantinedAt: unwrapped.quarantinedAt,
  };
}

/**
 * Reads and unwraps LAST_GOOD_KEY safely, distinguishing empty vs corrupt payloads (T-104).
 */
export function readLastGoodSnapshot(storage) {
  return readSnapshotSlot(storage, LAST_GOOD_KEY, 'QUARANTINE_CORRUPT');
}

/**
 * Persists a safety copy of salonData to LAST_GOOD_KEY (T-104).
 */
export function saveLastGoodSnapshot(storage, salonData, meta = {}) {
  const store = resolveStorage(storage);
  if (!store || !salonData || typeof salonData !== 'object') return false;
  try {
    store.setItem(
      LAST_GOOD_KEY,
      JSON.stringify({
        salonData,
        quarantinedAt: meta.quarantinedAt || new Date().toISOString(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely restores the quarantined snapshot while backing up currentSalonData
 * into LAST_GOOD_KEY BEFORE returning so recovery is always reversible (T-104).
 */
export function restoreLastGoodSnapshot(storage, currentSalonData, mergeFn) {
  const snap = readLastGoodSnapshot(storage);
  if (snap.status === 'empty') {
    const err = new Error('No saved recovery snapshot is stored on this device.');
    err.code = 'QUARANTINE_EMPTY';
    throw err;
  }
  if (snap.status === 'corrupt' || !snap.salonData) {
    const err = new Error('Saved recovery snapshot is corrupted and was rejected to protect current data.');
    err.code = 'QUARANTINE_CORRUPT';
    throw err;
  }
  const merged = typeof mergeFn === 'function' ? mergeFn(snap.salonData) : snap.salonData;
  if (currentSalonData && !saveLastGoodSnapshot(storage, currentSalonData)) {
    throw new Error('The recovery copy could not be saved. Free space on this device and try again.');
  }
  return { salonData: merged, quarantinedAt: snap.quarantinedAt };
}

/**
 * Saves a dedicated pre-import undo snapshot to IMPORT_UNDO_KEY and refreshes LAST_GOOD_KEY (T-106).
 */
export function writeImportUndoSnapshot(storage, salonData) {
  const store = resolveStorage(storage);
  if (!store || !salonData || typeof salonData !== 'object') return false;
  const savedAt = new Date().toISOString();
  try {
    const previousUndo = store.getItem(IMPORT_UNDO_KEY);
    store.setItem(IMPORT_UNDO_KEY, JSON.stringify({ salonData, savedAt }));
    if (saveLastGoodSnapshot(store, salonData, { quarantinedAt: savedAt })) return true;
    // The two slots are one promise to the owner. Keep the previous undo if the second write fails.
    if (previousUndo === null) store.removeItem(IMPORT_UNDO_KEY);
    else store.setItem(IMPORT_UNDO_KEY, previousUndo);
    return false;
  } catch {
    return false;
  }
}

export function readImportUndoSnapshot(storage) {
  return readSnapshotSlot(storage, IMPORT_UNDO_KEY, 'IMPORT_UNDO_CORRUPT');
}

export function restoreImportUndoSnapshot(storage, mergeFn) {
  const snap = readImportUndoSnapshot(storage);
  if (snap.status === 'empty') {
    const err = new Error('No pre-import undo snapshot found.');
    err.code = 'IMPORT_UNDO_EMPTY';
    throw err;
  }
  if (snap.status === 'corrupt' || !snap.salonData) {
    const err = new Error('Pre-import undo snapshot is corrupted and was rejected.');
    err.code = 'IMPORT_UNDO_CORRUPT';
    throw err;
  }
  const merged = typeof mergeFn === 'function' ? mergeFn(snap.salonData) : snap.salonData;
  return { salonData: merged, savedAt: snap.quarantinedAt };
}

