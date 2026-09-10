# Code Style, Architecture & Technical Safety Rules

## 1. Technology Stack & Tooling Invariants
- **UI Framework**: React 19 (Strict Mode compatible, function components, idiomatic hooks).
- **Bundler & Build Tool**: Vite 8 with `@vitejs/plugin-react`.
- **CSS Architecture**: Tailwind CSS v4 using modern `@import "tailwindcss";` in `src/index.css` and `@tailwindcss/vite`.
- **Iconography**: `lucide-react` (clean SVG icons).
- **Animation & Celebration**: `canvas-confetti` (for positive price optimization feedback).

---

## 2. Component Architecture & Separation of Concerns

### Rule 1: No Business Logic in JSX Components
- **Costing & Pricing Math**: Must ONLY live in `src/utils/pricingCalculations.js`. UI components (Tabs, Modals, Cards) must only call these exported helper functions.
- **Storage & Backup**: Must ONLY live in `src/utils/storage.js`.
- **Baseline Domain Data**: Must ONLY live in `src/data/defaultSalonData.js`.

### Rule 2: Single Source of Truth
- The master state `salonData` is managed in `src/App.jsx`.
- Child tabs and modals receive data and callback handlers (`onSaveService`, `onDeleteExpense`, `onUpdateServicePrice`, etc.).
- Derived metrics (such as aggregate salon analytics) are computed using `useMemo`:
  ```javascript
  const analytics = useMemo(() => calculateSalonAnalytics(salonData), [salonData]);
  ```

### Rule 3: Avoid External State Libraries
- Do NOT introduce Redux, Zustand, MobX, or other external state managers unless explicitly instructed. React's built-in `useState`, `useCallback`, and `useMemo` combined with `localStorage` persistence are clean, fast, and sufficient.

---

## 3. Tailwind CSS v4 & Visual Design System

### Rule 1: Dark Luxury Salon Theme
The application uses a high-end, dark luxury beauty salon design system:
- **Backgrounds**: `bg-slate-950` (main surface), `bg-slate-900/90` (cards, panels, modals), `bg-slate-800/60` (secondary interactive elements).
- **Borders**: `border-slate-800` or `border-slate-700/60`.
- **Primary Brand Accent (Shiv Unisex Salon)**: Rose / Berry (`rose-500`, `rose-600`, `text-rose-400`).
- **Profit & Success Accents**: Emerald / Green (`emerald-400`, `emerald-500`, `bg-emerald-500/10`).
- **Warning & Loss Accents**: Amber (`amber-400`) for low margins, Red/Rose (`rose-500`, `rose-600`) for loss-making services.
- **Typography**: Clean sans-serif (`font-['Plus_Jakarta_Sans',sans-serif]`).

### Rule 2: Print Styles Preservation
`src/index.css` contains specialized `@media print` rules for physical menu rate cards and CSV/audit exports.
- Any element that should not print (headers, tabs, action buttons) must include the `.no-print` class.
- When adding new tabs or modals, ensure print compatibility is maintained.

---

## 4. Engineering Hygiene & Error Prevention
- **Defensive Number Parsing**: Always sanitize numeric inputs using `Number(val) || 0` to prevent `NaN` cascading through calculations.
- **Zero Division Guards**: Any calculation involving division by billable hours, days, margins, or contribution margins must guard against zero (e.g., `Math.max(1, billableHours)`).
- **Clean Git Diffs**: Avoid formatting re-writes of untouched files. Keep changes focused and surgically precise.
