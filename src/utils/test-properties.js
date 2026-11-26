// Property/fuzz layer: 1000 seeded random inputs must stay finite + non-throw.
// Deterministic seed 42 for reproducible CI.
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculateHourlyOverheadRate,
  classifySale,
  recognizedProfitForSale,
  applyRounding,
  splitStylistCommission,
  calculateBreakEvenSensitivity,
  toFiniteNumber,
  PRICING_GUARDS,
} from './pricingCalculations.js';
import {
  getLoyaltyConfig,
  loyaltyEarnedFor,
  maxLoyaltyRedeemRs,
  loyaltyPointsUsedForRs,
  payoutSummaryFor,
} from './opsExtended.js';
import { mergeWithDefaultSalonData } from './storage.js';
import { defaultSalonData } from '../data/defaultSalonData.js';

console.log('=== PROPERTY/FUZZ LAYER (seed 42, 1000 inputs) ===');
let total = 0; let failed = 0;
function assert(c, m) { total++; if (!c) { console.error(`FAILED: ${m}`); failed++; } }
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const edgeNums = [0, -0, -5, NaN, Infinity, -Infinity, 'x', null, undefined, '', 1e12, 0.001];

for (let i = 0; i < 1000; i++) {
  const duration = Math.floor(rand() * 600);
  const handsOn = Math.floor(rand() * 700) - 50;
  const svc = {
    id: `fuzz-${i}`,
    name: `Fuzz ${i}`,
    durationMinutes: pick([duration, 5, 35, 195, 600]),
    handsOnMinutes: pick([Math.min(Math.max(0, handsOn), 600), 0, 10, 35]),
    currentMenuPrice: pick([0, 50, 500, 5000, 20000]),
    targetMarginPercent: pick([0, 25, 35, 40, 95]),
    materials: [{ productId: 'prod-1', quantity: pick([0, 1, 20, 100]) }],
  };
  const data = {
    ...defaultSalonData,
    capacity: { ...defaultSalonData.capacity },
    salonInfo: { ...defaultSalonData.salonInfo, taxRatePercent: pick([0, 5, 18]) },
    staff: defaultSalonData.staff,
    products: defaultSalonData.products,
    expenses: defaultSalonData.expenses,
  };
  let eco = null;
  try {
    eco = calculateServiceEconomics(svc, data);
  } catch (e) {
    assert(false, `fuzz ${i} threw: ${e.message}`);
    continue;
  }
  assert(Number.isFinite(eco.baseCost), `fuzz ${i} baseCost finite`);
  assert(Number.isFinite(eco.recommendedPrice) && eco.recommendedPrice > 0, `fuzz ${i} recommendedPrice finite positive`);
  assert(eco.handsOnMinutes <= eco.durationMinutes, `fuzz ${i} handsOn clamped`);
  assert(Number.isFinite(eco.currentNetMarginPercent), `fuzz ${i} margin finite`);
  if (data.salonInfo?.pricingModel !== 'markup' && (eco.targetMarginPercent + eco.commissionPercent) >= 95) {
    assert(eco.priceWarning === 'margin-commission-degenerate', `fuzz ${i} degenerate warning flagged`);
    const sug = calculatePriceSuggestion(svc, data, eco);
    assert(sug.shouldShowApply === false, `fuzz ${i} degenerate auto-apply suppressed`);
  }
}
// Extreme edge probes (separate from realistic fuzz above): NaN/Infinity/negatives
// must never throw, never produce NaN/Infinity in outputs (0 fallback is valid).
for (const extreme of edgeNums) {
  const svcX = {
    id: 'extreme', name: 'X', durationMinutes: extreme, handsOnMinutes: extreme,
    currentMenuPrice: extreme, targetMarginPercent: extreme,
    materials: [{ productId: 'prod-1', quantity: extreme }],
  };
  let ecoX = null;
  try {
    ecoX = calculateServiceEconomics(svcX, defaultSalonData);
  } catch (e) {
    assert(false, `extreme ${String(extreme)} threw`);
    continue;
  }
  assert(Number.isFinite(ecoX.baseCost), `extreme ${String(extreme)} baseCost finite`);
  assert(Number.isFinite(ecoX.recommendedPrice), `extreme ${String(extreme)} recommendedPrice finite (0 allowed)`);
  assert(ecoX.handsOnMinutes <= ecoX.durationMinutes, `extreme ${String(extreme)} handsOn clamped`);
}
assert(toFiniteNumber(NaN, 7) === 7, 'toFiniteNumber fallback');
assert(applyRounding(-5, 'nearest-10') === 0, 'negative rounding clamps to 0');
assert(mergeWithDefaultSalonData(null).services.length === 74, 'merge null restores 74');
assert(PRICING_GUARDS.MIN_MARGIN_DIVISOR === 0.05, 'divisor floor 0.05');
const oh = calculateHourlyOverheadRate([], { hairStations: 0, treatmentRooms: 0, workingDaysPerMonth: 0, operatingHoursPerDay: 0, chairUtilizationPercent: 0 });
assert(Number.isFinite(oh.hourlyRate), 'zero capacity hourly finite');

// Property fuzz for Team Splits, Break-Even CVP, Loyalty Config, and Payout Settlement
for (let i = 0; i < 300; i++) {
  const sIds = defaultSalonData.staff.map((s) => s.id);
  const subset = sIds.filter(() => rand() > 0.35);
  const percents = {};
  for (const id of subset) percents[id] = Math.floor(rand() * 100);
  const net = Math.floor(rand() * 15000);
  const subT = Math.max(net, net + Math.floor(rand() * 2000));
  const res = splitStylistCommission(
    [
      { svc: defaultSalonData.services[i % defaultSalonData.services.length], qty: 1 + Math.floor(rand() * 3), unitPrice: Math.max(1, Math.floor(subT / 2)), lengthKey: pick(['short', 'medium', 'long', 'extraLong', null]) },
      { svc: defaultSalonData.services[(i + 7) % defaultSalonData.services.length], qty: 1, unitPrice: Math.max(1, subT - Math.floor(subT / 2)), staffId: pick([...sIds, 'blended', undefined]) },
    ],
    net,
    subT,
    pick([0, 10, 25]),
    defaultSalonData,
    'blended',
    subset.length > 0 ? { staffIds: subset, percents } : null
  );
  assert(Number.isFinite(res.commissionSum) && res.commissionSum >= 0, `split fuzz ${i} finite non-negative commission`);
  assert(Number.isFinite(res.estimatedProfit), `split fuzz ${i} finite profit`);
  if (res.staffSplits.length > 0) {
    const sumShare = res.staffSplits.reduce((a, b) => a + b.sharePercent, 0);
    assert(sumShare >= 99.5 && sumShare <= 100.5, `split fuzz ${i} shares sum to 100% (got ${sumShare})`);
  }

  const info = {
    loyaltyEnabled: rand() > 0.25,
    loyaltyPointsPerRs: pick([-10, 0, 25, 100, 500, NaN]),
    loyaltyRupeePerPoint: pick([-1, 0, 0.5, 1, 2, 5, NaN]),
    loyaltyMaxRedeemPercent: pick([-5, 10, 20, 50, 200, NaN]),
    loyaltyMinPoints: pick([-5, 0, 20, NaN]),
  };
  const billAmt = pick([0, -100, 350, 2400, NaN]);
  const ptsBal = pick([0, -3, 15, 500, NaN]);
  const cfg = getLoyaltyConfig(info);
  const earned = loyaltyEarnedFor(billAmt, info);
  const maxR = maxLoyaltyRedeemRs(billAmt, ptsBal, info);
  const usedP = loyaltyPointsUsedForRs(maxR, ptsBal, info);
  assert(cfg.pointsPerRs >= 1 && cfg.rupeePerPoint >= 0.1 && cfg.maxRedeemPercent >= 0 && cfg.maxRedeemPercent <= 100, `loyalty cfg ${i} bounded`);
  assert(Number.isFinite(earned) && earned >= 0 && Number.isFinite(maxR) && maxR >= 0 && Number.isFinite(usedP) && usedP >= 0, `loyalty fuzz ${i} non-negative finite`);

  const earnedPay = Math.floor(rand() * 40000);
  const payList = [
    { staffId: 's1', monthKey: '2026-10', amount: Math.floor(rand() * 25000) },
    { staffId: 's1', monthKey: '2026-10', amount: Math.floor(rand() * 25000) },
  ];
  const ps = payoutSummaryFor(payList, 's1', '2026-10', earnedPay);
  assert(ps.paidAmount + ps.balanceDue === ps.earned + ps.overpaid, `payout conservation ${i}`);
}
const beFuzz = calculateBreakEvenSensitivity(defaultSalonData, { totalFixedMonthlyCommitment: 100000, dailyFixedCommitment: 3846 });
assert(beFuzz.dailyRevenueMix === null || (Number.isFinite(beFuzz.dailyRevenueMix) && beFuzz.dailyRevenueMix >= 0), 'breakEven currency finite or null');

if (failed > 0) { console.error(`FAILED ${failed}/${total}`); process.exit(1); }
console.log(`PASSED property/fuzz ${total}/${total}`);

