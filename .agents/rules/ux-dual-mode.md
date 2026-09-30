# Unified Professional Workspace Architecture & Usability Standards

## 1. Architectural Evolution: Unified Professional Workspace
Salon operators need both mathematical rigor and intuitive clarity in a single cohesive workspace. Previously, the application maintained a split "Everyday Simple Mode" and "Pro Consultant Mode". This split created UX fragmentation, hidden metrics, duplicated UI branches, and cognitive friction when switching.

The system now operates exclusively in a **Unified Professional Workspace**:
- **Single Source of Truth**: All users access the full suite of operational, pricing, and financial engineering tools.
- **Operations Dashboard Default**: The application opens directly into `OverviewTab`, presenting executive salon KPIs, capacity utilization, and dynamic TDABC breakeven curves.
- **Clarity Without Dumbing Down**: Rather than hiding financial mechanics behind a watered-down mode, professional metrics (Base Cost, Target Margin %, Breakeven Capacity) are clearly explained with contextual tooltips, phased guidance, and visual formula cards.

---

## 2. Core Operational Primitives

### 1. Operations Dashboard (`OverviewTab`)
- Salon-wide revenue, profit, overhead, and breakeven telemetry.
- Dynamic sensitivity analysis across low, realistic mix, and high ticket scenarios.
- What-If capacity utilization sliders to simulate chair occupancy impact on net profit.

### 2. Services Management & Pricing Matrix (`ServicesTab`)
- Granular 74-service salon catalog with instant search, category filters, and health badges.
- TDABC unit economics per service: Chemical Recipe Cost + Stylist Hands-on Labor + Chair Minute Overhead.
- Clear status indicators: Healthy (Margin Met), Below Target, and Loss-Making.

### 3. 1-Click Loss Fixer (`SmartPriceApply`)
- Prominent callout whenever loss-making or below-cost services are detected.
- Features a dominant action: **"Fix All Below-Cost Services"**.
- Automatically applies calculated safe prices that recover full base costs and protect target margins, celebrating successful updates with celebratory feedback.

### 4. Fast Price Quoting (`QuickPriceEstimator`)
- Accessible anywhere in the application via the top Navbar action hub or ⌘K command palette.
- Generates 10-second instant quotes based on chair duration and chemical intensity with 1-click **"Save to Menu"**.

---

## 3. Usability & Layout Standards

### 1. Desktop & Mobile Balance
- **Desktop**: Balanced 3-zone header: Brand identity, centered search shortcut (`⌘K`), and Action Hub (Quick Estimator, Cloud Sync, Backup, Settings).
- **Mobile**: Responsive header with 44px+ touch targets, collapsible navigation, and modal scroll safety.
- **Visual Hierarchy**: Every tab features ONE hero metric (`.kpi-hero`), clear section kickers (`.h-kicker`), and a dominant primary CTA (`.btn-dominant`).

### 2. Contextual Transparency
- Whenever a formula is calculated (e.g., in `ServiceDetailModal`), display the exact arithmetic breakdown:
  $$\text{Price} = \frac{\text{BaseCost}}{1 - (\text{Margin\%} + \text{Commission\%})}$$
- Provide interactive simulation sliders allowing operators to adjust duration, assigned stylist, or target margin with instant recalculation.
