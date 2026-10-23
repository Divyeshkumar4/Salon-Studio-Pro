# Automated Mathematical Verification & Testing Rules

## 1. Testing Protocol Overview
Because salon owners and Master Hair Stylist Paresh Sharma rely on this application to ensure profitability and avoid paying out-of-pocket for customer services, **mathematical precision is paramount**. A 5% calculation error can turn a profitable chemical treatment into a month of compounding losses.

Every AI assistant and software engineer MUST verify code changes against the automated verification suite before declaring any task complete.

---

## 2. Test Commands
```bash
# 1. Full verification: math suites + property fuzz + guard suites
#    (runs test-math.js + test-properties.js + test-guards.js)
npm test

# 2. Production build verification (prebuild re-runs all suites)
npm run build

# 3. Bundle budget gate (after build; enforced in CI)
npm run test:budget
```

All commands MUST complete with exit code `0` and zero failures. Budgets and the
full strategy live in [docs/TESTING.md](../../docs/TESTING.md).

Beyond the 32 math suites and the property/fuzz layer, the guard suite
(`src/utils/test-guards.js`) locks architecture contracts: the data-access seam
exports the sanctioned API, tabs stay code-split (`React.lazy`), bundle budget
config stays sane. Phase 1 adds the sync-conflict property suite (≥1,000 scenarios)
and RLS contract tests — the merge engine earns the same fuzz rigor as the math
engine because it is equally capable of destroying a business when wrong.

---

## 3. Test Suite Anatomy (`src/utils/test-math.js`)
The verification suite covers 32 suites (assertion count is dynamic — see `node src/utils/test-math.js` final verdict, ~275):

1. **Test 1: Overhead Rate Allocation**
   - Asserts monthly overhead expenses sum correctly (₹90,400 default baseline).
   - Validates total salon billable chair-hours computation (845.0 hrs).
   - Verifies hourly (₹106.98/hr) and per-minute (₹1.78/min) overhead allocation rates.

2. **Test 2: Staff Direct Labor Rate (Paresh Sharma)**
   - Calculates Paresh Sharma's effective billable chair hours (195.0 hrs).
   - Verifies hourly (₹179.49/hr) and minute labor rate (₹2.99/min).
   - Verifies commission rate (10%).

3. **Test 3: Hair Cut Economics & Margin Inversion Check**
   - Evaluates "Hair Cut" service (₹32.32 product, ₹104.70 labor, ₹62.41 overhead = ₹199.43 base cost).
   - Verifies recommended price (₹400), menu price (₹500), and health status (`healthy`).
   - **Critical Margin Inversion Equality**:
     $$\left|\text{rawRecommendedPrice} \times \left(1 - \frac{\text{Margin\%} + \text{Comm\%}}{100}\right) - \text{baseCost}\right| < 0.001$$
     *Ensures that algebraic inversion is mathematically exact.*

4. **Test 4: High-Duration Chemical Service Economics (Rebonding)**
   - Tests "Rebonding" (195 minutes total duration).
   - Verifies product cost (₹531.43), labor cost (₹583.33), overhead cost (₹347.69), and base cost (₹1462.45).
   - Verifies recommended price (₹3250), menu price (₹5000), and health status (`healthy`).

5. **Test 5: Salon-Wide Portfolio KPI & Aggregate Health**
   - Checks aggregate calculations across all 74 services (see `test-math.js` Test 5 live values: healthy 47 / low 16 / loss 11, breakeven 319/mo 13/day).
   - Confirms counts for healthy (59), low-margin (18), and loss-making (11) services on default baseline.
   - Verifies monthly (352) and daily (14) breakeven service volume needed to cover fixed overheads and base salaries.

6. **Test 6: Discount Profit Erosion Mathematics**
   - Verifies discount impact calculation (20% off on a haircut).
   - Confirms net profit drops by > 35% (35.9%) and required client volume surges by > 50% (56.1%).

7. **Test 7: Hair Length & Density Multipliers**
   - Verifies length-adjusted services (Short, Medium, Long, Extra Long).
   - Confirms duration scales from 195 to 244 minutes and price scales to ₹4300.

8. **Test 8: Defensive Resilience & Partial Schema Safety**
   - Asserts `calculateSalonAnalytics({})` and `calculateServiceEconomics({}, {})` gracefully handle empty/partial data without throwing.
   - Asserts `mergeWithDefaultSalonData({})` restores all 74 services and default capacity.
   - Asserts custom expenses are preserved without corrupting default service catalogs.

9. **Test 9: 1-Click Loss Fixer Simulation**
   - Simulates raising below-cost services to recommended prices.
   - Asserts loss count drops from 11 to 0 without cannibalizing profitable services (Hair Cut at ₹500, Rebonding at ₹5000).

10. **Test 10: Mathematical Invariant Engine (All 74 Services Margin Inversion)**
    - Verifies that `verifyMathematicalIntegrity(defaultSalonData)` executes with 0 errors.
    - Rigorously validates that every single service across all categories satisfies exact margin inversion equality:
      $$\left|\text{rawPrice} \times \left(1 - \frac{M\% + C\%}{100}\right) - \text{baseCost}\right| < 0.01$$

11. **Test 11: Expense Frequency Normalization**
    - Verifies `normalizeExpenseAmount` accurately computes monthly burn across Annual, Weekly, Daily, and Monthly billing cycles.
    - Guards against negative values.

12. **Test 12: Fixed Monthly Financial Commitment**
    - Asserts total fixed salon commitment accurately combines normalized overheads and stylist base payroll.

13. **Test 13: Combo & Package Builder Economics**
    - Verifies bundled package costing (`calculateComboEconomics`), turnaround buffer reduction, and discount profit protections.

14. **Test 14: Salon Owner Target & CVP Goal Planner**
    - Verifies CVP model goal calculations (`calculateMonthlyTargetPlan`), daily revenue targets, and chair traffic quotas.

15. **Test 15: Zero Division & Extreme Boundary Invariant Protection**
    - Tests 95% extreme margin, 0 station capacity, 0 working days, and partial data.
    - Proves the system never throws, never produces `NaN`, and never divides by zero.

16. **Test 16: Psychological & Standard Rounding Invariants**
    - Verifies all 5 rounding strategies: `nearest-10`, `nearest-50`, `nearest-100`, `psychological-99`, and `none`.

17. **Test 17: Tax & GST Inclusive vs Exclusive Net Margin Protection**
    - Verifies that GST is an OPT-IN feature and disabled by default (`gstEnabled: false`, effective tax rate 0%).
    - Verifies that non-GST salons retain 100% of menu price as revenue with zero tax deduction or government remittance.
    - Verifies that when GST is activated (e.g. 18%), client display prices are grossed up under tax-inclusive pricing to completely protect net target margin.
    - Asserts that taxes remitted to government are accurately separated and deducted from retained revenue in registered mode.
    - Validates both tax-inclusive and tax-exclusive billing modes.

18. **Test 18: Hair Length Multiplier Hands-On Stylist Labor Scaling**
    - Verifies that hair length adjustment proportionally scales hands-on stylist application minutes (`handsOnMinutes`) and direct labor costs for long and extra-long hair.

19. **Test 19: Markup Model Mathematical Proof**
    - Proves exact algebraic inversion for the cost-plus markup pricing model:
      $$\text{rawPrice} = \text{baseCost} \times \left(1 + \frac{M\% + C\%}{100}\right)$$

20. **Test 20: Dynamic CVP Variable Cost Ratio & Fixed Commitment**
    - Validates dynamic derivation of the variable cost ratio from catalog COGS and team commissions, confirming realistic bounds and required revenue thresholds.

21. **Test 21: Combo Package Economics with GST / Tax Compliance**
    - Asserts that bundled packages properly gross up in tax-inclusive mode, extract net revenue after deducting GST, and compute net profit accurately.

22. **Test 22: Physical Constraint: Hands-On Minutes Boundary Enforcement**
    - Asserts that hands-on stylist minutes are strictly clamped between 0 and total chair duration ($0 \le \text{handsOnMinutes} \le \text{durationMinutes}$).

23. **Test 23: Salon Analytics Net Turnover & Contribution Margin with GST**
    - Asserts that financial ratios (COGS, Labor, Overhead, Net Margin) are evaluated against net retained turnover and that break-even volume accounts for tax remittance.

24. **Test 24: Combo Recipe Material Aggregation**
    - Validates that when bundling multiple services sharing identical consumables, quantities are consolidated by `productId` with zero duplicate recipe entries.

25. **Test 25: Discount Impact Post-Tax Analysis**
    - Verifies that post-tax discount margin erosion correctly accounts for GST remittance to the government.

---

## 4. Invariant Rules for Developers & AI Agents
1. **Never Weaken or Skip Tests**: If a test fails after your modification, the code is defective, not the test. Never comment out assertions or change expected values to force a passing build.
2. **Deterministic Execution**: Tests must not rely on network access, browser DOM, or random state.
3. **Continuous Execution**: Always run `npm test` and `npm run build` after touching:
   - `src/utils/pricingCalculations.js`
   - `src/utils/storage.js`, `src/services/dataAccess.js`, `src/utils/phase2Sync.js`, `src/utils/supabaseStorage.js`
   - `src/data/defaultSalonData.js`
   - Any modal or component modifying service prices or expenses.
   - App.jsx or vite.config.js (also run `npm run test:budget` — code-splitting is guarded).
4. **New data shape/table**: bump `schemaVersion` + extend `MAX_ARRAY_LENGTHS`
   contract tests + RLS policies (USING + WITH CHECK) + RLS contract test in the
   same change (see rule 01).
5. **Math change**: new numbered suite in `test-math.js` in the same PR;
   existing assertions are frozen — changing a meaning requires an ADR.
