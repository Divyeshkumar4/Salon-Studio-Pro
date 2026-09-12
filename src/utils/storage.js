import { defaultSalonData } from '../data/defaultSalonData.js';

const STORAGE_KEY = 'salonprice_pro_data_v1';

/**
 * Defensively merges any imported or stored data with defaultSalonData
 * to guarantee that all root keys and required settings exist,
 * while strictly preserving all custom entities, custom properties, and user configs.
 */
export function mergeWithDefaultSalonData(data) {
  if (!data || typeof data !== 'object') {
    return defaultSalonData;
  }

  // Support direct salonData object or wrapped backup envelope { salonData: ... } or { data: ... }
  const source = data.salonData || data.data || data;

  return {
    ...defaultSalonData,
    ...source,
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
    expenses: Array.isArray(source.expenses) ? source.expenses : defaultSalonData.expenses,
    staff: Array.isArray(source.staff) ? source.staff : defaultSalonData.staff,
    products: Array.isArray(source.products) ? source.products : defaultSalonData.products,
    services: Array.isArray(source.services) ? source.services : defaultSalonData.services,
  };
}

export function loadSalonData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultSalonData;
    }
    const parsed = JSON.parse(raw);
    return mergeWithDefaultSalonData(parsed);
  } catch (err) {
    console.error('Failed to load salon data from localStorage:', err);
    return defaultSalonData;
  }
}

export function saveSalonData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Failed to save salon data to localStorage:', err);
    return false;
  }
}

export function exportToJsonFile(data, filename = 'shiv_unisex_salon_pricing_backup.json') {
  let userMode = 'simple';
  try {
    userMode = localStorage.getItem('salon_pricing_user_mode') || 'simple';
  } catch (e) {}

  // Comprehensive, all-inclusive snapshot
  const exportPayload = {
    app: 'Salon Studio Pro',
    appEdition: 'Shiv Unisex Salon Precision Edition',
    exportVersion: '2.0',
    exportTimestamp: new Date().toISOString(),
    userMode,
    ...data,
    salonInfo: data.salonInfo || defaultSalonData.salonInfo,
    capacity: data.capacity || defaultSalonData.capacity,
    expenses: data.expenses || defaultSalonData.expenses,
    staff: data.staff || defaultSalonData.staff,
    products: data.products || defaultSalonData.products,
    services: data.services || defaultSalonData.services,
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
        const parsed = JSON.parse(e.target.result);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid backup file format: file is not a valid JSON object.');
        }

        const candidate = parsed.salonData || parsed.data || parsed;
        if (!candidate.expenses && !candidate.services && !candidate.products && !candidate.salonInfo) {
          throw new Error('Invalid backup file format: missing salon database entities.');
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

