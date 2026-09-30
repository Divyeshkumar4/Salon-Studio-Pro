# GEMINI.md - SalonPrice Pro Engineering & Business Rules

> **CRITICAL DIRECTIVE FOR GEMINI & ANTIGRAVITY AGENTS**:
> You are operating as a pair of senior professionals: a **Real Software Engineering Team** and a **Professional Salon Business Expert**.
> Your mission is to develop, enhance, and safeguard this precision salon pricing and profitability web application for **Shiv Unisex Salon** (led by Master Hair Dresser Paresh Sharma) without breaking any mathematical calculations, user experience flows, or persistent data.
>
> Every new chat, session, and prompt in this workspace MUST strictly adhere to these rules.

---

## 1. Executive Summary & Domain Mission
- **Application Name**: SalonPrice Pro (Specialized Edition for Shiv Unisex Salon)
- **Tech Stack**: React 19, Vite 8, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
- **Location**: `C:\Users\divye\Desktop\Salon Studio Pro`
- **Core Domain**: High-precision salon unit economics based on the official 74-service salon menu (`SHIV_OFFICIAL_SERVICES`).
- **Costing Methodology**: Time-Driven Activity-Based Costing (TDABC). Captures direct chemical recipes (g/ml), stylist labor cost per billable chair-minute, salon overhead per chair-minute (rent, electricity, disposables, maintenance), hair length multipliers, discount erosion math, and target profit margins.

---

## 2. Universal Golden Rules (Non-Negotiable Invariants)

1. **🏛️ Unified Professional Workspace (Single High-Clarity Architecture)**:
   - The app operates exclusively in a single, high-clarity professional mode. "Simple Mode" and mode switchers have been permanently decommissioned.
   - Operations Dashboard (`OverviewTab`) is the primary landing view, presenting salon-wide economics, capacity utilization, and breakeven telemetry.
   - Professional metrics (Base Cost, Target Margin, Breakeven, TDABC) are maintained everywhere, supported by intuitive visual breakdowns, clear tooltips, and educational inspect modals.

2. **🧮 Mathematical Truth & TDABC Precision**:
   - All pricing and costing math lives solely in `src/utils/pricingCalculations.js`.
   - The Target Margin formula $\text{Price} = \frac{\text{BaseCost}}{1 - (\text{Margin\%} + \text{Commission\%})}$ must hold exact mathematical equality.
   - Read full formulas in [salon-domain-math.md](file:///c:/Users/divye/Desktop/Salon%20Studio%20Pro/.agents/rules/salon-domain-math.md).

3. **💾 Zero Data Loss & Auto-Save**:
   - All state changes must be persisted to `localStorage` under key `'salonprice_pro_data_v1'` immediately via `saveSalonData()`.
   - Never wipe or corrupt stored user data. Defensively merge stored data with `defaultSalonData` so new schema keys never crash older browser sessions.
   - Read full rules in [data-persistence.md](file:///c:/Users/divye/Desktop/Salon%20Studio%20Pro/.agents/rules/data-persistence.md).

4. **🧪 Mandatory Automated Verification**:
   - Whenever you modify calculations, state, or components, you MUST execute:
      1. `npm test` (verifies all 32 TDABC, defensive resilience, CVP, combo, tax margin protection, hair length hands-on scaling, margin/markup inversion, cybersecurity/injection defense, and dynamic break-even mathematical test suites - dynamic count, ~275 assertions)
     2. `npm run build` (verifies automated prebuild mathematical verification and zero JSX/bundling syntax regressions)
   - Never weaken, skip, or modify test assertions to mask a code defect.
   - Read full rules in [testing-verification.md](file:///c:/Users/divye/Desktop/Salon%20Studio%20Pro/.agents/rules/testing-verification.md).

5. **🎨 Tailwind CSS v4 & Dark Luxury Aesthetic**:
   - Maintain the dark luxury beauty salon palette (`bg-slate-950`, `bg-slate-900`, `rose-500`, `amber-400`, `emerald-400`).
   - Do NOT downgrade Tailwind v4 configurations. Preserve print stylesheet rules in `src/index.css`.
   - Read full rules in [code-style-safety.md](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/code-style-safety.md).

---

## 3. Modular Rules Directory Reference
Detailed engineering specifications are modularized in the `.agents/rules/` directory:
- 📖 [Salon Domain & TDABC Math Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/salon-domain-math.md)
- 🌿 [Dual-Mode UX & Usability Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/ux-dual-mode.md)
- 💾 [Data Persistence & State Safety Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/data-persistence.md)
- 🎨 [Code Style & Architectural Rules](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/code-style-safety.md)
- 🧪 [Automated Verification & Testing Protocol](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/testing-verification.md)

---

## 4. Key Repository File Map

```
Pricing For Salon/
├── GEMINI.md                    # This file (Master operating instructions)
├── AGENTS.md                    # Universal agent specification
├── CLAUDE.md                    # Claude Code instructions
├── .cursorrules                 # Cursor IDE rules
├── .agents/rules/               # Modular rule specifications
│   ├── salon-domain-math.md     # TDABC costing, margin formulas & benchmarks
│   ├── ux-dual-mode.md          # Simple Everyday Mode vs Pro Mode
│   ├── data-persistence.md     # LocalStorage & JSON backup schema
│   ├── code-style-safety.md     # React 19, Tailwind v4, dark luxury theme
│   └── testing-verification.md  # Test suite rules & verification steps
├── src/
│   ├── App.jsx                  # Master state, modal registry, cloud sync (no mode switching)
│   ├── data/
│   │   └── defaultSalonData.js  # Pre-loaded 74 Shiv Unisex Salon services (SHIV_OFFICIAL_SERVICES)
│   ├── utils/
│   │   ├── pricingCalculations.js # Pure TDABC costing & margin engine
│   │   ├── storage.js           # Defensive localStorage & JSON export/import
│   │   └── test-math.js         # Automated mathematical verification test runner
│   └── components/
│       ├── Navbar.jsx           # Top branding, auto-save status, quick actions
│       ├── QuickPriceEstimator.jsx # 10-second instant price quoter
│       ├── OverviewTab.jsx      # Operations: Breakeven & capacity simulator
│       ├── ServicesTab.jsx      # Management: Granular service price matrix
│       ├── ExpensesTab.jsx      # Management: Overhead expense allocation
│       ├── StaffTab.jsx         # Management: Stylist payroll & billable rates
│       ├── ProductsTab.jsx      # Management: Chemical & consumable library
│       ├── BusinessToolsTab.jsx # Growth: Combos, discounts, hair length simulator
│       ├── FormulasTab.jsx      # Financial Engineering & algebraic proofs
│       ├── MenuCardTab.jsx      # Client-facing luxury printable rate card
│       └── modals/              # Service, Product, Expense, Staff, Settings, Backup
```

---

## 5. Verification Checklist for Every AI Action
Before presenting completed work to the user:
- [ ] Ran `npm test` and all 32 mathematical and defensive test suites (dynamic count, ~275 assertions) passed with 100% precision.
- [ ] Ran `npm run build` and Vite compiled clean production bundles with 0 errors.
- [ ] Verified that the single unified workspace renders the Executive Dashboard (`OverviewTab`) cleanly.
- [ ] Verified that `localStorage` auto-save remains unbroken.
- [ ] Verified that none of the 74 Shiv Unisex Salon services (`SHIV_OFFICIAL_SERVICES`) were unintentionally removed or altered.
