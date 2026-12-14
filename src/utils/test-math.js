import { newSalon } from '../data/sampleSalon.js';
import {
  calculateTotalOverheads,
  calculateHourlyOverheadRate,
  calculateTotalBillableHours,
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
  calculateProductCost,
  calculateServiceEconomics,
  calculateSalonAnalytics,
  calculateDiscountImpact,
  calculateLengthAdjustedPricing,
  normalizeExpenseAmount,
  calculateMonthlyFixedCommitment,
  calculateComboEconomics,
  calculateMonthlyTargetPlan,
  calculateBreakEvenSensitivity,
  verifyMathematicalIntegrity,
  applyRounding,
  getEffectiveTaxRate,
  HAIR_DENSITY_TIERS,
  isHairVariableService,
  calculateFullHairMatrix,
  calculateServiceLengthMatrix,
  getServiceLengthTiers,
  PRICE_SUGGESTION_GUARDS,
  calculateFloorPrice,
  calculatePremiumPrice,
  calculatePriceSuggestion,
  calculatePortfolioPricePlan,
  backOutInclusiveTax,
  splitStylistCommission,
  classifySale,
  recognizedProfitForSale,
  summarizeSalesAccounting,
} from './pricingCalculations.js';
import { defaultSalonData } from '../data/defaultSalonData.js';
import { mergeWithDefaultSalonData, parseBackupFile, clampStockQty, sanitizeAndCapSalonData } from './storage.js';
import { escapeHtml, sanitizeCsvCell, sanitizeObjectTree, jsonParseSecure } from './security.js';
import { buildBillText, getTopServices, uniqueBillId, sumSales, getPaymentSplit, getStaffLeaderboard } from './salesAnalytics.js';
import { checkoutProblem, deductSaleStock, loyaltyPaymentChange, restoreSaleStock, undoLinkedBenefits, voidProblem } from './billEffects.js';
import {
  pendingTotalFor,
  getLoyaltyConfig,
  loyaltyEarnedFor,
  maxLoyaltyRedeemRs,
  loyaltyPointsUsedForRs,
  normalizePhoneKey,
  findClientConflict,
  activeMembershipFor,
  attendanceStatusForDate,
  isStaffUnavailableOnDate,
  commissionDueFor,
  payoutSummaryFor,
  cashPurchaseTotalForDate,
  cashPayoutTotalForDate,
  gstEstimateFor,
} from './opsExtended.js';
import { execFileSync } from 'node:child_process';
import { SUPABASE_TABLE_SETUP_SQL, CLOUD_PAYLOAD_MAX_BYTES, estimateCloudPayloadBytes, saveCloudSalonData, HOT_TABLE_NAMES, fetchHotPage, insertHotRow, splitConfigFromHot, buildHotInsertRecord } from './supabaseStorage.js';
import { OUTBOX_KEY, loadOutbox, persistOutbox, enqueueOp, backoffForAttempt, isCloudNewer, unionById, paginate, archiveCandidates, isPhase2HotTablesOn } from './phase2Sync.js';
import { readFileSync as readFileSyncFs } from 'fs';

console.log('=== RUNNING SALON PRICING ENGINE MATHEMATICAL VERIFICATION ===');
let totalAssertions = 0;
let failureCount = 0;

function assert(condition, message) {
  totalAssertions++;
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failureCount++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

// -------------------------------------------------------------
// Test 1: Overhead verification
// -------------------------------------------------------------
console.log('\n--- TEST 1: OVERHEAD RATE ALLOCATION ---');
const overheads = calculateHourlyOverheadRate(defaultSalonData.expenses, defaultSalonData.capacity);
console.log('Monthly Total Overheads:', overheads.monthlyTotal);
console.log('Total Billable Chair Hours:', overheads.billableHours.toFixed(1));
console.log('Overhead Cost Per Hour:', overheads.hourlyRate.toFixed(2));
console.log('Overhead Cost Per Minute:', overheads.minuteRate.toFixed(2));

assert(overheads.monthlyTotal === 90400, 'Overheads Monthly Total Check (₹90,400)');
assert(Math.abs(overheads.billableHours - 845.0) < 0.1, 'Overheads Billable Chair Hours (845.0 hrs)');
assert(Math.abs(overheads.hourlyRate - 106.98) < 0.05, 'Overheads Hourly Rate (₹106.98/hr)');
assert(Math.abs(overheads.minuteRate - 1.78) < 0.05, 'Overheads Minute Rate (₹1.78/min)');

// -------------------------------------------------------------
// Test 2: Staff labor rate verification (Lead Stylist)
// -------------------------------------------------------------
console.log('\n--- TEST 2: STAFF DIRECT LABOR RATE ---');
const leadStylist = defaultSalonData.staff[0];
const leadStylistLabor = calculateStaffLaborRate(leadStylist, defaultSalonData.capacity);
console.log(`Lead Stylist Labor: Billable Hours = ${leadStylistLabor.billableHours.toFixed(1)}, Hourly Rate = ₹${leadStylistLabor.hourlyRate.toFixed(2)}, Minute Rate = ₹${leadStylistLabor.minuteRate.toFixed(2)}`);

assert(leadStylist && leadStylist.name === 'Lead Stylist', 'Starter staff record uses a role label');
assert(Math.abs(leadStylistLabor.billableHours - 195.0) < 0.1, 'Lead Stylist Billable Chair Hours (195.0 hrs)');
assert(Math.abs(leadStylistLabor.hourlyRate - 179.49) < 0.05, 'Lead Stylist Hourly Rate (₹179.49/hr)');
assert(leadStylistLabor.minuteRate > 0 && Math.abs(leadStylistLabor.minuteRate - 2.99) < 0.05, 'Lead Stylist Minute Rate (₹2.99/min)');
assert(leadStylistLabor.commissionPercent === 10, 'Lead Stylist Commission Rate (10%)');

// Blended team labor rate assertion
const blendedLabor = calculateBlendedSalonLaborRate(defaultSalonData.staff, defaultSalonData.capacity);
console.log(`Blended Salon Labor: Staff Count = ${blendedLabor.staffCount}, Hourly Rate = ₹${blendedLabor.hourlyRate.toFixed(2)}, Minute Rate = ₹${blendedLabor.minuteRate.toFixed(2)}`);
assert(blendedLabor.staffCount === defaultSalonData.staff.length, 'Blended Labor Covers All Salon Staff');
assert(blendedLabor.minuteRate > 0, 'Blended Labor Minute Rate is positive');
assert(Math.abs(blendedLabor.hourlyRate - (blendedLabor.totalMonthlySalaries / blendedLabor.totalBillableHours)) < 0.01, 'Blended Hourly Rate Exact Mathematical Equality');

// -------------------------------------------------------------
// Test 3: Hair Cut service verification & exact margin inversion
// -------------------------------------------------------------
console.log('\n--- TEST 3: HAIR CUT ECONOMICS & MARGIN INVERSION ---');
const hairCut = defaultSalonData.services.find((s) => s.name === 'Hair Cut');
const hairCutEco = calculateServiceEconomics(hairCut, defaultSalonData);
console.log('Duration:', hairCutEco.durationMinutes, 'minutes');
console.log('Product Cost: ₹' + hairCutEco.productCost.toFixed(2));
console.log('Labor Cost: ₹' + hairCutEco.laborCost.toFixed(2));
console.log('Overhead Cost: ₹' + hairCutEco.overheadCost.toFixed(2));
console.log('Base Cost: ₹' + hairCutEco.baseCost.toFixed(2));
console.log('Target Margin:', hairCutEco.targetMarginPercent + '%');
console.log('Recommended Price: ₹' + hairCutEco.recommendedPrice);
console.log('Current Menu Price: ₹' + hairCutEco.currentMenuPrice);
console.log('Current Net Profit: ₹' + hairCutEco.currentNetProfit.toFixed(2));
console.log('Current Margin %: ' + hairCutEco.currentNetMarginPercent.toFixed(1) + '%');
console.log('Health Status: ' + hairCutEco.healthStatus);

assert(hairCutEco.durationMinutes === 35, 'Hair Cut Duration is 35 minutes');
assert(Math.abs(hairCutEco.productCost - 32.32) < 0.05, 'Hair Cut Product Cost (₹32.32)');
assert(Math.abs(hairCutEco.laborCost - 104.70) < 0.05, 'Hair Cut Direct Labor Cost (₹104.70)');
assert(Math.abs(hairCutEco.overheadCost - 62.41) < 0.05, 'Hair Cut Overhead Cost (₹62.41)');
assert(hairCutEco.laborMinuteRate > 0 && Math.abs(hairCutEco.laborMinuteRate - 2.99) < 0.05, 'Hair Cut Stylist Labor Minute Rate Expose Check');
assert(hairCutEco.overheadMinuteRate > 0 && Math.abs(hairCutEco.overheadMinuteRate - 1.78) < 0.05, 'Hair Cut Overhead Minute Rate Expose Check');
assert(Math.abs(hairCutEco.baseCost - 199.43) < 0.05, 'Hair Cut Base Break-even Cost (₹199.43)');
assert(hairCutEco.recommendedPrice === 400, 'Hair Cut Recommended Price rounded (₹400)');
assert(hairCutEco.currentMenuPrice === 500, 'Hair Cut Current Menu Price (₹500)');
assert(hairCutEco.healthStatus === 'healthy', 'Hair Cut Health Status (healthy)');

// Verify margin math formula: Price * (1 - Margin% - Comm%) == BaseCost
const targetDeduction = (hairCutEco.targetMarginPercent + hairCutEco.commissionPercent) / 100;
const expectedBaseCost = hairCutEco.rawRecommendedPrice * (1 - targetDeduction);
const diff = Math.abs(expectedBaseCost - hairCutEco.baseCost);
assert(diff < 0.001, `Mathematical Margin Inversion Check (Exact equality diff: ${diff.toFixed(6)})`);

// -------------------------------------------------------------
// Test 4: Rebonding (long chemical service)
// -------------------------------------------------------------
console.log('\n--- TEST 4: REBONDING (3.25 HOURS) CHEMICAL SERVICE ---');
const rebonding = defaultSalonData.services.find((s) => s.name === 'Rebonding');
const rebondingEco = calculateServiceEconomics(rebonding, defaultSalonData);
console.log('Duration:', rebondingEco.durationMinutes, 'minutes');
console.log('Product Cost: ₹' + rebondingEco.productCost.toFixed(2));
console.log('Labor Cost: ₹' + rebondingEco.laborCost.toFixed(2));
console.log('Overhead Cost: ₹' + rebondingEco.overheadCost.toFixed(2));
console.log('Base Break-even Cost: ₹' + rebondingEco.baseCost.toFixed(2));
console.log('Current Menu Price: ₹' + rebondingEco.currentMenuPrice);
console.log('Recommended Price: ₹' + rebondingEco.recommendedPrice);
console.log('Health Status: ' + rebondingEco.healthStatus);

assert(rebondingEco.durationMinutes === 195, 'Rebonding Duration is 195 minutes');
assert(Math.abs(rebondingEco.productCost - 531.43) < 0.1, 'Rebonding Product Cost (₹531.43)');
assert(Math.abs(rebondingEco.laborCost - 583.33) < 0.1, 'Rebonding Labor Cost (₹583.33)');
assert(Math.abs(rebondingEco.overheadCost - 347.69) < 0.1, 'Rebonding Overhead Cost (₹347.69)');
assert(Math.abs(rebondingEco.baseCost - 1462.45) < 0.1, 'Rebonding Base Break-even Cost (₹1462.45)');
assert(rebondingEco.recommendedPrice === 3250, 'Rebonding Recommended Price (₹3250)');
assert(rebondingEco.currentMenuPrice === 5000, 'Rebonding Current Menu Price (₹5000)');
assert(rebondingEco.healthStatus === 'healthy', 'Rebonding Health Status (healthy)');

// -------------------------------------------------------------
// Test 5: Full Salon Analytics
// -------------------------------------------------------------
console.log('\n--- TEST 5: SALON-WIDE PORTFOLIO KPI ---');
const analytics = calculateSalonAnalytics(defaultSalonData);
console.log('Total Services:', analytics.totalServices);
console.log('Healthy Services:', analytics.healthyCount);
console.log('Low Margin Services:', analytics.lowMarginCount);
console.log('Loss Making Services:', analytics.lossCount);
console.log('Break-Even Services Needed / Month:', analytics.breakEvenServicesPerMonth);
console.log('Break-Even Services Needed / Day:', analytics.breakEvenServicesPerDay);

assert(analytics.totalServices === 74, 'Total Salon Services Count (74 official services)');
assert(analytics.healthyCount === 47, 'Healthy Services Count (47 services)');
assert(analytics.lowMarginCount === 16, 'Low Margin Services Count (16 services)');
assert(analytics.lossCount === 11, 'Loss Making Services Count (11 services)');
assert(analytics.breakEvenServicesPerMonth === 319, 'Break-Even Services Needed / Month (319 services)');
assert(analytics.breakEvenServicesPerDay === 13, 'Break-Even Services Needed / Day (13 services)');
assert(analytics.breakEvenClientsPerChairDay === 2.6, 'Break-Even Clients / Chair / Day (2.6 clients)');
assert(Number.isFinite(analytics.breakEvenRevenuePerMonth) && analytics.breakEvenRevenuePerMonth > 0, 'Break-Even Monthly Revenue is positive numeric');
assert(Number.isFinite(analytics.breakEvenRevenuePerDay) && analytics.breakEvenRevenuePerDay > 0, 'Break-Even Daily Revenue is positive numeric');
assert(analytics.contributionMarginRatio > 70 && analytics.contributionMarginRatio < 80, 'Catalog Contribution Margin Ratio is ~74.6%');
assert(analytics.breakEvenExactDailyPace === 12.3, 'Break-Even Exact Daily Pace is 12.3 services/day');

// -------------------------------------------------------------
// Test 6: Discount Impact Calculator Verification
// -------------------------------------------------------------
console.log('\n--- TEST 6: DISCOUNT PROFIT EROSION MATHEMATICS ---');
const discountTest = calculateDiscountImpact(199.43, 500, 20, 10);
console.log('Original Price: ₹' + discountTest.originalPrice, '-> Profit: ₹' + discountTest.originalProfit.toFixed(0));
console.log('Discounted Price: ₹' + discountTest.discountedPrice, '-> Profit: ₹' + discountTest.discountedProfit.toFixed(0));
console.log('Profit Loss %:', discountTest.profitLossPercent.toFixed(1) + '%');
console.log('Required Volume Increase %:', discountTest.requiredVolumeIncreasePercent.toFixed(1) + '%');

assert(discountTest.originalPrice === 500, 'Original Service Price is ₹500');
assert(discountTest.discountedPrice === 400, '20% Discounted Price is ₹400');
assert(discountTest.profitLossPercent > 35, 'Discount Profit Loss exceeds 35%');
assert(Math.abs(discountTest.profitLossPercent - 35.89) < 0.2, 'Discount Profit Loss percentage (~35.9%)');
assert(Math.abs(discountTest.requiredVolumeIncreasePercent - 56.11) < 0.2, 'Required Volume Surge percentage (~56.1%)');
assert(!discountTest.isLoss, 'Discounted Hair Cut does not create an outright loss');

// -------------------------------------------------------------
// Test 7: Hair Length Multiplier Verification
// -------------------------------------------------------------
console.log('\n--- TEST 7: HAIR LENGTH & DENSITY MULTIPLIER ---');
const longKera = calculateLengthAdjustedPricing(rebonding, 'long', defaultSalonData);
console.log('Medium Base Price: ₹' + rebondingEco.recommendedPrice);
console.log('Long Hair Adjusted Price: ₹' + longKera.recommendedPrice);
console.log('Long Hair Duration:', longKera.durationMinutes, 'minutes (vs 195 mins)');

assert(longKera.durationMinutes === 244, 'Long Hair Scaled Duration is 244 minutes');
assert(longKera.recommendedPrice === 4300, 'Long Hair Scaled Recommended Price (₹4300)');
assert(longKera.recommendedPrice > rebondingEco.recommendedPrice, 'Long Hair Price exceeds Medium Base Price');

// -------------------------------------------------------------
// Test 8: Defensive Costing Engine & Schema Resilience
// -------------------------------------------------------------
console.log('\n--- TEST 8: DEFENSIVE RESILIENCE & PARTIAL SCHEMA SAFETY ---');
const emptyAnalytics = calculateSalonAnalytics({});
assert(emptyAnalytics.totalServices === 0, 'calculateSalonAnalytics handles empty object without crashing');
assert(emptyAnalytics.monthlyOverheads === 0, 'calculateSalonAnalytics defaults overheads to 0 on empty input');

const emptyServiceEco = calculateServiceEconomics({}, {});
assert(typeof emptyServiceEco.baseCost === 'number', 'calculateServiceEconomics handles empty inputs safely');
assert(emptyServiceEco.recommendedPrice > 0, 'calculateServiceEconomics produces valid numeric recommended price');

const mergedDefault = mergeWithDefaultSalonData({});
assert(mergedDefault.services.length === 74, 'mergeWithDefaultSalonData restores 74 services on empty input');
assert(mergedDefault.capacity.hairStations === 4, 'mergeWithDefaultSalonData restores default capacity');

const partialCustom = mergeWithDefaultSalonData({
  expenses: [{ id: 'custom-1', name: 'Custom Rent', amount: 50000, frequency: 'monthly', isEssential: true }],
});
assert(partialCustom.expenses.length === 1, 'mergeWithDefaultSalonData preserves custom expenses array');
assert(partialCustom.services.length === 74, 'mergeWithDefaultSalonData retains default services when expenses are customized');

// -------------------------------------------------------------
// Test 9: 1-Click Loss Fixer Simulation
// -------------------------------------------------------------
console.log('\n--- TEST 9: 1-CLICK LOSS FIXER SIMULATION ---');
// Simulate updating only loss-making services to their recommended prices
const fixedServices = defaultSalonData.services.map((s) => {
  const eco = calculateServiceEconomics(s, defaultSalonData);
  if (eco.healthStatus === 'loss') {
    return { ...s, currentMenuPrice: eco.recommendedPrice };
  }
  return s;
});
const fixedSalonData = { ...defaultSalonData, services: fixedServices };
const fixedAnalytics = calculateSalonAnalytics(fixedSalonData);

assert(fixedAnalytics.lossCount === 0, 'Loss-making services count drops from 11 to 0 after 1-Click Fix');
assert(fixedAnalytics.healthyCount >= 47, 'Healthy services count is preserved or increased');

const fixedHairCut = fixedServices.find((s) => s.name === 'Hair Cut');
assert(fixedHairCut.currentMenuPrice === 500, 'Profitable Hair Cut price (₹500) is NOT cannibalized');

const fixedRebonding = fixedServices.find((s) => s.name === 'Rebonding');
assert(fixedRebonding.currentMenuPrice === 5000, 'Profitable Rebonding price (₹5000) is NOT cannibalized');

const fixedCurtainBangs = fixedServices.find((s) => s.name === 'Curtain Bangs');
assert(fixedCurtainBangs.currentMenuPrice === 70, 'Below-cost Curtain Bangs is raised from ₹50 to ₹70');

// -------------------------------------------------------------
// Test 10: Mathematical Invariant Engine (All 74 Services Margin Inversion)
// -------------------------------------------------------------
console.log('\n--- TEST 10: MATHEMATICAL INVARIANT ENGINE (ALL 74 SERVICES) ---');
const integrityCheck = verifyMathematicalIntegrity(defaultSalonData);
for (const includeMenu of [false, true]) {
  const setup = newSalon('Test salon', includeMenu);
  assert(verifyMathematicalIntegrity(setup).isHealthy, 'No false error for a new salon with zero overhead and ' + setup.services.length + ' services');
  setup.expenses.push({ amount: -100, frequency: 'monthly' });
  assert(!verifyMathematicalIntegrity(setup).isHealthy, 'Invalid expense data still triggers review');
}
const commissionOnly = newSalon('Commission only', true);
commissionOnly.staff = [{ ...defaultSalonData.staff[0], monthlyBaseSalary: 0 }];
assert(verifyMathematicalIntegrity(commissionOnly).errors.some(e => e.includes('rounds to zero')), 'Zero suggestions still prompt a service cost review');
assert(integrityCheck.isHealthy, 'Mathematical Invariant Verification passes on default salon data');
assert(integrityCheck.errors.length === 0, 'Zero mathematical invariant errors across portfolio');
assert(integrityCheck.verifiedServicesCount === 74, 'All 74 services verified for finite numbers and margin inversion');

// -------------------------------------------------------------
// Test 11: Expense Frequency Normalization
// -------------------------------------------------------------
console.log('\n--- TEST 11: EXPENSE FREQUENCY NORMALIZATION ---');
assert(normalizeExpenseAmount(120000, 'annual') === 10000, 'Annual ₹120,000 normalizes to ₹10,000/month');
assert(Math.abs(normalizeExpenseAmount(1000, 'weekly') - 4333.33) < 0.01, 'Weekly ₹1,000 normalizes to ~₹4,333.33/month');
assert(normalizeExpenseAmount(100, 'daily') === 2600, 'Daily ₹100 normalizes to ₹2,600/month (26 days)');
assert(normalizeExpenseAmount(50000, 'monthly') === 50000, 'Monthly ₹50,000 normalizes to ₹50,000/month');
assert(normalizeExpenseAmount(-500, 'monthly') === 0, 'Negative expense amount normalizes safely to 0');

// -------------------------------------------------------------
// Test 12: Fixed Monthly Commitment Calculation
// -------------------------------------------------------------
console.log('\n--- TEST 12: FIXED MONTHLY COMMITMENT ---');
const commitment = calculateMonthlyFixedCommitment(defaultSalonData);
assert(commitment.totalOverheads === 90400, 'Fixed monthly overhead matches ₹90,400');
assert(commitment.totalPayroll === 100000, 'Stylist direct base payroll matches ₹100,000 (35k+25k+18k+22k)');
assert(commitment.totalCommitment === 190400, 'Total salon fixed monthly commitment is ₹190,400');

// -------------------------------------------------------------
// Test 13: Combo & Package Builder Economics
// -------------------------------------------------------------
console.log('\n--- TEST 13: COMBO PACKAGE ECONOMICS ENGINE ---');
const comboTest = calculateComboEconomics(
  ['srv-1', 'srv-23', 'srv-45'], // Hair Cut, Classic Spa, D-Tan Face
  defaultSalonData,
  15 // 15% bundle discount
);
assert(comboTest.chosen.length === 3, 'Combo identifies all 3 bundled services');
assert(comboTest.totalDuration > 0, 'Combo total duration is calculated');
assert(comboTest.combinedBaseCost > 0, 'Combo combined base cost is calculated');
assert(comboTest.discountedOfferPrice > 0, 'Combo discounted offer price is generated');
assert(comboTest.comboNetProfit > 0, 'Combo generates positive net take-home profit');
assert(comboTest.comboMarginPercent > 0, 'Combo margin percentage is positive');

// Empty combo test
const emptyCombo = calculateComboEconomics([], defaultSalonData);
assert(emptyCombo.chosen.length === 0, 'Empty combo returns empty chosen list safely');
assert(emptyCombo.discountedOfferPrice === 0, 'Empty combo price is 0');

// -------------------------------------------------------------
// Test 14: Salon Owner Target & CVP Goal Planner
// -------------------------------------------------------------
console.log('\n--- TEST 14: SALON OWNER TARGET & CVP GOAL PLANNER ---');
const targetPlanTest = calculateMonthlyTargetPlan(defaultSalonData, 125000, 650);
assert(targetPlanTest.monthlyFixedCommitment === 190400, 'Target planner fixed commitment is ₹190,400');
assert(targetPlanTest.requiredRevenue > 300000, 'Required revenue covers fixed bills + owner profit target');
assert(targetPlanTest.dailyRevenue > 0, 'Daily revenue target is positive');
assert(targetPlanTest.totalClientsMonth > 0, 'Monthly client traffic target is calculated');
assert(targetPlanTest.dailyClients > 0, 'Daily client footfall target is calculated');
assert(targetPlanTest.clientsPerChairDay > 0, 'Clients per chair per day is calculated');

// -------------------------------------------------------------
// Test 15: Zero Division & Extreme Boundary Invariant Protection
// -------------------------------------------------------------
console.log('\n--- TEST 15: ZERO DIVISION & BOUNDARY SAFETY ---');
const extremeServiceEco = calculateServiceEconomics(
  {
    id: 'test-extreme',
    name: 'Extreme Margin Service',
    durationMinutes: 60,
    targetMarginPercent: 95,
    preferredStaffId: 'blended',
    currentMenuPrice: 1000,
  },
  defaultSalonData
);
assert(Number.isFinite(extremeServiceEco.recommendedPrice), 'Extreme 95% margin produces finite numeric recommended price');
assert(extremeServiceEco.recommendedPrice > 0, 'Extreme 95% margin produces strictly positive price');

const zeroCapEco = calculateServiceEconomics(
  { id: 'zero-cap', name: 'Zero Cap Test', durationMinutes: 30 },
  { capacity: { hairStations: 0, treatmentRooms: 0, workingDaysPerMonth: 0 } }
);
assert(Number.isFinite(zeroCapEco.recommendedPrice), 'Zero capacity does not trigger division by zero or NaN');

// -------------------------------------------------------------
// Test 16: Psychological & Standard Rounding Invariants
// -------------------------------------------------------------
console.log('\n--- TEST 16: ROUNDING MODES INVARIANT VERIFICATION ---');
assert(applyRounding(493.4, 'nearest-10') === 490, 'Rounding nearest-10 works (493.4 -> 490)');
assert(applyRounding(493.4, 'nearest-50') === 500, 'Rounding nearest-50 works (493.4 -> 500)');
assert(applyRounding(493.4, 'nearest-100') === 500, 'Rounding nearest-100 works (493.4 -> 500)');
assert(applyRounding(480, 'psychological-99') === 499, 'Rounding psychological-99 works (480 -> 499)');
assert(applyRounding(493.4, 'none') === 493, 'Rounding none returns rounded integer (493)');
assert(applyRounding(0) === 0, 'Rounding 0 returns 0');
assert(applyRounding(-50) === 0, 'Rounding negative returns 0');

// -------------------------------------------------------------
// Test 17: Tax & GST Inclusive vs Exclusive Net Margin Protection
// -------------------------------------------------------------
console.log('\n--- TEST 17: TAX & GST NET MARGIN PROTECTION ---');

// Case 0: Non-GST Default Salon Baseline (GST is an Opt-In Feature, Disabled by Default)
assert(defaultSalonData.salonInfo.gstEnabled === false, 'Default salon has GST feature disabled by default');
assert(getEffectiveTaxRate(defaultSalonData.salonInfo) === 0, 'Effective tax rate is 0% when GST feature is disabled');
const defaultEco = calculateServiceEconomics(hairCut, defaultSalonData);
assert(defaultEco.taxAmount === 0, 'Default salon has zero tax amount remitted');
assert(defaultEco.netRevenue === defaultEco.recommendedPrice, 'Default salon retains 100% of price as revenue with zero tax deduction');

// Case A: 18% GST Tax-Inclusive Mode (Registered Salon)
const taxInclusiveData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    gstEnabled: true,
    taxRatePercent: 18,
    taxInclusive: true,
  },
};
const taxIncEco = calculateServiceEconomics(hairCut, taxInclusiveData);
console.log('Pre-Tax Raw Recommended:', taxIncEco.rawRecommendedPrice.toFixed(2));
console.log('GST-Inclusive Client Menu Price:', taxIncEco.recommendedPrice);
console.log('Tax Remitted to Govt:', taxIncEco.taxAmount.toFixed(2));
console.log('Net Retained Revenue:', taxIncEco.netRevenue.toFixed(2));
console.log('Net Profit Retained:', taxIncEco.recommendedNetProfit.toFixed(2));
console.log('Net Margin %:', taxIncEco.recommendedNetMarginPercent.toFixed(1) + '%');

assert(getEffectiveTaxRate(taxInclusiveData.salonInfo) === 18, 'Effective tax rate is 18% when GST feature is enabled');
assert(taxIncEco.recommendedPrice === 470, 'Tax-Inclusive Hair Cut gross menu price is ₹470');
assert(Math.abs(taxIncEco.taxAmount - 71.69) < 0.2, 'Tax Amount remitted to Govt is ~₹71.69');
assert(Math.abs(taxIncEco.netRevenue - 398.31) < 0.2, 'Salon Net Revenue after tax is ~₹398.31');
assert(Math.abs(taxIncEco.recommendedNetMarginPercent - 39.9) < 0.5, 'Tax-Inclusive Net Margin achieves ~40% target');
assert(Math.abs(taxIncEco.currentNetRevenue - 423.73) < 0.2, 'Current ₹500 menu price net revenue after 18% GST is ₹423.73');

// Case B: 18% Tax-Exclusive Mode (Tax added on invoice)
const taxExclusiveData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    gstEnabled: true,
    taxRatePercent: 18,
    taxInclusive: false,
  },
};
const taxExcEco = calculateServiceEconomics(hairCut, taxExclusiveData);
assert(taxExcEco.recommendedPrice === 400, 'Tax-Exclusive Menu Price remains ₹400 before tax');
assert(taxExcEco.clientDisplayPrice === 472, 'Tax-Exclusive Bill Checkout Price is ₹472 (400 + 18% tax)');
assert(taxExcEco.taxAmount === 72, 'Tax-Exclusive Tax Amount is ₹72');
assert(taxExcEco.netRevenue === 400, 'Salon retains full ₹400 net revenue');

// -------------------------------------------------------------
// Test 18: Hair Length Multiplier Hands-On Stylist Labor Scaling
// -------------------------------------------------------------
console.log('\n--- TEST 18: HAIR LENGTH HANDS-ON TIME PROPORTIONAL SCALING ---');
const chemicalServiceWithHandsOn = {
  id: 'srv-chem-test',
  name: 'Keratin Smoothing Test',
  category: 'Treatments',
  durationMinutes: 180,
  handsOnMinutes: 120, // 2 hours hands-on, 1 hour processing
  currentMenuPrice: 4000,
  targetMarginPercent: 40,
  preferredStaffId: 'staff-1',
  materials: [{ productId: 'prod-7', quantity: 50 }],
};
const longAdj = calculateLengthAdjustedPricing(chemicalServiceWithHandsOn, 'long', defaultSalonData);
assert(longAdj.durationMinutes === 225, 'Long hair scales 180 min to 225 min (1.25x)');
assert(longAdj.handsOnMinutes === 150, 'Long hair scales 120 hands-on min to 150 min (1.25x)');
assert(longAdj.laborCost > 0, 'Long hair labor cost is positive');
const baseChemEco = calculateServiceEconomics(chemicalServiceWithHandsOn, defaultSalonData);
assert(Math.abs(longAdj.laborCost / baseChemEco.laborCost - 1.25) < 0.01, 'Long hair labor cost scales exactly 1.25x with hands-on time');

// -------------------------------------------------------------
// Test 19: Markup Model Mathematical Proof
// -------------------------------------------------------------
console.log('\n--- TEST 19: MARKUP MODEL MATHEMATICAL PROOF ---');
const markupData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    pricingModel: 'markup',
    defaultTargetMargin: 35,
  },
};
const markupEco = calculateServiceEconomics(hairCut, markupData);
const expectedMarkupPrice = markupEco.baseCost * (1 + (markupEco.targetMarginPercent + markupEco.commissionPercent) / 100);
assert(Math.abs(markupEco.rawRecommendedPrice - expectedMarkupPrice) < 0.001, 'Markup model raw price exact equality');
const markupIntegrity = verifyMathematicalIntegrity(markupData);
assert(markupIntegrity.isHealthy, 'verifyMathematicalIntegrity passes on markup model');

// -------------------------------------------------------------
// Test 20: Dynamic CVP Variable Cost Ratio & Fixed Commitment
// -------------------------------------------------------------
console.log('\n--- TEST 20: DYNAMIC CVP VARIABLE COST RATIO & FIXED COMMITMENT ---');
const dynamicPlan = calculateMonthlyTargetPlan(defaultSalonData, 125000, 650);
assert(dynamicPlan.variableCostRatio >= 0.10 && dynamicPlan.variableCostRatio <= 0.35, 'Derived variable cost ratio is within realistic salon bounds');
assert(dynamicPlan.contributionMarginRatio === 1 - dynamicPlan.variableCostRatio, 'Contribution margin ratio + variable cost ratio = 100%');
assert(dynamicPlan.requiredRevenue > dynamicPlan.monthlyFixedCommitment + 125000, 'Required revenue covers fixed overheads + payroll + owner profit target');

// -------------------------------------------------------------
// Test 21: Combo Package Economics with GST / Tax Compliance
// -------------------------------------------------------------
console.log('\n--- TEST 21: COMBO PACKAGE ECONOMICS WITH GST / TAX ---');
const taxComboData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    gstEnabled: true,
    taxRatePercent: 18,
    taxInclusive: true,
  },
};
const comboWithTax = calculateComboEconomics(['srv-1', 'srv-23'], taxComboData, 15);
assert(comboWithTax.chosen.length === 2, 'Combo with tax identifies both bundled services');
assert(comboWithTax.discountedOfferPrice > 0, 'Combo with tax produces positive offer price');
assert(comboWithTax.netRevenue > 0 && comboWithTax.netRevenue < comboWithTax.discountedOfferPrice, 'Tax-inclusive combo net revenue is net of GST');
assert(comboWithTax.taxAmount > 0, 'Tax amount remitted to govt is calculated on combo');
assert(comboWithTax.comboNetProfit > 0, 'Combo retains positive profit after paying base costs and GST');

// -------------------------------------------------------------
// Test 22: Physical Constraint: Hands-On Minutes Boundary Enforcement
// -------------------------------------------------------------
console.log('\n--- TEST 22: HANDS-ON MINUTES BOUNDARY INVARIANT ---');
const overDurationService = {
  id: 'srv-over-hands',
  name: 'Over Hands-on Test',
  durationMinutes: 45,
  handsOnMinutes: 120, // Impossible: 120 mins hands-on in 45 min chair time
  currentMenuPrice: 600,
  preferredStaffId: 'staff-1',
};
const overEco = calculateServiceEconomics(overDurationService, defaultSalonData);
assert(overEco.handsOnMinutes === 45, 'Hands-on minutes clamped to total chair duration (45 mins)');
assert(overEco.processingMinutes === 0, 'Processing minutes is 0 when hands-on equals chair time');

const negativeHandsService = {
  id: 'srv-neg-hands',
  name: 'Negative Hands-on Test',
  durationMinutes: 30,
  handsOnMinutes: -15,
  currentMenuPrice: 400,
  preferredStaffId: 'staff-1',
};
const negEco = calculateServiceEconomics(negativeHandsService, defaultSalonData);
assert(negEco.handsOnMinutes === 0, 'Negative hands-on minutes clamped safely to 0');
assert(negEco.laborCost === 0, '0 hands-on minutes produces 0 direct labor cost');

// -------------------------------------------------------------
// Test 23: Salon Analytics Net Turnover & Contribution Margin with GST
// -------------------------------------------------------------
console.log('\n--- TEST 23: SALON ANALYTICS NET REVENUE & CONTRIBUTION MARGIN WITH GST ---');
const taxAnalyticsData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    gstEnabled: true,
    taxRatePercent: 18,
    taxInclusive: true,
  },
};
const taxAnalytics = calculateSalonAnalytics(taxAnalyticsData);
assert(taxAnalytics.totalServices === 74, 'Tax analytics evaluates all 74 services');
assert(taxAnalytics.profitRatio > 0, 'Tax analytics produces valid profit ratio');
assert(Number.isFinite(taxAnalytics.breakEvenServicesPerMonth), 'Break-even services per month is finite under GST');
assert(taxAnalytics.breakEvenServicesPerMonth > analytics.breakEvenServicesPerMonth, 'Break-even volume increases under 18% GST to account for tax remittance');

// -------------------------------------------------------------
// Test 24: Combo Recipe Material Aggregation
// -------------------------------------------------------------
console.log('\n--- TEST 24: COMBO RECIPE MATERIAL AGGREGATION ---');
const comboForRecipe = calculateComboEconomics(['srv-1', 'srv-3'], defaultSalonData, 10);
const aggregatedRecipe = comboForRecipe.consolidatedMaterials;
const prod1Entry = aggregatedRecipe.find((m) => m.productId === 'prod-1');
assert(prod1Entry && prod1Entry.quantity === 35, 'Shared shampoo material is consolidated into single recipe entry with combined quantity');
assert(new Set(aggregatedRecipe.map((m) => m.productId)).size === aggregatedRecipe.length, 'Aggregated combo recipe contains zero duplicate product IDs');

// -------------------------------------------------------------
// Test 25: Discount Impact Post-Tax Analysis
// -------------------------------------------------------------
console.log('\n--- TEST 25: DISCOUNT IMPACT POST-TAX ANALYSIS ---');
const preTaxDiscount = calculateDiscountImpact(199.43, 500, 20, 10, 0, false);
const postTaxDiscount = calculateDiscountImpact(199.43, 500, 20, 10, 18, true);
assert(postTaxDiscount.discountedPrice === 400, 'Discounted price remains ₹400');
assert(postTaxDiscount.discountedProfit < preTaxDiscount.discountedProfit, 'Post-tax discounted profit accounts for 18% GST remittance');
assert(postTaxDiscount.isLoss === false, 'Service remains profitable after 20% discount even with 18% GST');

// -------------------------------------------------------------
// Test 26: Five Core Engine & Capacity Audit Refinements
// -------------------------------------------------------------
console.log('\n--- TEST 26: FIVE CORE ENGINE & CAPACITY AUDIT REFINEMENTS ---');

// 1. High and Low-commission variable cost ratio in CVP (clamp 0.05 - 0.75)
const highCommSalonData = {
  ...defaultSalonData,
  staff: [
    {
      id: 'hc-1',
      name: 'High Comm Stylist',
      role: 'Partner',
      monthlyBaseSalary: 35000,
      commissionPercent: 50,
      isDirectService: true,
      workingHoursPerDay: 10,
      daysPerMonth: 26,
    },
  ],
};
const highCommPlan = calculateMonthlyTargetPlan(highCommSalonData, 125000, 650);
assert(highCommPlan.variableCostRatio > 0.50 && highCommPlan.variableCostRatio <= 0.75, 'High-commission variable cost ratio is dynamically preserved (>0.50 and <=0.75)');
assert(highCommPlan.variableCostRatio !== 0.18, 'High-commission variable cost ratio does not silently fallback to default 0.18');
assert(Math.abs((highCommPlan.contributionMarginRatio + highCommPlan.variableCostRatio) - 1) < 0.001, 'High-commission CVP contribution margin + variable cost equals 100%');

// Low variable cost salon (commission 5%, no materials cost, ratio ~ 0.05 - 0.07)
const lowCommSalonData = {
  ...defaultSalonData,
  services: [
    {
      id: 'srv-low-var',
      name: 'Low Var Service',
      currentMenuPrice: 1000,
      materials: [],
    },
  ],
  staff: [
    {
      id: 'lc-1',
      name: 'Low Comm Stylist',
      role: 'Junior',
      monthlyBaseSalary: 20000,
      commissionPercent: 6,
      isDirectService: true,
      workingHoursPerDay: 8,
      daysPerMonth: 26,
    },
  ],
};
const lowCommPlan = calculateMonthlyTargetPlan(lowCommSalonData, 125000, 650);
assert(lowCommPlan.variableCostRatio >= 0.05 && lowCommPlan.variableCostRatio < 0.08, 'Low variable cost ratio (6%) is dynamically preserved in [0.05, 0.75] clamp');
assert(lowCommPlan.variableCostRatio !== 0.18, 'Low variable cost ratio does not silently fallback to default 0.18');

// 2. Capacity & Total Stations with 0 hair styling chairs (skin clinics, lash bars)
const skinClinicSalonData = {
  ...defaultSalonData,
  capacity: {
    ...defaultSalonData.capacity,
    hairStations: 0,
    treatmentRooms: 3,
  },
};
const skinClinicPlan = calculateMonthlyTargetPlan(skinClinicSalonData, 125000, 650);
assert(skinClinicPlan.totalStations === 3, 'Target plan calculates total stations correctly with 0 hair stations and 3 treatment rooms');
assert(skinClinicPlan.clientsPerChairDay === Number((skinClinicPlan.dailyClients / 3).toFixed(1)), 'Clients per chair/station daily divides by treatment rooms when hair stations is 0');

const skinBillableHours = calculateTotalBillableHours({ hairStations: 0, treatmentRooms: 2, workingDaysPerMonth: 26, operatingHoursPerDay: 10, chairUtilizationPercent: 65 });
assert(skinBillableHours === (2 * 26 * 10 * 0.65), 'calculateTotalBillableHours calculates accurately with 0 hair stations and 2 treatment rooms');

const zeroAllPlan = calculateMonthlyTargetPlan(
  { ...defaultSalonData, capacity: { ...defaultSalonData.capacity, hairStations: 0, treatmentRooms: 0 } },
  125000,
  650
);
assert(zeroAllPlan.totalStations === 1, 'Target plan safely falls back to 1 total station when both hairStations and treatmentRooms are 0');

// SettingsModal capacity sanitization invariant
const sanitizeCapacity = (hair, rooms) => {
  const parsedHair = Number.isFinite(Number(hair)) ? Math.max(0, Number(hair)) : 0;
  const parsedRooms = Number.isFinite(Number(rooms)) ? Math.max(0, Number(rooms)) : 0;
  const safeHair = (parsedHair + parsedRooms >= 1) ? parsedHair : 1;
  return { hairStations: safeHair, treatmentRooms: parsedRooms, totalStations: safeHair + parsedRooms };
};
assert(sanitizeCapacity(0, 3).totalStations === 3 && sanitizeCapacity(0, 3).hairStations === 0, 'Modal allows 0 hair stations when treatment rooms exist');
assert(sanitizeCapacity(0, 0).totalStations === 1 && sanitizeCapacity(0, 0).hairStations === 1, 'Modal safely falls back to 1 chair when both are 0');
assert(sanitizeCapacity(4, 0).totalStations === 4 && sanitizeCapacity(4, 0).treatmentRooms === 0, 'Modal preserves 0 treatment rooms when hair chairs exist');

// 3. Mathematical Invariant divisor clamp alignment (100% and >100% deduction clamp to 0.05)
const extremeMarginSalonData = {
  ...defaultSalonData,
  salonInfo: {
    ...defaultSalonData.salonInfo,
    pricingModel: 'margin',
  },
  services: [
    {
      id: 'ext-margin-1',
      name: 'Extreme Deduction Service',
      category: 'Special',
      durationMinutes: 60,
      handsOnMinutes: 60,
      currentMenuPrice: 1000,
      targetMarginPercent: 80,
      preferredStaffId: 'st-high',
      materials: [],
    },
    {
      id: 'ext-margin-2',
      name: 'Over 100% Deduction Service',
      category: 'Special',
      durationMinutes: 60,
      handsOnMinutes: 60,
      currentMenuPrice: 1000,
      targetMarginPercent: 90,
      preferredStaffId: 'st-high',
      materials: [],
    },
  ],
  staff: [
    {
      id: 'st-high',
      name: 'Commission Stylist',
      role: 'Master Stylist',
      monthlyBaseSalary: 30000,
      commissionPercent: 20,
      isDirectService: true,
      workingHoursPerDay: 10,
      daysPerMonth: 26,
    },
  ],
};
const extremeIntegrity = verifyMathematicalIntegrity(extremeMarginSalonData);
assert(extremeIntegrity.isHealthy, 'verifyMathematicalIntegrity passes when deduction reaches or exceeds 100% via divisor clamp');
assert(extremeIntegrity.errors.length === 0, 'Zero margin inversion errors under extreme deduction (clamped divisor 0.05)');

// 4. Negative combo package net profit under steep discount
const lossCombo = calculateComboEconomics(
  [defaultSalonData.services[0].id, defaultSalonData.services[1].id],
  defaultSalonData,
  80
);
assert(lossCombo.comboNetProfit < 0, 'Steep 80% discount combo produces a negative net profit');
assert(lossCombo.comboMarginPercent < 0, 'Steep 80% discount combo produces a negative margin percentage');

// -------------------------------------------------------------
// Test 27: Hair Density & Thickness Multipliers
// -------------------------------------------------------------
console.log('\n--- TEST 27: HAIR DENSITY & THICKNESS MULTIPLIERS ---');
assert(HAIR_DENSITY_TIERS.normal.productMultiplier === 1.0, 'Normal hair density has 1.0x product multiplier');
assert(HAIR_DENSITY_TIERS.normal.timeMultiplier === 1.0, 'Normal hair density has 1.0x time multiplier');
assert(HAIR_DENSITY_TIERS.thick.productMultiplier === 1.30, 'Thick hair density scales chemical product usage by +30% (1.30x)');
assert(HAIR_DENSITY_TIERS.thick.timeMultiplier === 1.20, 'Thick hair density scales styling hands-on time by +20% (1.20x)');

// Find a chemical service with recipe materials (e.g. Keratin Spa or similar)
const keratinService = defaultSalonData.services.find(
  (s) => s.name.toLowerCase().includes('keratin') && Array.isArray(s.materials) && s.materials.length > 0
) || defaultSalonData.services[10];

const normalMedium = calculateLengthAdjustedPricing(keratinService, 'medium', defaultSalonData, 'normal');
const thickMedium = calculateLengthAdjustedPricing(keratinService, 'medium', defaultSalonData, 'thick');

assert(Math.abs(thickMedium.productCost - (normalMedium.productCost * 1.30)) < 0.05, 'Thick hair product cost is exactly 1.30x normal hair product cost');
assert(thickMedium.durationMinutes === Math.round(normalMedium.durationMinutes * 1.20), 'Thick hair chair duration scales by 1.20x');
assert(thickMedium.baseCost > normalMedium.baseCost, 'Thick hair base cost is strictly higher due to higher product and time requirements');
assert(thickMedium.recommendedPrice > normalMedium.recommendedPrice, 'Thick hair recommended price protects salon net margin');

// Variable service detection
assert(isHairVariableService(keratinService) === true, 'Keratin service is identified as hair length/thickness variable');
assert(isHairVariableService({ name: 'Curtain Bangs Cut', category: 'Hair' }) === false, 'Curtain Bangs fixed cut is excluded from length/thickness variation');
assert(isHairVariableService({ name: 'Beard Trim & Shape', category: 'Beard' }) === false, 'Beard trim is excluded from length/thickness variation');

// -------------------------------------------------------------
// Test 28: Full Hair Matrix (8 Tiers) Mathematical Invariants
// -------------------------------------------------------------
console.log('\n--- TEST 28: FULL 8-TIER HAIR MATRIX INVARIANTS ---');
const matrixResult = calculateFullHairMatrix(keratinService, defaultSalonData);
assert(matrixResult.matrix.length === 8, 'Matrix generates exactly 8 length x density combinations');

const shortNormal = matrixResult.matrix.find((m) => m.lengthKey === 'short' && m.densityKey === 'normal');
const medNormal = matrixResult.matrix.find((m) => m.lengthKey === 'medium' && m.densityKey === 'normal');
const longNormal = matrixResult.matrix.find((m) => m.lengthKey === 'long' && m.densityKey === 'normal');
const xlNormal = matrixResult.matrix.find((m) => m.lengthKey === 'extraLong' && m.densityKey === 'normal');

assert(shortNormal.recommendedPrice < medNormal.recommendedPrice, 'Short hair price < Medium hair price');
assert(medNormal.recommendedPrice < longNormal.recommendedPrice, 'Medium hair price < Long hair price');
assert(longNormal.recommendedPrice < xlNormal.recommendedPrice, 'Long hair price < Extra Long hair price');

// Monotonicity between normal and thick at every length tier
['short', 'medium', 'long', 'extraLong'].forEach((len) => {
  const norm = matrixResult.matrix.find((m) => m.lengthKey === len && m.densityKey === 'normal');
  const thk = matrixResult.matrix.find((m) => m.lengthKey === len && m.densityKey === 'thick');
  assert(thk.recommendedPrice > norm.recommendedPrice, `Thick hair price > Normal hair price for ${len} length`);
  assert(thk.baseCost > norm.baseCost, `Thick hair base cost > Normal hair base cost for ${len} length`);
  assert(thk.recommendedNetMarginPercent >= 0, `Thick hair produces non-negative net margin for ${len} length`);
});

// -------------------------------------------------------------
// Test 29: Length & Thickness Engine Rigorous Domain Verification
// -------------------------------------------------------------
console.log('\n--- TEST 29: LENGTH & THICKNESS ENGINE RIGOROUS VERIFICATION ---');

// 1. Pure styling service without chemical materials (Blow dry, Ironing)
const thermalBlowDryService = {
  id: 'srv-test-blowdry',
  name: 'Thermal Ironing & Blow Dry',
  category: 'Styling',
  durationMinutes: 40,
  handsOnMinutes: 40,
  currentMenuPrice: 800,
  targetMarginPercent: 40,
  materials: [],
};
const blowDryNormal = calculateLengthAdjustedPricing(thermalBlowDryService, 'medium', defaultSalonData, 'normal');
const blowDryThickLong = calculateLengthAdjustedPricing(thermalBlowDryService, 'long', defaultSalonData, 'thick');

assert(blowDryNormal.productCost === 0, 'Zero materials service has exactly 0 product cost');
assert(blowDryThickLong.productCost === 0, 'Thick long styling service without chemicals retains 0 product cost');
assert(blowDryThickLong.durationMinutes === Math.round(40 * 1.25 * 1.20), 'Thick long styling duration scales time accurately (60 mins)');
assert(blowDryThickLong.recommendedPrice > blowDryNormal.recommendedPrice, 'Thick long styling price scales to recover extra stylist time and chair overhead');

// 2. 1-Click Menu Variant Generator Invariants
const lengthKeys = ['short', 'medium', 'long', 'extraLong'];
const generatedVariants = lengthKeys.map((lKey) => {
  const tierEco = calculateLengthAdjustedPricing(keratinService, lKey, defaultSalonData, 'normal');
  return {
    ...keratinService,
    id: `srv-generated-${lKey}`,
    name: `${keratinService.name} (${tierEco.lengthShortLabel})`,
    durationMinutes: tierEco.durationMinutes,
    handsOnMinutes: tierEco.handsOnMinutes,
    currentMenuPrice: tierEco.recommendedPrice,
    materials: (keratinService.materials || []).map((m) => ({
      ...m,
      quantity: Math.round((Number(m.quantity) || 0) * tierEco.productMultiplier * 10) / 10,
    })),
    isVariableLength: false,
  };
});
assert(generatedVariants.length === 4, '1-Click generator produces exactly 4 standalone length variants');
assert(generatedVariants.every((v) => v.currentMenuPrice > 0), 'All generated variants have positive menu prices');
assert(generatedVariants.every((v) => v.isVariableLength === false), 'Generated variants have isVariableLength=false to prevent recursion');
assert(
  generatedVariants[0].currentMenuPrice < generatedVariants[1].currentMenuPrice &&
    generatedVariants[1].currentMenuPrice < generatedVariants[2].currentMenuPrice &&
    generatedVariants[2].currentMenuPrice < generatedVariants[3].currentMenuPrice,
  'Generated menu variant prices are strictly monotonic (Short < Medium < Long < Extra Long)'
);

// 3. Combined Extra Long + Thick Density Extreme Edge Case
const extremeTier = calculateLengthAdjustedPricing(keratinService, 'extraLong', defaultSalonData, 'thick');
assert(extremeTier.recommendedNetMarginPercent >= 0, 'Extra Long + Thick extreme tier maintains non-negative net margin');
assert(Number.isFinite(extremeTier.recommendedPrice) && extremeTier.recommendedPrice > 0, 'Extreme tier price is finite numeric and positive');

// 4. Canonical TDABC Service Length Matrix Helper Verification
const matrixCanonical = calculateServiceLengthMatrix(keratinService, defaultSalonData);
assert(matrixCanonical && typeof matrixCanonical.tiers === 'object', 'Canonical length matrix returns tiers object');
assert(matrixCanonical.tiers.short < matrixCanonical.tiers.medium, 'Canonical short < medium');
assert(matrixCanonical.tiers.medium < matrixCanonical.tiers.long, 'Canonical medium < long');
assert(matrixCanonical.tiers.long < matrixCanonical.tiers.extraLong, 'Canonical long < extraLong');
assert(matrixCanonical.thickTiers.short > matrixCanonical.tiers.short, 'Thick short price > normal short price');
assert(matrixCanonical.thickTiers.extraLong > matrixCanonical.tiers.extraLong, 'Thick extraLong price > normal extraLong price');

// 5. Strict rejection of non-hair services from length variable logic
const facialService = defaultSalonData.services.find((s) => s.category.toLowerCase().includes('facial') || s.name.toLowerCase().includes('facial'));
const waxingService = defaultSalonData.services.find((s) => s.category.toLowerCase().includes('wax') || s.name.toLowerCase().includes('wax'));
if (facialService) {
  assert(isHairVariableService(facialService) === false, 'Facial service is strictly excluded from hair length matrix');
}
if (waxingService) {
  assert(isHairVariableService(waxingService) === false, 'Waxing service is strictly excluded from hair length matrix');
}

// 6. Monotonicity of presets length tiers
const hairMatrixSvcs = defaultSalonData.services.filter((s) => s.hasHairLengthMatrix);
assert(hairMatrixSvcs.length > 0, 'Hair length matrix services exist in default catalog');
assert(
  hairMatrixSvcs.every((s) => {
    const t = s.lengthTiers;
    return t && t.short < t.medium && t.medium < t.long && (!t.extraLong || t.long < t.extraLong);
  }),
  'All catalog hair matrix services have strictly monotonic TDABC length tiers (short < med < long < xl)'
);

// 7. Hair Length Pricing dynamically adjusts to manual owner price (Image Issue Reproduction Test)
const haircutSample = {
  id: 'test-haircut',
  name: 'Hair Cut',
  category: 'Hair',
  currentMenuPrice: 300, // Owner manually sets 300 on menu
  durationMinutes: 45,
  materials: [],
  hasHairLengthMatrix: true,
};
const haircutTiersAt300 = getServiceLengthTiers(haircutSample, 300, defaultSalonData);
assert(haircutTiersAt300.medium === 300, 'Hair length Medium tier strictly equals owner manual price (₹300)');
assert(haircutTiersAt300.short < 300, 'Hair length Short tier scales below manual price (< ₹300)');
assert(haircutTiersAt300.long > 300, 'Hair length Long tier scales above manual price (> ₹300)');
assert(haircutTiersAt300.extraLong > haircutTiersAt300.long, 'Hair length Extra Long tier scales above Long tier');
assert(haircutTiersAt300.short < haircutTiersAt300.medium && haircutTiersAt300.medium < haircutTiersAt300.long && haircutTiersAt300.long < haircutTiersAt300.extraLong, 'Owner manual price tiers are strictly monotonic');

// When owner changes price to ₹500, all tiers scale up accordingly
const haircutTiersAt500 = getServiceLengthTiers(haircutSample, 500, defaultSalonData);
assert(haircutTiersAt500.medium === 500, 'Hair length Medium tier updates to ₹500 when owner changes menu price');
assert(haircutTiersAt500.short > haircutTiersAt300.short, 'Short tier price increases when owner raises menu price');
assert(haircutTiersAt500.long > haircutTiersAt300.long, 'Long tier price increases when owner raises menu price');
assert(haircutTiersAt500.extraLong > haircutTiersAt300.extraLong, 'Extra Long tier price increases when owner raises menu price');


// -------------------------------------------------------------
// Test 30: Dynamic Personalized Break-Even Sensitivity & Edge Cases
// -------------------------------------------------------------
console.log('\n--- TEST 30: DYNAMIC BREAK-EVEN SENSITIVITY & EDGE CASES ---');
const sens = analytics.breakEvenSensitivity;
assert(sens && typeof sens === 'object', 'Break-even sensitivity object is attached to analytics');
assert(sens.lowTicket === 150, 'Low ticket dynamically derived from grooming median (₹150)');
assert(sens.highTicket === 4000, 'High ticket dynamically derived from treatments median (₹4,000)');
assert(sens.mixTicket > sens.lowTicket && sens.mixTicket < sens.highTicket, 'Realistic mix ticket is between low and high ticket');
assert(sens.dailyClientsLow >= sens.dailyClientsMix && sens.dailyClientsMix >= sens.dailyClientsHigh, 'Client volume increases monotonically as ticket size drops');
assert(sens.perChairLow >= sens.perChairMix && sens.perChairMix >= sens.perChairHigh, 'Per chair volume aligns monotonically');
assert(sens.chairCapacityPercent >= 0 && sens.chairCapacityPercent <= 100, 'Chair capacity percent is bounded [0, 100]');

// Edge Case 1: Empty services array
const emptySens = calculateBreakEvenSensitivity({ ...defaultSalonData, services: [] }, { totalFixedMonthlyCommitment: 100000, dailyFixedCommitment: 3846 });
assert(Number.isFinite(emptySens.lowTicket) && emptySens.lowTicket > 0, 'Empty services safely falls back to positive low ticket');
assert(Number.isFinite(emptySens.dailyClientsLow) && emptySens.dailyClientsLow >= 0, 'Empty services produces valid finite client count');
assert(Number.isFinite(emptySens.perChairLow) && emptySens.perChairLow >= 0, 'Empty services produces valid finite per-chair count');

// Edge Case 2: Custom user categories and names (e.g. Barbering & Grooming only)
const customCatData = {
  ...defaultSalonData,
  services: [
    { id: 'c-1', name: 'Barber Fade', category: 'Barbering', currentMenuPrice: 200 },
    { id: 'c-2', name: 'Beard Lineup', category: 'Grooming', currentMenuPrice: 100 },
  ],
};
const customAnalytics = calculateSalonAnalytics(customCatData);
const customSens = customAnalytics.breakEvenSensitivity;
assert(customSens.lowTicket === 100 || customSens.lowTicket === 200, 'Custom categories correctly identify pricing distribution');
assert(Number.isFinite(customSens.dailyClientsLow) && customSens.dailyClientsLow > 0, 'Custom categories produce finite positive daily clients');

// Edge Case 3: All services have the exact same price
const uniformData = {
  ...defaultSalonData,
  services: [
    { id: 'u-1', name: 'Basic Cut', category: 'General', currentMenuPrice: 300 },
    { id: 'u-2', name: 'Basic Style', category: 'General', currentMenuPrice: 300 },
  ],
};
const uniformAnalytics = calculateSalonAnalytics(uniformData);
const uniformSens = uniformAnalytics.breakEvenSensitivity;
assert(uniformSens.lowTicket === 300 && uniformSens.highTicket === 300, 'Uniform pricing collapses low and high tickets gracefully to 300');
assert(Number.isFinite(uniformSens.dailyClientsMix) && uniformSens.dailyClientsMix > 0, 'Uniform pricing produces valid client count without division by zero');

// Edge Case 4: Zero fixed overheads
const zeroFixedSens = calculateBreakEvenSensitivity(defaultSalonData, { totalFixedMonthlyCommitment: 0, dailyFixedCommitment: 0 });
assert(zeroFixedSens.dailyClientsLow === 0, 'Zero fixed commitment requires 0 clients to break even');
assert(zeroFixedSens.dailyClientsMix === 0, 'Zero fixed commitment requires 0 mix clients');
assert(zeroFixedSens.perChairLow === 0, 'Zero fixed commitment requires 0 clients per chair');
assert(zeroFixedSens.chairCapacityPercent === 0, 'Zero fixed commitment results in 0% capacity required');

// Edge Case 5: Zero stations capacity guard
const zeroStationData = { ...defaultSalonData, capacity: { ...defaultSalonData.capacity, hairStations: 0, treatmentRooms: 0 } };
const zeroStationSens = calculateBreakEvenSensitivity(zeroStationData, analytics);
assert(Number.isFinite(zeroStationSens.perChairLow) && zeroStationSens.perChairLow > 0, 'Zero stations safely defaults to 1 station without dividing by zero');

// -------------------------------------------------------------
// Test 31: Smart Price Suggestion Engine (advisory layer invariants)
// -------------------------------------------------------------
console.log('\n--- TEST 31: SMART PRICE SUGGESTION ENGINE ---');
const sugLossSvc = defaultSalonData.services.find((s) => s.name === 'Curtain Bangs');
const sugLossEco = calculateServiceEconomics(sugLossSvc, defaultSalonData);
const sugLoss = calculatePriceSuggestion(sugLossSvc, defaultSalonData, sugLossEco);
assert(sugLoss.action === 'fix-urgent' || sugLoss.action === 'fix-urgent-phased', 'Below-cost service gets an urgent fix action');
assert(sugLoss.shouldShowApply === true, 'Below-cost service shows an Apply action');
assert(sugLoss.targetPrice === sugLossEco.recommendedPrice, 'Suggestion never rewrites the core recommended price');

const sugKeepSvc = defaultSalonData.services.find((s) => s.name === 'Hair Cut');
const sugKeepEco = calculateServiceEconomics(sugKeepSvc, defaultSalonData);
const sugKeep = calculatePriceSuggestion(sugKeepSvc, defaultSalonData, sugKeepEco);
assert(sugKeep.action === 'keep' && sugKeep.shouldShowApply === false, 'Healthy over-target price is kept, never auto-lowered');

const sugNewSvc = { ...sugKeepSvc, currentMenuPrice: 0 };
const sugNew = calculatePriceSuggestion(sugNewSvc, defaultSalonData);
assert(sugNew.action === 'set-new' && sugNew.shouldShowApply === true, 'Unset price service gets a set-new action');
assert(sugNew.riskFlags.length === 0 && sugNew.isLargeHike === false && sugNew.barrierCrossed === null, 'Unset price service carries zero scare flags');

const zeroCostSvc = { id: 'sug-zero', name: 'Zero Cost', durationMinutes: 30, handsOnMinutes: 0, currentMenuPrice: 500, materials: [] };
const zeroCostData = { expenses: [], staff: [], products: [], capacity: {}, salonInfo: {} };
const sugZero = calculatePriceSuggestion(zeroCostSvc, zeroCostData);
assert(sugZero.action === 'review' && sugZero.shouldShowApply === false, 'Unmeasurable costs force human review with no Apply');
assert(sugZero.confidence === 'low', 'Unmeasurable costs report low confidence');

// Portfolio-wide advisory invariants across all 74 services
let sugBad = 0;
for (const s of defaultSalonData.services) {
  const eco = calculateServiceEconomics(s, defaultSalonData);
  const sg = calculatePriceSuggestion(s, defaultSalonData, eco);
  if (sg.targetPrice !== eco.recommendedPrice) sugBad++;
  if (!(sg.floorPrice <= sg.targetPrice && sg.targetPrice <= sg.premiumPrice)) sugBad++;
  if (sg.phasedPrice !== null && !(sg.phasedPrice > sg.currentPrice && sg.phasedPrice < sg.targetPrice && sg.phasedPrice >= sg.floorPrice)) sugBad++;
  if ((sg.action === 'fix-urgent-phased' || sg.action === 'raise-phased') && !sg.hasPhasedOption) sugBad++;
  const nums = [sg.floorPrice, sg.targetPrice, sg.premiumPrice, sg.diff, sg.diffPct, sg.profitNow, sg.profitAfter, sg.profitGain];
  if (!nums.every(Number.isFinite)) sugBad++;
  const banned = ['cogs', 'tdabc', 'amortiz', 'activity cost', 'contribution'];
  const simpleText = (sg.simpleReasons || []).join(' ').toLowerCase();
  if (banned.some((w) => simpleText.includes(w))) sugBad++;
}
assert(sugBad === 0, 'All 74 suggestions satisfy floor/target/premium, phased bounds, finiteness and zero-jargon invariants');

const sugPlan = calculatePortfolioPricePlan(defaultSalonData);
assert(sugPlan.fixableCount > 0 && sugPlan.items.length === sugPlan.fixableCount, 'Portfolio plan lists every fixable service');
assert(Math.round(sugPlan.items.reduce((a, b) => a + Math.max(0, b.profitGain), 0)) === sugPlan.totalGainPerBooking, 'Portfolio recoverable total equals the sum of per-service gains');
assert(sugPlan.items.every((it, i, arr) => i === 0 || arr[i - 1].profitGain >= it.profitGain), 'Portfolio fix list is sorted biggest-leak-first');
assert(PRICE_SUGGESTION_GUARDS.MIN_MEANINGFUL_RUPEES === 5 && PRICE_SUGGESTION_GUARDS.MAX_SINGLE_STEP_PCT === 25, 'Suggestion guard rails hold their tuned values');

// -------------------------------------------------------------
// Test 32: Cybersecurity, Injection Defense & Data Resilience
// -------------------------------------------------------------
console.log('\n--- TEST 32: CYBERSECURITY, INJECTION DEFENSE & RESILIENCE ---');

// 1. XSS HTML Escaping
const xssPayload = '<script>alert("XSS")</script>';
assert(escapeHtml(xssPayload) === '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;', 'XSS script tags & quotes are safely escaped to HTML entities');
assert(escapeHtml('Hello & World') === 'Hello &amp; World', 'Ampersands are correctly escaped to &amp;');
assert(escapeHtml("It's Alex's Salon") === 'It&#39;s Alex&#39;s Salon', 'Single quotes are safely escaped to &#39;');
assert(escapeHtml(null) === '' && escapeHtml(undefined) === '', 'Null and undefined inputs safely produce empty string');
assert(escapeHtml(450) === '450', 'Numeric values convert safely to string without corruption');

// 2. CSV Formula / DDE Injection Sanitization
assert(sanitizeCsvCell('=cmd|\' /C calc\'!A0') === '"\'=cmd|\' /C calc\'!A0"', 'Leading formula equals (=) is neutralized with leading apostrophe');
assert(sanitizeCsvCell('@SUM(A1:B10)') === '"\'@SUM(A1:B10)"', 'Leading at (@) formula trigger is neutralized');
assert(sanitizeCsvCell('+123') === '"\'+123"' && sanitizeCsvCell('-50') === '"\'-50"', 'Leading plus (+) and minus (-) triggers are neutralized');
assert(sanitizeCsvCell('|calc.exe') === '"\'|calc.exe"', 'Leading pipe (|) formula trigger is neutralized');
assert(sanitizeCsvCell('Normal Hair Cut') === '"Normal Hair Cut"', 'Benign text cells remain intact and quoted');
assert(sanitizeCsvCell('Hair "Special" Cut') === '"Hair ""Special"" Cut"', 'Quotes inside cell are escaped with double quotes per RFC 4180');
assert(sanitizeCsvCell('Clean\x00Name\x1F') === '"CleanName"', 'Dangerous ASCII control characters are stripped from CSV output');

assert(sanitizeCsvCell('   =cmd|\' /C calc\'!A0') === '"\'   =cmd|\' /C calc\'!A0"', 'Whitespace-prefixed formula triggers are neutralized');
assert(sanitizeCsvCell('\t=2+2') === '"\'\t=2+2"', 'Tab-prefixed formula triggers are neutralized');

// 3. Prototype Pollution Defense, Cycle Detection & Recursion Guards
const prototypePayload = '{"__proto__":{"polluted":true},"name":"Clean Svc","constructor":{"polluted":true}}';
const parsedSec = jsonParseSecure(prototypePayload);
assert({}.polluted === undefined, 'Prototype pollution vector fails to pollute global Object.prototype');
assert(parsedSec?.polluted === undefined, 'Parsed object does not inherit polluted prototype property');

const invalidJson = '{ bad json ';
const parsedInvalid = jsonParseSecure(invalidJson);
assert(parsedInvalid === null, 'Invalid JSON string safely returns null without throwing unhandled SyntaxError');

const cyclicObj = { a: 1 };
cyclicObj.self = cyclicObj;
const sanitizedCyclic = sanitizeObjectTree(cyclicObj);
assert(sanitizedCyclic && sanitizedCyclic.a === 1 && sanitizedCyclic.self === null, 'Circular reference object is safely pruned without infinite recursion');

let deepObj = { leaf: true };
for (let i = 0; i < 30; i++) deepObj = { nested: deepObj };
const deepSanitized = sanitizeObjectTree(deepObj, 20);
let depth = 0;
let curr = deepSanitized;
while (curr && curr.nested) {
  curr = curr.nested;
  depth++;
}
assert(depth === 20 && curr.nested === null, 'Deeply nested object safely terminates at maxDepth 20 without stack overflow DoS');

// 4. Cryptographic Bill Identifier Generation
const id1 = uniqueBillId();
const id2 = uniqueBillId();
assert(id1.startsWith('sale-') && id2.startsWith('sale-') && id1 !== id2, 'uniqueBillId generates unique cryptographic bill identifiers');

{
  const product = { id: 'p', stockQty: 2.25 };
  const recipe = { id: 'svc', materials: [{ productId: 'p', quantity: 5 }, { productId: 'untracked', quantity: 6 }] };
  const salon = {
    products: [product, { id: 'untracked' }], services: [recipe], clients: [],
    sales: [], clientMemberships: [{ id: 'm', status: 'active' }], appointments: [{ id: 'a', status: 'done' }],
    giftCards: [{ id: 'gift', code: 'G1', balance: 20, amount: 100 }],
    clientPackages: [{ id: 'pack', initialValue: 100, balance: 0 }],
  };
  const bill = { items: [{ serviceId: 'svc', qty: 3 }], linkedAppointmentId: 'a', previousAppointmentStatus: 'arrived' };
  const { products, stockDebits } = deductSaleStock(salon, bill);
  assert(stockDebits.length === 1 && stockDebits[0].qty === 2.25 && products[0].stockQty === 0, 'A recipe cannot deduct more stock than is on hand');
  const postSale = { ...salon, services: [], products: [{ ...product, stockQty: 10 }, { id: 'untracked', stockQty: 1 }] };
  const returned = restoreSaleStock(postSale, { ...bill, stockDebits });
  assert(returned[0].stockQty === 12.25 && returned[1].stockQty === 1, 'Voids reverse exact quantities after restocking and recipe removal');
  assert(restoreSaleStock(salon, { ...bill, stockDebits: [] })[0].stockQty === 2.25, 'No phantom stock from an empty movement list');
  assert(undoLinkedBenefits(salon, bill).appointments[0].status === 'arrived', 'Voiding an appointment bill restores its prior status');
  const membership = { linkedPrepaidId: 'm', linkedPrepaidType: 'membership' };
  assert(undoLinkedBenefits(salon, membership).clientMemberships[0].status === 'void', 'Voiding a new membership deactivates the discount');
  assert(Boolean(voidProblem({ ...salon, sales: [{ membershipId: 'm' }] }, membership)), 'An already used membership cannot be silently voided');
  assert(Boolean(voidProblem(salon, { linkedPrepaidId: 'gift', linkedPrepaidType: 'giftCard' })), 'Cannot void a partially used card sale');
  assert(Boolean(voidProblem(salon, { linkedPrepaidId: 'pack', linkedPrepaidType: 'package' })), 'Cannot void a spent package sale');
  assert(Boolean(checkoutProblem(salon, { giftAmount: 50, giftCardCode: 'G1' })), 'A stale register cannot spend the old gift balance');
  assert(Boolean(checkoutProblem({ ...salon, sales: [bill] }, bill)), 'The same appointment cannot be billed twice');
  assert(Boolean(checkoutProblem(salon, { loyaltyPointsUsed: 10 }, { points: 3 })), 'Stale loyalty balance stops checkout');
  assert(loyaltyPaymentChange({ paymentMode: 'UPI', loyaltyEarned: 15 }, 'Pending') === -15, 'Reopening payment removes its earned points');
  assert(loyaltyPaymentChange({ paymentMode: 'Pending', pendingLoyaltyEarned: 15 }, 'Cash') === 15, 'Resettlement awards deferred points once');
  assert(loyaltyPaymentChange({ paymentMode: 'UPI', loyaltyEarned: 15 }, 'Cash') === 0, 'Switching between paid modes does not award points again');
}

// 5. Supabase RLS Security Policy Hardening
assert(SUPABASE_TABLE_SETUP_SQL.includes('enable row level security'), 'Supabase RLS enables row level security');
assert(SUPABASE_TABLE_SETUP_SQL.includes('create policy "Users can view own salon"'), 'Supabase RLS includes private SELECT policy');
assert(SUPABASE_TABLE_SETUP_SQL.includes('create policy "Users can insert own salon"'), 'Supabase RLS includes private INSERT policy');
assert(SUPABASE_TABLE_SETUP_SQL.includes('for update\n  using ((select auth.uid()) = user_id)\n  with check ((select auth.uid()) = user_id)'), 'Owner checks prevent changing a salon to another account');
assert(!SUPABASE_TABLE_SETUP_SQL.includes('for delete') && SUPABASE_TABLE_SETUP_SQL.includes('grant select, insert, update on public.user_salons to authenticated;'), 'Owner backup does not permit deletion');
assert(SUPABASE_TABLE_SETUP_SQL.includes("user_mode text default 'pro'"), 'Supabase user_mode defaults to unified pro workspace');

// 5b. Cloud payload scale guard (P0: prevents single-jsonb explosion at thousands of users)
assert(Number.isFinite(CLOUD_PAYLOAD_MAX_BYTES) && CLOUD_PAYLOAD_MAX_BYTES === 800 * 1024, 'Cloud payload guard caps single upsert at 800KB');
assert(estimateCloudPayloadBytes({ a: 1 }) > 0 && Number.isFinite(estimateCloudPayloadBytes({ a: 1 })), 'Payload estimator returns finite bytes');
const oversizedProbe = { services: [], activityLog: Array.from({ length: 5000 }, (_, i) => ({ id: `log-${i}`, note: 'x'.repeat(500) })) };
assert(estimateCloudPayloadBytes(oversizedProbe) > CLOUD_PAYLOAD_MAX_BYTES, 'Oversized activity log trips 800KB guard before network');
assert((await (async () => { try { await saveCloudSalonData(null, null); return 'no-throw'; } catch (e) { return e.code || e.message; } })()) === 'no-throw', 'saveCloud rejects null user without throwing (returns false)');
assert((await saveCloudSalonData('probe-user', null)) === false, 'saveCloud returns false on null salonData shape guard');

// 5c. Phase 2 HOT tables contract (additive, backward compatible)
assert(Array.isArray(HOT_TABLE_NAMES) && HOT_TABLE_NAMES.length === 6, 'Phase 2 defines 6 HOT tables');
assert(HOT_TABLE_NAMES.includes('user_sales') && HOT_TABLE_NAMES.includes('user_activity_log'), 'Phase 2 HOT names cover sales..activity');
assert(typeof splitConfigFromHot === 'function', 'Phase 2 config splitter exported');
const splitProbe = splitConfigFromHot({ ...defaultSalonData, sales: [{ id: 's1' }], activityLog: [{ id: 'l1' }] });
assert(Array.isArray(splitProbe.sales) && splitProbe.sales.length === 0, 'Phase 2 config payload strips hot sales');
assert(Array.isArray(splitProbe.services) && splitProbe.services.length === 74, 'Phase 2 config keeps 74 services');
assert((await fetchHotPage('user_sales', null, 1, 50)).offline === true, 'Phase 2 fetch offline returns empty page');
try { await fetchHotPage('bogus', 'u', 1, 50); assert(false, 'bogus table must throw'); } catch { assert(true, 'bogus HOT table rejected'); }
try { await insertHotRow('bogus', {}, 'u'); assert(false, 'bogus insert must throw'); } catch { assert(true, 'bogus HOT insert rejected'); }

// 5d. Phase 2 SQL migration contract (read from supabase/phase2-hot-tables.sql)
let phase2sql = '';
try { phase2sql = readFileSyncFs(new URL('../../supabase/phase2-hot-tables.sql', import.meta.url), 'utf8'); } catch { phase2sql = ''; }
assert(phase2sql.includes('user_sales') && phase2sql.includes('user_activity_log'), 'Phase 2 SQL defines sales..activity tables');
assert(phase2sql.includes('enable row level security'), 'Phase 2 SQL enables RLS');
assert(phase2sql.split('with check ((select auth.uid()) = user_id)').length === 13, 'Phase 2 SQL checks owner on insert and update on all six tables');
assert(phase2sql.split('using ((select auth.uid()) = user_id)').length === 19, 'Phase 2 SQL checks owner on read, update and delete on all six tables');
assert(phase2sql.includes('create index'), 'Phase 2 SQL creates pagination indexes');
assert(phase2sql.includes('from public, anon, authenticated') && !phase2sql.includes('security definer'), 'Phase 2 revokes broad grants and avoids privileged trigger helpers');

// 5e. Phase 2 outbox + conflict + pagination unit contracts
assert(OUTBOX_KEY === 'salon_outbox_v1', 'Outbox key pinned');
assert(isPhase2HotTablesOn({ VITE_PHASE2_HOT_TABLES: 'on' }) === true, 'Phase 2 flag on enables hot path');
assert(isPhase2HotTablesOn({}) === false, 'Phase 2 flag defaults off (jsonb safe)');
assert(backoffForAttempt(0) === 1000 && backoffForAttempt(4) === 16000, 'Outbox backoff 1s..16s');
assert(isCloudNewer('2026-01-01T00:00:00Z', '2026-02-01T00:00:00Z') === true, 'Cloud-newer detection');
assert(isCloudNewer('2026-02-01T00:00:00Z', '2026-01-01T00:00:00Z') === false, 'Local-newer no prompt');
const merged = unionById([{ id: 'a', updatedAt: '2026-01-01T00:00:00Z' }], [{ id: 'a', updatedAt: '2026-03-01T00:00:00Z' }, { id: 'b' }]);
assert(merged.length === 2 && merged.find((r) => r.id === 'a').updatedAt.includes('2026-03-01'), 'Merge union max updated_at wins');
const pg = paginate(Array.from({ length: 120 }, (_, i) => i), 2, 50);
assert(pg.total === 120 && pg.rows.length === 50 && pg.rows[0] === 50, 'Pagination page 2 limit 50');
const old = archiveCandidates([{ dateISO: '2020-01-01T00:00:00Z' }, { dateISO: new Date().toISOString() }], 6, Date.now());
assert(old.length === 1, 'Archive selects only 6mo+ sales');

// 6. Defensive Storage Merging Resilience
const mergedString = mergeWithDefaultSalonData('corrupt_string_input');
assert(mergedString && Array.isArray(mergedString.services) && mergedString.services.length === 74, 'Corrupt string import safely recovers full default salon dataset');

const mergedNull = mergeWithDefaultSalonData(null);
assert(mergedNull && mergedNull.salonInfo && mergedNull.salonInfo.name !== undefined, 'Null import safely falls back to default salon info');

const corruptInfo = mergeWithDefaultSalonData({ salonInfo: 'invalid_string' });
assert(typeof corruptInfo.salonInfo === 'object' && corruptInfo.salonInfo[0] === undefined, 'Non-object salonInfo does not pollute settings with string indices');

const corruptArray = mergeWithDefaultSalonData({
  services: [null, undefined, 42, 'bogus', { id: 'srv-clean', name: 'Clean Service' }],
});
assert(corruptArray.services.length === 1 && corruptArray.services[0].id === 'srv-clean', 'Corrupt arrays filter out nulls and primitives preserving only genuine objects');

const corruptExpenses = mergeWithDefaultSalonData({
  expenses: [null, { id: 'exp-valid', name: 'Rent', amount: 30000 }],
});
assert(corruptExpenses.expenses.length === 1 && corruptExpenses.expenses[0].name === 'Rent', 'Expenses array filters null holes defensively');

// 7. Defensive Engine Resilience on Corrupted Entity Arrays
const nullProdCost = calculateProductCost([null, { productId: 'prod-1', quantity: 20 }], [null, defaultSalonData.products[0]]);
assert(Number.isFinite(nullProdCost.totalProductCost) && nullProdCost.totalProductCost >= 0, 'calculateProductCost handles null product and material holes gracefully');

const nullBlendedLabor = calculateBlendedSalonLaborRate([null, undefined]);
assert(nullBlendedLabor.staffCount === 0 && nullBlendedLabor.hourlyRate === 150, 'calculateBlendedSalonLaborRate handles array of null staff gracefully with default rates');

const nullCombo = calculateComboEconomics(['srv-1'], { ...defaultSalonData, services: [null, defaultSalonData.services[0]] });
assert(nullCombo && nullCombo.chosen.length === 1, 'calculateComboEconomics handles null service holes without throwing');

let rejectedBadFile = false;
try {
  await parseBackupFile(null);
} catch (e) {
  rejectedBadFile = e.message.includes('Invalid backup file provided');
}
assert(rejectedBadFile, 'parseBackupFile rejects non-file inputs before processing');

// -------------------------------------------------------------
// Test 33: Hardening Regressions (T-105, T-107, T-108, T-111, POS Tax-Exclusive & Split-Tender)
// -------------------------------------------------------------
console.log('\n--- TEST 33: AUDIT HARDENING & ACCOUNTING REGRESSIONS ---');

// 33.1 T-105 Empty-not-missing preserves deliberate blank arrays
const blankMenu = mergeWithDefaultSalonData({ services: [], expenses: [], products: [], staff: [] });
assert(blankMenu.services.length === 0, 'Intentional empty services array stays 0 instead of resurrecting 74 defaults');
assert(blankMenu.expenses.length === 0 && blankMenu.products.length === 0 && blankMenu.staff.length === 0, 'Intentional empty expenses/products/staff stay 0');

// 33.2 T-107 Degenerate >=95% margin+commission warning & Fix-All suppression
const highCommStaff = { ...defaultSalonData.staff[0], id: 'st-high-comm', commissionPercent: 30 };
const highDiscData = { ...defaultSalonData, staff: [...defaultSalonData.staff, highCommStaff] };
const degenSvc = { ...defaultSalonData.services[0], id: 'srv-degen', targetMarginPercent: 70, preferredStaffId: 'st-high-comm', currentMenuPrice: 100 };
const degenEco = calculateServiceEconomics(degenSvc, highDiscData);
const degenSug = calculatePriceSuggestion(degenSvc, highDiscData, degenEco);
const degenPlan = calculatePortfolioPricePlan({ ...highDiscData, services: [degenSvc] });
assert(degenEco.priceWarning === 'margin-commission-degenerate', 'Detects margin + commission >= 95% degenerate divisor');
assert(degenSug.shouldShowApply === false && degenSug.action === 'review' && degenSug.phasedPrice === null, 'Suppresses Fix-All & Step-1 auto-apply for >=95% combination');
assert(degenPlan.skippedDegenerateCount === 1, 'Portfolio plan counts skipped degenerate services');

// 33.3 T-108 Prepaid vs service accounting separation
const prepaidSale = { id: 's-pack', kind: 'prepaid-sale', total: 5000, profit: 5000, items: [{ serviceId: 'package-1', name: 'Package', price: 5000, qty: 1 }] };
const legacyPackSale = { id: 's-pack-old', total: 3000, profit: 3000, items: [{ serviceId: 'mem-gold', name: 'Membership', price: 3000, qty: 1 }] };
const realServiceSale = { id: 's-srv', kind: 'service', total: 1000, profit: 420, packageRedeemed: 1000, paymentMode: 'Package', items: [{ serviceId: defaultSalonData.services[0].id, name: 'Hair Cut', price: 1000, qty: 1 }] };
assert(classifySale(prepaidSale) === 'prepaid-sale' && classifySale(legacyPackSale) === 'prepaid-sale', 'Both tagged and legacy prepaid sales classify as prepaid-sale');
assert(classifySale(realServiceSale) === 'service', 'Service redemption classifies as service');
assert(recognizedProfitForSale(prepaidSale) === 0 && recognizedProfitForSale(legacyPackSale) === 0, 'Prepaid sales book 0 recognized profit day-1');
assert(recognizedProfitForSale(realServiceSale) === 420, 'Redeemed service bill recognizes real TDABC profit');
const acct = summarizeSalesAccounting([prepaidSale, legacyPackSale, realServiceSale], {
  giftCards: [{ id: 'g1', balance: 500, status: 'active' }],
  clientPackages: [{ id: 'cp1', balance: 4000, status: 'active' }],
});
assert(acct.cashCollected === 9000 && acct.serviceRevenue === 1000 && acct.prepaidSold === 8000, 'Accounting splits cashCollected, serviceRevenue, and prepaidSold');
assert(acct.recognizedProfit === 420 && acct.outstandingPrepaidLiability === 4500, 'Accounting tracks recognizedProfit and active liabilities separately');
const sumStats = sumSales([prepaidSale, realServiceSale]);
assert(sumStats.revenue === 6000 && sumStats.profit === 420 && sumStats.serviceRevenue === 1000 && sumStats.prepaidSold === 5000, 'sumSales routes profit through recognizedProfitForSale');

// 33.4 POS overrideStaffId, customProductCost, Tax-Exclusive GST, & Partial-Tender Pending
const stLow = { id: 'st-low', name: 'Low Comm', monthlyBaseSalary: 15000, commissionPercent: 0, workingDaysPerMonth: 26, workingHoursPerDay: 9, billableEfficiencyPercent: 65 };
const stHigh = { id: 'st-hi', name: 'High Comm', monthlyBaseSalary: 15000, commissionPercent: 25, workingDaysPerMonth: 26, workingHoursPerDay: 9, billableEfficiencyPercent: 65 };
const testStaffSalon = { ...defaultSalonData, staff: [stLow, stHigh] };
const splitLow = splitStylistCommission([{ svc: defaultSalonData.services[0], qty: 1, unitPrice: 1000 }], 1000, 1000, 0, testStaffSalon, 'st-low');
const splitHigh = splitStylistCommission([{ svc: defaultSalonData.services[0], qty: 1, unitPrice: 1000 }], 1000, 1000, 25, testStaffSalon, 'st-hi');
assert(splitHigh.commissionSum > splitLow.commissionSum + 200, 'POS billStaffId overrides service preferredStaffId for commission allocation');
const splitQuote = splitStylistCommission([{ svc: { id: 'q1', name: 'Quote', durationMinutes: 60, customProductCost: 200, materials: [] }, qty: 1, unitPrice: 1500 }], 1500, 1500, 0, testStaffSalon, 'st-low');
assert(splitQuote.baseCostSum >= 200, 'Quick Quote customProductCost flows into splitStylistCommission baseCostSum');
const splitTaxExcl = backOutInclusiveTax(1000, 18, false);
assert(splitTaxExcl.netRevenue === 1000 && Math.round(splitTaxExcl.taxAmount) === 180, 'Tax-exclusive GST projects +18% on top of pre-tax price');
const partPending = [{ total: 1000, giftAmount: 400, packageRedeemed: 200, paymentMode: 'Pending' }];
const paySplit = getPaymentSplit(partPending);
assert(paySplit.find((x) => x.mode === 'Pending (owed)')?.total === 400 && pendingTotalFor(partPending) === 400, 'Partial gift+package Pending bill owes only remaining ₹400, never ₹1000');

// 33.5 T-111 Stock Qty bounds & cloud caps
assert(clampStockQty(-25) === 0 && clampStockQty(5000000) === 1000000 && clampStockQty(12.5) === 12.5, 'clampStockQty enforces [0, 1,000,000]');
const hugeCloud = sanitizeAndCapSalonData({ coupons: Array.from({ length: 1200 }, (_, i) => ({ id: `c-${i}`, code: `C${i}` })) });
assert(hugeCloud.salonData.coupons.length === 1000 && hugeCloud.truncated.some((w) => w.key === 'coupons'), 'sanitizeAndCapSalonData caps oversized remote lists and flags warnings');

// -------------------------------------------------------------
// TEST 34: FOUNDER AUDIT EDGE CASES — BREAK-EVEN ₹, SPLITS, LOYALTY, ATTENDANCE & PAYOUTS
// -------------------------------------------------------------
console.log('\n--- TEST 34: FOUNDER AUDIT EDGE CASES ---');

// 34.1 Currency Break-Even & Unachievable Loss-Menu Detection (Issue #5)
assert(sens.isAchievableMix === true && Number.isFinite(sens.dailyRevenueMix) && sens.dailyRevenueMix > 0, 'Break-even returns positive currency revenue target on healthy catalog');
assert(sens.cmrMix > 0 && sens.cmrMix <= 1, 'Contribution margin ratio stays within (0, 1]');
const zeroFixedBE = calculateBreakEvenSensitivity(defaultSalonData, { totalFixedMonthlyCommitment: 0, dailyFixedCommitment: 0 });
assert(zeroFixedBE.dailyRevenueMix === 0 && zeroFixedBE.isAchievableMix === true, 'Zero fixed overheads requires ₹0 break-even revenue');
const losingMenuSalon = {
  ...defaultSalonData,
  services: [
    { id: 'loss-a', name: 'Loss Service A', category: 'General', currentMenuPrice: 100, durationMinutes: 60, materials: [{ productId: 'prod-1', quantity: 500 }] },
    { id: 'loss-b', name: 'Loss Service B', category: 'Treatments', currentMenuPrice: 150, durationMinutes: 60, materials: [{ productId: 'prod-1', quantity: 600 }] },
  ],
};
const losingMenuAnalytics = calculateSalonAnalytics(losingMenuSalon);
const losingMenuBE = calculateBreakEvenSensitivity(losingMenuSalon, losingMenuAnalytics);
assert(losingMenuBE.isAchievableMix === false && losingMenuBE.dailyRevenueMix === null, 'Negative-CM catalog flags currency break-even as unreachable (null instead of bogus client count)');

// 34.2 Team Split & Per-Service Commission Attribution (Issue #6)
const splitStA = { id: 'sp-a', name: 'Asha', monthlyBaseSalary: 15000, commissionPercent: 10, workingDaysPerMonth: 26, workingHoursPerDay: 9, billableEfficiencyPercent: 65 };
const splitStB = { id: 'sp-b', name: 'Bina', monthlyBaseSalary: 15000, commissionPercent: 30, workingDaysPerMonth: 26, workingHoursPerDay: 9, billableEfficiencyPercent: 65 };
const splitSalon = { ...defaultSalonData, staff: [splitStA, splitStB] };
const zeroMatSvc = { id: 'z-1', name: 'Split Cut', durationMinutes: 30, currentMenuPrice: 2000, materials: [] };
const teamSplitRes = splitStylistCommission(
  [{ svc: zeroMatSvc, qty: 1, unitPrice: 2000 }],
  2000,
  2000,
  0,
  splitSalon,
  'blended',
  { staffIds: ['sp-a', 'sp-b'], percents: { 'sp-a': 60, 'sp-b': 40 } }
);
assert(teamSplitRes.staffSplits.length === 2, 'Team Split generates commission entries for both stylists');
assert(Math.round(teamSplitRes.commissionSum) === 360, 'Team Split computes weighted 60%@10% + 40%@30% = ₹360 commission');
const aEntry = teamSplitRes.staffSplits.find((x) => x.staffId === 'sp-a');
const bEntry = teamSplitRes.staffSplits.find((x) => x.staffId === 'sp-b');
assert(aEntry?.revenueShare === 1200 && aEntry?.commissionAmount === 120, 'Stylist A receives 60% rev (₹1,200) and ₹120 comm');
assert(bEntry?.revenueShare === 800 && bEntry?.commissionAmount === 240, 'Stylist B receives 40% rev (₹800) and ₹240 comm');

// Per-item mixed stylists on a single bill
const perItemRes = splitStylistCommission(
  [
    { svc: { id: 'i1', name: 'Cut', durationMinutes: 30, materials: [] }, qty: 1, unitPrice: 1000, staffId: 'sp-a' },
    { svc: { id: 'i2', name: 'Spa', durationMinutes: 30, materials: [] }, qty: 1, unitPrice: 1000, staffId: 'sp-b' },
  ],
  2000,
  2000,
  0,
  splitSalon,
  'sp-a'
);
assert(Math.round(perItemRes.commissionSum) === 400, 'Per-item stylists credit ₹100 + ₹300 = ₹400 accurately');
const monthStamp = '2026-10';
const ledgerSales = [
  { id: 's-team', localDate: '2026-10-05', kind: 'service', total: 2000, profit: 1100, staffId: 'blended', staffSplits: teamSplitRes.staffSplits },
  { id: 's-void', localDate: '2026-10-05', kind: 'void', voided: true, total: 9999, profit: 0, staffId: 'sp-a' },
  { id: 's-prep', localDate: '2026-10-05', kind: 'prepaid-sale', total: 5000, profit: 0, staffId: 'sp-b' },
];
assert(commissionDueFor(ledgerSales, 'sp-a', splitSalon.staff, monthStamp).due === 120, 'commissionDueFor credits split & excludes voided bills');
assert(commissionDueFor(ledgerSales, 'sp-b', splitSalon.staff, monthStamp).due === 240, 'commissionDueFor credits split & excludes prepaid deposits');
const lb = getStaffLeaderboard(ledgerSales, splitSalon.staff);
assert(lb.find((x) => x.staffId === 'sp-a')?.revenue === 1200 && lb.find((x) => x.staffId === 'sp-b')?.revenue === 800, 'getStaffLeaderboard distributes Team Split bill revenue across both stylists');

// 34.3 Configurable Loyalty Program On/Off + Custom Point Value (Issue #3)
const loyOff = { loyaltyEnabled: false, loyaltyPointsPerRs: 100, loyaltyRupeePerPoint: 2, loyaltyMaxRedeemPercent: 25 };
assert(loyaltyEarnedFor(2000, loyOff) === 0 && maxLoyaltyRedeemRs(2000, 100, loyOff) === 0, 'Loyalty off earns 0 and allows ₹0 redeem');
const loyRich = { loyaltyEnabled: true, loyaltyPointsPerRs: 50, loyaltyRupeePerPoint: 2, loyaltyMaxRedeemPercent: 25, loyaltyMinPoints: 10 };
assert(loyaltyEarnedFor(500, loyRich) === 10, 'Custom ₹50/pt rate earns 10 pts on ₹500');
assert(maxLoyaltyRedeemRs(500, 5, loyRich) === 0, 'Minimum points threshold (10) blocks redeeming 5 pts');
assert(maxLoyaltyRedeemRs(500, 100, loyRich) === 125, '100 pts * ₹2 (₹200) capped at 25% of ₹500 (₹125)');
assert(loyaltyPointsUsedForRs(120, 100, loyRich) === 60, 'Redeeming ₹120 at ₹2/pt deducts 60 points (not 120 pts)');

// 34.4 Attendance Blocking + Normalized Client Phone Conflict + Legacy Membership Match (Issues #1 & #4)
const attLog = [
  { staffId: 'sp-a', dateISO: '2026-10-12', status: 'leave' },
  { staffId: 'sp-b', dateISO: '2026-10-12', status: 'half' },
];
assert(attendanceStatusForDate(attLog, 'sp-a', '2026-10-12') === 'leave' && isStaffUnavailableOnDate(attLog, 'sp-a', '2026-10-12') === true, 'Stylist on Leave is blocked on that date');
assert(isStaffUnavailableOnDate(attLog, 'sp-b', '2026-10-12') === false && isStaffUnavailableOnDate(attLog, 'sp-a', '2026-10-13') === false, 'Half-day & other-date staff remain available');
assert(normalizePhoneKey('+91 98765-43210') === '9876543210', 'Normalized 10-digit phone merges country code variants');
const crmClients = [{ id: 'c-1', name: 'Priya Sharma', phone: '9876543210', points: 40 }];
assert(findClientConflict(crmClients, 'Ananya Verma', '+91 98765 43210')?.id === 'c-1', 'Phone conflict detected when entering different name with existing normalized phone');
assert(findClientConflict(crmClients, 'Priya Sharma', '9876543210') === null, 'Exact matching client name + phone produces no conflict');
const phoneLessMem = [{ id: 'm-1', clientName: 'Priya Sharma', phone: '', discountPercent: 15, status: 'active' }];
assert(activeMembershipFor(phoneLessMem, { name: 'Priya Sharma', phone: '9876543210' })?.id === 'm-1', 'Membership without phone still matches when phone is entered later');

// 34.5 Payroll Settlement Status & Pending / Cash Drawer Separation (Issue #2)
const samplePayouts = [
  { id: 'p1', staffId: 'sp-a', monthKey: '2026-10', amount: 4000, paymentMode: 'Cash', localDate: '2026-10-10' },
  { id: 'p2', staffId: 'sp-a', monthKey: '2026-10', amount: 6000, paymentMode: 'UPI', localDate: '2026-10-15' },
];
assert(payoutSummaryFor(samplePayouts.slice(0, 1), 'sp-a', '2026-10', 10000).status === 'partial', 'Partial payout reports Partial status & ₹6,000 remaining');
assert(payoutSummaryFor(samplePayouts, 'sp-a', '2026-10', 10000).status === 'paid' && payoutSummaryFor(samplePayouts, 'sp-a', '2026-10', 10000).balanceDue === 0, 'Full payout settles balance to Paid');
assert(cashPayoutTotalForDate(samplePayouts, '2026-10-10') === 4000 && cashPayoutTotalForDate(samplePayouts, '2026-10-15') === 0, 'Day Close counts Cash staff payouts only, excluding UPI transfers');
const mixedPurchases = [
  { id: 'po1', localDate: '2026-10-10', totalCost: 500, paymentMode: 'Cash' },
  { id: 'po2', localDate: '2026-10-10', totalCost: 3000, paymentMode: 'UPI / Bank' },
  { id: 'po3', localDate: '2026-10-10', totalCost: 2000, paymentMode: 'Credit' },
];
assert(cashPurchaseTotalForDate(mixedPurchases, '2026-10-10') === 500, 'Day Close excludes UPI/Bank and Credit supplier purchases from physical cash drawer');
const pendingAcct = summarizeSalesAccounting([
  { id: 's-p1', kind: 'service', total: 1000, giftAmount: 400, packageRedeemed: 0, paymentMode: 'Pending', profit: 300 },
  { id: 's-p2', kind: 'service', total: 500, paymentMode: 'Cash', profit: 200 },
]);
assert(pendingAcct.cashCollected === 900 && pendingAcct.pendingAmount === 600 && pendingAcct.serviceRevenue === 1500, 'Accounting excludes unpaid Pending balance (₹600) from cashCollected while keeping ₹400 gift + ₹500 cash');

// 34.6 Live Salon Pulse Keep Rate (Today bills) & Catalog Slice Sensitivity
const baseSens34 = calculateBreakEvenSensitivity(defaultSalonData, calculateSalonAnalytics(defaultSalonData));
const raisedCommSalon34 = {
  ...defaultSalonData,
  staff: defaultSalonData.staff.map((st) => ({ ...st, commissionPercent: (Number(st.commissionPercent) || 0) + 15 })),
};
const raisedCommSens34 = calculateBreakEvenSensitivity(raisedCommSalon34, calculateSalonAnalytics(raisedCommSalon34));
assert(raisedCommSens34.cmrMix < baseSens34.cmrMix, 'Catalog sensitivity cmrMix responds immediately when staff commissions increase');

const legacySaleToday34 = {
  id: 's-keep-1',
  kind: 'service',
  total: 1000,
  subtotal: 1000,
  commissionAmount: 200,
  productCost: 150,
  profit: 500,
  paymentMode: 'UPI',
};
const liveKeepAcct34 = summarizeSalesAccounting([legacySaleToday34], defaultSalonData);
assert(Math.abs(liveKeepAcct34.serviceKeepRatio - 0.65) < 0.001, 'Today keep ratio after products (₹150) and commission (₹200) on ₹1000 equals 65%');
const withPrepaid34 = summarizeSalesAccounting([
  legacySaleToday34,
  { id: 's-pre-1', kind: 'prepaid-sale', total: 2000, paymentMode: 'UPI', profit: 0 },
], defaultSalonData);
assert(Math.abs(withPrepaid34.serviceKeepRatio - 0.65) < 0.001, 'Prepaid wallet deposit sales do not distort service keep ratio');

// -------------------------------------------------------------
// Test 35: Receipt reconciliation, historical tax, and calendar boundaries
// -------------------------------------------------------------
console.log('\n--- TEST 35: RECEIPT AND REPORT RECONCILIATION ---');
const receiptCases = [
  { kind: 'prepaid-sale', total: 1000, paymentMode: 'Cash' },
  { kind: 'service', total: 1180, taxAmount: 180, taxInclusive: false, productCost: 200, commissionAmount: 100, packageRedeemed: 1000, paymentMode: 'UPI' },
  { kind: 'service', total: 600, giftAmount: 100, paymentMode: 'Pending' },
];
const receiptAccounting = summarizeSalesAccounting(receiptCases);
const lostProfitTarget = calculateMonthlyTargetPlan(losingMenuSalon, 100000, 100);
assert(lostProfitTarget.isAchievable === false && lostProfitTarget.requiredRevenue === null && lostProfitTarget.dailyClients === null, 'Profit Planner flags a losing service mix instead of promising an achievable sales target');
const slimCatalog = {
  services: [{ id: 'slim', currentMenuPrice: 100, preferredStaffId: 'high', materials: [] }],
  staff: [{ id: 'high', commissionPercent: 97 }, { id: 'other', commissionPercent: 0 }],
};
const slimTarget = calculateMonthlyTargetPlan(slimCatalog, 300, 100);
assert(Math.abs(slimTarget.requiredRevenue - 10000) < 0.01, 'A 3% contribution on the assigned stylist requires ₹10,000 of sales for ₹300 profit');
assert(sumSales(receiptCases).serviceNetRevenue === 1600, 'The service ticket average excludes GST and prepaid funding');
assert(receiptAccounting.receiptsCollected === 1180 && receiptAccounting.pendingAmount === 500, '₹1,000 deposit + ₹180 UPI = ₹1,180 new receipts, including no money from pending or redeemed amounts');
assert(Math.abs(summarizeSalesAccounting([receiptCases[1]]).serviceKeepRatio - 0.7) < 0.00001, 'Add-on GST does not reduce the break-even keep rate on ₹1,000 menu revenue');
const sharedPending = buildBillText({ salonName: 'Test Salon', sale: partPending[0], salonInfo: { currency: '$' } });
assert(sharedPending.includes('Balance due: $400') && sharedPending.includes('Bill total: $1000') && !sharedPending.includes('₹'), 'Shared invoice uses salon currency and distinguishes the ₹400 unpaid balance from the ₹1,000 total');
const sharedMixed = buildBillText({ salonName: 'Test Salon', sale: receiptCases[1] });
assert(sharedMixed.includes('Paid via UPI: ₹180'), 'Split-tender receipt credits the ₹180 actually paid by UPI');
assert(gstEstimateFor([receiptCases[1], { kind: 'void', total: 200, taxAmount: 30 }], 0, true) === 180, 'Turning off GST preserves historical tax and excludes voids');
assert(gstEstimateFor([{ total: 1180, taxAmount: null }], 18, true) === 180, 'Missing legacy tax is estimated when a snapshot is null');
const legacyCommissionBills = [
  { localDate: '2026-12-09', staffId: 'sp-a', total: 1180, taxAmount: 180, commissionAmount: 220 },
  { localDate: '2026-12-09', staffId: 'sp-a', total: 1000, items: [{ serviceId: 'pack-old' }] },
];
assert(commissionDueFor(legacyCommissionBills, 'sp-a', splitSalon.staff, '2026-12').due === 220, 'Historical payroll honors recorded commission and excludes legacy prepaid package funding');
const serviceRanking = getTopServices([
  { kind: 'service', total: 900, taxAmount: 100, items: [{ serviceId: 'cut', name: 'Cut', qty: 1, price: 750 }, { serviceId: 'wash', name: 'Wash', qty: 1, price: 250 }] },
  { ...prepaidSale }, { kind: 'void', total: 10000, items: [{ serviceId: 'void', name: 'Voided', qty: 1, price: 10000 }] },
]);
assert(serviceRanking.length === 2 && serviceRanking[0].revenue === 600 && serviceRanking[1].revenue === 200, 'Best sellers show earned service revenue after discounts and tax, excluding void bills and prepaid funding');
const calendarCheck = `
  import { getTodaySales } from './src/utils/salesAnalytics.js';
  import { giftExpiryStatus, validateCoupon, monthKey } from './src/utils/opsExtended.js';
  import { summarizeSalesAccounting } from './src/utils/pricingCalculations.js';
  const day = '2026-12-01';
  const noon = new Date(2026, 11, 1, 12);
  const gift = { balance: 50, expiresISO: day };
  console.log(JSON.stringify([
    getTodaySales({sales: [{ localDate: day }]}, day).length,
    monthKey(day), giftExpiryStatus(gift, noon).expired,
    validateCoupon({ expiresISO: day }, 100, noon).ok,
    summarizeSalesAccounting([], {giftCards: [gift]}, noon).outstandingGiftLiability,
  ]));
`;
for (const timeZone of ['America/Los_Angeles', 'Asia/Kolkata']) {
  const result = execFileSync(process.execPath, ['--input-type=module', '-e', calendarCheck], { env: { ...process.env, TZ: timeZone }, encoding: 'utf8' }).trim();
  assert(result === '[1,"2026-12",false,true,50]', `Sales, payroll month and expiry include the entered calendar date in ${timeZone}`);
}

// Final Verdict
// -------------------------------------------------------------
if (failureCount > 0) {
  console.error(`\n❌ ${failureCount} VERIFICATION CHECK(S) FAILED!`);
  process.exit(1);
} else {
  console.log('\n=============================================================');
  console.log(`35 suites passed (${totalAssertions} assertions)`);
  console.log('=============================================================');
}
