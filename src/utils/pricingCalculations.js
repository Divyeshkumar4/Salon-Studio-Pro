// Salon Pricing & Cost Allocation Engine (TDABC - Time-Driven Activity-Based Costing)
// Professional Salon Financial Specialist & Operations Architecture
//
// HARDENING CONTRACT (read before editing):
// - This file is the SINGLE SOURCE OF TRUTH for all money math. UI components
//   (QuickPriceEstimator, modals, tabs) MUST call these pure functions
//   and MUST NOT re-implement baseCost / divisor / GST gross-up formulas.
// - The price-suggestion layer (PRICE_SUGGESTION_GUARDS, calculateFloorPrice,
//   calculatePremiumPrice, calculatePriceSuggestion, calculatePortfolioPricePlan)
//   is advisory ONLY: it must never change recommendedPrice, only interpret it.
// - All exports must stay pure: no input mutation, no global mutation, finite
//   numeric outputs for any JSON-serializable input (scale + new-dev/AI safety).
// - Guard rails: finite-number coercion, 0-100% clamps on rates, divisor floor
//   MIN_MARGIN_DIVISOR, hands-on <= duration. Never throw on partial data.

import { localDayKey } from './calendar.js';

/**
 * Centralized guard-rail constants. Do NOT inline magic numbers elsewhere.
 */
export const PRICING_GUARDS = Object.freeze({
  MIN_MARGIN_DIVISOR: 0.05, // caps effective margin+commission at 95% to avoid /0
  MAX_TAX_PERCENT: 50,
  MAX_COMMISSION_PERCENT: 100,
  DEFAULT_UTILIZATION_PERCENT: 65,
  DEFAULT_BILLABLE_EFFICIENCY_PERCENT: 65,
  STANDARD_OPERATING_DAYS: 26,
  MIN_BILLABLE_HOURS: 1,
});

/**
 * Coerces any input to a finite number. Returns fallback for NaN/Infinity/
 * undefined/null so one corrupt field can never poison portfolio KPIs.
 * @param {*} value input value
 * @param {number} fallback value when input is not finite (default 0)
 * @returns {number} finite number
 */
export function toFiniteNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Global Salon Industry Benchmarks (Standard for High-Performing Salons)
 * Frozen so no component, test, or future AI edit can poison global pricing.
 */
export const SALON_BENCHMARKS = Object.freeze({
  cogsTarget: Object.freeze({ min: 8, max: 15, label: '8% - 15% of Revenue' }),
  laborTarget: Object.freeze({ min: 30, max: 40, label: '30% - 40% of Revenue' }),
  overheadTarget: Object.freeze({ min: 20, max: 30, label: '20% - 30% of Revenue' }),
  netProfitTarget: Object.freeze({ min: 15, max: 30, label: '15% - 30% Net Margin' }),
});

/**
 * Indian Salon Industry Product & Chemical Benchmarks
 * Provides non-salon business owners with authentic product consumption and cost baselines.
 */
export const INDIAN_SALON_BENCHMARKS = Object.freeze({
  haircut: Object.freeze({
    key: 'haircut',
    label: "Hair Cut & Basic Styling",
    typicalCost: 20,
    range: [15, 35],
    items: "Sanitized neck strip, cutting cape usage, water spray, 2ml Argan/Moroccan serum, sanitizer",
  }),
  hairWash: Object.freeze({
    key: 'hairWash',
    label: "Hair Cleansing & Conditioning",
    typicalCost: 40,
    range: [25, 55],
    items: "15-20ml professional salon shampoo (L'Oreal/Matrix), 10-15ml deep conditioner, towel laundry",
  }),
  blowDryStyling: Object.freeze({
    key: 'blowDryStyling',
    label: "Blow Dry & Thermal Styling",
    typicalCost: 25,
    range: [15, 40],
    items: "Heat protection thermal spray (5ml), styling smoothing serum (2-3ml), setting mist",
  }),
  rootTouchUp: Object.freeze({
    key: 'rootTouchUp',
    label: "Root Touch-Up / Grey Coverage",
    typicalCost: 180,
    range: [140, 220],
    items: "30g professional permanent color (Majirel/Inoa), 30ml 20-volume oxidant developer, barrier cream, gloves",
  }),
  globalColor: Object.freeze({
    key: 'globalColor',
    label: "Global Hair Coloring / Balayage",
    typicalCost: 350,
    range: [260, 480],
    items: "60g professional color cream, 60ml developer, highlighting foils, post-color acid wash, gloves",
  }),
  highlightStreak: Object.freeze({
    key: 'highlightStreak',
    label: "Pen Stick / Foil Highlight Streak",
    typicalCost: 60,
    range: [40, 90],
    items: "15g blonder powder, 20ml developer, premium aluminum foil, toner wash",
  }),
  hairSpa: Object.freeze({
    key: 'hairSpa',
    label: "Nourishing Hair Spa / Mask",
    typicalCost: 200,
    range: [150, 280],
    items: "40g deep conditioning spa cream (L'Oreal Hair Spa/Schwarzkopf), 1 booster serum ampoule, steam towel",
  }),
  keratinKerasmooth: Object.freeze({
    key: 'keratinKerasmooth',
    label: "Keratin Treatment / Kera-Smooth",
    typicalCost: 550,
    range: [400, 750],
    items: "40-60ml premium formaldehyde-safe keratin smoothing solution (Cadiveu/GK), clarifying shampoo",
  }),
  rebondingStraightening: Object.freeze({
    key: 'rebondingStraightening',
    label: "Hair Straightening / Rebonding",
    typicalCost: 650,
    range: [500, 850],
    items: "100ml permanent relaxing cream (Matrix Opti.Straight/L'Oreal X-Tenso), 100ml neutralizing fix cream",
  }),
  botoxNanoplastia: Object.freeze({
    key: 'botoxNanoplastia',
    label: "Hair Botox / Blue Tox / Nanoplastia",
    typicalCost: 600,
    range: [450, 800],
    items: "50ml organic nanoplastia / botox capillary filler, amino acid infusion spray, clarifying wash",
  }),
  cleanup: Object.freeze({
    key: 'cleanup',
    label: "Express Face Cleanup",
    typicalCost: 120,
    range: [80, 160],
    items: "Cleansing milk, exfoliation walnut/apricot scrub, steam treatment, calming face pack, cotton wipes (Lotus/O3+)",
  }),
  facial: Object.freeze({
    key: 'facial',
    label: "Professional Luxury Facial",
    typicalCost: 250,
    range: [180, 380],
    items: "Complete single-use multi-step facial kit (O3+ / Cheryl's / Lotus), massage cream, peel-off mask, eye pads",
  }),
  dtanFace: Object.freeze({
    key: 'dtanFace',
    label: "D-Tan Sun Removal (Face & Neck)",
    typicalCost: 80,
    range: [50, 120],
    items: "25-35g Raaga/Sara D-Tan cream, cooling aloe wipe, application brush & disposable spatula",
  }),
  dtanBody: Object.freeze({
    key: 'dtanBody',
    label: "D-Tan Sun Removal (Body Parts / Full Body)",
    typicalCost: 250,
    range: [150, 500],
    items: "80-200g professional D-Tan pack, moist body sponges, calming post-tan aloe gel",
  }),
  waxingFace: Object.freeze({
    key: 'waxingFace',
    label: "Face Waxing (Brazilian / Peel-off)",
    typicalCost: 35,
    range: [20, 60],
    items: "25g Rica/peel-off hard wax beads, pre-wax antiseptic gel, soothing post-wax chamomile lotion",
  }),
  waxingCream: Object.freeze({
    key: 'waxingCream',
    label: "Strip Waxing (Normal / Cream Wax)",
    typicalCost: 45,
    range: [25, 75],
    items: "50-80g honey/cream wax, non-woven wax strips, wooden spatulas, astringent lotion",
  }),
  waxingLipo: Object.freeze({
    key: 'waxingLipo',
    label: "Liposoluble / White Chocolate Waxing",
    typicalCost: 90,
    range: [50, 150],
    items: "Rica liposoluble cartridge/tin wax (reduced skin pull), post-wax cleansing oil, cotton pads",
  }),
  threading: Object.freeze({
    key: 'threading',
    label: "Facial Threading (Brow, Lip, Forehead)",
    typicalCost: 5,
    range: [2, 10],
    items: "High-tensile organic cotton threading yarn (Griffin/Vardhman), talcum powder, cooling astringent lotion",
  }),
  mensGrooming: Object.freeze({
    key: 'mensGrooming',
    label: "Men's Beard Trim & Shave",
    typicalCost: 25,
    range: [15, 45],
    items: "Single-use stainless blade, rich shaving gel/foam, hot steam towel, antiseptic alum/aftershave balm",
  }),
  generalConsumable: Object.freeze({
    key: 'generalConsumable',
    label: "General Salon Consumable",
    typicalCost: 30,
    range: [15, 60],
    items: "Standard salon disposables, hygiene kit, and basic cleansing supplies",
  }),
});

/**
 * Estimates realistic chemical / consumable product cost based on service name & category.
 * Highly accessible for non-salon business owners.
 */
export function estimateServiceProductCost(service = {}) {
  const name = String(service?.name || '').toLowerCase();
  const cat = String(service?.category || '').toLowerCase();

  if (name.includes('thread')) return INDIAN_SALON_BENCHMARKS.threading;
  if (name.includes('bangs') || name.includes('fringe')) return { ...INDIAN_SALON_BENCHMARKS.haircut, typicalCost: 10, range: [5, 15] };
  if (name.includes('hair cut') || name.includes('haircut') || name.includes('cut')) {
    if (name.includes('men')) return { ...INDIAN_SALON_BENCHMARKS.haircut, typicalCost: 15, range: [10, 25] };
    return INDIAN_SALON_BENCHMARKS.haircut;
  }
  if (name.includes('wash') || name.includes('shampoo')) return INDIAN_SALON_BENCHMARKS.hairWash;
  if (name.includes('root') || name.includes('touch up') || name.includes('touch-up')) return INDIAN_SALON_BENCHMARKS.rootTouchUp;
  if (name.includes('highlight') || name.includes('pen stick') || name.includes('streak')) return INDIAN_SALON_BENCHMARKS.highlightStreak;
  if (name.includes('global') || name.includes('balayage') || name.includes('ombre') || cat.includes('color')) return INDIAN_SALON_BENCHMARKS.globalColor;
  if (name.includes('keratin') || name.includes('kera-smooth') || name.includes('kerasmooth')) return INDIAN_SALON_BENCHMARKS.keratinKerasmooth;
  if (name.includes('straight') || name.includes('rebond')) return INDIAN_SALON_BENCHMARKS.rebondingStraightening;
  if (name.includes('botox') || name.includes('blue tox') || name.includes('nanoplastia') || name.includes('nano plastia')) return INDIAN_SALON_BENCHMARKS.botoxNanoplastia;
  if (name.includes('spa') || name.includes('deep condition') || name.includes('sealer') || name.includes('pro-longer') || name.includes('dandruff') || name.includes('absolute')) return INDIAN_SALON_BENCHMARKS.hairSpa;
  if (name.includes('cleanup') || name.includes('clean up')) return INDIAN_SALON_BENCHMARKS.cleanup;
  if (name.includes('facial') || cat.includes('facial')) return INDIAN_SALON_BENCHMARKS.facial;
  if (name.includes('d-tan') || name.includes('dtan') || name.includes('tan')) {
    if (name.includes('body') || name.includes('legs') || name.includes('arms') || name.includes('back')) return INDIAN_SALON_BENCHMARKS.dtanBody;
    return INDIAN_SALON_BENCHMARKS.dtanFace;
  }
  if (name.includes('brazilian') || cat.includes('brazilian')) return INDIAN_SALON_BENCHMARKS.waxingFace;
  if (name.includes('lipo') || cat.includes('lipo')) return INDIAN_SALON_BENCHMARKS.waxingLipo;
  if (name.includes('cream wax') || cat.includes('cream wax') || cat.includes('wax')) return INDIAN_SALON_BENCHMARKS.waxingCream;
  if (name.includes('blow dry') || name.includes('ironing') || name.includes('steampod') || name.includes('tongs')) return INDIAN_SALON_BENCHMARKS.blowDryStyling;
  if (name.includes('beard') || name.includes('shave') || name.includes('grooming')) return INDIAN_SALON_BENCHMARKS.mensGrooming;

  if (cat.includes('hair')) return INDIAN_SALON_BENCHMARKS.haircut;
  if (cat.includes('skin')) return INDIAN_SALON_BENCHMARKS.cleanup;
  if (cat.includes('wax')) return INDIAN_SALON_BENCHMARKS.waxingCream;
  return INDIAN_SALON_BENCHMARKS.generalConsumable;
}

/**
 * Defensively resolves the gender target of a service ('women' | 'men').
 * Salons maintain segregated pricing and menus; 'unisex' is deprecated and defaults to 'women'.
 */
export function inferServiceGender(service = {}) {
  if (service?.gender === 'men') return 'men';
  if (service?.gender === 'women') return 'women';
  const name = String(service?.name || '').toLowerCase();
  const cat = String(service?.category || '').toLowerCase();

  if (name.includes('beard') || name.includes('shave') || name.includes("men's") || name.includes('mens') || name.includes('moustache')) {
    return 'men';
  }
  return 'women';
}

/**
 * Resolves the effective tax rate taking into account whether the GST feature is enabled.
 * Small salons (exempt from GST under Indian turnover laws) have GST disabled by default.
 * When disabled (default), the effective tax rate is strictly 0.
 */
export function getEffectiveTaxRate(salonInfo = {}) {
  if (!salonInfo) return 0;
  // If explicitly disabled (gstEnabled === false), effective tax rate is strictly 0
  if (salonInfo.gstEnabled === false) return 0;
  // Clamp to [0, MAX_TAX_PERCENT] so a typo like 500% can never produce absurd prices.
  // If explicitly enabled (gstEnabled === true), return taxRatePercent
  if (salonInfo.gstEnabled === true)
    return Math.min(PRICING_GUARDS.MAX_TAX_PERCENT, Math.max(0, toFiniteNumber(salonInfo.taxRatePercent, 0)));
  // If gstEnabled is undefined (backward compatibility), check taxRatePercent
  return Math.min(PRICING_GUARDS.MAX_TAX_PERCENT, Math.max(0, toFiniteNumber(salonInfo.taxRatePercent, 0)));
}

/**
 * Normalizes an expense amount to its monthly equivalent based on frequency
 */
export function normalizeExpenseAmount(amount, frequency = 'monthly') {
  const amt = toFiniteNumber(amount, 0);
  if (amt <= 0) return 0;
  if (frequency === 'annual') return amt / 12;
  if (frequency === 'quarterly') return amt / 3;
  if (frequency === 'weekly') return (amt * 52) / 12;
  if (frequency === 'daily') return amt * PRICING_GUARDS.STANDARD_OPERATING_DAYS; // based on standard 26 operating days/month
  return amt;
}

/**
 * Calculates total monthly salon overhead expenses
 */
export function calculateTotalOverheads(expenses = []) {
  const expList = Array.isArray(expenses) ? expenses : [];
  return expList.reduce((sum, item) => {
    const v = normalizeExpenseAmount(item?.amount, item?.frequency);
    return sum + (Number.isFinite(v) ? v : 0);
  }, 0);
}

/**
 * Calculates total billable chair-hours available across the salon in a month
 */
export function calculateTotalBillableHours(capacity = {}) {
  const cap = capacity || {};
  const stations = Math.max(0, toFiniteNumber(cap.hairStations, 0)) + Math.max(0, toFiniteNumber(cap.treatmentRooms, 0));
  const days = Math.max(1, Math.min(31, toFiniteNumber(cap.workingDaysPerMonth, 0) || PRICING_GUARDS.STANDARD_OPERATING_DAYS));
  const hours = Math.max(1, Math.min(24, toFiniteNumber(cap.operatingHoursPerDay, 0) || 10));
  const rawUtil = Number(cap.chairUtilizationPercent);
  const utilization = (Number.isFinite(rawUtil) && rawUtil > 0 ? rawUtil : PRICING_GUARDS.DEFAULT_UTILIZATION_PERCENT) / 100;

  const totalPossibleHours = stations * days * hours;
  const billableHours = totalPossibleHours * Math.max(0.1, Math.min(1.0, utilization));

  return Math.max(1, billableHours); // Guard against division by zero
}

/**
 * Hourly & per-minute overhead allocation rate per station
 */
export function calculateHourlyOverheadRate(expenses = [], capacity = {}) {
  const totalOverheads = calculateTotalOverheads(expenses || []);
  const billableHours = calculateTotalBillableHours(capacity || {});

  const hourlyRate = totalOverheads / billableHours;
  const minuteRate = hourlyRate / 60;

  return {
    monthlyTotal: totalOverheads,
    billableHours,
    hourlyRate,
    minuteRate,
  };
}

/**
 * Calculates effective hourly & per-minute labor rate for a staff member
 */
export function calculateStaffLaborRate(staffMember, capacity = {}) {
  if (!staffMember || typeof staffMember !== 'object') {
    return { hourlyRate: 150, minuteRate: 2.5, commissionPercent: 0, billableHours: 160 };
  }

  const cap = capacity || {};
  const baseSalary = Math.max(0, toFiniteNumber(staffMember.monthlyBaseSalary, 0));
  const days = Math.max(1, toFiniteNumber(staffMember.workingDaysPerMonth, 0) || toFiniteNumber(cap.workingDaysPerMonth, 0) || PRICING_GUARDS.STANDARD_OPERATING_DAYS);
  const hours = Math.max(1, toFiniteNumber(staffMember.workingHoursPerDay, 0) || toFiniteNumber(cap.operatingHoursPerDay, 0) || 10);
  const rawEff = Number(staffMember.billableEfficiencyPercent);
  const efficiency = (Number.isFinite(rawEff) && rawEff > 0 ? rawEff : PRICING_GUARDS.DEFAULT_BILLABLE_EFFICIENCY_PERCENT) / 100;
  // Clamp commission to [0,100] so a data-entry typo can never create absurd negative profits.
  const commission = Math.min(
    PRICING_GUARDS.MAX_COMMISSION_PERCENT,
    Math.max(0, toFiniteNumber(staffMember.commissionPercent, 0))
  );

  const billableStaffHours = Math.max(1, days * hours * Math.max(0.1, Math.min(1.0, efficiency)));
  const hourlyRate = baseSalary / billableStaffHours;
  const minuteRate = hourlyRate / 60;

  return {
    billableHours: billableStaffHours,
    hourlyRate,
    minuteRate,
    commissionPercent: commission,
  };
}

/**
 * Calculates weighted average (blended) labor rate across all active salon staff
 * Used when services are performed by whichever stylist is available
 */
export function calculateBlendedSalonLaborRate(staff = [], capacity = {}) {
  const rawList = Array.isArray(staff) ? staff : [];
  const staffList = rawList.filter((m) => m && typeof m === 'object');
  if (staffList.length === 0) {
    return {
      billableHours: 160,
      hourlyRate: 150,
      minuteRate: 2.5,
      commissionPercent: 0,
      isBlended: true,
      staffCount: 0,
      label: 'Default Salon Average',
    };
  }

  let totalSalary = 0;
  let totalBillableHours = 0;
  let totalCommission = 0;

  for (const member of staffList) {
    const rates = calculateStaffLaborRate(member, capacity);
    totalSalary += toFiniteNumber(member.monthlyBaseSalary, 0);
    totalBillableHours += toFiniteNumber(rates.billableHours, 0);
    totalCommission += toFiniteNumber(rates.commissionPercent, 0);
  }

  const avgBillableHours = Math.max(1, totalBillableHours / staffList.length);
  const blendedHourlyRate = totalSalary / Math.max(1, totalBillableHours);
  const blendedMinuteRate = blendedHourlyRate / 60;
  const blendedCommissionPercent = totalCommission / staffList.length;

  return {
    billableHours: avgBillableHours,
    totalBillableHours,
    totalMonthlySalaries: totalSalary,
    hourlyRate: blendedHourlyRate,
    minuteRate: blendedMinuteRate,
    commissionPercent: blendedCommissionPercent,
    isBlended: true,
    staffCount: staffList.length,
    label: 'Salon Team Average (Blended)',
  };
}

/**
 * Calculates raw material & product cost for a service
 */
export function calculateProductCost(serviceMaterials = [], products = []) {
  const rawProducts = Array.isArray(products) ? products : [];
  const rawMaterials = Array.isArray(serviceMaterials) ? serviceMaterials : [];
  const productList = rawProducts.filter((p) => p && typeof p === 'object');
  const materialList = rawMaterials.filter((m) => m && typeof m === 'object');
  const productMap = new Map(productList.map((p) => [p.id, p]));
  let totalCost = 0;
  const detailedBreakdown = [];

  for (const item of materialList) {
    if (!item || typeof item !== 'object') continue;
    const product = productMap.get(item?.productId);
    if (product) {
      const qty = Math.max(0, toFiniteNumber(item?.quantity, 0));
      const unitCost = Math.max(0, toFiniteNumber(product.costPerUnit, 0));
      const wastageMultiplier = 1 + Math.max(0, toFiniteNumber(product.wastagePercent, 0)) / 100;
      const itemCost = qty * unitCost * wastageMultiplier;
      // Skip non-finite item costs so one corrupt product can never poison the service total.
      if (!Number.isFinite(itemCost)) continue;
      totalCost += itemCost;

      detailedBreakdown.push({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        quantity: qty,
        unit: product.unit,
        unitCost,
        wastagePercent: product.wastagePercent || 0,
        totalItemCost: itemCost,
      });
    }
  }

  return {
    totalProductCost: totalCost,
    detailedBreakdown,
  };
}

/**
 * Apply psychological or standard rounding to a price
 */
export function applyRounding(rawPrice, method = 'nearest-10') {
  const price = toFiniteNumber(rawPrice, 0);
  if (price <= 0) return 0;

  switch (method) {
    case 'nearest-10':
      return Math.round(price / 10) * 10;
    case 'nearest-50':
      return Math.round(price / 50) * 50;
    case 'nearest-100':
      return Math.round(price / 100) * 100;
    case 'psychological-99': {
      const roundedHundreds = Math.floor(price / 100) * 100;
      if (price - roundedHundreds < 35) {
        return Math.max(49, roundedHundreds - 1); // e.g. 499
      } else {
        return roundedHundreds + 99; // e.g. 599
      }
    }
    case 'none':
    default:
      return Math.round(rawPrice);
  }
}

/**
 * Resolves standard 4-tier hair length matrix prices for a service.
 * Supports salonData to compute exact TDABC pricing, or uses pre-configured lengthTiers.
 * Follows Indian salon industry benchmarks:
 * - Short: Neck / bob (chin to nape)
 * - Medium: Shoulder length (baseline)
 * - Long: Mid-back
 * - Extra Long: Waist / hip length
 */
export function getServiceLengthTiers(service = {}, basePrice = null, salonData = null) {
  if (!service) return null;

  const rawOwnerPrice = basePrice !== null && basePrice !== undefined
    ? Number(basePrice)
    : (Number(service.currentMenuPrice) || 0);
  const ownerPrice = Number.isFinite(rawOwnerPrice) && rawOwnerPrice > 0 ? rawOwnerPrice : 0;

  // Case 1: Owner has set a manual menu price (> 0)
  // Medium hair length IS the baseline menu price. Short, Long, and Extra Long adjust proportionally.
  if (ownerPrice > 0) {
    let rShort = 0.82;
    let rLong = 1.22;
    let rXL = 1.50;

    // Check if custom lengthTiers were already explicitly configured with matching medium price
    if (
      service.lengthTiers &&
      typeof service.lengthTiers === 'object' &&
      Number(service.lengthTiers.medium) === ownerPrice &&
      Number(service.lengthTiers.short) > 0 &&
      Number(service.lengthTiers.long) > 0
    ) {
      return {
        short: Number(service.lengthTiers.short),
        medium: ownerPrice,
        long: Number(service.lengthTiers.long),
        extraLong: Number(service.lengthTiers.extraLong) || Math.max(Number(service.lengthTiers.long) + 10, Math.round((ownerPrice * 1.50) / 10) * 10),
      };
    }

    // Try deriving exact TDABC relative ratios from salonData
    let derivedFromTDABC = false;
    if (salonData && (salonData.expenses || salonData.capacity || salonData.staff)) {
      try {
        const medEco = calculateLengthAdjustedPricing(service, 'medium', salonData, 'normal');
        const shortEco = calculateLengthAdjustedPricing(service, 'short', salonData, 'normal');
        const longEco = calculateLengthAdjustedPricing(service, 'long', salonData, 'normal');
        const xlEco = calculateLengthAdjustedPricing(service, 'extraLong', salonData, 'normal');
        if (medEco?.recommendedPrice && medEco.recommendedPrice > 0) {
          rShort = shortEco.recommendedPrice / medEco.recommendedPrice;
          rLong = longEco.recommendedPrice / medEco.recommendedPrice;
          rXL = (xlEco?.recommendedPrice || (medEco.recommendedPrice * 1.5)) / medEco.recommendedPrice;
          derivedFromTDABC = true;
        }
      } catch {}
    }

    // If not derived from TDABC, check if service has existing lengthTiers ratios to maintain
    if (!derivedFromTDABC && service.lengthTiers && typeof service.lengthTiers === 'object' && Number(service.lengthTiers.medium) > 0) {
      const prevMed = Number(service.lengthTiers.medium);
      if (Number(service.lengthTiers.short) > 0) rShort = Number(service.lengthTiers.short) / prevMed;
      if (Number(service.lengthTiers.long) > 0) rLong = Number(service.lengthTiers.long) / prevMed;
      if (Number(service.lengthTiers.extraLong) > 0) rXL = Number(service.lengthTiers.extraLong) / prevMed;
    }

    const medium = ownerPrice;
    const rawShort = Math.round((ownerPrice * rShort) / 10) * 10;
    const short = Math.min(medium - 10, Math.max(10, rawShort));
    const rawLong = Math.round((ownerPrice * rLong) / 10) * 10;
    const long = Math.max(medium + 10, rawLong);
    const rawXL = Math.round((ownerPrice * rXL) / 10) * 10;
    const extraLong = Math.max(long + 10, rawXL);

    return { short, medium, long, extraLong };
  }

  // Case 2: No manual menu price set (ownerPrice <= 0)
  // If explicit lengthTiers object exists, return it with 4 tiers
  if (service.lengthTiers && typeof service.lengthTiers === 'object') {
    const short = Number(service.lengthTiers.short) || 100;
    const medium = Number(service.lengthTiers.medium) || Math.round((short * 1.30) / 10) * 10;
    const long = Number(service.lengthTiers.long) || Math.round((short * 1.60) / 10) * 10;
    const extraLong = Number(service.lengthTiers.extraLong) || Math.round((short * 1.90) / 10) * 10;
    return { short, medium, long, extraLong };
  }

  // Case 3: If salonData is provided, calculate pure TDABC recommended rates dynamically
  if (salonData && (salonData.expenses || salonData.capacity || salonData.staff)) {
    try {
      const shortEco = calculateLengthAdjustedPricing(service, 'short', salonData, 'normal');
      const medEco = calculateLengthAdjustedPricing(service, 'medium', salonData, 'normal');
      const longEco = calculateLengthAdjustedPricing(service, 'long', salonData, 'normal');
      const xlEco = calculateLengthAdjustedPricing(service, 'extraLong', salonData, 'normal');
      if (shortEco?.recommendedPrice && medEco?.recommendedPrice && longEco?.recommendedPrice) {
        return {
          short: shortEco.recommendedPrice,
          medium: medEco.recommendedPrice,
          long: longEco.recommendedPrice,
          extraLong: xlEco?.recommendedPrice || Math.round((medEco.recommendedPrice * 1.60) / 10) * 10,
        };
      }
    } catch {}
  }

  // Fallback calculation using Indian salon industry length scale
  const defaultShort = 200;
  const medium = Math.round((defaultShort * 1.30) / 10) * 10;
  const long = Math.round((defaultShort * 1.60) / 10) * 10;
  const extraLong = Math.round((defaultShort * 1.90) / 10) * 10;
  return { short: defaultShort, medium, long, extraLong };
}

/**
 * Complete Service Economics & Pricing Calculation
 * Incorporates:
 * - Hands-on Stylist Time vs Processing Time
 * - True Base Cost (Direct Products + Direct Labor + Allocated Station Overhead)
 * - Commission on gross billing
 * - Desired Profit Margin vs Markup
 * - Optional GST / Tax Separation
 */
export function calculateServiceEconomics(service = {}, salonData = {}) {
  const data = (salonData && typeof salonData === 'object') ? salonData : {};
  const s = (service && typeof service === 'object') ? service : {};
  const salonInfo = data.salonInfo || {};
  const capacity = data.capacity || {};
  const expenses = Array.isArray(data.expenses) ? data.expenses : [];
  const staff = Array.isArray(data.staff) ? data.staff : [];
  const products = Array.isArray(data.products) ? data.products : [];

  const totalDuration = Math.max(1, toFiniteNumber(s.durationMinutes, 0) || 30);
  // If service has distinct hands-on stylist minutes (e.g. chemical processing), use it; else full duration is hands-on
  // Physical constraint: hands-on minutes cannot exceed total chair duration and must be non-negative
  const rawHandsOn = s.handsOnMinutes !== undefined ? Number(s.handsOnMinutes) : totalDuration;
  const handsOnMinutes = Math.min(totalDuration, Math.max(0, Number.isFinite(rawHandsOn) ? rawHandsOn : totalDuration));
  const processingMinutes = Math.max(0, totalDuration - handsOnMinutes);

  // 1. Salon Overhead Cost for this service
  // Overheads apply to the FULL chair duration (the client occupies the chair throughout)
  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);
  const overheadCost = overheadRates.minuteRate * totalDuration;

  // 2. Staff Labor Cost for this service
  // Stylist is actively hands-on only during handsOnMinutes. (During processing, stylist can attend another client)
  let staffRates;
  let assignedStaff = null;
  let assignedStaffName = 'Any Stylist';
  let assignedStaffRole = '';

  const preferredId = s.preferredStaffId || salonInfo.defaultCostingStaffId || 'blended';

  if (preferredId === 'blended') {
    staffRates = calculateBlendedSalonLaborRate(staff, capacity);
    assignedStaffName = 'Salon Team Average (Blended)';
    assignedStaffRole = 'Blended Staff Rate';
  } else {
    assignedStaff = staff.find((st) => st && st.id === preferredId) || staff.find((st) => st && typeof st === 'object') || null;
    staffRates = calculateStaffLaborRate(assignedStaff, capacity);
    assignedStaffName = assignedStaff ? assignedStaff.name : 'Salon Team';
    assignedStaffRole = assignedStaff ? assignedStaff.role : '';
  }

  const baseLaborCost = staffRates.minuteRate * handsOnMinutes;
  const commissionPercent = staffRates.commissionPercent;

  // 3. Product & Consumables Cost
  const { totalProductCost, detailedBreakdown } = calculateProductCost(s.materials, products);

  // 4. Base Direct + Indirect Break-even Cost (excluding revenue-based commission)
  const baseCost = totalProductCost + baseLaborCost + overheadCost;

  // 5. Target Desired Profit Margin
  // Nullish-aware: an explicit 0% promo margin is valid and must NOT fall back to 35%.
  const rawTargetMargin = s.targetMarginPercent ?? salonInfo.defaultTargetMargin ?? 35;
  const targetMargin = toFiniteNumber(rawTargetMargin, 35);
  const pricingModel = salonInfo.pricingModel === 'markup' ? 'markup' : 'margin'; // allowlist: anything else falls back to margin
  const rounding = salonInfo.roundingMethod || 'nearest-10';

  let rawRecommendedPrice = 0;
  if (pricingModel === 'margin') {
    // Formula: Price = BaseCost / (1 - (TargetMargin% + Commission%))
    const totalDeductionPercent = (targetMargin + commissionPercent) / 100;
    const divisor = Math.max(PRICING_GUARDS.MIN_MARGIN_DIVISOR, 1 - totalDeductionPercent);
    rawRecommendedPrice = baseCost / divisor;
  } else {
    // Markup model: Price = BaseCost * (1 + (Markup% + Commission%))
    rawRecommendedPrice = baseCost * (1 + (targetMargin + commissionPercent) / 100);
  }
  if (!Number.isFinite(rawRecommendedPrice) || rawRecommendedPrice < 0) rawRecommendedPrice = 0;

  // Tax/GST Calculations & Menu Pricing (GST is an opt-in feature, 0% when disabled)
  const taxRate = getEffectiveTaxRate(salonInfo);
  const isTaxInclusive = salonInfo.taxInclusive !== false; // default true (standard salon menu display)

  let recommendedPrice = 0;
  let clientDisplayPrice = 0;
  let taxAmount = 0;
  let netRevenue = 0;

  if (taxRate > 0) {
    if (isTaxInclusive) {
      // In tax-inclusive mode (standard in India), customer display price includes GST.
      // To preserve target profit margin, gross up the pre-tax recommended price:
      const grossRawPrice = rawRecommendedPrice * (1 + taxRate / 100);
      recommendedPrice = applyRounding(grossRawPrice, rounding);
      clientDisplayPrice = recommendedPrice;
      netRevenue = recommendedPrice / (1 + taxRate / 100);
      taxAmount = recommendedPrice - netRevenue;
    } else {
      // Tax added at checkout on top of menu price
      recommendedPrice = applyRounding(rawRecommendedPrice, rounding);
      taxAmount = recommendedPrice * (taxRate / 100);
      clientDisplayPrice = recommendedPrice + taxAmount;
      netRevenue = recommendedPrice;
    }
  } else {
    // 0% Tax (e.g. Composition scheme or non-registered)
    recommendedPrice = applyRounding(rawRecommendedPrice, rounding);
    clientDisplayPrice = recommendedPrice;
    taxAmount = 0;
    netRevenue = recommendedPrice;
  }

  // Commission & Net Profit under recommended price
  const recommendedCommissionAmt = netRevenue * (commissionPercent / 100);
  const totalRecommendedCost = baseCost + recommendedCommissionAmt;
  const recommendedNetProfit = netRevenue - totalRecommendedCost;
  const recommendedNetMarginPercent = netRevenue > 0 ? (recommendedNetProfit / netRevenue) * 100 : 0;

  // Analysis of Current Menu Price
  const currentMenuPrice = Number(s.currentMenuPrice) || 0;
  let currentNetRevenue = currentMenuPrice;
  let currentTaxAmount = 0;
  if (taxRate > 0) {
    if (isTaxInclusive) {
      currentNetRevenue = currentMenuPrice / (1 + taxRate / 100);
      currentTaxAmount = currentMenuPrice - currentNetRevenue;
    } else {
      currentTaxAmount = currentMenuPrice * (taxRate / 100);
    }
  }
  const currentCommissionAmt = currentNetRevenue * (commissionPercent / 100);
  const totalCurrentCost = baseCost + currentCommissionAmt;
  const currentNetProfit = currentNetRevenue - totalCurrentCost;
  const currentNetMarginPercent = currentNetRevenue > 0 ? (currentNetProfit / currentNetRevenue) * 100 : 0;

  // Profitability Health Status
  let healthStatus = 'healthy'; // 'healthy' | 'low-margin' | 'loss'
  if (currentNetRevenue < totalCurrentCost) {
    healthStatus = 'loss'; // CRITICAL: Selling below break-even!
  } else if (currentNetMarginPercent < targetMargin * 0.6) {
    healthStatus = 'low-margin'; // Low profit margin
  } else {
    healthStatus = 'healthy';
  }

  // Gender resolution
  const gender = s.gender || inferServiceGender(s);

  // Hair Length Matrix detection & Tiers
  const hasHairLengthMatrix = Boolean(s.hasHairLengthMatrix ?? s.isVariableLength ?? isHairVariableService(s));
  let lengthTiers = null;
  if (hasHairLengthMatrix) {
    lengthTiers = getServiceLengthTiers(s, Number(s.currentMenuPrice) || recommendedPrice || 0);
  }

  // Combo package resolution
  const isCombo = Boolean(s.isCombo || (Array.isArray(s.comboServiceIds) && s.comboServiceIds.length > 0));
  let comboDetails = null;
  if (isCombo) {
    const rawIds = Array.isArray(s.comboServiceIds) ? s.comboServiceIds : [];
    const allSvcs = Array.isArray(salonData?.services) ? salonData.services : [];
    const components = rawIds.map((id) => allSvcs.find((cs) => cs?.id === id)).filter(Boolean);
    const individualSum = components.reduce((sum, cs) => sum + (Number(cs.currentMenuPrice) || 0), 0);
    const discountAmt = Math.max(0, individualSum - currentMenuPrice);
    const discountPct = individualSum > 0 ? Math.round((discountAmt / individualSum) * 100) : 0;
    comboDetails = {
      isCombo: true,
      componentIds: rawIds,
      componentServices: components.map((cs) => ({ id: cs.id, name: cs.name, price: cs.currentMenuPrice })),
      individualSum,
      discountAmount: discountAmt,
      discountPercent: discountPct,
    };
  }

  return {
    serviceId: s.id,
    serviceName: s.name,
    category: s.category,
    durationMinutes: totalDuration,
    handsOnMinutes,
    processingMinutes,
    assignedStaffName,
    assignedStaffRole,
    isBlendedLabor: preferredId === 'blended',
    commissionPercent,

    // Gender & categorization
    gender,

    // Hair Length Matrix
    hasHairLengthMatrix,
    lengthTiers,

    // Combo package
    isCombo,
    comboDetails,

    // Cost Breakdown
    productCost: totalProductCost,
    materialsBreakdown: detailedBreakdown,
    laborCost: baseLaborCost,
    laborMinuteRate: staffRates.minuteRate,
    overheadCost,
    overheadMinuteRate: overheadRates.minuteRate,
    baseCost, // Product + Base Labor + Overhead

    // Pricing Model Details
    pricingModel,
    targetMarginPercent: targetMargin,
    recommendedPrice,
    rawRecommendedPrice,
    clientDisplayPrice,
    taxAmount,
    netRevenue,
    recommendedCommissionAmt,
    totalRecommendedCost,
    recommendedNetProfit,
    recommendedNetMarginPercent,

    // Comparison with Current Menu Price
    currentMenuPrice,
    currentTaxAmount,
    currentNetRevenue,
    currentCommissionAmt,
    totalCurrentCost,
    currentNetProfit,
    currentNetMarginPercent,
    priceDifference: recommendedPrice - currentMenuPrice,
    priceDifferencePercent: currentMenuPrice > 0 ? ((recommendedPrice - currentMenuPrice) / currentMenuPrice) * 100 : 0,
    healthStatus,
    priceWarning: pricingModel === 'margin' && (targetMargin + commissionPercent) >= 95 ? 'margin-commission-degenerate' : null,
  };
}

/**
 * Salon-wide Aggregate Analytics & KPIs
 */
export function calculateSalonAnalytics(salonData = {}) {
  const data = salonData || {};
  const expenses = Array.isArray(data.expenses) ? data.expenses : [];
  const capacity = data.capacity || {};
  const services = Array.isArray(data.services) ? data.services : [];
  const staff = Array.isArray(data.staff) ? data.staff : [];

  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);

  const serviceEconomics = services.map((s) => calculateServiceEconomics(s, data));

  // Count healthy, low-margin, and loss-making services
  const lossCount = serviceEconomics.filter((s) => s.healthStatus === 'loss').length;
  const lowMarginCount = serviceEconomics.filter((s) => s.healthStatus === 'low-margin').length;
  const healthyCount = serviceEconomics.filter((s) => s.healthStatus === 'healthy').length;

  // Averages
  const avgCurrentPrice = serviceEconomics.length > 0 ? serviceEconomics.reduce((sum, s) => sum + s.currentMenuPrice, 0) / serviceEconomics.length : 0;
  const avgRecommendedPrice = serviceEconomics.length > 0 ? serviceEconomics.reduce((sum, s) => sum + s.recommendedPrice, 0) / serviceEconomics.length : 0;
  const avgCurrentMargin = serviceEconomics.length > 0 ? serviceEconomics.reduce((sum, s) => sum + s.currentNetMarginPercent, 0) / serviceEconomics.length : 0;
  const avgTargetMargin = serviceEconomics.length > 0 ? serviceEconomics.reduce((sum, s) => sum + s.targetMarginPercent, 0) / serviceEconomics.length : 0;

  // Financial ratios across the current menu (Managerial Accounting: based on salon net turnover)
  const totalGrossRevenue = serviceEconomics.reduce((sum, s) => sum + s.currentMenuPrice, 0);
  const totalNetRevenue = serviceEconomics.reduce((sum, s) => sum + (s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice), 0);
  const totalProductCost = serviceEconomics.reduce((sum, s) => sum + s.productCost, 0);
  const totalLaborCost = serviceEconomics.reduce((sum, s) => sum + (s.laborCost + s.currentCommissionAmt), 0);
  const totalOverheadAllocated = serviceEconomics.reduce((sum, s) => sum + s.overheadCost, 0);
  const totalNetProfit = serviceEconomics.reduce((sum, s) => sum + s.currentNetProfit, 0);

  // When taxRate = 0, totalNetRevenue === totalGrossRevenue
  const baseTurnover = totalNetRevenue > 0 ? totalNetRevenue : totalGrossRevenue;
  const cogsRatio = baseTurnover > 0 ? (totalProductCost / baseTurnover) * 100 : 0;
  const laborRatio = baseTurnover > 0 ? (totalLaborCost / baseTurnover) * 100 : 0;
  const overheadRatio = baseTurnover > 0 ? (totalOverheadAllocated / baseTurnover) * 100 : 0;
  const profitRatio = baseTurnover > 0 ? (totalNetProfit / baseTurnover) * 100 : 0;

  // Average contribution margin per service based on net retained revenue
  const avgContributionMargin = serviceEconomics.length > 0
    ? serviceEconomics.reduce((sum, s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return sum + Math.max(0, netRev - (s.productCost + s.currentCommissionAmt));
      }, 0) / serviceEconomics.length
    : 100;

  // Monthly break-even service volume needed to cover all fixed expenses and stylist base salaries
  const totalStaffSalaries = staff.reduce((sum, st) => sum + (Number(st?.monthlyBaseSalary) || 0), 0);
  const totalFixedMonthlyCommitment = overheadRates.monthlyTotal + totalStaffSalaries;
  const breakEvenServicesPerMonth = avgContributionMargin > 0 ? Math.ceil(totalFixedMonthlyCommitment / avgContributionMargin) : 0;
  const workingDays = Math.max(1, Number(capacity.workingDaysPerMonth) || PRICING_GUARDS.STANDARD_OPERATING_DAYS);
  const breakEvenServicesPerDay = Math.ceil(breakEvenServicesPerMonth / workingDays);
  const totalStations = Math.max(1, (Number(capacity.hairStations) || 0) + (Number(capacity.treatmentRooms) || 0));
  const breakEvenClientsPerChairDay = Number((breakEvenServicesPerDay / totalStations).toFixed(1));
  const dailyFixedCommitment = totalFixedMonthlyCommitment / workingDays;
  const dailyStaffPayroll = totalStaffSalaries / workingDays;

  // Managerial Accounting & CVP: Contribution Margin Ratio (CMR) & Sales Breakeven
  const contributionMarginRatio = avgCurrentPrice > 0 ? (avgContributionMargin / avgCurrentPrice) * 100 : 75;
  const cmrDecimal = Math.max(0.1, contributionMarginRatio / 100);
  const breakEvenRevenuePerMonth = Math.round(totalFixedMonthlyCommitment / cmrDecimal);
  const breakEvenRevenuePerDay = Math.round(breakEvenRevenuePerMonth / workingDays);
  const breakEvenExactDailyPace = Number((breakEvenServicesPerMonth / workingDays).toFixed(1));

  return {
    monthlyOverheads: overheadRates.monthlyTotal,
    dailyOverheadCost: overheadRates.monthlyTotal / workingDays,
    totalStaffSalaries,
    dailyStaffPayroll,
    totalFixedMonthlyCommitment,
    dailyFixedCommitment,
    hourlyOverheadRate: overheadRates.hourlyRate,
    minuteOverheadRate: overheadRates.minuteRate,
    billableChairHours: overheadRates.billableHours,

    lossCount,
    lowMarginCount,
    healthyCount,
    totalServices: services.length,

    avgCurrentPrice,
    avgRecommendedPrice,
    avgCurrentMargin,
    avgTargetMargin,
    avgContributionMargin,
    contributionMarginRatio,
    breakEvenClientsPerChairDay,

    // Industry Financial Health Ratios
    cogsRatio,
    laborRatio,
    overheadRatio,
    profitRatio,

    breakEvenServicesPerMonth,
    breakEvenServicesPerDay,
    breakEvenExactDailyPace,
    breakEvenRevenuePerMonth,
    breakEvenRevenuePerDay,
    breakEvenSensitivity: calculateBreakEvenSensitivity(data, {
      totalFixedMonthlyCommitment,
      dailyFixedCommitment,
      avgCurrentPrice,
      avgContributionMargin,
      contributionMarginRatio,
      breakEvenServicesPerDay,
      breakEvenServicesPerMonth,
      serviceEconomics,
    }),
    serviceEconomics,
  };
}

/**
 * Professional Salon Specialist: Dynamic Break-Even Sensitivity Engine
 * Computes personalized footfall and revenue hurdles across everyday grooming,
 * realistic operational sales-mix, and catalog averages.
 * Resilient against user deletions, custom category names, single-price catalogs, and zero-data edge cases.
 */
export function calculateBreakEvenSensitivity(salonData = {}, analytics = {}) {
  const data = salonData || {};
  const services = Array.isArray(data.services) ? data.services : [];
  const capacity = data.capacity || {};
  const hairStations = Math.max(0, toFiniteNumber(capacity.hairStations, 0));
  const treatmentRooms = Math.max(0, toFiniteNumber(capacity.treatmentRooms, 0));
  const totalStations = Math.max(1, hairStations + treatmentRooms);
  const workingDays = Math.max(1, toFiniteNumber(capacity.workingDaysPerMonth, PRICING_GUARDS.STANDARD_OPERATING_DAYS));
  const hoursPerDay = Math.max(1, toFiniteNumber(capacity.operatingHoursPerDay, 10));

  const totalFixedMonthlyCommitment = Math.max(0, toFiniteNumber(analytics?.totalFixedMonthlyCommitment, 0));
  const dailyTotalFixed = Math.max(
    0,
    toFiniteNumber(analytics?.dailyFixedCommitment, totalFixedMonthlyCommitment / workingDays)
  );

  const serviceEconomics = Array.isArray(analytics?.serviceEconomics)
    ? analytics.serviceEconomics
    : (services.length > 0 ? services.map((s) => calculateServiceEconomics(s, data)) : []);

  // Filter positive priced services for statistical distribution
  const validEconomics = serviceEconomics.filter((s) => toFiniteNumber(s?.currentMenuPrice, 0) > 0);

  let lowTicket = 350;
  let lowCM = 280;
  let lowName = 'Everyday Cuts & Grooming';

  let highTicket = 3500;
  let highCM = 2450;
  let highName = 'Chemical & Treatments';

  const rawAvgPriceCalc = validEconomics.length > 0
    ? validEconomics.reduce((acc, s) => acc + toFiniteNumber(s?.currentMenuPrice, 0), 0) / validEconomics.length
    : 750;
  const catalogAvgPrice = analytics?.avgCurrentPrice !== undefined ? toFiniteNumber(analytics.avgCurrentPrice, rawAvgPriceCalc) : rawAvgPriceCalc;
  const avgTkt = Math.round(catalogAvgPrice > 0 ? catalogAvgPrice : 750);
  const rawAvgCMCalc = validEconomics.length > 0
    ? validEconomics.reduce((acc, s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return acc + (toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0)));
      }, 0) / validEconomics.length
    : avgTkt * 0.75;
  const catalogAvgCM = analytics?.avgContributionMargin !== undefined ? toFiniteNumber(analytics.avgContributionMargin, rawAvgCMCalc) : rawAvgCMCalc;
  const cmAvg = Math.round(catalogAvgCM > 0 ? catalogAvgCM : avgTkt * 0.75);

  if (validEconomics.length > 0) {
    const sortedByPrice = [...validEconomics].sort(
      (a, b) => toFiniteNumber(a.currentMenuPrice, 0) - toFiniteNumber(b.currentMenuPrice, 0)
    );

    const isGrooming = (s) => {
      const cat = String(s.category || '').toLowerCase();
      const name = String(s.serviceName || s.name || '').toLowerCase();
      if (/treatments|color|colour|facial|bridal|spa/i.test(cat)) return false;
      if (toFiniteNumber(s.currentMenuPrice, 0) >= 1500) return false;
      return /hair|cut|beard|shav|wash|thread|blow dry|groom|barber|trim/i.test(cat + ' ' + name);
    };

    const isHighTicket = (s) => {
      const cat = String(s.category || '').toLowerCase();
      const name = String(s.serviceName || s.name || '').toLowerCase();
      if (cat === 'treatments') return true;
      if (/keratin|botox|nanoplastia|rebonding|smoothening|straightening|bridal/i.test(name)) return true;
      return toFiniteNumber(s.currentMenuPrice, 0) >= 2000;
    };

    const groomingServices = validEconomics.filter(isGrooming);
    const treatmentServices = validEconomics.filter(isHighTicket);

    // Calculate Low Tier (Grooming)
    if (groomingServices.length > 0) {
      const gSorted = [...groomingServices].sort(
        (a, b) => toFiniteNumber(a.currentMenuPrice, 0) - toFiniteNumber(b.currentMenuPrice, 0)
      );
      const midIdx = Math.floor(gSorted.length / 2);
      lowTicket = Math.round(toFiniteNumber(gSorted[midIdx].currentMenuPrice, 350));
      const cms = groomingServices.map((s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return Math.max(1, toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0)));
      });
      lowCM = Math.round(cms.reduce((a, b) => a + b, 0) / Math.max(1, cms.length));
      lowName = 'Everyday Cuts & Grooming';
    } else {
      // 25th percentile fallback if custom user categories
      const p25Idx = Math.min(sortedByPrice.length - 1, Math.floor(sortedByPrice.length * 0.25));
      lowTicket = Math.round(toFiniteNumber(sortedByPrice[p25Idx].currentMenuPrice, 350));
      const lowSlice = sortedByPrice.slice(0, Math.max(1, Math.ceil(sortedByPrice.length * 0.4)));
      const cms = lowSlice.map((s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return Math.max(1, toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0)));
      });
      lowCM = Math.round(cms.reduce((a, b) => a + b, 0) / Math.max(1, cms.length));
      lowName = 'Quick / Basic Services';
    }

    // Calculate High Tier (Chemical / Treatments)
    if (treatmentServices.length > 0) {
      const tSorted = [...treatmentServices].sort(
        (a, b) => toFiniteNumber(a.currentMenuPrice, 0) - toFiniteNumber(b.currentMenuPrice, 0)
      );
      const midIdx = Math.floor(tSorted.length / 2);
      highTicket = Math.round(toFiniteNumber(tSorted[midIdx].currentMenuPrice, 3500));
      const cms = treatmentServices.map((s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return Math.max(1, toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0)));
      });
      highCM = Math.round(cms.reduce((a, b) => a + b, 0) / Math.max(1, cms.length));
      highName = 'Chemical & Treatments';
    } else {
      // 75th percentile fallback if custom user categories
      const p75Idx = Math.min(sortedByPrice.length - 1, Math.floor(sortedByPrice.length * 0.75));
      highTicket = Math.round(toFiniteNumber(sortedByPrice[p75Idx].currentMenuPrice, 3500));
      const highSlice = sortedByPrice.slice(Math.floor(sortedByPrice.length * 0.6));
      const cms = highSlice.map((s) => {
        const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
        return Math.max(1, toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0)));
      });
      highCM = Math.round(cms.reduce((a, b) => a + b, 0) / Math.max(1, cms.length));
      highName = 'Premium Services';
    }

    // Guard: highTicket should be >= lowTicket
    if (highTicket < lowTicket) {
      highTicket = lowTicket;
      highCM = lowCM;
    }
  }

  // Unclamped contribution margin & Currency Break-Even (CVP: Fixed / CMR)
  const rawCMOf = (s) => {
    const netRev = s.currentNetRevenue !== undefined ? s.currentNetRevenue : s.currentMenuPrice;
    return toFiniteNumber(netRev, 0) - (toFiniteNumber(s.productCost, 0) + toFiniteNumber(s.currentCommissionAmt, 0));
  };
  let rawLowCM = lowCM;
  let rawHighCM = highCM;
  const rawAvgCM = Math.round(rawAvgCMCalc);
  let slicePriceLow = lowTicket;
  let slicePriceHigh = highTicket;
  let sliceCmLow = rawLowCM;
  let sliceCmHigh = rawHighCM;
  if (validEconomics.length > 0) {
    const sortedByPriceRaw = [...validEconomics].sort(
      (a, b) => toFiniteNumber(a.currentMenuPrice, 0) - toFiniteNumber(b.currentMenuPrice, 0)
    );
    const groomingRaw = validEconomics.filter((s) => {
      const cat = String(s.category || '').toLowerCase();
      const name = String(s.serviceName || s.name || '').toLowerCase();
      if (/treatments|color|colour|facial|bridal|spa/i.test(cat)) return false;
      if (toFiniteNumber(s.currentMenuPrice, 0) >= 1500) return false;
      return /hair|cut|beard|shav|wash|thread|blow dry|groom|barber|trim/i.test(cat + ' ' + name);
    });
    const highRaw = validEconomics.filter((s) => {
      const cat = String(s.category || '').toLowerCase();
      const name = String(s.serviceName || s.name || '').toLowerCase();
      if (cat === 'treatments') return true;
      if (/keratin|botox|nanoplastia|rebonding|smoothening|straightening|bridal/i.test(name)) return true;
      return toFiniteNumber(s.currentMenuPrice, 0) >= 2000;
    });
    const lowRawSlice = groomingRaw.length > 0 ? groomingRaw : sortedByPriceRaw.slice(0, Math.max(1, Math.ceil(sortedByPriceRaw.length * 0.4)));
    const highRawSlice = highRaw.length > 0 ? highRaw : sortedByPriceRaw.slice(Math.floor(sortedByPriceRaw.length * 0.6));
    rawLowCM = Math.round(lowRawSlice.reduce((a, s) => a + rawCMOf(s), 0) / Math.max(1, lowRawSlice.length));
    rawHighCM = Math.round(highRawSlice.reduce((a, s) => a + rawCMOf(s), 0) / Math.max(1, highRawSlice.length));

    const avgPriceLow = lowRawSlice.reduce((a, s) => a + toFiniteNumber(s.currentMenuPrice, 0), 0) / Math.max(1, lowRawSlice.length);
    const avgPriceHigh = highRawSlice.reduce((a, s) => a + toFiniteNumber(s.currentMenuPrice, 0), 0) / Math.max(1, highRawSlice.length);
    const avgCmLowExact = lowRawSlice.reduce((a, s) => a + rawCMOf(s), 0) / Math.max(1, lowRawSlice.length);
    const avgCmHighExact = highRawSlice.reduce((a, s) => a + rawCMOf(s), 0) / Math.max(1, highRawSlice.length);

    slicePriceLow = avgPriceLow > 0 ? avgPriceLow : lowTicket;
    slicePriceHigh = avgPriceHigh > 0 ? avgPriceHigh : highTicket;
    sliceCmLow = avgCmLowExact;
    sliceCmHigh = avgCmHighExact;
  }
  const mixRawCmExact = sliceCmLow * 0.65 + rawAvgCMCalc * 0.25 + sliceCmHigh * 0.10;
  const rawMixCM = Math.round(mixRawCmExact);
  const cmrOf = (rawCm, ticket) => (ticket > 0 && rawCm > 0 ? Number((rawCm / ticket).toFixed(4)) : 0);
  const mixAvgPrice = slicePriceLow * 0.65 + rawAvgPriceCalc * 0.25 + slicePriceHigh * 0.10;
  const cmrLow = cmrOf(sliceCmLow, slicePriceLow);
  const cmrMix = cmrOf(mixRawCmExact, mixAvgPrice);
  const cmrAvg = cmrOf(rawAvgCMCalc, rawAvgPriceCalc);
  const cmrHigh = cmrOf(sliceCmHigh, slicePriceHigh);
  const isAchievableLow = dailyTotalFixed === 0 || rawLowCM > 0;
  const isAchievableMix = dailyTotalFixed === 0 || mixRawCmExact > 0;
  const isAchievableAvg = dailyTotalFixed === 0 || rawAvgCM > 0;
  const isAchievableHigh = dailyTotalFixed === 0 || rawHighCM > 0;
  const revFor = (rawCm, ticket) => {
    if (dailyTotalFixed <= 0) return 0;
    if (rawCm <= 0 || ticket <= 0) return null;
    return Math.ceil((dailyTotalFixed * ticket) / rawCm);
  };
  const dailyRevenueLow = revFor(sliceCmLow, slicePriceLow);
  const dailyRevenueMix = revFor(mixRawCmExact, mixAvgPrice);
  const dailyRevenueAvg = revFor(rawAvgCMCalc, rawAvgPriceCalc);
  const dailyRevenueHigh = revFor(sliceCmHigh, slicePriceHigh);

  const safeCMLow = Math.max(1, lowCM);
  const safeCMAvg = Math.max(1, cmAvg);
  const safeCMHigh = Math.max(1, highCM);

  // Realistic mix (Industry standard salon velocity: 65% grooming, 25% spa/color/styling, 10% chemical)
  const mixTicket = Math.round(lowTicket * 0.65 + avgTkt * 0.25 + highTicket * 0.10);
  const mixCM = Math.round(safeCMLow * 0.65 + safeCMAvg * 0.25 + safeCMHigh * 0.10);
  const safeCMMix = Math.max(1, mixCM);

  const dailyClientsLow = dailyTotalFixed > 0 ? Math.ceil(dailyTotalFixed / safeCMLow) : 0;
  const dailyClientsMix = dailyTotalFixed > 0 ? Math.ceil(dailyTotalFixed / safeCMMix) : 0;
  const dailyClientsAvg = dailyTotalFixed > 0 ? Math.ceil(dailyTotalFixed / safeCMAvg) : 0;
  const dailyClientsHigh = dailyTotalFixed > 0 ? Math.max(1, Math.ceil(dailyTotalFixed / safeCMHigh)) : 0;

  const perChairLow = Number((dailyClientsLow / totalStations).toFixed(1));
  const perChairMix = Number((dailyClientsMix / totalStations).toFixed(1));
  const perChairAvg = Number((dailyClientsAvg / totalStations).toFixed(1));
  const perChairHigh = Number((dailyClientsHigh / totalStations).toFixed(1));

  // Feasibility occupancy check (assuming 45 mins chair time for mix client)
  const minutesOccupiedPerChair = Number(perChairMix) * 45;
  const totalChairMinutesAvailable = hoursPerDay * 60;
  const chairCapacityPercent = Math.min(100, Math.round((minutesOccupiedPerChair / Math.max(1, totalChairMinutesAvailable)) * 100));

  return {
    lowTicket,
    lowCM,
    lowName,
    avgTkt,
    cmAvg,
    highTicket,
    highCM,
    highName,
    mixTicket,
    mixCM,
    dailyClientsLow,
    dailyClientsMix,
    dailyClientsAvg,
    dailyClientsHigh,
    perChairLow,
    perChairMix,
    perChairAvg,
    perChairHigh,
    chairCapacityPercent,
    rawLowCM,
    rawMixCM,
    rawAvgCM,
    rawHighCM,
    cmrLow,
    cmrMix,
    cmrAvg,
    cmrHigh,
    isAchievableLow,
    isAchievableMix,
    isAchievableAvg,
    isAchievableHigh,
    dailyRevenueLow,
    dailyRevenueMix,
    dailyRevenueAvg,
    dailyRevenueHigh,
  };
}

/**
 * Professional Salon Specialist: Discount Impact Calculator
 * Demonstrates the dramatic erosion of net profit caused by discounting
 */
export function calculateDiscountImpact(baseCost, originalPrice, discountPercent, commissionPercent = 0, taxRate = 0, isTaxInclusive = true) {
  const tRate = Math.min(PRICING_GUARDS.MAX_TAX_PERCENT, Math.max(0, toFiniteNumber(taxRate, 0)));
  const origPrice = Math.max(0, toFiniteNumber(originalPrice, 0));
  const discPercent = Math.max(0, Math.min(100, toFiniteNumber(discountPercent, 0)));
  const commPercent = Math.min(PRICING_GUARDS.MAX_COMMISSION_PERCENT, Math.max(0, toFiniteNumber(commissionPercent, 0)));
  const bCost = Math.max(0, toFiniteNumber(baseCost, 0));

  let origNetRevenue = origPrice;
  if (tRate > 0 && isTaxInclusive) {
    origNetRevenue = origPrice / (1 + tRate / 100);
  }
  const originalCommission = origNetRevenue * (commPercent / 100);
  const originalProfit = origNetRevenue - (bCost + originalCommission);
  const originalMargin = origNetRevenue > 0 ? (originalProfit / origNetRevenue) * 100 : 0;

  const discountedPrice = origPrice * (1 - discPercent / 100);
  let discNetRevenue = discountedPrice;
  if (tRate > 0 && isTaxInclusive) {
    discNetRevenue = discountedPrice / (1 + tRate / 100);
  }
  const discountedCommission = discNetRevenue * (commPercent / 100);
  const discountedProfit = discNetRevenue - (bCost + discountedCommission);
  const discountedMargin = discNetRevenue > 0 ? (discountedProfit / discNetRevenue) * 100 : 0;

  const profitLossPercent = originalProfit > 0 ? ((originalProfit - discountedProfit) / originalProfit) * 100 : 0;
  // Volume increase required to make the same total profit:
  const requiredVolumeMultiplier = (discountedProfit > 0 && originalProfit > 0)
    ? originalProfit / discountedProfit
    : (discountedProfit <= 0 ? 999 : 1);
  const requiredVolumeIncreasePercent = Math.max(0, (requiredVolumeMultiplier - 1) * 100);

  return {
    originalPrice: origPrice,
    originalProfit,
    originalMargin,
    discountedPrice,
    discountedProfit,
    discountedMargin,
    profitLossPercent,
    requiredVolumeIncreasePercent,
    isLoss: discountedProfit <= 0,
  };
}

/**
 * Professional Salon Specialist: Hair Length & Density Multipliers
 * Hair Length Tiers: Short, Medium, Long, Extra Long
 * Hair Density Tiers: Normal Density vs Thick / Coarse / Dense Hair
 */
export const HAIR_LENGTH_TIERS = Object.freeze({
  short: Object.freeze({ label: 'Short (Neck / Bob)', shortLabel: 'Short', productMultiplier: 0.75, timeMultiplier: 0.85 }),
  medium: Object.freeze({ label: 'Medium (Shoulder Length)', shortLabel: 'Medium', productMultiplier: 1.0, timeMultiplier: 1.0 }),
  long: Object.freeze({ label: 'Long (Mid-Back)', shortLabel: 'Long', productMultiplier: 1.45, timeMultiplier: 1.25 }),
  extraLong: Object.freeze({ label: 'Extra Long / Thick (Waist Length)', shortLabel: 'Extra Long', productMultiplier: 1.85, timeMultiplier: 1.5 }),
});

export const HAIR_DENSITY_TIERS = Object.freeze({
  normal: Object.freeze({
    label: 'Normal Density',
    shortLabel: 'Normal',
    productMultiplier: 1.0,
    timeMultiplier: 1.0,
    description: 'Standard hair thickness & density',
  }),
  thick: Object.freeze({
    label: 'Thick / Dense / Coarse',
    shortLabel: 'Thick / Dense',
    productMultiplier: 1.30,
    timeMultiplier: 1.20,
    description: '+30% product chemicals, +20% styling / ironing time',
  }),
});

/**
 * Checks whether a service is variable across hair length and thickness.
 * Strictly excludes skincare, waxing, threading, facial, cleanup, and grooming services.
 */
export function isHairVariableService(service = {}) {
  if (!service) return false;
  const cat = String(service.category || '').toLowerCase();
  const name = String(service.name || '').toLowerCase();

  // Skincare, waxing, threading, and body treatments CANNOT be hair variable
  if (
    cat.includes('wax') ||
    cat.includes('skin') ||
    cat.includes('facial') ||
    cat.includes('cleanup') ||
    cat.includes('threading') ||
    cat.includes('body') ||
    cat.includes('detan') ||
    cat.includes('d-tan') ||
    cat.includes('bleach') ||
    cat.includes('manicure') ||
    cat.includes('pedicure') ||
    cat.includes('nail') ||
    name.includes('wax') ||
    name.includes('facial') ||
    name.includes('cleanup') ||
    name.includes('threading') ||
    name.includes('bleach') ||
    name.includes('d-tan') ||
    name.includes('detan') ||
    name.includes('manicure') ||
    name.includes('pedicure') ||
    name.includes('beard') ||
    name.includes('shave') ||
    name.includes('curtain bangs')
  ) {
    return false;
  }

  // Non-variable single-charge or fixed-length items
  if (name.includes('short length') || name.includes('medium length') || name.includes('long length')) return false;

  // Explicit flags
  if (service.hasHairLengthMatrix === true || service.isVariableLength === true) return true;
  if (service.hasHairLengthMatrix === false && service.isVariableLength === false) return false;
  if (service.lengthTiers && (service.lengthTiers.medium || service.lengthTiers.long || service.lengthTiers.short)) return true;

  if (cat.includes('treatment') || cat.includes('color') || cat.includes('hair spa') || cat === 'hair') {
    return true;
  }

  if (
    name.includes('kera') ||
    name.includes('rebonding') ||
    name.includes('straightening') ||
    name.includes('botox') ||
    name.includes('plast') ||
    name.includes('blow dry') ||
    name.includes('ironing') ||
    name.includes('steampod') ||
    name.includes('tongs') ||
    name.includes('spa') ||
    name.includes('color') ||
    name.includes('balayage') ||
    name.includes('highlight') ||
    name.includes('hair cut') ||
    name.includes('haircut') ||
    name.includes('hair wash')
  ) {
    return true;
  }

  return false;
}

/**
 * Calculates length and density adjusted economics.
 * Defaults densityKey to 'normal' for 100% backward compatibility.
 * Incorporates TDABC chemical dosage scaling, hands-on stylist application time,
 * and total chair overhead occupancy.
 */
export function calculateLengthAdjustedPricing(baseService = {}, lengthKey = 'medium', salonData = {}, densityKey = 'normal') {
  const service = baseService || {};
  const lengthTier = HAIR_LENGTH_TIERS[lengthKey] || HAIR_LENGTH_TIERS.medium;
  const densityTier = HAIR_DENSITY_TIERS[densityKey] || HAIR_DENSITY_TIERS.normal;

  const totalProductMultiplier = lengthTier.productMultiplier * densityTier.productMultiplier;
  const totalTimeMultiplier = lengthTier.timeMultiplier * densityTier.timeMultiplier;

  const adjustedMaterials = (service.materials || []).map((m) => ({
    ...m,
    quantity: (Number(m?.quantity) || 0) * totalProductMultiplier,
  }));

  const adjustedDuration = Math.round((Number(service.durationMinutes) || 30) * totalTimeMultiplier);
  const adjustedHandsOn = service.handsOnMinutes !== undefined
    ? Math.min(adjustedDuration, Math.round(Number(service.handsOnMinutes) * totalTimeMultiplier))
    : undefined;

  const densitySuffix = densityKey === 'thick' ? ' [Thick Hair]' : '';
  const virtualService = {
    ...service,
    durationMinutes: adjustedDuration,
    ...(adjustedHandsOn !== undefined ? { handsOnMinutes: adjustedHandsOn } : {}),
    materials: adjustedMaterials,
    name: `${service.name || 'Service'} - ${lengthTier.label}${densitySuffix}`,
  };

  const eco = calculateServiceEconomics(virtualService, salonData);

  // If explicit length tier price exists, use it; otherwise, use the TDABC recommended price
  const tiers = service.lengthTiers;
  const rawTierPrice = Number(tiers?.[lengthKey]);
  const tierPrice = (Number.isFinite(rawTierPrice) && rawTierPrice > 0)
    ? rawTierPrice
    : eco.recommendedPrice;

  const finalTierMenuPrice = densityKey === 'thick' ? Math.round((tierPrice * 1.15) / 10) * 10 : tierPrice;

  return {
    ...eco,
    lengthKey,
    densityKey,
    lengthLabel: lengthTier.label,
    lengthShortLabel: lengthTier.shortLabel,
    densityLabel: densityTier.label,
    densityShortLabel: densityTier.shortLabel,
    productMultiplier: totalProductMultiplier,
    timeMultiplier: totalTimeMultiplier,
    tierMenuPrice: finalTierMenuPrice,
  };
}

/**
 * Generates the full 2D Hair Matrix (4 Lengths x 2 Densities = 8 Variants)
 * with complete TDABC costing and profit metrics for each.
 */
export function calculateFullHairMatrix(baseService = {}, salonData = {}) {
  const service = baseService || {};
  const lengthKeys = ['short', 'medium', 'long', 'extraLong'];
  const densityKeys = ['normal', 'thick'];

  const matrix = [];
  lengthKeys.forEach((lKey) => {
    densityKeys.forEach((dKey) => {
      const eco = calculateLengthAdjustedPricing(service, lKey, salonData, dKey);
      matrix.push({
        id: `${service.id || 'srv'}_${lKey}_${dKey}`,
        lengthKey: lKey,
        densityKey: dKey,
        lengthLabel: HAIR_LENGTH_TIERS[lKey].label,
        lengthShortLabel: HAIR_LENGTH_TIERS[lKey].shortLabel,
        densityLabel: HAIR_DENSITY_TIERS[dKey].label,
        densityShortLabel: HAIR_DENSITY_TIERS[dKey].shortLabel,
        productMultiplier: eco.productMultiplier,
        timeMultiplier: eco.timeMultiplier,
        durationMinutes: eco.durationMinutes,
        handsOnMinutes: eco.handsOnMinutes,
        productCost: eco.productCost,
        laborCost: eco.laborCost,
        overheadCost: eco.overheadCost,
        baseCost: eco.baseCost,
        recommendedPrice: eco.recommendedPrice,
        clientDisplayPrice: eco.clientDisplayPrice,
        tierMenuPrice: eco.tierMenuPrice,
        recommendedNetProfit: eco.recommendedNetProfit,
        recommendedNetMarginPercent: eco.recommendedNetMarginPercent,
        materialsBreakdown: eco.materialsBreakdown,
        assignedStaffName: eco.assignedStaffName,
        commissionPercent: eco.commissionPercent,
      });
    });
  });

  return {
    serviceId: service.id,
    serviceName: service.name,
    category: service.category,
    currentMenuPrice: Number(service.currentMenuPrice) || 0,
    matrix,
  };
}

/**
 * Canonical Hair Length Matrix Pricing Helper
 * Computes exact 4-tier TDABC length rates for a service (Normal and Thick Density).
 * Single source of truth for MenuDestination, MenuCardTab, modals, and presets.
 */
export function calculateServiceLengthMatrix(baseService = {}, salonData = {}) {
  const service = baseService || {};
  const full = calculateFullHairMatrix(service, salonData);

  const recommendedTiers = {};
  const thickRecommendedTiers = {};
  const durationTiers = {};
  const economics = {};

  for (const row of full.matrix) {
    if (row.densityKey === 'normal') {
      recommendedTiers[row.lengthKey] = row.recommendedPrice;
      durationTiers[row.lengthKey] = row.durationMinutes;
    } else if (row.densityKey === 'thick') {
      thickRecommendedTiers[row.lengthKey] = row.recommendedPrice;
    }
    economics[`${row.lengthKey}_${row.densityKey}`] = row;
  }

  // Tiers adjusted to owner's menu price if set, otherwise TDABC recommended prices
  const ownerPrice = Number(service.currentMenuPrice) || 0;
  const normalTiers = ownerPrice > 0
    ? getServiceLengthTiers(service, ownerPrice, salonData)
    : recommendedTiers;

  // Thick tiers scaled proportionally from normal tiers (+15% to +20%)
  const thickTiers = {};
  for (const lKey of ['short', 'medium', 'long', 'extraLong']) {
    const normP = normalTiers[lKey] || recommendedTiers[lKey] || 0;
    const recThick = thickRecommendedTiers[lKey] || Math.round((normP * 1.20) / 10) * 10;
    if (ownerPrice > 0 && recommendedTiers[lKey] > 0) {
      const thickRatio = recThick / recommendedTiers[lKey];
      thickTiers[lKey] = Math.max(normP + 10, Math.round((normP * thickRatio) / 10) * 10);
    } else {
      thickTiers[lKey] = recThick;
    }
  }

  return {
    serviceId: service.id,
    serviceName: service.name,
    category: service.category,
    currentMenuPrice: ownerPrice,
    tiers: normalTiers, // { short, medium, long, extraLong } (adjusted to owner manual price)
    recommendedTiers,   // Pure TDABC target floor recommendations
    thickTiers,         // { short, medium, long, extraLong }
    thickRecommendedTiers,
    durationTiers,     // { short, medium, long, extraLong }
    fullMatrix: full.matrix,
    economics,
  };
}

/**
 * Direct shortcut to retrieve or calculate 4-tier length prices.
 */
export function calculateServiceLengthTiers(service = {}, salonData = {}) {
  const matrixResult = calculateServiceLengthMatrix(service, salonData);
  return matrixResult.tiers;
}

/**
 * Salon Business Operations: Calculates total monthly fixed financial commitments
 * Combines normalized overheads and stylist base payroll
 */
export function calculateMonthlyFixedCommitment(salonData = {}) {
  const data = salonData || {};
  const expenses = Array.isArray(data.expenses) ? data.expenses : [];
  const staff = Array.isArray(data.staff) ? data.staff : [];
  const totalOverheads = calculateTotalOverheads(expenses);
  const totalPayroll = staff.reduce((sum, s) => sum + Math.max(0, toFiniteNumber(s?.monthlyBaseSalary, 0)), 0);
  return {
    totalOverheads,
    totalPayroll,
    totalCommitment: totalOverheads + totalPayroll,
  };
}

/**
 * Professional Salon Specialist: Combo Package Economics
 * Calculates bundled service economics with shared overhead and reduced turnaround buffer
 */
export function calculateComboEconomics(selectedServiceIds = [], salonData = {}, comboDiscountPercent = 15, durationEfficiency = 0.85) {
  const data = salonData || {};
  const allServices = Array.isArray(data.services) ? data.services : [];
  const ids = Array.isArray(selectedServiceIds) ? selectedServiceIds : [];
  const salonInfo = data.salonInfo || {};

  const chosenServices = ids
    .map((id) => allServices.find((s) => s && s.id === id))
    .filter(Boolean);

  if (chosenServices.length === 0) {
    return {
      chosen: [],
      totalCurrentPrice: 0,
      totalDuration: 0,
      combinedBaseCost: 0,
      totalProductCost: 0,
      totalLaborCost: 0,
      combinedOverheadCost: 0,
      regularCombinedPrice: 0,
      discountedOfferPrice: 0,
      taxAmount: 0,
      netRevenue: 0,
      comboNetProfit: 0,
      comboMarginPercent: 0,
      commissionAmt: 0,
      commissionPercent: 0,
      consolidatedMaterials: [],
    };
  }

  const evaluatedList = chosenServices.map((s) => calculateServiceEconomics(s, data));
  const totalCurrentPrice = evaluatedList.reduce((sum, s) => sum + toFiniteNumber(s.currentMenuPrice, 0), 0);
  const totalProductCost = evaluatedList.reduce((sum, s) => sum + toFiniteNumber(s.productCost, 0), 0);
  const totalLaborCost = evaluatedList.reduce((sum, s) => sum + toFiniteNumber(s.laborCost, 0), 0);

  // In a package bundle, turnaround setup buffer is shared.
  // Coerce efficiency to a finite number so NaN/null can never produce NaN duration at scale.
  const rawTotalDuration = evaluatedList.reduce((sum, s) => sum + toFiniteNumber(s.durationMinutes, 0), 0);
  const effNum = toFiniteNumber(durationEfficiency, 0.85);
  const totalDuration = Math.round(rawTotalDuration * Math.max(0.5, Math.min(1.0, effNum)));

  const overheadRates = calculateHourlyOverheadRate(data.expenses, data.capacity);
  const combinedOverheadCost = overheadRates.minuteRate * totalDuration;
  const combinedBaseCost = totalProductCost + totalLaborCost + combinedOverheadCost;

  // Average commission across the bundled services
  const commPercent = evaluatedList.length > 0
    ? evaluatedList.reduce((sum, s) => sum + s.commissionPercent, 0) / evaluatedList.length
    : 8;

  const targetMargin = toFiniteNumber(salonInfo.defaultTargetMargin ?? 35, 35);
  const divisor = Math.max(PRICING_GUARDS.MIN_MARGIN_DIVISOR, 1 - (targetMargin + commPercent) / 100);
  const rawRecommendedPrice = combinedBaseCost / divisor;
  const comboRounding = salonInfo.roundingMethod || 'nearest-50';

  const taxRate = getEffectiveTaxRate(salonInfo);
  const isTaxInclusive = salonInfo.taxInclusive !== false;

  let regularCombinedPrice = 0;
  if (taxRate > 0 && isTaxInclusive) {
    regularCombinedPrice = applyRounding(rawRecommendedPrice * (1 + taxRate / 100), comboRounding);
  } else {
    regularCombinedPrice = applyRounding(rawRecommendedPrice, comboRounding);
  }

  const discount = Math.max(0, Math.min(90, toFiniteNumber(comboDiscountPercent, 0)));
  const rawDiscountedPrice = totalCurrentPrice * (1 - discount / 100);
  const discountedOfferPrice = applyRounding(rawDiscountedPrice, comboRounding);

  let netRevenue = discountedOfferPrice;
  let taxAmount = 0;
  if (taxRate > 0) {
    if (isTaxInclusive) {
      netRevenue = discountedOfferPrice / (1 + taxRate / 100);
      taxAmount = discountedOfferPrice - netRevenue;
    } else {
      taxAmount = discountedOfferPrice * (taxRate / 100);
    }
  }

  const commissionAmt = netRevenue * (commPercent / 100);
  const comboNetProfit = netRevenue - (combinedBaseCost + commissionAmt);
  const comboMarginPercent = netRevenue > 0 ? (comboNetProfit / netRevenue) * 100 : 0;

  // Consolidate recipe materials across chosen services by productId
  const aggregatedMaterialsMap = new Map();
  for (const s of chosenServices) {
    const rawMaterials = (Array.isArray(s.materials) && s.materials.length > 0)
      ? s.materials
      : (Array.isArray(s.materialsBreakdown) ? s.materialsBreakdown : []);
    for (const m of rawMaterials) {
      if (m && m.productId) {
        const qty = Math.max(0, toFiniteNumber(m.quantity, 0));
        aggregatedMaterialsMap.set(m.productId, (aggregatedMaterialsMap.get(m.productId) || 0) + qty);
      }
    }
  }
  const consolidatedMaterials = Array.from(aggregatedMaterialsMap.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));

  return {
    chosen: evaluatedList,
    totalCurrentPrice,
    totalDuration,
    combinedBaseCost,
    totalProductCost,
    totalLaborCost,
    combinedOverheadCost,
    regularCombinedPrice,
    discountedOfferPrice,
    taxAmount,
    netRevenue,
    comboNetProfit,
    comboMarginPercent,
    commissionAmt,
    commissionPercent: commPercent,
    consolidatedMaterials,
  };
}

/**
 * Professional Salon Business Management: Profit & Revenue Goal Planner (CVP Model)
 * Derives required revenue and client footfall from target net profit
 */
export function calculateMonthlyTargetPlan(salonData = {}, targetOwnerProfit = 125000, avgTicketSize = 650, serviceEconomics = null) {
  const data = salonData || {};
  const capacity = data.capacity || {};
  const { totalCommitment } = calculateMonthlyFixedCommitment(data);

  const desiredProfit = Math.max(0, toFiniteNumber(targetOwnerProfit, 0));
  const ticketSize = Math.max(1, toFiniteNumber(avgTicketSize, 650));

  // Variable cost ratio (Product COGS + Stylist Commission on revenue)
  // Derive dynamically from catalog if available, or fall back to industry benchmark 18% (10% COGS + 8% commission)
  const catalog = serviceEconomics ?? (Array.isArray(data.services) ? data.services.map((s) => calculateServiceEconomics(s, data)) : []);
  const netSales = catalog.reduce((sum, service) => sum + service.currentNetRevenue, 0);
  const variableCosts = catalog.reduce((sum, service) => sum + service.productCost + service.currentCommissionAmt, 0);
  const variableCostRatio = catalog.length === 0 ? 0.18 : netSales > 0 ? variableCosts / netSales : 1;
  const contributionMarginRatio = 1 - variableCostRatio;
  const goal = totalCommitment + desiredProfit;
  const isAchievable = goal === 0 || contributionMarginRatio > 0;
  const requiredRevenue = goal === 0 ? 0 : isAchievable ? goal / contributionMarginRatio : null;
  const workingDays = Math.max(1, Number(capacity.workingDaysPerMonth) || 26);
  const dailyRevenue = isAchievable ? requiredRevenue / workingDays : null;
  const totalClientsMonth = isAchievable ? Math.ceil(requiredRevenue / ticketSize) : null;
  const dailyClients = isAchievable ? Math.ceil(totalClientsMonth / workingDays) : null;
  const totalStations = Math.max(1, (Number(capacity.hairStations) || 0) + (Number(capacity.treatmentRooms) || 0));
  const clientsPerChairDay = isAchievable ? Number((dailyClients / totalStations).toFixed(1)) : null;

  return {
    monthlyFixedCommitment: totalCommitment,
    isAchievable,
    variableCostRatio,
    contributionMarginRatio,
    requiredRevenue,
    dailyRevenue,
    totalClientsMonth,
    dailyClients,
    clientsPerChairDay,
    totalStations,
  };
}

/**
 * Mathematical Invariant Verification Engine
 * Runs deep sanity checks across all pricing calculations, invariants, and edge cases
 * to guarantee that no UI, style, or code changes break mathematical rigor.
 */
export function verifyMathematicalIntegrity(salonData) {
  const errors = [];
  const warnings = [];

  if (!salonData || typeof salonData !== 'object') {
    return { isHealthy: false, errors: ['Invalid or null salonData object'], warnings, verifiedServicesCount: 0 };
  }

  // Check 1: Overheads & Billable Hours
  const overhead = calculateHourlyOverheadRate(salonData.expenses, salonData.capacity);
  if (!Number.isFinite(overhead.monthlyTotal) || overhead.monthlyTotal < 0) {
    errors.push(`Invalid monthly overhead total: ${overhead.monthlyTotal}`);
  }
  if (!Number.isFinite(overhead.billableHours) || overhead.billableHours <= 0) {
    errors.push(`Invalid billable chair hours: ${overhead.billableHours}`);
  }
  // An empty expense list is valid during setup and for rent-free salons.
  if (!Number.isFinite(overhead.minuteRate) || overhead.minuteRate < 0 ||
      (overhead.minuteRate === 0 && salonData.expenses?.length)) {
    errors.push(`Invalid overhead minute rate: ${overhead.minuteRate}`);
  }

  // Check 2: Staff Rates
  const staffList = Array.isArray(salonData.staff) ? salonData.staff : [];
  for (const st of staffList) {
    const rate = calculateStaffLaborRate(st, salonData.capacity);
    if (!Number.isFinite(rate.hourlyRate) || rate.hourlyRate < 0) {
      errors.push(`Staff ${st.name || st.id}: invalid hourly rate ${rate.hourlyRate}`);
    }
    if (!Number.isFinite(rate.minuteRate) || rate.minuteRate < 0) {
      errors.push(`Staff ${st.name || st.id}: invalid minute rate ${rate.minuteRate}`);
    }
    if (!Number.isFinite(rate.commissionPercent) || rate.commissionPercent < 0 || rate.commissionPercent > 100) {
      errors.push(`Staff ${st.name || st.id}: invalid commission percentage ${rate.commissionPercent}`);
    }
  }

  // Check 3: Blended Staff Rate
  const blended = calculateBlendedSalonLaborRate(salonData.staff, salonData.capacity);
  if (!Number.isFinite(blended.minuteRate) || blended.minuteRate < 0) {
    errors.push(`Invalid blended labor minute rate: ${blended.minuteRate}`);
  }

  // Check 4: Service Economics & Margin/Markup Inversion on All Services
  const services = Array.isArray(salonData.services) ? salonData.services : [];
  for (const s of services) {
    const eco = calculateServiceEconomics(s, salonData);
    if (!Number.isFinite(eco.baseCost) || eco.baseCost < 0) {
      errors.push(`Service ${s.name}: invalid base cost ${eco.baseCost}`);
    }
    if (eco.recommendedPrice === 0) {
      errors.push(`The suggested price for ${s.name} rounds to zero. Check service costs in Menu and rounding in Settings before using this suggestion.`);
    } else if (!Number.isFinite(eco.recommendedPrice) || eco.recommendedPrice < 0) {
      errors.push(`Service ${s.name}: invalid recommended price ${eco.recommendedPrice}`);
    }
    if (!Number.isFinite(eco.clientDisplayPrice) || eco.clientDisplayPrice <= 0) {
      errors.push(`Service ${s.name}: invalid client display price ${eco.clientDisplayPrice}`);
    }
    if (!Number.isFinite(eco.recommendedNetProfit)) {
      errors.push(`Service ${s.name}: non-finite recommended net profit ${eco.recommendedNetProfit}`);
    }
    if (eco.handsOnMinutes > eco.durationMinutes) {
      errors.push(`Service ${s.name}: hands-on minutes (${eco.handsOnMinutes}) cannot exceed total duration (${eco.durationMinutes})`);
    }

    // Verify mathematical price inversion formula:
    if (eco.pricingModel === 'margin') {
      const deduction = (eco.targetMarginPercent + eco.commissionPercent) / 100;
      const divisor = Math.max(0.05, 1 - deduction);
      const expectedBaseCost = eco.rawRecommendedPrice * divisor;
      const diff = Math.abs(expectedBaseCost - eco.baseCost);
      if (diff > 0.01) {
        errors.push(`Service ${s.name}: margin inversion failed with diff ${diff}`);
      }
    } else {
      const markupMultiplier = 1 + (eco.targetMarginPercent + eco.commissionPercent) / 100;
      const expectedPrice = eco.baseCost * markupMultiplier;
      const diff = Math.abs(expectedPrice - eco.rawRecommendedPrice);
      if (diff > 0.01) {
        errors.push(`Service ${s.name}: markup inversion failed with diff ${diff}`);
      }
    }
  }

  // Check 5: Tax configuration bounds
  const taxRate = getEffectiveTaxRate(salonData.salonInfo);
  if (taxRate < 0 || taxRate > 50) {
    errors.push(`Invalid tax rate percentage: ${taxRate}% (must be between 0% and 50%)`);
  }

  // Check 6: CVP Target Planner
  const targetPlan = calculateMonthlyTargetPlan(salonData);
  if (targetPlan.isAchievable && (!Number.isFinite(targetPlan.requiredRevenue) || targetPlan.requiredRevenue < targetPlan.monthlyFixedCommitment)) {
    errors.push(`Target planner required revenue ${targetPlan.requiredRevenue} is lower than fixed bills`);
  }

  // Check 7: Combo Package Engine
  if (services.length >= 2) {
    const comboCheck = calculateComboEconomics([services[0].id, services[1].id], salonData);
    if (!Number.isFinite(comboCheck.combinedBaseCost) || comboCheck.combinedBaseCost < 0) {
      errors.push(`Combo verification failed: invalid combined base cost ${comboCheck.combinedBaseCost}`);
    }
    if (!Array.isArray(comboCheck.consolidatedMaterials)) {
      errors.push('Combo verification failed: consolidatedMaterials is not an array');
    } else {
      const pIds = comboCheck.consolidatedMaterials.map((m) => m.productId);
      if (new Set(pIds).size !== pIds.length) {
        errors.push('Combo verification failed: consolidatedMaterials contains duplicate product IDs');
      }
    }
  }

  // Check 8: Discount Profit Erosion Calculator
  const discCheck = calculateDiscountImpact(200, 500, 20, 10, taxRate, salonData.salonInfo?.taxInclusive !== false);
  if (!Number.isFinite(discCheck.discountedProfit) || !Number.isFinite(discCheck.profitLossPercent)) {
    errors.push('Discount erosion verification failed: non-finite profit or profit loss percentage');
  }

  return {
    isHealthy: errors.length === 0,
    errors,
    warnings,
    verifiedServicesCount: services.length,
  };
}

/**
 * Powerful Price Suggestion Engine — expert layer ON TOP of TDABC.
 * ------------------------------------------------------------------
 * Why this exists: `recommendedPrice` (Target/Safe price) is a single
 * cost-plus point estimate. Owners need to know: should I apply it NOW,
 * in STEPS, or NOT AT ALL? This engine answers that without changing
 * any core math (recommendedPrice stays the single source of truth).
 *
 * Salon-pricing experts encoded here:
 * - Financial guard: never suggest below break-even floor; never
 *   auto-lower a healthy over-target price (protects revenue).
 * - Behavioural guard: hikes >25% in one go scare regulars — offer a
 *   gentler Step-1 phased price + flag mind-barriers (499/999/1999…).
 * - Demand guard: frequent low-ticket services (cuts, beard, threading)
 *   are price-sensitive — flag them even on moderate hikes.
 * - Confidence guard: incomplete recipes or team-average costing lower
 *   confidence so owners verify before applying.
 *
 * Pure, guarded, never throws. All numbers finite.
 */
export const PRICE_SUGGESTION_GUARDS = Object.freeze({
  MIN_MEANINGFUL_RUPEES: 5,
  MIN_MEANINGFUL_PCT: 1,
  NUDGE_MAX_PCT: 15,
  LARGE_HIKE_PCT: 25,
  HUGE_HIKE_PCT: 50,
  MAX_SINGLE_STEP_PCT: 25,
  OVERPRICED_PCT: 15,
  PREMIUM_EXTRA_MARGIN_PTS: 12,
  PREMIUM_MAX_MARGIN: 70,
  PSYCHOLOGICAL_BARRIERS: Object.freeze([99, 149, 199, 249, 299, 399, 499, 699, 999, 1499, 1999, 2999, 4999, 9999]),
});

/**
 * Break-even floor price (0% profit): covers products + stylist time +
 * shop share + stylist commission, nothing kept. Never charge below this.
 * Implemented as a virtual 0%-margin economics call so tax, rounding and
 * margin/markup models stay perfectly consistent with the core engine.
 */
export function calculateFloorPrice(service = {}, salonData = {}) {
  try {
    const virtual = { ...(service || {}), targetMarginPercent: 0 };
    const eco = calculateServiceEconomics(virtual, salonData || {});
    const p = toFiniteNumber(eco?.recommendedPrice, 0);
    return Number.isFinite(p) && p >= 0 ? p : 0;
  } catch {
    return 0;
  }
}

/**
 * Premium stretch ceiling: target margin + 12pts (capped at 70%).
 * Useful as an upsell anchor for bridal / low-frequency luxury work.
 * Not the primary suggestion — shown as context only.
 */
export function calculatePremiumPrice(service = {}, salonData = {}) {
  try {
    const s = service || {};
    const rawTarget = s.targetMarginPercent ?? salonData?.salonInfo?.defaultTargetMargin ?? 35;
    const base = toFiniteNumber(rawTarget, 35);
    const stretched = Math.min(
      PRICE_SUGGESTION_GUARDS.PREMIUM_MAX_MARGIN,
      Math.max(0, base + PRICE_SUGGESTION_GUARDS.PREMIUM_EXTRA_MARGIN_PTS)
    );
    const virtual = { ...s, targetMarginPercent: stretched };
    const eco = calculateServiceEconomics(virtual, salonData || {});
    const p = toFiniteNumber(eco?.recommendedPrice, 0);
    return Number.isFinite(p) && p >= 0 ? p : 0;
  } catch {
    return 0;
  }
}

function findBarrierCrossed(fromPrice, toPrice) {
  const lo = Math.min(toFiniteNumber(fromPrice, 0), toFiniteNumber(toPrice, 0));
  const hi = Math.max(toFiniteNumber(fromPrice, 0), toFiniteNumber(toPrice, 0));
  if (!(hi > lo)) return null;
  const barriers = PRICE_SUGGESTION_GUARDS.PSYCHOLOGICAL_BARRIERS;
  let crossed = null;
  for (const b of barriers) {
    if (b > lo && b <= hi) crossed = b;
  }
  return crossed;
}

function isFrequentPriceSensitiveService(service = {}, currentPrice = 0) {
  const price = toFiniteNumber(currentPrice, 0);
  if (price <= 0 || price >= 800) return false;
  const hay = `${service?.category || ''} ${service?.name || ''}`.toLowerCase();
  return /cut|beard|shav|thread|wash|blow|trim|groom|barber|fade|lineup/i.test(hay);
}

/**
 * Full smart suggestion for ONE service.
 * @param {object} service raw service object
 * @param {object} salonData full salon data
 * @param {object} ecoOverride optional pre-computed calculateServiceEconomics output (saves recompute in lists)
 * @returns {object} suggestion with action, prices, profit impact, confidence, plain-English reasons
 */
export function calculatePriceSuggestion(service = {}, salonData = {}, ecoOverride = null) {
  try {
    const s = service || {};
    const data = salonData || {};
    const eco = ecoOverride && typeof ecoOverride === 'object'
      ? ecoOverride
      : calculateServiceEconomics(s, data);

    const rounding = data?.salonInfo?.roundingMethod || 'nearest-10';
    const target = Math.max(0, toFiniteNumber(eco?.recommendedPrice, 0));
    const current = Math.max(0, toFiniteNumber(eco?.currentMenuPrice ?? s?.currentMenuPrice, 0));
    const baseCost = Math.max(0, toFiniteNumber(eco?.baseCost, 0));
    const commissionPercent = Math.min(100, Math.max(0, toFiniteNumber(eco?.commissionPercent, 0)));
    const targetMargin = toFiniteNumber(eco?.targetMarginPercent ?? s?.targetMarginPercent ?? data?.salonInfo?.defaultTargetMargin ?? 35, 35);
    const health = eco?.healthStatus || 'unknown';
    const duration = Math.max(1, toFiniteNumber(eco?.durationMinutes ?? s?.durationMinutes, 30));

    const floor = calculateFloorPrice(s, data);
    const premium = calculatePremiumPrice(s, data);

    const diff = target - current;
    const diffPct = current > 0 ? (diff / current) * 100 : (target > 0 ? 100 : 0);
    const absDiffPct = Math.abs(diffPct);

    const profitNow = toFiniteNumber(eco?.currentNetProfit, 0);
    const profitAfter = toFiniteNumber(eco?.recommendedNetProfit, 0);
    const profitGain = profitAfter - profitNow;
    const marginNow = toFiniteNumber(eco?.currentNetMarginPercent, 0);
    const marginAfter = toFiniteNumber(eco?.recommendedNetMarginPercent, 0);

    const G = PRICE_SUGGESTION_GUARDS;
    const trivial = current > 0 && target > 0
      && Math.abs(diff) < G.MIN_MEANINGFUL_RUPEES
      && absDiffPct < G.MIN_MEANINGFUL_PCT;

    // ---- Action decision (revenue-safe: never auto-lower healthy prices) ----
    let action = 'review';
    if (!Number.isFinite(current) || current <= 0) {
      action = target > 0 ? 'set-new' : 'review';
    } else if (trivial) {
      action = 'keep';
    } else if (target <= current) {
      const overByPct = ((current - target) / Math.max(1, target)) * 100;
      if (health === 'healthy' || overByPct < G.OVERPRICED_PCT) {
        action = 'keep';
      } else {
        action = 'review-lower';
      }
    } else {
      // target > current : a raise is mathematically justified
      const large = diffPct > G.LARGE_HIKE_PCT;
      if (health === 'loss') {
        action = large ? 'fix-urgent-phased' : 'fix-urgent';
      } else if (health === 'low-margin') {
        action = large ? 'raise-phased' : 'raise';
      } else if (health === 'healthy') {
        action = diffPct <= G.NUDGE_MAX_PCT ? 'nudge' : (large ? 'raise-phased' : 'raise');
      } else {
        action = large ? 'raise-phased' : 'raise';
      }
    }

    // Data-quality guard (auditor): with no measurable cost base or no valid
    // target, any raise/keep verdict is untrustworthy — force human review.
    // T-107: also block auto-apply when targetMargin + commission >= 95%.
    // Placed before phasing so no Step-1 is derived from fiction.
    if (eco?.priceWarning === 'margin-commission-degenerate') {
      action = 'review';
    } else if (current > 0 && (!(target > 0) || !(baseCost > 0))) {
      action = 'review';
    }

    // ---- Phased Step-1 price for large jumps ----
    let phasedPrice = null;
    if ((action === 'fix-urgent-phased' || action === 'raise-phased') && current > 0 && target > current) {
      const stepCap = current * (1 + G.MAX_SINGLE_STEP_PCT / 100);
      const halfway = current + (target - current) * 0.5;
      let candidate = Math.min(stepCap, halfway);
      // If currently bleeding below floor, Step-1 must at least stop the bleed.
      if (current < floor && floor < target) candidate = Math.max(candidate, Math.min(floor, target));
      candidate = toFiniteNumber(candidate, 0);
      if (candidate > current + 1 && candidate < target - 1) {
        let rounded = applyRounding(candidate, rounding);
        if (!Number.isFinite(rounded) || rounded <= current) {
          rounded = applyRounding(current + Math.max(10, current * 0.1), rounding);
        }
        if (Number.isFinite(rounded) && rounded > current && rounded < target) {
          phasedPrice = rounded;
        } else if (Number.isFinite(rounded) && rounded >= target) {
          phasedPrice = null;
        }
      }
      if (phasedPrice !== null && target - phasedPrice < G.MIN_MEANINGFUL_RUPEES) phasedPrice = null;
      // Rounding (e.g. nearest-100) can drag Step-1 back under the floor —
      // a phased step that still loses cash is worse than no step.
      if (phasedPrice !== null && phasedPrice < floor) {
        phasedPrice = (floor > current && floor < target) ? floor : null;
      }
      if (phasedPrice !== null && (phasedPrice <= current || target - phasedPrice < G.MIN_MEANINGFUL_RUPEES)) {
        phasedPrice = null;
      }
      // If no step survives validation, say so honestly — never promise a
      // phased path the buttons can't offer.
      if (phasedPrice === null) {
        if (action === 'fix-urgent-phased') action = 'fix-urgent';
        else if (action === 'raise-phased') action = 'raise';
      }
    }

    // ---- Profit if Step-1 is applied (same tax/commission handling as core) ----
    let profitAfterPhased = null;
    let marginAfterPhased = null;
    if (phasedPrice !== null) {
      try {
        const taxRate = getEffectiveTaxRate(data?.salonInfo);
        const isTaxInclusive = data?.salonInfo?.taxInclusive !== false;
        let netPhased = phasedPrice;
        if (taxRate > 0 && isTaxInclusive) netPhased = phasedPrice / (1 + taxRate / 100);
        const commPhased = netPhased * (commissionPercent / 100);
        profitAfterPhased = netPhased - (baseCost + commPhased);
        marginAfterPhased = netPhased > 0 ? (profitAfterPhased / netPhased) * 100 : 0;
        if (!Number.isFinite(profitAfterPhased)) profitAfterPhased = null;
        if (!Number.isFinite(marginAfterPhased)) marginAfterPhased = null;
      } catch {
        profitAfterPhased = null;
        marginAfterPhased = null;
      }
    }

    // ---- Risk flags (anchored raises only: a service with no menu price yet
    // has no regulars to scare and no barrier to cross) ----
    const riskFlags = [];
    const hasAnchor = current > 0 && target > current;
    if (hasAnchor && diffPct > G.LARGE_HIKE_PCT) riskFlags.push('large-hike');
    if (hasAnchor && diffPct > G.HUGE_HIKE_PCT) riskFlags.push('huge-hike');
    const barrierCrossed = hasAnchor ? findBarrierCrossed(current, target) : null;
    if (barrierCrossed !== null) riskFlags.push('crosses-barrier');
    if (hasAnchor && isFrequentPriceSensitiveService(s, current)) riskFlags.push('frequent-service');
    if (current > 0 && current < floor) riskFlags.push('below-floor');
    if (action === 'review-lower') riskFlags.push('overpriced');
    if (hasAnchor && target >= 2000) riskFlags.push('high-ticket');

    // ---- Confidence ----
    let confidence = 'high';
    const confidenceNotes = [];
    const recipeTotal = Array.isArray(s?.materials) ? s.materials.length : 0;
    const recipeLinked = Array.isArray(eco?.materialsBreakdown) ? eco.materialsBreakdown.length : 0;
    const recipeIncomplete = recipeTotal > recipeLinked;
    if (recipeIncomplete) {
      confidence = 'medium';
      confidenceNotes.push('recipe-gap');
    }
    if (eco?.isBlendedLabor) {
      if (confidence === 'high') confidence = 'medium';
      confidenceNotes.push('team-average-costing');
    }
    if (!(baseCost > 0) || health === 'unknown' || !(target > 0)) {
      confidence = 'low';
      confidenceNotes.push('incomplete-costs');
    }

    // ---- Plain-English reasons (simple: zero jargon / pro: exact terms) ----
    const simpleReasons = [];
    const proReasons = [];
    const inr = (v) => `₹${Math.round(Math.abs(toFiniteNumber(v, 0))).toLocaleString('en-IN')}`;

    if (action === 'keep' && trivial) {
      simpleReasons.push(`Already at safe price — no change needed.`);
      proReasons.push(`Current price is within tolerance of target (|Δ| < ₹${G.MIN_MEANINGFUL_RUPEES} and < ${G.MIN_MEANINGFUL_PCT}%). No action.`);
    } else if (action === 'keep') {
      simpleReasons.push(`Your price already covers all costs and profit — keep it. Lowering would cut money you already earn.`);
      proReasons.push(`Current ₹${Math.round(current).toLocaleString('en-IN')} ≥ target ₹${Math.round(target).toLocaleString('en-IN')} with ${marginNow.toFixed(0)}% net margin. Auto-lowering suppressed to protect revenue.`);
    } else if (action === 'set-new') {
      simpleReasons.push(`No menu price set yet — safe price covers all costs plus profit.`);
      proReasons.push(`Current price is 0/unset. Floor ${inr(floor)}, target ${inr(target)} at ${targetMargin}% margin + ${commissionPercent}% commission.`);
    } else if (action === 'fix-urgent' || action === 'fix-urgent-phased') {
      simpleReasons.push(`You lose ${inr(profitNow)} on every booking (costs more than you charge).`);
      simpleReasons.push(`Safe price ${inr(target)} fixes the leak — you would keep ${inr(profitAfter)} per client instead.`);
      proReasons.push(`Loss: net ${inr(profitNow)} (${marginNow.toFixed(1)}% margin) vs target net ${inr(profitAfter)} (${marginAfter.toFixed(1)}%). Gap +${inr(diff)} (+${diffPct.toFixed(0)}%).`);
      if (phasedPrice !== null) {
        simpleReasons.push(`The full jump (+${diffPct.toFixed(0)}%) is big for regulars — Step-1 at ${inr(phasedPrice)} stops most of the loss first.`);
        proReasons.push(`Phased path: Step-1 ${inr(phasedPrice)} → final ${inr(target)} caps single-step at ${G.MAX_SINGLE_STEP_PCT}%.`);
      }
    } else if (action === 'raise' || action === 'raise-phased' || action === 'nudge') {
      if (health === 'low-margin') {
        simpleReasons.push(`Profit is thin — you keep only ${inr(profitNow)} per client.`);
      } else {
        simpleReasons.push(`You are below the safe price by ${inr(diff)} (+${diffPct.toFixed(0)}%).`);
      }
      simpleReasons.push(`At safe price ${inr(target)} you would keep ${inr(profitAfter)} per client (+${inr(Math.max(0, profitGain))} more).`);
      proReasons.push(`Current margin ${marginNow.toFixed(1)}% vs ${targetMargin}% target. Raise +${inr(diff)} (+${diffPct.toFixed(1)}%) lifts net from ${inr(profitNow)} to ${inr(profitAfter)}.`);
      if (phasedPrice !== null) {
        simpleReasons.push(`Big jump — start with Step-1 at ${inr(phasedPrice)}, then move to ${inr(target)} next month.`);
        proReasons.push(`Phased path: Step-1 ${inr(phasedPrice)} → final ${inr(target)}.`);
      }
    } else if (action === 'review-lower') {
      simpleReasons.push(`You charge well above the safe price — that is fine if clients pay happily. Review only if bookings drop.`);
      proReasons.push(`Current exceeds target by >${G.OVERPRICED_PCT}% yet healthy (${marginNow.toFixed(0)}% margin). Manual review advised; no auto-lower.`);
    } else if (eco?.priceWarning === 'margin-commission-degenerate') {
      confidence = 'low';
      if (!confidenceNotes.includes('degenerate-margin-commission')) confidenceNotes.push('degenerate-margin-commission');
      if (!riskFlags.includes('degenerate-margin-commission')) riskFlags.push('degenerate-margin-commission');
      simpleReasons.push(`Profit target (${targetMargin}%) + stylist commission (${commissionPercent}%) hits 95% or more — no safe auto-price can be set until one is lowered.`);
      proReasons.push(`Degenerate margin divisor guard (T-107): targetMargin (${targetMargin}%) + commission (${commissionPercent}%) >= 95%. Auto-apply suppressed.`);
    } else {
      simpleReasons.push(`Costs look incomplete — check the recipe and timing before changing the price.`);
      proReasons.push(`Unknown health / incomplete costs (base ${inr(baseCost)}, target ${inr(target)}). Verify inputs first.`);
    }
    if (riskFlags.includes('crosses-barrier') && barrierCrossed !== null) {
      simpleReasons.push(`Note: new price crosses ${inr(barrierCrossed)} — clients notice round numbers, so tell them what improved.`);
      proReasons.push(`Crosses psychological barrier ₹${barrierCrossed.toLocaleString('en-IN')}; expect higher elasticity at the threshold.`);
    }
    if (riskFlags.includes('frequent-service')) {
      simpleReasons.push(`This is a frequent, price-sensitive visit — even a small rise is noticed, so explain the value.`);
      proReasons.push(`High-frequency low-ticket service: demand is elastic; prefer Step-1 + value communication.`);
    }
    if (riskFlags.includes('below-floor')) {
      simpleReasons.push(`You charge below the minimum cost (${inr(floor)}) — every booking loses cash before profit.`);
      proReasons.push(`Current ${inr(current)} < floor ${inr(floor)} (0% margin break-even incl. commission).`);
    }
    if (confidence === 'medium' && recipeIncomplete) {
      simpleReasons.push(`Recipe looks incomplete (${recipeTotal - recipeLinked} item(s) missing) — real cost may be higher.`);
      proReasons.push(`materials.length (${recipeTotal}) > priced breakdown (${recipeLinked}); product cost understated.`);
    }
    if (confidence !== 'high' && confidenceNotes.includes('team-average-costing')) {
      simpleReasons.push(`Cost uses the team average — the actual stylist may cost more or less.`);
      proReasons.push(`Team-average costing applied; per-stylist cost may vary.`);
    }

    const shouldShowApply = action === 'nudge' || action === 'raise' || action === 'raise-phased'
      || action === 'fix-urgent' || action === 'fix-urgent-phased' || action === 'set-new';

    const perMinNow = profitNow / duration;
    const perMinAfter = profitAfter / duration;

    return {
      serviceId: s?.id,
      serviceName: s?.name,
      floorPrice: floor,
      targetPrice: target,
      premiumPrice: premium,
      currentPrice: current,
      diff,
      diffPct,
      phasedPrice,
      action,
      priceWarning: eco?.priceWarning || null,
      shouldShowApply,
      hasPhasedOption: phasedPrice !== null,
      confidence,
      confidenceNotes,
      riskFlags,
      barrierCrossed,
      isLargeHike: current > 0 && target > current && diffPct > G.LARGE_HIKE_PCT,
      isFrequentSensitive: riskFlags.includes('frequent-service'),
      profitNow,
      profitAfter,
      profitGain,
      profitAfterPhased,
      marginNow,
      marginAfter,
      marginAfterPhased,
      perMinNow: Number.isFinite(perMinNow) ? perMinNow : 0,
      perMinAfter: Number.isFinite(perMinAfter) ? perMinAfter : 0,
      gainPer10Bookings: profitGain * 10,
      recipeIncomplete,
      isBlendedLabor: !!eco?.isBlendedLabor,
      targetMarginPercent: targetMargin,
      commissionPercent,
      simpleReasons,
      proReasons,
    };
  } catch {
    return {
      serviceId: service?.id,
      serviceName: service?.name,
      floorPrice: 0,
      targetPrice: toFiniteNumber(ecoOverride?.recommendedPrice, 0),
      premiumPrice: 0,
      currentPrice: toFiniteNumber(service?.currentMenuPrice, 0),
      diff: 0,
      diffPct: 0,
      phasedPrice: null,
      action: 'review',
      priceWarning: null,
      shouldShowApply: false,
      hasPhasedOption: false,
      confidence: 'low',
      confidenceNotes: ['error'],
      riskFlags: [],
      barrierCrossed: null,
      isLargeHike: false,
      isFrequentSensitive: false,
      profitNow: 0,
      profitAfter: 0,
      profitGain: 0,
      profitAfterPhased: null,
      marginNow: 0,
      marginAfter: 0,
      marginAfterPhased: null,
      perMinNow: 0,
      perMinAfter: 0,
      gainPer10Bookings: 0,
      recipeIncomplete: false,
      isBlendedLabor: false,
      targetMarginPercent: 35,
      commissionPercent: 0,
      simpleReasons: ['Costs look incomplete — check before changing the price.'],
      proReasons: ['Suggestion engine fallback: review inputs.'],
    };
  }
}

/**
 * Portfolio-level smart fix plan: what is recoverable if every
 * fixable service moves to its target. Powers the "Fix All" bar with
 * real rupee impact instead of a bare count.
 */
export function calculatePortfolioPricePlan(salonData = {}) {
  try {
    const data = salonData || {};
    const services = Array.isArray(data.services) ? data.services : [];
    const items = [];
    let totalGainPerBooking = 0;
    let phasedCount = 0;
    let lossCount = 0;
    let thinCount = 0;
    let skippedDegenerateCount = 0;
    for (const s of services) {
      if (!s || typeof s !== 'object') continue;
      let eco = null;
      try {
        eco = calculateServiceEconomics(s, data);
      } catch {
        continue;
      }
      if (eco?.priceWarning === 'margin-commission-degenerate') {
        skippedDegenerateCount += 1;
      }
      const sug = calculatePriceSuggestion(s, data, eco);
      if (sug.shouldShowApply) {
        items.push({
          serviceId: sug.serviceId,
          action: sug.action,
          currentPrice: sug.currentPrice,
          targetPrice: sug.targetPrice,
          phasedPrice: sug.phasedPrice,
          profitGain: sug.profitGain,
        });
        totalGainPerBooking += Math.max(0, toFiniteNumber(sug.profitGain, 0));
        if (sug.hasPhasedOption) phasedCount += 1;
      }
      if (eco.healthStatus === 'loss') lossCount += 1;
      else if (eco.healthStatus === 'low-margin') thinCount += 1;
    }
    items.sort((a, b) => toFiniteNumber(b.profitGain, 0) - toFiniteNumber(a.profitGain, 0));
    return {
      fixableCount: items.length,
      lossCount,
      thinCount,
      phasedCount,
      skippedDegenerateCount,
      totalGainPerBooking: Math.round(totalGainPerBooking),
      totalGainPer10Bookings: Math.round(totalGainPerBooking * 10),
      items,
    };
  } catch {
    return { fixableCount: 0, lossCount: 0, thinCount: 0, phasedCount: 0, skippedDegenerateCount: 0, totalGainPerBooking: 0, totalGainPer10Bookings: 0, items: [] };
  }
}

// ── POS Billing Math Helpers (single source of truth for checkout arithmetic) ──

/**
 * Applies a percentage discount to a gross bill subtotal.
 * Pure, rounded to integer currency units.
 */
export function applyBillDiscount(subtotal, discountPercent = 0) {
  const safeSubtotal = Math.max(0, toFiniteNumber(subtotal, 0));
  const safePct = Math.max(0, Math.min(100, toFiniteNumber(discountPercent, 0)));
  const afterDiscount = Math.round(safeSubtotal * (1 - safePct / 100));
  return {
    subtotal: safeSubtotal,
    discountPercent: safePct,
    discountAmount: Math.max(0, safeSubtotal - afterDiscount),
    afterDiscount,
  };
}

/**
 * Separates GST/sales tax from a collected total (tax-inclusive MRP mode)
 * or projects added tax on top (tax-exclusive mode).
 */
export function backOutInclusiveTax(grossTotal, taxRatePercent = 0, taxInclusive = true) {
  const safeGross = Math.max(0, toFiniteNumber(grossTotal, 0));
  const safeRate = Math.max(0, Math.min(PRICING_GUARDS.MAX_TAX_PERCENT, toFiniteNumber(taxRatePercent, 0)));
  const inclusive = taxInclusive !== false;
  if (safeRate <= 0 || safeGross <= 0) {
    return {
      grossTotal: safeGross,
      taxRatePercent: safeRate,
      taxInclusive: inclusive,
      netRevenue: safeGross,
      taxAmount: 0,
    };
  }
  if (inclusive) {
    const netRevenue = safeGross / (1 + safeRate / 100);
    return {
      grossTotal: safeGross,
      taxRatePercent: safeRate,
      taxInclusive: true,
      netRevenue,
      taxAmount: Math.max(0, safeGross - netRevenue),
    };
  }
  const taxAmount = safeGross * (safeRate / 100);
  return {
    grossTotal: safeGross,
    taxRatePercent: safeRate,
    taxInclusive: false,
    netRevenue: safeGross,
    taxAmount,
  };
}

/**
 * Allocates TDABC delivery base cost and pro-rated stylist commission across
 * billed cart items using net (post-discount, pre-tax) collected revenue.
 * Supports optional overrideStaffId (POS attending stylist) and customProductCost
 * for ad-hoc Quick Quote items.
 */
export function splitStylistCommission(
  items = [],
  netRevenue = 0,
  subtotal = 0,
  commissionFallbackPct = 0,
  salonData = {},
  overrideStaffId = null,
  splitConfig = null
) {
  const list = Array.isArray(items) ? items : [];
  const safeNet = Math.max(0, toFiniteNumber(netRevenue, 0));
  const safeSub = Math.max(0, toFiniteNumber(subtotal, 0));
  const fallbackComm = Math.max(0, Math.min(PRICING_GUARDS.MAX_COMMISSION_PERCENT, toFiniteNumber(commissionFallbackPct, 0)));
  const staffList = Array.isArray(salonData?.staff) ? salonData.staff.filter((s) => s && typeof s === 'object' && s.id) : [];
  const staffById = Object.fromEntries(staffList.map((s) => [s.id, s]));

  // Normalize optional bill-level team split configuration
  const normalizeSplitEntries = (rawEntries) => {
    if (!Array.isArray(rawEntries) || rawEntries.length === 0) return [];
    const merged = new Map();
    for (const entry of rawEntries) {
      const sid = typeof entry === 'string' ? entry : entry?.staffId;
      if (!sid || sid === 'blended' || sid === 'team') continue;
      if (staffList.length > 0 && !staffById[sid]) continue;
      const w = typeof entry === 'object' ? Math.max(0, toFiniteNumber(entry?.sharePercent ?? entry?.weight, 0)) : 0;
      merged.set(sid, (merged.get(sid) || 0) + w);
    }
    if (merged.size === 0) return [];
    const totalW = Array.from(merged.values()).reduce((a, b) => a + b, 0);
    return Array.from(merged.entries()).map(([staffId, w]) => ({
      staffId,
      shareRatio: totalW > 0 ? w / totalW : 1 / merged.size,
    }));
  };

  let billTeamShares = [];
  if (splitConfig && typeof splitConfig === 'object') {
    if (Array.isArray(splitConfig.shares) && splitConfig.shares.length > 0) {
      billTeamShares = normalizeSplitEntries(splitConfig.shares);
    } else if (Array.isArray(splitConfig.staffIds) && splitConfig.staffIds.length > 0) {
      const pcts = splitConfig.percents && typeof splitConfig.percents === 'object' ? splitConfig.percents : {};
      billTeamShares = normalizeSplitEntries(
        splitConfig.staffIds.map((staffId) => ({ staffId, sharePercent: pcts[staffId] }))
      );
    }
  }
  const splitAcc = new Map();
  let attributedNetTotal = 0;

  let productCostSum = 0;
  let baseCostSum = 0;
  let commissionSum = 0;

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rawSvc = item.svc || item.service || {};
    const lenTier = item.lengthKey ? HAIR_LENGTH_TIERS[item.lengthKey] : null;
    const densTier = item.densityKey ? HAIR_DENSITY_TIERS[item.densityKey] : null;
    const lenProdMult = (lenTier?.productMultiplier || 1) * (densTier?.productMultiplier || 1);
    const lenTimeMult = (lenTier?.timeMultiplier || 1) * (densTier?.timeMultiplier || 1);
    const lenAdjustedRawSvc = (item.lengthKey || item.densityKey) && rawSvc.customBaseCost == null && rawSvc.customProductCost == null && item.customProductCost == null
      ? {
          ...rawSvc,
          durationMinutes: Math.max(1, Math.round(toFiniteNumber(rawSvc.durationMinutes, 30) * lenTimeMult)),
          handsOnMinutes: rawSvc.handsOnMinutes !== undefined
            ? Math.max(0, Math.round(toFiniteNumber(rawSvc.handsOnMinutes, 30) * lenTimeMult))
            : undefined,
          materials: Array.isArray(rawSvc.materials)
            ? rawSvc.materials.map((m) => ({ ...m, quantity: toFiniteNumber(m?.quantity, 0) * lenProdMult }))
            : [],
        }
      : rawSvc;
    const itemExplicitStaffId = item.staffId && item.staffId !== 'blended' && item.staffId !== 'team' ? item.staffId : null;
    const effectiveFallbackStaffId = itemExplicitStaffId || (overrideStaffId && overrideStaffId !== 'blended' && overrideStaffId !== 'team' ? overrideStaffId : null);
    const svc = effectiveFallbackStaffId ? { ...lenAdjustedRawSvc, preferredStaffId: effectiveFallbackStaffId } : lenAdjustedRawSvc;
    const qty = Math.max(0, toFiniteNumber(item.qty ?? item.quantity, 1));
    const unitPrice = Math.max(0, toFiniteNumber(item.unitPrice ?? rawSvc.currentMenuPrice, 0));
    if (qty <= 0) continue;

    let eco = null;
    try {
      eco = calculateServiceEconomics(svc, salonData);
    } catch {
      eco = null;
    }
    const customProd = Math.max(0, toFiniteNumber(rawSvc.customProductCost ?? item.customProductCost, 0));
    const ecoBase = toFiniteNumber(eco?.baseCost, 0);
    const baseCost = rawSvc.customBaseCost != null && Number.isFinite(Number(rawSvc.customBaseCost))
      ? Math.max(0, toFiniteNumber(rawSvc.customBaseCost, ecoBase))
      : ecoBase + customProd;
    const itemProdCost = toFiniteNumber(eco?.productCost, 0) + customProd;
    const commPct = toFiniteNumber(eco?.commissionPercent ?? fallbackComm, fallbackComm);
    const share = safeSub > 0 ? (unitPrice * qty) / safeSub : 0;

    productCostSum += itemProdCost * qty;
    baseCostSum += baseCost * qty;
    const lineNet = safeNet * share;
    const itemExplicitSplits = Array.isArray(item.staffSplits) && item.staffSplits.length > 0
      ? normalizeSplitEntries(item.staffSplits)
      : [];
    let lineAttribution = itemExplicitSplits;
    if (lineAttribution.length === 0 && itemExplicitStaffId) {
      lineAttribution = [{ staffId: itemExplicitStaffId, shareRatio: 1 }];
    } else if (lineAttribution.length === 0 && overrideStaffId && overrideStaffId !== 'blended' && overrideStaffId !== 'team') {
      lineAttribution = [{ staffId: overrideStaffId, shareRatio: 1 }];
    } else if (lineAttribution.length === 0 && billTeamShares.length > 0) {
      lineAttribution = billTeamShares;
    }

    if (lineAttribution.length > 0) {
      attributedNetTotal += lineNet;
      for (const part of lineAttribution) {
        let partPct = commPct;
        try {
          const partEco = calculateServiceEconomics({ ...lenAdjustedRawSvc, preferredStaffId: part.staffId }, salonData);
          partPct = toFiniteNumber(partEco?.commissionPercent ?? fallbackComm, fallbackComm);
        } catch {
          partPct = commPct;
        }
        const revShare = lineNet * part.shareRatio;
        const commAmt = revShare * (partPct / 100);
        commissionSum += commAmt;
        const prev = splitAcc.get(part.staffId) || { staffId: part.staffId, revenueShare: 0, commissionAmount: 0, pctSum: 0, revWeight: 0 };
        prev.revenueShare += revShare;
        prev.commissionAmount += commAmt;
        prev.pctSum += partPct * revShare;
        prev.revWeight += revShare;
        splitAcc.set(part.staffId, prev);
      }
    } else {
      commissionSum += lineNet * (commPct / 100);
    }
  }

  return {
    productCostSum,
    baseCostSum,
    commissionSum,
    estimatedProfit: Math.round(safeNet - baseCostSum - commissionSum),
    staffSplits: (() => {
      if (splitAcc.size === 0) return [];
      const arr = Array.from(splitAcc.values()).map((entry) => {
        const st = staffById[entry.staffId];
        return {
          staffId: entry.staffId,
          staffName: st?.name || 'Stylist',
          sharePercent: attributedNetTotal > 0 ? Number(((entry.revenueShare / attributedNetTotal) * 100).toFixed(1)) : 0,
          revenueShare: Math.round(entry.revenueShare),
          commissionPercent: entry.revWeight > 0 ? Number((entry.pctSum / entry.revWeight).toFixed(1)) : fallbackComm,
          commissionAmount: Math.round(entry.commissionAmount),
        };
      });
      // Reconcile rounding drift on revenueShare & commissionAmount when fully attributed
      if (arr.length > 1) {
        const targetComm = Math.round(commissionSum);
        const commDiff = targetComm - arr.reduce((a, b) => a + b.commissionAmount, 0);
        if (Math.abs(commDiff) <= arr.length && arr[0]) arr[0].commissionAmount += commDiff;
        const targetRev = Math.round(attributedNetTotal);
        const revDiff = targetRev - arr.reduce((a, b) => a + b.revenueShare, 0);
        if (Math.abs(revDiff) <= arr.length && arr[0]) arr[0].revenueShare += revDiff;
      }
      return arr;
    })(),
  };
}

// ── T-108: Prepaid vs Service Revenue & Liability Accounting ─────────────────

export function saleTenderAmounts(sale) {
  const total = Math.max(0, toFiniteNumber(sale?.total, 0));
  const gift = Math.max(0, Math.min(total, toFiniteNumber(sale?.giftAmount, 0)));
  const pack = Math.max(0, Math.min(total - gift, toFiniteNumber(sale?.packageRedeemed, 0)));
  const remainder = total - gift - pack;
  const pending = String(sale?.paymentMode || '').toLowerCase() === 'pending' ? remainder : 0;
  return { total, gift, pack, pending, received: remainder - pending };
}

function isPrepaidItemId(serviceId) {
  const id = String(serviceId || '').toLowerCase();
  return id.startsWith('mem-') || id.startsWith('package-') || id.startsWith('pack-') || id.startsWith('gift-');
}

/**
 * Classifies a sale record so prepaid funding (memberships, packages, gift cards
 * sold) stays a liability until actual services are redeemed.
 * @returns {'service' | 'prepaid-sale' | 'void'}
 */
export function classifySale(sale = {}) {
  if (!sale || typeof sale !== 'object') return 'service';
  if (sale.voided === true || sale.kind === 'void') return 'void';
  const kind = String(sale.kind || '').toLowerCase();
  if (kind === 'prepaid-sale' || kind === 'membership-sale' || kind === 'package-sale' || kind === 'gift-card-sale') {
    return 'prepaid-sale';
  }
  if (kind === 'service') return 'service';
  const items = Array.isArray(sale.items) ? sale.items : [];
  if (items.length > 0 && items.every((it) => isPrepaidItemId(it?.serviceId) || String(it?.kind || '').toLowerCase() === 'prepaid')) {
    return 'prepaid-sale';
  }
  return 'service';
}

/**
 * Earned TDABC profit on a sale. Selling a prepaid wallet/membership adds cash
 * & deferred liability today (0 earned profit); redeeming it on a real service
 * bill recognizes the service's net profit after costs.
 */
export function recognizedProfitForSale(sale = {}) {
  const kind = classifySale(sale);
  if (kind === 'prepaid-sale' || kind === 'void') return 0;
  return toFiniteNumber(sale?.profit, 0);
}

/**
 * Separates cash collected, earned service revenue, new prepaid liability sold,
 * recognized service profit, and active unredeemed wallet liabilities (T-108).
 */
export function summarizeSalesAccounting(sales = [], salonData = {}, refDate = new Date()) {
  const list = Array.isArray(sales) ? sales : [];
  const data = salonData || {};
  const todayStamp = localDayKey(refDate);
  const servicesList = Array.isArray(data.services) ? data.services : [];
  const servicesById = new Map(servicesList.map((svc) => [svc?.id, svc]));

  let cashCollected = 0; // Historical API: settled bill value including prepaid redemptions.
  let receiptsCollected = 0;
  let billedTotal = 0;
  let pendingAmount = 0;
  let serviceBilledExclExtraTax = 0;
  let serviceRevenue = 0;
  let serviceNetRevenue = 0;
  let serviceProductCost = 0;
  let serviceCommission = 0;
  let prepaidSold = 0;
  let recognizedProfit = 0;
  let bills = 0;
  let serviceBills = 0;
  let prepaidBills = 0;

  for (const s of list) {
    const kind = classifySale(s);
    if (kind === 'void') continue;
    const { total, received, pending } = saleTenderAmounts(s);
    billedTotal += total;
    pendingAmount += pending;
    cashCollected += total - pending;
    receiptsCollected += received;
    bills += 1;
    if (kind === 'prepaid-sale') {
      prepaidSold += received;
      prepaidBills += 1;
    } else {
      serviceRevenue += total;
      const taxAmt = Math.max(0, toFiniteNumber(s?.taxAmount, 0));
      const billNet = Math.max(0, total - taxAmt);
      serviceNetRevenue += billNet;
      serviceBilledExclExtraTax += Math.max(0, total - (s?.taxInclusive === false ? taxAmt : 0));
      serviceBills += 1;
      recognizedProfit += recognizedProfitForSale(s);

      const hasProd = s?.productCost !== undefined && s?.productCost !== null && Number.isFinite(Number(s.productCost));
      const hasComm = s?.commissionAmount !== undefined && s?.commissionAmount !== null && Number.isFinite(Number(s.commissionAmount));
      let billProd = hasProd ? Math.max(0, Number(s.productCost)) : 0;
      let billComm = hasComm ? Math.max(0, Number(s.commissionAmount)) : 0;
      if (!hasProd || !hasComm) {
        const items = Array.isArray(s?.items) ? s.items : [];
        if (items.length > 0 && (servicesById.size > 0 || items.some((it) => it?.customProductCost != null || it?.customBaseCost != null))) {
          const mappedItems = items.map((it) => ({
            svc: servicesById.get(it?.serviceId) || {
              id: it?.serviceId,
              name: it?.name,
              currentMenuPrice: it?.price,
              durationMinutes: 30,
              customProductCost: it?.customProductCost,
              materials: [],
            },
            qty: Math.max(1, toFiniteNumber(it?.qty ?? it?.quantity, 1)),
            unitPrice: Math.max(0, toFiniteNumber(it?.price ?? it?.unitPrice, 0)),
            lengthKey: it?.lengthKey || null,
            densityKey: it?.densityKey || null,
            staffId: it?.staffId || null,
          }));
          const subtotalVal = Math.max(0, toFiniteNumber(s?.subtotal, total));
          const splitCfg = Array.isArray(s?.staffSplits) && s.staffSplits.length > 0
            ? { shares: s.staffSplits }
            : null;
          const res = splitStylistCommission(mappedItems, billNet, subtotalVal, 0, data, s?.staffId || 'blended', splitCfg);
          if (!hasProd) billProd = Math.max(0, toFiniteNumber(res.productCostSum, 0));
          if (!hasComm) billComm = Math.max(0, toFiniteNumber(res.commissionSum, 0));
        }
      }
      serviceProductCost += billProd;
      serviceCommission += billComm;
    }
  }
  const serviceContribution = serviceNetRevenue - serviceProductCost - serviceCommission;
  const serviceKeepRatio = serviceBills > 0
    ? (serviceBilledExclExtraTax > 0 ? serviceContribution / serviceBilledExclExtraTax : 0)
    : null;

  let outstandingGiftLiability = 0;
  for (const g of Array.isArray(data.giftCards) ? data.giftCards : []) {
    if (!g || typeof g !== 'object') continue;
    if (g.status === 'expired' || g.status === 'void' || g.status === 'redeemed') continue;
    if (g.expiresISO) {
      const exp = localDayKey(g.expiresISO);
      if (exp && todayStamp && exp < todayStamp) continue;
    }
    outstandingGiftLiability += Math.max(0, toFiniteNumber(g.balance, 0));
  }

  let outstandingPackageLiability = 0;
  for (const p of Array.isArray(data.clientPackages) ? data.clientPackages : []) {
    if (!p || typeof p !== 'object') continue;
    const status = p.status || 'active';
    if (status !== 'active') continue;
    if (p.endsISO) {
      const exp = localDayKey(p.endsISO);
      if (exp && todayStamp && exp < todayStamp) continue;
    }
    outstandingPackageLiability += Math.max(0, toFiniteNumber(p.balance, 0));
  }

  return {
    cashCollected,
    receiptsCollected,
    billedTotal,
    pendingAmount,
    serviceBilledExclExtraTax,
    serviceRevenue,
    serviceNetRevenue,
    serviceProductCost,
    serviceCommission,
    serviceContribution,
    serviceKeepRatio,
    prepaidSold,
    recognizedProfit,
    outstandingGiftLiability,
    outstandingPackageLiability,
    outstandingPrepaidLiability: outstandingGiftLiability + outstandingPackageLiability,
    bills,
    serviceBills,
    prepaidBills,
  };
}




