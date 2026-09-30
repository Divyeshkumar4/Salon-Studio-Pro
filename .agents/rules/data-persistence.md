# Data Persistence, Backup & State Safety Rules

## 1. Primary Storage Contract
The application is a client-first, serverless architecture where browser `localStorage` serves as the primary persistent database.

- **Primary Storage Key**: `'salonprice_pro_data_v1'`
- **Legacy User Mode Key (deleted on boot, never use)**: `'salon_pricing_user_mode'` removed in `App.jsx:49` — unified pro only.
- **Continuous Auto-Save**: In `src/App.jsx`, whenever `salonData` changes, `useEffect` invokes `saveSalonData(salonData)` within milliseconds.
- **Save Status Indicator**: The top `Navbar.jsx` displays a real-time auto-save indicator (*"Saved"* with timestamp) so salon staff know their changes are secure.

---

## 2. Mandatory Data Schema
The root `salonData` object MUST conform to the following schema structure:

```typescript
interface SalonData {
  salonInfo: {
    name: string;                   // e.g. "SHIV UNISEX SALON"
    tagline: string;                // e.g. "Styled with Passion, Crafted with Care"
    stylistName: string;            // e.g. "Paresh Sharma (Hair Dresser)"
    currency: string;               // e.g. "₹"
    gstEnabled: boolean;            // false by default (small salons below ₹20L exempt)
    taxRatePercent: number;         // e.g. 0, 5, 12, 18 (active when gstEnabled is true)
    taxInclusive: boolean;          // true if menu price includes GST
    roundingMethod: 'none' | 'nearest-10' | 'nearest-50' | 'nearest-100' | 'psychological-99';
    pricingModel: 'margin' | 'markup';
    defaultTargetMargin: number;    // e.g. 35 (%)
  };
  capacity: {
    hairStations: number;           // Styling chairs (e.g. 4)
    washStations: number;           // Backwash sinks (e.g. 2)
    treatmentRooms: number;         // Spa/Facial rooms (e.g. 1)
    workingDaysPerMonth: number;    // Standard 26
    operatingHoursPerDay: number;   // Standard 10
    chairUtilizationPercent: number;// Standard 50% - 70%
  };
  expenses: Array<{
    id: string;                     // e.g. "exp-1"
    name: string;                   // e.g. "Shop / Salon Rent"
    category: 'Premises' | 'Utilities' | 'Hygiene' | 'Software & Admin' | 'Marketing' | 'Hospitality' | 'Maintenance' | 'Support Staff' | 'Financial';
    amount: number;
    frequency: 'monthly' | 'annual' | 'weekly' | 'daily';
    isEssential: boolean;
  }>;
  staff: Array<{
    id: string;                     // e.g. "staff-1"
    name: string;                   // e.g. "Paresh Sharma"
    role: string;                   // e.g. "Master Hair Stylist & Director"
    monthlyBaseSalary: number;      // Fixed monthly pay
    commissionPercent: number;      // % of gross service bill
    workingHoursPerDay: number;
    workingDaysPerMonth: number;
    billableEfficiencyPercent: number; // Productive chair time % (e.g. 60% - 75%)
    avatarColor?: string;
  }>;
  products: Array<{
    id: string;                     // e.g. "prod-1"
    name: string;
    brand: string;
    category: 'Hair Care' | 'Chemical & Color' | 'Skin & Facial' | 'Wax & Threading' | 'Consumables';
    packSize: number;               // Total volume in container
    unit: 'ml' | 'g' | 'pcs';       // Measurement unit
    packCost: number;               // Purchase cost of pack
    costPerUnit: number;            // Pack cost / pack size
    wastagePercent: number;         // Waste buffer % (e.g. 5%)
  }>;
  services: Array<{
    id: string;                     // e.g. "srv-1"
    name: string;
    category: string;
    durationMinutes: number;        // Total client chair time
    handsOnMinutes?: number;        // Stylist active time (remainder is processing)
    currentMenuPrice: number;       // Current price on Shiv Unisex Salon rate card
    targetMarginPercent?: number;   // Custom target margin (falls back to salonInfo.defaultTargetMargin)
    preferredStaffId?: string;      // Staff ID for default labor costing
    materials: Array<{
      productId: string;
      quantity: number;             // Grams, ml, or pieces
    }>;
    notes?: string;
    isVariableLength?: boolean;     // Whether length tiers apply
  }>;
}
```

---

## 3. Defensive Loading & Schema Evolution
When reading from `localStorage` or restoring JSON backups in `src/utils/storage.js`:
- Never assume stored data has all newly introduced fields.
- Always use the exported `mergeWithDefaultSalonData(data)` helper to defensively merge incoming objects with `defaultSalonData`:
  ```javascript
  export function mergeWithDefaultSalonData(data) {
    if (!data || typeof data !== 'object') {
      return defaultSalonData;
    }
    return {
      salonInfo: { ...defaultSalonData.salonInfo, ...(data.salonInfo || {}) },
      capacity: { ...defaultSalonData.capacity, ...(data.capacity || {}) },
      expenses: Array.isArray(data.expenses) ? data.expenses : defaultSalonData.expenses,
      staff: Array.isArray(data.staff) ? data.staff : defaultSalonData.staff,
      products: Array.isArray(data.products) ? data.products : defaultSalonData.products,
      services: Array.isArray(data.services) ? data.services : defaultSalonData.services,
    };
  }
  ```
- Both `loadSalonData()` and `parseBackupFile()` must process data through `mergeWithDefaultSalonData` prior to returning state to React components.
- If parsing fails due to JSON corruption, catch the exception, log it, and cleanly fall back to `defaultSalonData`. Do not crash the React tree.

---

## 4. Portability & Disaster Recovery

### Rule 1: One-Click JSON Backup Export
- File name format: `shiv_unisex_salon_pricing_backup.json` (or timestamped variation).
- Format with standard 2-space JSON indentation for human inspectability.
- Triggered from `BackupModal.jsx`.

### Rule 2: Backup File Validation on Import
- When importing a JSON backup via `parseBackupFile(file)`:
  - Must validate that the parsed JSON contains required arrays: `expenses`, `services`, `products`.
  - Must reject corrupted or malformed files with clear user feedback.

### Rule 3: Factory Reset Protection
- Resetting to defaults restores the official 74 Shiv Unisex Salon services from `defaultSalonData.js` (via `SHIV_OFFICIAL_SERVICES`).
- Always require user confirmation (`window.confirm`) prior to wiping customized user data.
