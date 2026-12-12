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

### Rule 1. Theme tokens

Follow [the design system](../../docs/DESIGN-SYSTEM.md) for Graphite and Paper. Keep brand indigo for actions, pair status colours with text, and use tabular numerals for money. Use the semantic tokens in `src/index.css` for components in both themes.

### Rule 2: Print Styles Preservation
`src/index.css` contains specialized `@media print` rules for physical menu rate cards and CSV/audit exports.
- Any element that should not print (headers, tabs, action buttons) must include the `.no-print` class.
- When adding new tabs or modals, ensure print compatibility is maintained.

---

## 4. Engineering Hygiene & Error Prevention
- **Defensive Number Parsing**: Always sanitize numeric inputs using `Number(val) || 0` to prevent `NaN` cascading through calculations.
- **Zero Division Guards**: Any calculation involving division by billable hours, days, margins, or contribution margins must guard against zero (e.g., `Math.max(1, billableHours)`).
- **Clean Git Diffs**: Avoid formatting re-writes of untouched files. Keep changes focused and surgically precise.
