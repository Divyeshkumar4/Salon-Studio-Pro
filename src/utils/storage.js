import { defaultSalonData } from '../data/defaultSalonData.js';

const STORAGE_KEY = 'salonprice_pro_data_v1';
export const SALON_DATA_SCHEMA_VERSION = 3;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024; // 20MB DoS guard for corrupt/huge imports
const MAX_ARRAY_LENGTHS = { services: 5000, products: 2000, expenses: 2000, staff: 500, sales: 20000, clients: 10000, appointments: 10000, membershipPlans: 500, clientMemberships: 10000, giftCards: 10000, coupons: 1000, attendance: 20000, purchases: 20000, packagePlans: 500, clientPackages: 10000, activityLog: 5000 };

/**
 * Deep-clones JSON-serializable data without sharing references with
 * defaultSalonData. Uses structuredClone when available, JSON fallback otherwise.
 * This prevents one user's edits from ever mutating the canonical 88-service default.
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
  if (!Array.isArray(sourceArr)) return deepCloneSalonValue(defaultArr, []);
  return deepCloneSalonValue(sourceArr, defaultArr);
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

  // Support direct salonData object or wrapped backup envelope { salonData: ... } or { data: ... }
  const rawSource = data.salonData || data.data || data;
  // Strip backup envelope keys so app/export metadata never persists into live state/cloud.
  const { app, appEdition, exportVersion, exportTimestamp, userMode, _restoredUserMode, ...source } = rawSource || {};

  return {
    ...deepCloneSalonValue(defaultSalonData, {}),
    ...source,
    schemaVersion: SALON_DATA_SCHEMA_VERSION,
    salonInfo: {
      ...defaultSalonData.salonInfo,
      ...(source.salonInfo || {}),
      gstEnabled: source.salonInfo && source.salonInfo.gstEnabled !== undefined
        ? Boolean(source.salonInfo.gstEnabled)
        : defaultSalonData.salonInfo.gstEnabled,
      defaultCostingStaffId: (source.salonInfo && source.salonInfo.defaultCostingStaffId) || defaultSalonData.salonInfo.defaultCostingStaffId || 'blended',
    },
    capacity: {
      ...defaultSalonData.capacity,
      ...(source.capacity || {}),
    },
    expenses: cloneArrayOrDefault(source.expenses, defaultSalonData.expenses),
    staff: cloneArrayOrDefault(source.staff, defaultSalonData.staff),
    products: cloneArrayOrDefault(source.products, defaultSalonData.products),
    services: cloneArrayOrDefault(source.services, defaultSalonData.services),
    sales: Array.isArray(source.sales) ? deepCloneSalonValue(source.sales, []) : [],
    clients: Array.isArray(source.clients) ? deepCloneSalonValue(source.clients, []) : [],
    appointments: Array.isArray(source.appointments) ? deepCloneSalonValue(source.appointments, []) : [],
    membershipPlans: Array.isArray(source.membershipPlans) ? deepCloneSalonValue(source.membershipPlans, []) : deepCloneSalonValue(defaultSalonData.membershipPlans, []),
    clientMemberships: Array.isArray(source.clientMemberships) ? deepCloneSalonValue(source.clientMemberships, []) : [],
    giftCards: Array.isArray(source.giftCards) ? deepCloneSalonValue(source.giftCards, []) : [],
    coupons: Array.isArray(source.coupons) ? deepCloneSalonValue(source.coupons, []) : deepCloneSalonValue(defaultSalonData.coupons, []),
    attendance: Array.isArray(source.attendance) ? deepCloneSalonValue(source.attendance, []) : [],
    purchases: Array.isArray(source.purchases) ? deepCloneSalonValue(source.purchases, []) : [],
    packagePlans: Array.isArray(source.packagePlans) ? deepCloneSalonValue(source.packagePlans, []) : deepCloneSalonValue(defaultSalonData.packagePlans, []),
    clientPackages: Array.isArray(source.clientPackages) ? deepCloneSalonValue(source.clientPackages, []) : [],
    activityLog: Array.isArray(source.activityLog) ? deepCloneSalonValue(source.activityLog, []) : [],
    invoiceSeq: Number.isFinite(Number(source.invoiceSeq)) ? Math.max(0, Math.floor(Number(source.invoiceSeq))) : (Number.isFinite(Number(defaultSalonData.invoiceSeq)) ? Number(defaultSalonData.invoiceSeq) : 0),
  };
}

export function loadSalonData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return deepCloneSalonValue(defaultSalonData, defaultSalonData);
    }
    const parsed = JSON.parse(raw);
    return mergeWithDefaultSalonData(parsed);
  } catch (err) {
    console.error('Failed to load salon data from localStorage:', err);
    return deepCloneSalonValue(defaultSalonData, defaultSalonData);
  }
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
  let userMode = 'simple';
  try {
    userMode = localStorage.getItem('salon_pricing_user_mode') || 'simple';
  } catch (e) {}

  // Comprehensive, all-inclusive snapshot
  const exportPayload = {
    app: 'Salon Studio Pro',
    appEdition: 'Shiv Unisex Salon Precision Edition',
    exportVersion: '2.0',
    schemaVersion: SALON_DATA_SCHEMA_VERSION,
    exportTimestamp: new Date().toISOString(),
    userMode,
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
    purchases: Array.isArray(data.purchases) ? data.purchases : [],
    packagePlans: Array.isArray(data.packagePlans) ? data.packagePlans : [],
    clientPackages: Array.isArray(data.clientPackages) ? data.clientPackages : [],
    activityLog: Array.isArray(data.activityLog) ? data.activityLog : [],
    invoiceSeq: Number.isFinite(Number(data.invoiceSeq)) ? Number(data.invoiceSeq) : 0,
  };

  const jsonStr = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        if (typeof text === 'string' && text.length > MAX_BACKUP_BYTES) {
          throw new Error('Backup file is too large (>20MB). Please use a valid Salon Studio Pro export.');
        }
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid backup file format: file is not a valid JSON object.');
        }

        const candidate = parsed.salonData || parsed.data || parsed;
        if (!candidate.expenses && !candidate.services && !candidate.products && !candidate.salonInfo) {
          throw new Error('Invalid backup file format: missing salon database entities.');
        }
        // Shape + DoS guards: present arrays must actually be arrays within sane bounds.
        for (const key of ['services', 'products', 'expenses', 'staff', 'sales', 'clients', 'appointments', 'membershipPlans', 'clientMemberships', 'giftCards', 'coupons', 'attendance', 'purchases', 'packagePlans', 'clientPackages', 'activityLog']) {
          if (candidate[key] !== undefined) {
            if (!Array.isArray(candidate[key])) {
              throw new Error(`Invalid backup file format: '${key}' must be an array.`);
            }
            if (candidate[key].length > MAX_ARRAY_LENGTHS[key]) {
              throw new Error(`Invalid backup file: '${key}' has ${candidate[key].length} entries (limit ${MAX_ARRAY_LENGTHS[key]}).`);
            }
          }
        }

        // Restore user mode preference if saved
        const savedMode = parsed.userMode || candidate.userMode;
        if (savedMode && (savedMode === 'simple' || savedMode === 'pro')) {
          try {
            localStorage.setItem('salon_pricing_user_mode', savedMode);
          } catch (err) {}
        }

        const merged = mergeWithDefaultSalonData(candidate);
        if (savedMode) {
          merged._restoredUserMode = savedMode;
        }

        resolve(merged);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}

