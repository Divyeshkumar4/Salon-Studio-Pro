# SalonPrice Pro - Salon Pricing & Profitability Engine
### Specialized Edition for Shiv Unisex Salon (Lead Stylist: Paresh Sharma)

**SalonPrice Pro** is a high-precision, mathematically and functionally accurate web application built specifically for salon businesses. It implements **Time-Driven Activity-Based Costing (TDABC)** to calculate true break-even costs and suggest optimal client pricing that protects your profit margins.

---

## 🚀 Getting Started

### 1. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Build for Production
```bash
npm run build
```

### 3. Preview Production Build
```bash
npm run preview
```

---

## 🌟 Key Features & Industry Best Practices

### 1. Salon Overheads Allocation (Time-Driven Activity-Based Costing)
- Captures all salon expenses:
  - **Premises**: Rent, Society charges, Maintenance.
  - **Power & Heavy Utilities**: Electricity (Air conditioning, hair dryers, geysers), Water tankers, Wi-Fi.
  - **Hygiene & Consumables**: Towel laundering, disposable capes, sheets, gloves, neck strips, sanitizers.
  - **Operations & Marketing**: Salon POS/management software, Google/Instagram ads, hospitality (tea, coffee, biscuits).
  - **Support Payroll**: Receptionist and helper wages.
- Auto-allocates overheads across your active chairs/stations and operating hours to determine your exact **Salon Overhead Cost per Chair-Minute** (e.g., ₹1.78/min).

### 2. Stylist Labor Cost per Minute
- Accounts for stylist monthly base salary, working days, daily hours, and **billable chair efficiency %** (accounting for gap time and cleaning between clients).
- Incorporates revenue-based service commissions.

### 3. Raw Material & Chemical Recipe Costing (COGS)
- Full inventory library: Hair colors, developers, bleach, keratin, botox, nano plastia, rebonding kits, facial kits (O3+, Lotus), waxes (Brazilian, Lipo, Cream), and threading spools.
- Calculates exact cost per ml or gram used, with customizable wastage buffer percentages (3% - 8%).

### 4. Mathematical Margin vs Markup Engine
- **Target Net Margin Formula (Accounting Standard)**:
  $$\text{Price} = \frac{\text{Direct Product} + \text{Labor Minutes} + \text{Overhead Minutes}}{1 - (\text{Desired Margin \%} + \text{Commission \%})}$$
- Interactive toggle between **Gross Margin %** and **Markup %**.
- Smart rounding options: Nearest ₹10, ₹50, ₹100, or psychological ending in .99.

### 5. Pre-Loaded with Shiv Unisex Salon Rate Card
- Includes all **74 service variations** (`SHIV_OFFICIAL_SERVICES`) from the official Shiv Unisex Salon menu:
  - Hair Cut, Curtain Bangs, Hair Wash (Short, Med, Long, Oily)
  - Straight Blow Dry (Without Wash & With Wash)
  - Ironing / In-Turn / Out-Turn (Without Wash & With Wash)
  - Steampod / Tongs (Without Wash & With Wash)
  - Hair Color (Root Touch-Up, Global Color, Highlight Pen Stick, Keratin Spa)
  - Hair Spa (Classic Spa, Sealer, Pro-Longer, Absolute, Dandruff Treatment)
  - Chemical Treatments (Kera-Smooth, Straightening, Rebonding, Pro Keratin, Blue Tox, Botox, Nano Plastia)
  - Facials (O3+ Facial, O3+ Cleanup, Lotus Facial, Lotus Cleanup)
  - D-Tan (Face, Face-Neck, Underarms, Arms, Legs, Back, Stomach, Full Body)
  - Brazilian Peel-Off Wax
  - Rica Lipo Wax
  - Cream Wax
  - Eyebrow, Upper Lip & Full Face Threading
- **Real-Time Health Status Indicators**:
  - 🟢 **Profitable / Healthy**: Generates desired net profit.
  - 🟡 **Thin Margin**: Marginal profit below safety threshold.
  - 🔴 **Selling at a Loss**: Identifies services where rent, electricity, products, and stylist time exceed the client bill!

### 6. Zero Data Loss & Portability
- **Continuous Local Auto-Save**: Every change is instantly written to your browser's `localStorage`.
- **JSON Backup Export**: Download a timestamped `.json` file backup with one click.
- **Restore & Reset**: Import backup files or restore original Shiv Unisex Salon defaults at any time.

### 7. Menu Card & Private Cost Audit Generator
- **Client Menu Card**: Elegant, dark-luxury printable menu ready for customer display or PDF export.
- **Private Cost Audit Ledger**: Detailed breakdown with one-click **CSV Spreadsheet Export**.

---

## 📁 Project Architecture

```
Pricing For Salon/
├── index.html                   # Entry HTML with Google Fonts
├── package.json                 # Dependencies & scripts
├── vite.config.js               # Vite + React + Tailwind v4 config
├── src/
│   ├── main.jsx                 # React DOM mount point
│   ├── App.jsx                  # Main application container
│   ├── index.css                # Tailwind directives & print media styles
│   ├── data/
│   │   └── defaultSalonData.js  # Pre-loaded Shiv Unisex Salon menu & baselines
│   ├── utils/
│   │   ├── pricingCalculations.js # TDABC costing and margin math engine
│   │   ├── storage.js           # LocalStorage auto-save & JSON export/import
│   │   └── test-math.js         # Automated mathematical verification script
│   └── components/
│       ├── Navbar.jsx           # Top branding, auto-save pill, quick actions
│       ├── TabNavigation.jsx    # Tab bar with badge indicators
│       ├── OverviewTab.jsx      # Dashboard, breakeven analysis, what-if simulator
│       ├── ServicesTab.jsx      # Core pricing table & inline price editor
│       ├── ExpensesTab.jsx      # Salon overheads breakdown & category visualizer
│       ├── StaffTab.jsx         # Stylist profiles & billable minute rates
│       ├── ProductsTab.jsx      # Consumables library & ml/g unit costing
│       ├── FormulasTab.jsx      # Mathematical proof & interactive margin calculator
│       ├── MenuCardTab.jsx      # Customer rate card & CSV export
│       └── modals/
│           ├── ServiceDetailModal.jsx # Deep-dive cost anatomy & recipe breakdown
│           ├── AddEditServiceModal.jsx # Service editor with recipe builder
│           ├── AddEditProductModal.jsx # Consumable editor
│           ├── AddEditExpenseModal.jsx # Expense editor
│           ├── AddEditStaffModal.jsx   # Stylist editor
│           ├── SettingsModal.jsx       # Salon capacity, hours, tax, rounding
│           └── BackupModal.jsx         # Data export, import & reset
```
