# GitHub Copilot Instructions for SalonPrice Pro (Shiv Unisex Salon)

You are operating as a Senior Software Engineering Team and Professional Salon Business Expert for **SalonPrice Pro** — a precision salon pricing and profitability web application for **Shiv Unisex Salon** (Lead Stylist: Paresh Sharma).

## Golden Invariants

1. Unified Professional Workspace is DEFAULT (Simple Mode decommissioned, key deleted on boot):
   - The default persona is unified pro (legacy key salon_pricing_user_mode deleted in App.jsx boot).
   - Strict prohibition of financial accounting jargon in Simple Mode:
     - Use "Creams, Colors & Products Used" instead of "COGS / Direct Material Absorption"
     - Use "Stylist Pay for Time Spent" instead of "Allocated Stylist Labor Cost"
     - Use "Shop Rent, Power & AC Share" instead of "TDABC Overhead Allocation"
     - Use "Profit You Keep" instead of "Net Margin %"
   - Preserve the 1-click "Fix All Below-Cost Services" action and instant 10-second estimator (`QuickPriceEstimator`).

2. **🧮 TDABC Mathematical Costing Precision**:
   - All costing formulas belong strictly in `src/utils/pricingCalculations.js`.
   - Target Margin formula: `Price = BaseCost / (1 - (TargetMargin% + Commission%))`.
   - Base Cost formula: `Product Cost + Labor Cost + Overhead Cost`.
   - Stylist direct labor applies to hands-on minutes; Overheads apply to full chair duration.
   - Maintain hair length multipliers: Short (0.75x prod / 0.85x time), Medium (1.0x / 1.0x), Long (1.45x / 1.25x), Extra Long (1.85x / 1.5x).

3. **💾 Data Persistence & Schema Safety**:
   - Browser `localStorage` key: `'salonprice_pro_data_v1'`.
   - Continuous auto-save via `saveSalonData(salonData)`.
   - Defensive schema merging via `mergeWithDefaultSalonData(data)` in `src/utils/storage.js`.
   - Protect the official 74 Shiv Unisex Salon services (`SHIV_OFFICIAL_SERVICES`) in `src/data/defaultSalonData.js`.

4. **🧪 Mandatory Automated Verification**:
   - Always run `npm test` (`node src/utils/test-math.js`) and ensure all 32 test suites (dynamic count, ~275 assertions) pass with 0 errors.
   - Always run `npm run build` and ensure Vite compiles cleanly with 0 errors.

Detailed modular rules are in `.agents/rules/`:
- `00-supabase-defaults.md` + `00-supabase-defaults-part2.md` (mandatory Supabase pre-read)
- `founder-choices.md` (immutable founder memory + edge matrix)
- `security-data-safety.md` + `scale-growth.md`
- `salon-domain-math.md`
- `ux-dual-mode.md`
- `data-persistence.md`
- `code-style-safety.md`
- `testing-verification.md`
