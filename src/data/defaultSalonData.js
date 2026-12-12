// Example cost assumptions for exploring the starter menu. Saved values take precedence.
import { STARTER_SERVICES, DEFAULT_PRESET_ID } from './menuPresets.js';

export const defaultSalonData = {
  salonInfo: {
    name: "Sample Salon",
    tagline: "Hair, colour and beauty",
    stylistName: "Lead Stylist",
    phone: "",
    address: "",
    gstin: "",
    currency: "₹",
    gstEnabled: false, // Tax is off for this illustration.
    taxRatePercent: 0, // Owners can configure their applicable rate.
    taxInclusive: true, // Whether customer price includes tax (when GST enabled)
    roundingMethod: "nearest-10", // 'none', 'nearest-10', 'nearest-50', 'psychological-99'
    pricingModel: "margin", // 'margin' vs 'markup'
    maxManualDiscount: 40, // owner cap on the POS discount slider (member/coupon plans unaffected)
    defaultTargetMargin: 35, // 35% net profit margin target
    defaultCostingStaffId: "blended", // 'blended' (Salon Team Average - Default) or specific staff ID
    activePresetId: DEFAULT_PRESET_ID, // Currently active menu catalog preset
    loyaltyEnabled: true, // Master on/off toggle for salon loyalty points
    loyaltyPointsPerRs: 100, // Spend ₹X to earn 1 point (default ₹100 = 1 pt)
    loyaltyRupeePerPoint: 1, // Point value in currency (default 1 pt = ₹1)
    loyaltyMaxRedeemPercent: 20, // Maximum % of bill payable via loyalty points
    loyaltyMinPoints: 0, // Minimum points balance required before redeeming
  },

  capacity: {
    hairStations: 4, // 4 Styling chairs
    washStations: 2, // 2 Shampoo backwash stations
    treatmentRooms: 1, // 1 Facial/Waxing/Spa room
    workingDaysPerMonth: 26, // 6 days a week
    operatingHoursPerDay: 10, // 10:00 AM - 8:00 PM
    chairUtilizationPercent: 65, // Illustrative chair use, adjustable in Settings
  },

  // Monthly Salon Overheads (Fixed & Variable Operating Expenses)
  expenses: [
    { id: "exp-1", name: "Salon rent", category: "Premises", amount: 35000, frequency: "monthly", isEssential: true },
    { id: "exp-2", name: "Electricity and cooling", category: "Utilities", amount: 12000, frequency: "monthly", isEssential: true },
    { id: "exp-3", name: "Water supply", category: "Utilities", amount: 1500, frequency: "monthly", isEssential: true },
    { id: "exp-4", name: "Phone and internet", category: "Utilities", amount: 1000, frequency: "monthly", isEssential: true },
    { id: "exp-5", name: "Laundry and linen", category: "Hygiene", amount: 3500, frequency: "monthly", isEssential: true },
    { id: "exp-6", name: "General hygiene supplies", category: "Hygiene", amount: 2500, frequency: "monthly", isEssential: true },
    { id: "exp-7", name: "Booking software and music", category: "Software & Admin", amount: 1200, frequency: "monthly", isEssential: false },
    { id: "exp-8", name: "Local advertising", category: "Marketing", amount: 3500, frequency: "monthly", isEssential: false },
    { id: "exp-9", name: "Client refreshments", category: "Hospitality", amount: 2200, frequency: "monthly", isEssential: false },
    { id: "exp-10", name: "Equipment maintenance", category: "Maintenance", amount: 2000, frequency: "monthly", isEssential: true },
    { id: "exp-11", name: "Reception staff", category: "Support Staff", amount: 14000, frequency: "monthly", isEssential: false },
    { id: "exp-12", name: "Cleaning and salon support", category: "Support Staff", amount: 9000, frequency: "monthly", isEssential: true },
    { id: "exp-13", name: "Equipment replacement reserve", category: "Financial", amount: 3000, frequency: "monthly", isEssential: false },
  ],

  // Staff & Labor Structure
  staff: [
    {
      id: "staff-1",
      name: "Lead Stylist",
      role: "Haircuts and treatments",
      monthlyBaseSalary: 35000,
      commissionPercent: 10,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 75,
      avatarColor: "rose",
    },
    {
      id: "staff-2",
      name: "Senior Stylist",
      role: "Colour and styling",
      monthlyBaseSalary: 25000,
      commissionPercent: 8,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 65,
      avatarColor: "amber",
    },
    {
      id: "staff-3",
      name: "Junior Stylist",
      role: "Washes and styling",
      monthlyBaseSalary: 18000,
      commissionPercent: 5,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 60,
      avatarColor: "blue",
    },
    {
      id: "staff-4",
      name: "Beauty Specialist",
      role: "Facials, waxing and threading",
      monthlyBaseSalary: 22000,
      commissionPercent: 8,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 60,
      avatarColor: "emerald",
    },
  ],

  // Products & Raw Material Inventory (Chemicals, Creams, Consumables)
  products: [
    {
      id: "prod-1",
      name: "Clarifying shampoo",
      brand: "Sample range",
      category: "Hair Care",
      packSize: 5000,
      unit: "ml",
      packCost: 2200,
      costPerUnit: 0.44, // ₹0.44 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-2",
      name: "Repair conditioner",
      brand: "Sample range",
      category: "Hair Care",
      packSize: 1000,
      unit: "ml",
      packCost: 1450,
      costPerUnit: 1.45, // ₹1.45 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-3",
      name: "Heat protection serum",
      brand: "Sample range",
      category: "Styling",
      packSize: 100,
      unit: "ml",
      packCost: 650,
      costPerUnit: 6.50, // ₹6.50 per ml
      wastagePercent: 3,
    },
    {
      id: "prod-4",
      name: "Permanent hair colour",
      brand: "Sample range",
      category: "Hair Color",
      packSize: 60,
      unit: "g",
      packCost: 320,
      costPerUnit: 5.33, // ₹5.33 per gram
      wastagePercent: 8,
    },
    {
      id: "prod-5",
      name: "Colour developer",
      brand: "Sample range",
      category: "Hair Color",
      packSize: 1000,
      unit: "ml",
      packCost: 380,
      costPerUnit: 0.38, // ₹0.38 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-6",
      name: "Lightening powder",
      brand: "Sample range",
      category: "Hair Color",
      packSize: 500,
      unit: "g",
      packCost: 950,
      costPerUnit: 1.90, // ₹1.90 per gram
      wastagePercent: 8,
    },
    {
      id: "prod-7",
      name: "Keratin smoothing treatment",
      brand: "Sample range",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 7500,
      costPerUnit: 7.50, // ₹7.50 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-8",
      name: "Hair conditioning concentrate",
      brand: "Sample range",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 8200,
      costPerUnit: 8.20, // ₹8.20 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-9",
      name: "Nanoplastia treatment",
      brand: "Sample range",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 9500,
      costPerUnit: 9.50, // ₹9.50 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-10",
      name: "Straightening cream and neutraliser",
      brand: "Sample range",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 3200,
      costPerUnit: 3.20, // ₹3.20 per ml
      wastagePercent: 6,
    },
    {
      id: "prod-11",
      name: "Hair spa cream",
      brand: "Sample range",
      category: "Spa & Treatment",
      packSize: 500,
      unit: "g",
      packCost: 800,
      costPerUnit: 1.60, // ₹1.60 per g
      wastagePercent: 5,
    },
    {
      id: "prod-12",
      name: "Scalp care ampoule",
      brand: "Sample range",
      category: "Spa & Treatment",
      packSize: 6,
      unit: "units",
      packCost: 900,
      costPerUnit: 150, // ₹150 per ampoule
      wastagePercent: 0,
    },
    {
      id: "prod-13",
      name: "Radiance facial kit",
      brand: "Sample range",
      category: "Skin & Facial",
      packSize: 5,
      unit: "units",
      packCost: 1650,
      costPerUnit: 330, // ₹330 per facial single dose
      wastagePercent: 2,
    },
    {
      id: "prod-14",
      name: "Classic facial kit",
      brand: "Sample range",
      category: "Skin & Facial",
      packSize: 6,
      unit: "units",
      packCost: 1350,
      costPerUnit: 225, // ₹225 per facial
      wastagePercent: 2,
    },
    {
      id: "prod-15",
      name: "D-Tan cream",
      brand: "Sample range",
      category: "Skin & Facial",
      packSize: 500,
      unit: "g",
      packCost: 850,
      costPerUnit: 1.70, // ₹1.70 per g
      wastagePercent: 5,
    },
    {
      id: "prod-16",
      name: "Hard wax beads",
      brand: "Sample range",
      category: "Waxing",
      packSize: 500,
      unit: "g",
      packCost: 650,
      costPerUnit: 1.30, // ₹1.30 per g
      wastagePercent: 5,
    },
    {
      id: "prod-17",
      name: "Liposoluble wax",
      brand: "Sample range",
      category: "Waxing",
      packSize: 800,
      unit: "g",
      packCost: 750,
      costPerUnit: 0.94, // ₹0.94 per g
      wastagePercent: 5,
    },
    {
      id: "prod-18",
      name: "Cream wax",
      brand: "Sample range",
      category: "Waxing",
      packSize: 800,
      unit: "g",
      packCost: 350,
      costPerUnit: 0.44, // ₹0.44 per g
      wastagePercent: 5,
    },
    {
      id: "prod-19",
      name: "Threading cotton portions",
      brand: "Sample range",
      category: "Threading",
      packSize: 100,
      unit: "units",
      packCost: 150,
      costPerUnit: 1.50, // ₹1.50 per usage
      wastagePercent: 0,
    },
    {
      id: "prod-20",
      name: "Single-use hygiene kit",
      brand: "Sample range",
      category: "Disposables",
      packSize: 100,
      unit: "units",
      packCost: 1200,
      costPerUnit: 12.00, // ₹12 per service
      wastagePercent: 0,
    },
  ],

  // Starter services from the original rate card
  services: STARTER_SERVICES,

  // ── Daily Business Hub (operations layer) ──
  // Empty by default; filled as the salon records real bills, clients & bookings.
  // Kept in the same localStorage + JSON backup + cloud payload as pricing data.
  sales: [],
  clients: [],
  appointments: [],

  // ── Sprint 2: Grow & Team layer ──
  // Example plans use the same eligibility rules as checkout.
  membershipPlans: [
    { id: "mem-gold", name: "Gold membership", price: 2000, discountPercent: 15, validityDays: 180, description: "15% off services for 180 days." },
    { id: "mem-silver", name: "Silver membership", price: 999, discountPercent: 10, validityDays: 90, description: "10% off services for 90 days." },
  ],
  clientMemberships: [],
  giftCards: [],
  coupons: [
    { id: "cpn-welcome10", code: "WELCOME10", percent: 10, minBill: 500, active: true, description: "10% off a service subtotal of ₹500 or more." },
    { id: "cpn-festive15", code: "FESTIVE15", percent: 15, minBill: 1500, active: true, description: "15% off a service subtotal of ₹1,500 or more." },
  ],
  attendance: [],
  payouts: [],
  purchases: [],
  packagePlans: [
    { id: "pack-glow5000", name: "Prepaid service credit", price: 5000, value: 6000, validityDays: 180, description: "Pay ₹5,000 for ₹6,000 of service credit. Valid for 180 days." },
  ],
  clientPackages: [],
  // Fraud-proofing + GST: sequential invoice counter and append-only register log.
  invoiceSeq: 0,
  activityLog: [],
};
