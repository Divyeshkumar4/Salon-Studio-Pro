import { defaultSalonData } from '../data/defaultSalonData.js';

const STORAGE_KEY = 'salonprice_pro_data_v1';

/**
 * Defensively merges any imported or stored data with defaultSalonData
 * to guarantee that all root keys and required settings exist.
 */
export function mergeWithDefaultSalonData(data) {
  if (!data || typeof data !== 'object') {
    return defaultSalonData;
  }
  return {
    salonInfo: {
      ...defaultSalonData.salonInfo,
      ...(data.salonInfo || {}),
      gstEnabled: data.salonInfo && data.salonInfo.gstEnabled !== undefined
        ? Boolean(data.salonInfo.gstEnabled)
        : defaultSalonData.salonInfo.gstEnabled,
      defaultCostingStaffId: (data.salonInfo && data.salonInfo.defaultCostingStaffId) || defaultSalonData.salonInfo.defaultCostingStaffId || 'blended',
    },
    capacity: { ...defaultSalonData.capacity, ...(data.capacity || {}) },
    expenses: Array.isArray(data.expenses) ? data.expenses : defaultSalonData.expenses,
    staff: Array.isArray(data.staff) ? data.staff : defaultSalonData.staff,
    products: Array.isArray(data.products) ? data.products : defaultSalonData.products,
    services: Array.isArray(data.services) ? data.services : defaultSalonData.services,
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
  const jsonStr = JSON.stringify(data, null, 2);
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
        if (!parsed.expenses && !parsed.services && !parsed.products) {
          throw new Error('Invalid backup file format: missing required salon entities.');
        }
        resolve(mergeWithDefaultSalonData(parsed));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}
