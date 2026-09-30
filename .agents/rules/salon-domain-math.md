# Salon Domain & Mathematical Costing Rules (TDABC)

## 1. Domain Context: Shiv Unisex Salon
This application is the dedicated precision pricing and operational profitability engine for **Shiv Unisex Salon**, led by **Master Hair Dresser Paresh Sharma**.

- **Official Service Catalog**: 74 pre-loaded services (`SHIV_OFFICIAL_SERVICES` in `src/data/menuPresets.js`, via `src/data/defaultSalonData.js`) spanning:
  - Hair Care, Cuts & Styling (Wash, Blow Dry, Ironing, Tongs, Steampod)
  - Color & Highlights (Root Touch-Up, Global Color, Pen Stick, Highlights)
  - Intensive Chemical Treatments (Kera-Smooth, Rebonding, Straightening, Botox, Blue Tox, Nano Plastia)
  - Hair Spas (Classic, Sealer, Pro-Longer, Dandruff, Absolute Repair)
  - Skin, Facials & Cleanups (O3+, Lotus Professional)
  - D-Tan (Face, Arms, Legs, Full Body)
  - Waxing (Brazilian Peel-Off, Rica Liposoluble, Cream Wax)
  - Threading (Eyebrows, Upper Lip, Full Face)
- **Primary Goal**: Ensure that zero salon services operate at a financial loss, that every minute in the salon chair covers rent, electricity, products, and stylist wages, and that salon owners make sustainable, predictable net profit margins.

---

## 2. Time-Driven Activity-Based Costing (TDABC) Architecture

All financial calculations MUST reside in `src/utils/pricingCalculations.js` and obey standard management accounting and TDABC principles.

### Rule 1: Salon Overheads Allocation (Rent, Power, Hygiene, Admin)
Overheads represent fixed and semi-variable monthly costs necessary to keep the salon doors open.

1. **Monthly Overheads Normalization**:
   $$\text{Monthly Total} = \sum \text{Normalized Expense Amount}$$
   - Annual: $\text{amount} / 12$
   - Weekly: $(\text{amount} \times 52) / 12$
   - Daily: $\text{amount} \times 26$ (based on standard 26 operating days)
   - Monthly: $\text{amount}$

2. **Total Billable Chair-Hours**:
   $$\text{Stations} = \text{hairStations} + \text{treatmentRooms}$$
   $$\text{Possible Hours} = \text{Stations} \times \text{workingDaysPerMonth} \times \text{operatingHoursPerDay}$$
   $$\text{Billable Hours} = \max\left(1, \text{Possible Hours} \times \frac{\text{utilizationPercent}}{100}\right)$$
   *Note: Utilization accounts for gaps between clients, sanitize time, and natural scheduling voids (typically 50%–70%).*

3. **Overhead Allocation Rate**:
   $$\text{Hourly Overhead Rate} = \frac{\text{Monthly Total Overheads}}{\text{Billable Hours}}$$
   $$\text{Minute Overhead Rate} = \frac{\text{Hourly Overhead Rate}}{60}$$

4. **Service Overhead Cost**:
   $$\text{Service Overhead Cost} = \text{Minute Overhead Rate} \times \text{totalDurationMinutes}$$
   *Crucial Rule*: Overheads apply to the **total chair duration**, because the client monopolizes the physical chair/station for the entire duration (including chemical processing or waiting time).

---

### Rule 2: Stylist Labor Minute Cost & Billable Efficiency
Stylist wages are converted into billable minute rates based on actual working hours and productive chair time.

1. **Billable Staff Hours**:
   $$\text{Billable Staff Hours} = \max\left(1, \text{workingDays} \times \text{workingHours} \times \frac{\text{billableEfficiencyPercent}}{100}\right)$$
   *Efficiency accounts for breaks, cleaning, prep, and downtime between clients.*

2. **Stylist Minute Labor Rate**:
   $$\text{Hourly Labor Rate} = \frac{\text{monthlyBaseSalary}}{\text{Billable Staff Hours}}$$
   $$\text{Minute Labor Rate} = \frac{\text{Hourly Labor Rate}}{60}$$

3. **Service Labor Cost**:
   $$\text{Service Labor Cost} = \text{Minute Labor Rate} \times \text{handsOnMinutes}$$
   *Crucial Rule*: Stylist direct labor applies ONLY to `handsOnMinutes` (where the stylist is actively cutting, applying, or styling). During processing/wait time, the stylist is free to attend to another client. If `handsOnMinutes` is unspecified, it defaults to `durationMinutes`.

4. **Stylist Commission**:
   Commissions are variable costs calculated as a percentage of gross billing:
   $$\text{Commission Amount} = \text{Service Price} \times \frac{\text{commissionPercent}}{100}$$

---

### Rule 3: Direct Consumables & Chemical Recipe Costing (COGS)
Every chemical, cream, strip, or vial used in a service is quantified in exact units (grams, milliliters, or pieces).

1. **Item Consumable Cost**:
   $$\text{Item Cost} = \text{quantity} \times \text{costPerUnit} \times \left(1 + \frac{\text{wastagePercent}}{100}\right)$$
   *Wastage accounts for bowl residue, tint brush retention, and oxidation discard (typically 3%–8%).*

2. **Total Product Cost for Service**:
   $$\text{Product Cost} = \sum_{\text{materials}} \text{Item Cost}$$

---

### Rule 4: Total Base Break-Even Cost
$$\text{Base Cost} = \text{Product Cost} + \text{Labor Cost} + \text{Overhead Cost}$$
*This is the absolute minimum monetary cost to deliver the service. Selling below this amount means paying out of pocket for the client's service.*

---

### Rule 5: Recommended Pricing & Target Net Margins

#### Model A: Target Net Margin (Accounting Standard & Default)
Target margin calculates the price needed to achieve $M\%$ of final revenue as net profit after deducting base costs and stylist commissions.

$$\text{Price} = \frac{\text{Base Cost}}{1 - \left(\frac{\text{TargetMargin\%} + \text{Commission\%}}{100}\right)}$$
*Safety Constraint*: The denominator $(1 - \text{deductions})$ must be guarded with `Math.max(0.05, ...)` to prevent division by zero or negative pricing when combined margin and commission approach 100%.

#### Model B: Markup Model (Optional)
$$\text{Price} = \text{Base Cost} \times \left(1 + \frac{\text{TargetMargin\%} + \text{Commission\%}}{100}\right)$$

#### Rounding Modes:
- `nearest-10`: Round to nearest 10 (e.g., ₹493 $\to$ ₹490)
- `nearest-50`: Round to nearest 50 (e.g., ₹480 $\to$ ₹500)
- `nearest-100`: Round to nearest 100 (e.g., ₹460 $\to$ ₹500)
- `psychological-99`: Rounding ending in 99 (e.g., ₹480 $\to$ ₹499)
- `none`: Exact rounded integer

---

### Rule 6: Service Profitability Health Classification

Every service is classified into one of three strict health states:
1. 🔴 **`loss` (Critical)**:
   $$\text{Current Price} < \text{Base Cost} + \text{Commission Amount}$$
   *The salon loses direct cash on every client booking this service!*
2. 🟡 **`low-margin` (Warning)**:
   $$\text{Current Net Margin \%} < 0.60 \times \text{Target Margin \%}$$
   *The service covers costs but provides inadequate safety buffer.*
3. 🟢 **`healthy` (Profitable)**:
   $$\text{Current Net Margin \%} \ge 0.60 \times \text{Target Margin \%}$$
   *Meets or exceeds target profitability.*

---

### Rule 7: Hair Length & Density Multipliers
For chemical treatments (marked with an asterisk `*`), pricing scales according to hair length:

| Length Tier | Description | Product Multiplier | Time Multiplier |
| :--- | :--- | :--- | :--- |
| **Short** | Neck / Bob | **0.75x** | **0.85x** |
| **Medium** | Shoulder Length (Base) | **1.00x** | **1.00x** |
| **Long** | Mid-Back | **1.45x** | **1.25x** |
| **Extra Long** | Waist / Dense Hair | **1.85x** | **1.50x** |

When calculating length-adjusted pricing, use `calculateLengthAdjustedPricing(baseService, lengthKey, salonData)`.

---

### Rule 8: Discount Profit Erosion Mathematics
Discounting does not reduce expenses; it cannibalizes 100% of profit.
$$\text{Discounted Price} = \text{Original Price} \times \left(1 - \frac{\text{Discount\%}}{100}\right)$$
$$\text{Profit Loss \%} = \frac{\text{Original Profit} - \text{Discounted Profit}}{\text{Original Profit}} \times 100$$
$$\text{Required Volume Multiplier} = \frac{\text{Original Profit}}{\text{Discounted Profit}}$$
$$\text{Required Volume Increase \%} = (\text{Required Volume Multiplier} - 1) \times 100$$

*Example*: A 20% discount on a haircut with a 40% margin causes a **35.9% drop in net profit** and requires a **56.1% increase in client volume** just to make the same total income!

---

## 3. Invariants & Guard Rails
- **No Float Drift**: Always round final monetary values appropriately and use epsilon comparisons in tests (`Math.abs(expected - actual) < 0.001`).
- **Never Alter Default Recipes Arbitrarily**: The default service definitions, chemical recipes, and durations in `src/data/defaultSalonData.js` represent the official Shiv Unisex Salon menu. Never delete or scramble them.
- **Strict Separation of Concerns**: All business logic and math calculations MUST be pure functions exported from `src/utils/pricingCalculations.js`. Modals and UI components must consume these functions, not re-implement math.
