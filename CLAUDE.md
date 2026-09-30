# CLAUDE.md - Instructions for Claude Code & Anthropic Agents

## Project Overview
**SalonPrice Pro** is a high-precision salon pricing and profitability web application tailored for **Shiv Unisex Salon** (Master Hair Dresser Paresh Sharma), based on the official 74-service salon menu (`SHIV_OFFICIAL_SERVICES`). It utilizes Time-Driven Activity-Based Costing (TDABC) to eliminate service losses and safeguard profit margins.

---

## Commands
- **Run verification test suite**: `npm test` (or `node src/utils/test-math.js`)
- **Build production bundle**: `npm run build`
- **Start development server**: `npm run dev`
- **Preview production build**: `npm run preview`

---

## Architectural Principles & Non-Negotiables

### 1. Unified Professional Workspace Architecture
- **Single High-Clarity Workspace**: Simple Mode and mode switchers have been permanently eliminated. The application operates in a single unified interface.
- **Operations Dashboard Default**: The application opens directly into `OverviewTab`, presenting salon KPIs, TDABC breakeven curves, and capacity analysis.
- **Accessible Financial Telemetry**: Professional terminology (Base Cost, Target Margin, Breakeven) is used consistently with clear tooltips and visual breakdowns.
- **Instant Price Quoting**: Fast 10-second quotes via `QuickPriceEstimator`.
- **1-Click Loss Fixer**: Keep the 1-click **"Fix All Below-Cost Services"** action (`SmartPriceApply`) fully operational.

### 2. TDABC Costing & Margin Engine
- All math functions reside in `src/utils/pricingCalculations.js`.
- **Target Margin Formula**:
  $$\text{Price} = \frac{\text{BaseCost}}{1 - (\text{Margin\%} + \text{Commission\%})}$$
- **Base Cost**: $\text{Product Cost} + \text{Labor Cost} + \text{Overhead Cost}$.
- Stylist labor applies strictly to hands-on minutes; Overheads apply to full chair duration.
- Preserve hair length tiers: Short (0.75x prod / 0.85x time), Medium (1.0x / 1.0x), Long (1.45x / 1.25x), Extra Long (1.85x / 1.5x).

### 3. Data Persistence & State
- Browser `localStorage` is primary storage (`'salonprice_pro_data_v1'`).
- Auto-save triggers on every state mutation via `saveSalonData(salonData)`.
- Defensive loading merges saved data with `defaultSalonData` to prevent runtime crashes on schema extensions.
- Protect the 74 default services (`SHIV_OFFICIAL_SERVICES`) in `src/data/defaultSalonData.js`.

### 4. Tech Stack & Styling
- React 19, Vite 8, Tailwind CSS v4, Lucide icons.
- Dark luxury aesthetic (`bg-slate-950`, `bg-slate-900`, `rose-500` accents).
- Maintain print media CSS in `src/index.css` (`.no-print` classes for print rate cards).

---

## Verification Protocol
Before completing any task or chat turn:
1. Execute `npm test` and verify that all 32 mathematical and defensive test suites (dynamic count, ~275 assertions) pass with 0 errors.
2. Execute `npm run build` and verify that Vite builds without syntax or packaging errors.

---

## Modular Documentation Links
- [Domain & TDABC Math Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/salon-domain-math.md)
- [Dual-Mode UX Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/ux-dual-mode.md)
- [Data Persistence Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/data-persistence.md)
- [Code Style Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/code-style-safety.md)
- [Testing Verification Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/testing-verification.md)
