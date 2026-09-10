# Dual-Mode UX Architecture & Non-Technical Usability Rules

## 1. Core Philosophy: The Dual-Mode Hierarchy
Salon owners, senior hair stylists, and receptionists are creative artists and busy salon operators, not corporate accountants. If an interface bombards them with financial accounting jargon like *"Activity Cost Drivers"*, *"TDABC Over-Absorption"*, or *"Contribution Margin Variance"*, they will abandon the tool.

To solve this, the application enforces a strict **Dual-Mode UX Architecture**:

1. **`🌿 Everyday Simple Mode` (DEFAULT)**: Designed for daily salon operations, fast pricing lookups, and instant loss correction without a business degree.
2. **`📊 Pro Consultant Mode`**: Designed for in-depth financial auditing, capacity simulation, staff payroll planning, and consulting reviews.

---

## 2. Jargon Translation Dictionary (Mandatory for Simple Mode)
When rendering UI elements, tooltips, cards, or summary metrics in **Simple Everyday Mode**, AI and developers MUST use the plain-language terms:

| Accounting / Pro Mode Term | ❌ Prohibited in Simple Mode | ✅ Required Plain-Language Replacement |
| :--- | :--- | :--- |
| **COGS / Direct Consumables** | Direct Material Absorption | **Creams, Colors & Products Used** |
| **Direct Labor Rate** | Allocated Stylist Labor Cost | **Stylist Pay for Time Spent** |
| **TDABC Overhead Allocation** | Facility Overhead Amortization | **Shop Rent, Power & AC Share** |
| **Base Cost** | Absorption Break-even Floor | **Total Minimum Cost to Salon** |
| **Net Margin %** | Operating Margin Percentage | **Profit You Keep in Your Pocket** |
| **Loss-Making Service** | Negative Contribution Service | **Losing Money on Every Client!** |
| **Capacity Utilization** | Productive Station Occupancy | **How Busy Your Chairs Are** |
| **Target Profit Margin** | Hurdle Net Margin Rate | **Desired Profit Margin** |

---

## 3. Specifications for `🌿 Everyday Simple Mode`

### Rule 1: The Default Mode Contract
- The initial state for any new browser session or empty `localStorage` MUST default to `'simple'`.
- Storage key: `localStorage.getItem('salon_pricing_user_mode')`.
- If an agent or refactor defaults `userMode` to `'pro'`, this constitutes a breaking regression.

### Rule 2: Instant 10-Second Price Quoting
Simple Mode embeds the `QuickPriceEstimator` prominently:
- Enter service duration (slider/buttons: 15m, 30m, 45m, 60m, 90m, 120m).
- Pick chemical/cream cost level (Low ₹50, Medium ₹250, High ₹800, or custom).
- Instant recommended quote displayed with 1-click **"Save to My Menu"** action.

### Rule 3: 1-Click "Fix All Below-Cost Services"
- A prominent red/amber callout card displays the exact count of loss-making services (e.g., *"11 services are selling at a loss"*).
- Features a single, high-visibility button: **"Fix All Below-Cost Services Now"**.
- Clicking this button executes `handleApplyAllRecommendedPrices`, instantly raising below-cost services to their calculated safe price and triggering confetti.

### Rule 4: Visual Cost Breakdown Anatomy
Each service card in Simple Mode displays an intuitive 3-part pill breakdown:
- ✂️ **Stylist Time Pay**: `₹X`
- 🧪 **Creams / Chemicals**: `₹Y`
- 🏢 **Shop Rent & Bills**: `₹Z`
- 💰 **Your Profit**: `₹P (M%)`

---

## 4. Specifications for `📊 Pro Consultant Mode`

### Rule 1: Deep Analytical Capabilities
Pro Mode exposes full management accounting controls:
- **Overview Tab**: Salon-wide KPI dashboard, breakeven volume curves, What-If capacity utilization sliders.
- **Services Tab**: Full matrix table with sorting, search, category filters, and health badges.
- **Expenses Tab**: Granular overhead ledger categorized into Premises, Utilities, Hygiene, Marketing, Software, Support Staff.
- **Staff Tab**: Stylist payroll, monthly base salaries, commission %, and billable efficiency calibration.
- **Products Tab**: Gram/ml inventory library with pack costs, wastage buffers, and unit costs.
- **Business Tools Tab**: Combo Pack Builder, Hair Length Multiplier Simulator, and Discount Profit Erosion Calculator.
- **Formulas Tab**: Algebraic breakdown proving TDABC and margin inversion mathematics.
- **Menu Card Tab**: Dark-luxury customer rate card and CSV audit export.

---

## 5. Persistence & State Synchronization
- Both modes **MUST share the exact same underlying state** (`salonData` in `App.jsx`).
- Switching modes MUST NEVER reload the page, clear form input, or wipe unsaved modifications.
- The mode toggle button is always accessible in the top `Navbar.jsx` with clear visual feedback:
  - 🌿 *Everyday Simple Mode* (Active badge in emerald/rose)
  - 📊 *Pro Consultant* (Active badge in slate/amber)
