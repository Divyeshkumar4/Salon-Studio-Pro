import { defaultSalonData } from '../data/defaultSalonData.js';
import { jsonParseSecure, sanitizeObjectTree } from './security.js';

export const STORAGE_KEY = 'salonprice_pro_data_v1';
export const SALON_DATA_SCHEMA_VERSION = 3;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024; // 20MB DoS guard for corrupt/huge imports
export const MAX_STOCK_QTY = 1000000;
export const MAX_ARRAY_LENGTHS = { services: 5000, products: 2000, expenses: 2000, staff: 500, sales: 20000, clients: 10000, appointments: 10000, membershipPlans: 500, clientMemberships: 10000, giftCards: 10000, coupons: 1000, attendance: 20000, payouts: 10000, purchases: 20000, packagePlans: 500, clientPackages: 10000, activityLog: 5000 };

/**
 * Bounds physical inventory stock quantities to [0, MAX_STOCK_QTY] (T-111).
 */
export function clampStockQty(qty) {
  const n = Number(qty);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(MAX_STOCK_QTY, Math.round(n * 100) / 100));
}

/**
 * Deep-clones JSON-serializable data without sharing references with
 * defaultSalonData. Uses structuredClone when available, JSON fallback otherwise.
 * This prevents one user's edits from ever mutating the canonical service default.
 */
export function deepCloneSalonValue(value, fallback) {
  try {
    if (typeof structuredClone === 'function') return structuredClone(value);
  } catch {}
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return fallback;
  }
}

function cloneArrayOrDefault(sourceArr, defaultArr) {
  // T-105: an intentional empty array `[]` (e.g. after "Start Blank Menu" or
  // deleting the last item) stays empty instead of resurrecting starter rows.
  // Only missing or non-array fields fall back to defaultArr.
  if (!Array.isArray(sourceArr)) return deepCloneSalonValue(defaultArr, []);
  const clean = sourceArr.filter((item) => item && typeof item === 'object');
  return deepCloneSalonValue(clean, []);
}

function cleanObjectArray(arr) {
  return Array.isArray(arr)
    ? deepCloneSalonValue(arr.filter((item) => item && typeof item === 'object'), [])
    : [];
}

/**
 * Truncates oversized entity arrays from remote/untrusted payloads to
 * MAX_ARRAY_LENGTHS (T-111) and returns both the capped tree and any warnings.
 */
export function sanitizeAndCapSalonData(rawData) {
  const safe = sanitizeObjectTree(rawData);
  const warnings = [];
  if (!safe || typeof safe !== 'object' || Array.isArray(safe)) {
    return { salonData: mergeWithDefaultSalonData(safe), truncated: warnings };
  }
  const source = (safe.salonData && typeof safe.salonData === 'object' && !Array.isArray(safe.salonData))
    ? { ...safe.salonData }
    : ((safe.data && typeof safe.data === 'object' && !Array.isArray(safe.data)) ? { ...safe.data } : { ...safe });
  for (const [key, limit] of Object.entries(MAX_ARRAY_LENGTHS)) {
    if (Array.isArray(source[key]) && source[key].length > limit) {
      warnings.push({ key, actual: source[key].length, limit });
      source[key] = source[key].slice(0, limit);
    }
  }
  const merged = mergeWithDefaultSalonData(source);
  if (Array.isArray(merged.products)) {
    merged.products = merged.products.map((p) => (
      p && typeof p === 'object' && p.stockQty !== undefined
        ? { ...p, stockQty: clampStockQty(p.stockQty) }
        : p
    ));
  }
  return { salonData: merged, truncated: warnings };
}

/**
 * Defensively merges any imported or stored data with defaultSalonData
 * to guarantee that all root keys and required settings exist,
 * while strictly preserving all custom entities, custom properties, and user configs.
 * Always returns fresh clones — never a live reference to defaultSalonData.
 */
export function mergeWithDefaultSalonData(data) {
  if (!data || typeof data !== 'object') {
    return deepCloneSalonValue(defaultSalonData, defaultSalonData);
  }

  // Sanitize object tree against prototype pollution
  const safeData = sanitizeObjectTree(data);

  // Support direct salonData object or wrapped backup envelope { salonData: ... } or { data: ... }
  const rawSource = (safeData.salonData && typeof safeData.salonData === 'object' && !Array.isArray(safeData.salonData))
    ? safeData.salonData
    : ((safeData.data && typeof safeData.data === 'object' && !Array.isArray(safeData.data)) ? safeData.data : safeData);

  if (!rawSource || typeof rawSource !== 'object' || Array.isArray(rawSource)) {
    return deepCloneSalonValue(defaultSalonData, defaultSalonData);
  }

  // Strip backup envelope keys so app/export metadata never persists into live state/cloud.
  const { app, appEdition, exportVersion, exportTimestamp, userMode, _restoredUserMode, ...source } = rawSource || {};

  const safeSalonInfo = (source.salonInfo && typeof source.salonInfo === 'object' && !Array.isArray(source.salonInfo))
    ? source.salonInfo
    : {};

  const safeCapacity = (source.capacity && typeof source.capacity === 'object' && !Array.isArray(source.capacity))
    ? source.capacity
    : {};

  return {
    ...deepCloneSalonValue(defaultSalonData, {}),
    ...source,
    schemaVersion: SALON_DATA_SCHEMA_VERSION,
    salonInfo: {
      ...defaultSalonData.salonInfo,
      ...safeSalonInfo,
      gstEnabled: safeSalonInfo.gstEnabled !== undefined
        ? Boolean(safeSalonInfo.gstEnabled)
        : defaultSalonData.salonInfo.gstEnabled,
      defaultCostingStaffId: safeSalonInfo.defaultCostingStaffId || defaultSalonData.salonInfo.defaultCostingStaffId || 'blended',
    },
    capacity: {
      ...defaultSalonData.capacity,
      ...safeCapacity,
    },
    expenses: cloneArrayOrDefault(source.expenses, defaultSalonData.expenses),
    staff: cloneArrayOrDefault(source.staff, defaultSalonData.staff),
    products: cloneArrayOrDefault(source.products, defaultSalonData.products),
    services: cloneArrayOrDefault(source.services, defaultSalonData.services),
    sales: cleanObjectArray(source.sales),
    clients: cleanObjectArray(source.clients),
    appointments: cleanObjectArray(source.appointments),
    membershipPlans: Array.isArray(source.membershipPlans) ? cleanObjectArray(source.membershipPlans) : deepCloneSalonValue(defaultSalonData.membershipPlans, []),
    clientMemberships: cleanObjectArray(source.clientMemberships),
    giftCards: cleanObjectArray(source.giftCards),
    coupons: Array.isArray(source.coupons) ? cleanObjectArray(source.coupons) : deepCloneSalonValue(defaultSalonData.coupons, []),
    attendance: cleanObjectArray(source.attendance),
    payouts: cleanObjectArray(source.payouts),
    purchases: cleanObjectArray(source.purchases),
    packagePlans: Array.isArray(source.packagePlans) ? cleanObjectArray(source.packagePlans) : deepCloneSalonValue(defaultSalonData.packagePlans, []),
    clientPackages: cleanObjectArray(source.clientPackages),
    activityLog: cleanObjectArray(source.activityLog),
    invoiceSeq: Number.isFinite(Number(source.invoiceSeq)) ? Math.max(0, Math.floor(Number(source.invoiceSeq))) : (Number.isFinite(Number(defaultSalonData.invoiceSeq)) ? Number(defaultSalonData.invoiceSeq) : 0),
  };
}

// Check a complete backup before defaults can fill in missing business records.
// Older device saves can omit newer collections and settings.
export function assertCompleteSalonSnapshot(data, { legacyDevice = false } = {}) {
  const candidate = data && Object.hasOwn(data, 'salonData') ? data.salonData
    : data && Object.hasOwn(data, 'data') ? data.data : data;
  const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (!isRecord(candidate)) throw new Error('The saved salon is not a valid database.');
  const core = ['services', 'products', 'expenses'];
  const legacy = legacyDevice && !candidate.schemaVersion;
  if (legacy ? !core.some((key) => Array.isArray(candidate[key])) : !core.every((key) => Array.isArray(candidate[key]))) {
    throw new Error('The saved salon is missing its services, products or expenses list.');
  }
  for (const key of ['salonInfo', 'capacity']) {
    if (candidate[key] !== undefined && !isRecord(candidate[key])) throw new Error(`Invalid salon record: ${key}.`);
  }
  for (const [key, limit] of Object.entries(MAX_ARRAY_LENGTHS)) {
    const rows = candidate[key];
    if (rows === undefined) continue;
    if (!Array.isArray(rows) || rows.some((row) => !isRecord(row))) throw new Error(`Invalid records in the ${key} list.`);
    if (!legacyDevice && rows.length > limit) throw new Error(`The ${key} list exceeds its limit of ${limit} entries.`);
  }
  return candidate;
}

export function loadSalonData() {
  let raw;
  try {
    raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error('This browser cannot read the saved salon. Allow site storage and reopen the app.');
  }
  if (raw === null) return deepCloneSalonValue(defaultSalonData, defaultSalonData);
  const parsed = assertCompleteSalonSnapshot(jsonParseSecure(raw), { legacyDevice: true });
  return mergeWithDefaultSalonData(parsed);
}

export function recoverDeviceData(data) {
  const restored = mergeWithDefaultSalonData(assertCompleteSalonSnapshot(data, { legacyDevice: true }));
  const original = localStorage.getItem(STORAGE_KEY);
  if (original !== null) localStorage.setItem(`${STORAGE_KEY}_unreadable`, original);
  if (!saveSalonData(restored)) throw new Error('The device could not save the recovered salon. Free some browser storage and try again.');
  return restored;
}

export function downloadDeviceCopy() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) throw new Error('This browser has no stored salon copy to download.');
  downloadJson(raw, 'salon_device_recovery.json');
}

export function saveSalonData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    // QuotaExceededError on low-storage phones is the most common cause.
    // Return false so callers can surface a backup warning instead of silently losing data.
    const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
    console.warn(isQuota ? 'Salon data exceeds browser storage quota. Export a JSON backup.' : 'Failed to save salon data to localStorage:', err);
    return false;
  }
}

export function exportToJsonFile(data, filename = 'salon_studio_pro_shiv_unisex_salon_backup.json') {
  // Comprehensive, all-inclusive snapshot
  const exportPayload = {
    app: 'Salon Studio Pro',
    appEdition: 'Shiv Unisex Salon Precision Edition',
    exportVersion: '2.0',
    schemaVersion: SALON_DATA_SCHEMA_VERSION,
    exportTimestamp: new Date().toISOString(),
    ...data,
    salonInfo: data.salonInfo || defaultSalonData.salonInfo,
    capacity: data.capacity || defaultSalonData.capacity,
    expenses: data.expenses || defaultSalonData.expenses,
    staff: data.staff || defaultSalonData.staff,
    products: data.products || defaultSalonData.products,
    services: data.services || defaultSalonData.services,
    sales: Array.isArray(data.sales) ? data.sales : [],
    clients: Array.isArray(data.clients) ? data.clients : [],
    appointments: Array.isArray(data.appointments) ? data.appointments : [],
    membershipPlans: Array.isArray(data.membershipPlans) ? data.membershipPlans : [],
    clientMemberships: Array.isArray(data.clientMemberships) ? data.clientMemberships : [],
    giftCards: Array.isArray(data.giftCards) ? data.giftCards : [],
    coupons: Array.isArray(data.coupons) ? data.coupons : [],
    attendance: Array.isArray(data.attendance) ? data.attendance : [],
    payouts: Array.isArray(data.payouts) ? data.payouts : [],
    purchases: Array.isArray(data.purchases) ? data.purchases : [],
    packagePlans: Array.isArray(data.packagePlans) ? data.packagePlans : [],
    clientPackages: Array.isArray(data.clientPackages) ? data.clientPackages : [],
    activityLog: Array.isArray(data.activityLog) ? data.activityLog : [],
    invoiceSeq: Number.isFinite(Number(data.invoiceSeq)) ? Number(data.invoiceSeq) : 0,
  };

  const safeFilename = String(filename || 'salon_studio_pro_backup.json')
    .replace(/[^a-zA-Z0-9_\-\.]/g, '_')
    .replace(/\.{2,}/g, '.');

  downloadJson(JSON.stringify(exportPayload, null, 2), safeFilename);
}

function downloadJson(jsonStr, safeFilename) {
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || typeof file.slice !== 'function') {
      return reject(new Error('Invalid backup file provided: not a valid File or Blob.'));
    }
    if (typeof file.size === 'number' && file.size > MAX_BACKUP_BYTES) {
      return reject(new Error('Backup file is too large (>20MB). Please use a valid Salon Studio Pro export.'));
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        if (typeof text === 'string' && text.length > MAX_BACKUP_BYTES) {
          throw new Error('Backup file is too large (>20MB). Please use a valid Salon Studio Pro export.');
        }
        const parsed = jsonParseSecure(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Invalid backup file format: file is not a valid JSON object.');
        }

        const candidate = (parsed.salonData && typeof parsed.salonData === 'object' && !Array.isArray(parsed.salonData))
          ? parsed.salonData
          : ((parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)) ? parsed.data : parsed);

        if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
          throw new Error('Invalid backup file format: payload is not a valid salon object.');
        }
        const merged = mergeWithDefaultSalonData(assertCompleteSalonSnapshot(candidate));
        resolve(merged);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}

