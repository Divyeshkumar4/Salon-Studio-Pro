import { defaultSalonData } from '../../data/defaultSalonData';

export const currencies = { '₹': 'Indian Rupee', '$': 'US Dollar', '€': 'Euro', '£': 'British Pound', AED: 'UAE Dirham' };
export const roundingOptions = currency => ({
  'nearest-10': 'Nearest ' + currency + '10',
  'nearest-50': 'Nearest ' + currency + '50',
  'nearest-100': 'Nearest ' + currency + '100',
  'psychological-99': 'Prices ending in 99 (e.g. 499)',
  none: currency === '₹' ? 'Whole rupees (no paise)' : 'Whole units',
});

// Section, label, lower and upper limits, step. Hidden sections use the same
// rules as visible controls, including when the user submits with Enter.
export const numericFields = {
  workingDaysPerMonth: ['capacity', 'Open days per month', 1, 31],
  operatingHoursPerDay: ['capacity', 'Open hours per day', 1, 16, 0.5],
  hairStations: ['capacity', 'Hair chairs', 0, 50],
  treatmentRooms: ['capacity', 'Treatment rooms', 0, 20],
  washStations: ['capacity', 'Wash stations', 0, 20],
  chairUtilizationPercent: ['capacity', 'Chair occupancy (%)', 10, 100],
  defaultTargetMargin: ['pricing', 'Default target profit (%)', 5, 80],
  maxManualDiscount: ['pricing', 'Front-desk discount cap (%)', 0, 90],
  taxRatePercent: ['pricing', 'GST rate (%)', 1, 28],
  loyaltyPointsPerRs: ['loyalty', 'Spend per point', 1, 10000],
  loyaltyRupeePerPoint: ['loyalty', 'Value per 1 point', 0.1, 1000, 'any'],
  loyaltyMaxRedeemPercent: ['loyalty', 'Max % of bill payable by points', 1, 100],
  loyaltyMinPoints: ['loyalty', 'Min points needed to redeem', 0, 100000],
};
const lengths = { name: 100, stylistName: 100, phone: 30, address: 250, tagline: 150, gstin: 15 };

export function formValues({ salonInfo = {}, capacity = {} }) {
  const values = {};
  for (const key of Object.keys(lengths)) values[key] = String(salonInfo[key] ?? '');
  for (const [key, [section]] of Object.entries(numericFields)) {
    const source = section === 'capacity' ? 'capacity' : 'salonInfo';
    values[key] = (source === 'capacity' ? capacity : salonInfo)[key] ?? defaultSalonData[source][key];
  }
  for (const key of ['currency', 'roundingMethod', 'pricingModel', 'defaultCostingStaffId']) {
    values[key] = salonInfo[key] || defaultSalonData.salonInfo[key];
  }
  values.gstEnabled = salonInfo.gstEnabled ?? Number(salonInfo.taxRatePercent) > 0;
  if (!values.gstEnabled && !Number(values.taxRatePercent)) values.taxRatePercent = 18;
  values.taxInclusive = salonInfo.taxInclusive !== false;
  values.loyaltyEnabled = salonInfo.loyaltyEnabled !== false;
  return values;
}

export function problems(values, staff) {
  const errors = {};
  const add = (key, section, message) => { errors[key] = { key, section, message }; };
  if (!values.name.trim()) add('name', 'identity', 'Enter the salon name you want on bills.');
  for (const [key, length] of Object.entries(lengths)) {
    if (values[key].trim().length > length) add(key, key === 'gstin' ? 'pricing' : 'identity', 'Use up to ' + length + ' characters.');
  }
  const phone = values.phone.trim();
  if (phone && (!/^\+?[\d ().-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, '')))) {
    add('phone', 'identity', 'Use 10 to 15 digits, including the country code if needed, or leave this blank.');
  }
  if (!Object.hasOwn(currencies, values.currency)) add('currency', 'identity', 'Choose a currency symbol.');
  if (!Object.hasOwn(roundingOptions(values.currency), values.roundingMethod)) add('roundingMethod', 'pricing', 'Choose how to round suggested prices.');
  if (!['markup', 'margin'].includes(values.pricingModel)) add('pricingModel', 'pricing', 'Choose how to calculate profit.');
  if (values.defaultCostingStaffId !== 'blended' && !staff.some(s => s.id === values.defaultCostingStaffId)) {
    add('defaultCostingStaffId', 'pricing', 'This stylist is no longer on the team. Choose another or use the team average.');
  }
  if (values.gstin.trim() && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(values.gstin.trim().toUpperCase())) {
    add('gstin', 'pricing', 'Check the 15 characters of your GSTIN or clear the field.');
  }
  for (const [key, [section, label, min, max, step = 1]] of Object.entries(numericFields)) {
    if ((key === 'taxRatePercent' && !values.gstEnabled) || (section === 'loyalty' && !values.loyaltyEnabled)) continue;
    const n = Number(values[key]);
    if (values[key] === '' || !Number.isFinite(n) || n < min || n > max || (step !== 'any' && !Number.isInteger(n / step))) {
      const kind = step === 1 ? 'a whole number' : step === 0.5 ? 'whole or half hours' : 'a number';
      add(key, section, label + ' needs ' + kind + ' from ' + min + ' to ' + max + '.');
    }
  }
  if (!errors.hairStations && !errors.treatmentRooms && Number(values.hairStations) + Number(values.treatmentRooms) < 1) {
    add('hairStations', 'capacity', 'Include at least one styling chair or treatment room. Wash stations don’t count.');
  }
  return errors;
}

export function configuration(values, initial) {
  const salonInfo = {};
  const capacity = {};
  for (const [key, value] of Object.entries(values)) {
    const section = numericFields[key]?.[0];
    if (section === 'capacity') capacity[key] = Number(value);
    else if (section === 'loyalty' && !values.loyaltyEnabled) salonInfo[key] = initial[key];
    else if (section) salonInfo[key] = Number(value);
    else salonInfo[key] = typeof value === 'string' ? value.trim() : value;
  }
  salonInfo.gstin = salonInfo.gstin.toUpperCase();
  if (!salonInfo.gstEnabled) {
    salonInfo.taxRatePercent = 0;
    salonInfo.taxInclusive = true;
  }
  return { salonInfo, capacity };
}
