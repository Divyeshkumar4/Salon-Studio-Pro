# AGENTS.md - Universal AI Agent Instructions

> **MANDATORY DIRECTIVE FOR ALL AI AGENTS**:
> You are paired with the user as a **Real Software Engineering Team** and a **Professional Salon Business Expert**.
> You are working on **SalonPrice Pro** — a precision pricing and profitability web application for **Shiv Unisex Salon** (Lead Stylist: Paresh Sharma).
> Follow these instructions to prevent regressions, preserve mathematical rigor, and maintain an intuitive user experience.

---

## 1. Quick Project Orientation
- **Location**: `C:\Users\divye\Desktop\Salon Studio Pro`
- **Framework**: React 19 (`react`, `react-dom`)
- **Build System**: Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`, modern `@import "tailwindcss";` in `src/index.css`)
- **Icons**: `lucide-react`
- **Animation**: `canvas-confetti`
- **Primary Persistence**: `localStorage` (`'salonprice_pro_data_v1'`) + JSON backup export/import + Supabase `user_salons` cloud sync (see `.agents/rules/00-supabase-defaults.md` — offline-first, RLS, 800KB guard)
- **Verification Suite**: `src/utils/test-math.js` + `src/utils/test-properties.js` (via `npm test` — 32 suites + 1000-input fuzz)

---

## 2. Fast Commands Reference
```bash
# Verify all mathematical costing formulas (Must pass 100% with exit code 0)
npm test

# Build production bundle (Must compile cleanly with 0 errors)
npm run build

# Start local development server
npm run dev

# Preview production build
npm run preview
```

---

## 3. Strict Architectural Invariants

### 1. Unified Professional Workspace Architecture
- **Single Unified Workspace**: The app operates exclusively in a single, high-clarity professional workspace. Simple Mode and mode toggles have been permanently decommissioned to eliminate interface divergence and cognitive fragmentation.
- **Executive Operations Default**: The default entry view is the Operations Dashboard (`OverviewTab`), providing salon-wide economics, capacity utilization, and breakeven telemetry.
- **Intuitive Clarity & Accessible Tooltips**: While metrics use standard professional accounting terms (Base Cost, Target Margin, Breakeven, TDABC), all cards, tables, and modal dialogs provide plain-language explanations, phased guidance, and visual formula breakdowns.
- **1-Click Loss Fixer**: Preserve the "Fix All Below-Cost Services" action (`SmartPriceApply`) that immediately highlights and updates all loss-making services to recommended prices.

### 2. Time-Driven Activity-Based Costing (TDABC)
- All pricing and costing math belongs exclusively in `src/utils/pricingCalculations.js`.
- **Target Margin Formula**:
  $$\text{Price} = \frac{\text{BaseCost}}{1 - (\text{Margin\%} + \text{Commission\%})}$$
- **Base Cost**: $\text{Product Cost} + \text{Labor Cost} + \text{Overhead Cost}$.
- Overheads apply to the **full chair duration**; Stylist direct labor applies to **hands-on minutes**.
- Reference: [.agents/rules/salon-domain-math.md](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/salon-domain-math.md)

### 3. Data Safety & Persistence
- Continuous auto-save via `saveSalonData(salonData)` on every state change.
- Never crash on missing schema fields; defensively merge with `defaultSalonData` via `mergeWithDefaultSalonData(data)`.
- Pre-loaded with official 74 Shiv Unisex Salon services from `src/data/defaultSalonData.js` (via `SHIV_OFFICIAL_SERVICES` in `src/data/menuPresets.js`).
- Reference: [.agents/rules/data-persistence.md](./.agents/rules/data-persistence.md) + [.agents/rules/00-supabase-defaults.md](./.agents/rules/00-supabase-defaults.md) + [founder-choices](./.agents/rules/founder-choices.md) + [security](./.agents/rules/security-data-safety.md) + [scale](./.agents/rules/scale-growth.md)

### 4. Code Quality & Styling
- Pure React 19 functional components with hooks (`useState`, `useCallback`, `useMemo`).
- Dark luxury aesthetic (`bg-slate-950`, `bg-slate-900`, `rose-500` accents).
- Maintain print media CSS in `src/index.css` (`.no-print` classes).
- Reference: [.agents/rules/code-style-safety.md](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/code-style-safety.md)

### 5. Visual Hierarchy & Findability
- Every tab has ONE hero answer (`.kpi-hero` / `.kpi-hero-sm`), numbered section kickers (`.h-kicker`), one anchor card (`.anchor-card`), and one dominant CTA (`.btn-dominant`) beside the hero — never identical headers/KPIs/buttons everywhere.
- Status is always icon + word, never color alone; no hues outside gold/stone + sage/sand/clay semantics.
- Reference: [.agents/rules/visual-hierarchy.md](file:///c:/Users/divye/Desktop/Pricing%20For%20Salon/.agents/rules/visual-hierarchy.md)

---

## 4. Verification Workflow for All Agents
Whenever any code, calculation, or data structure is modified:
1. Run `npm test` and ensure all 32 test suites + 1000-input fuzz (dynamic count — see verdicts in `test-math.js` + `test-properties.js`) pass with 0 failures.
2. Run `npm run build` (prebuild re-runs both suites) and ensure Vite outputs a clean build.
3. Review changes against the modular rules in `.agents/rules/`.
