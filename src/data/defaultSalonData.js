// Default Initial Dataset for Shiv Unisex Salon
// Modeled with industry-standard cost baselines & actual service list from the provided rate card
import { SHIV_OFFICIAL_SERVICES, DEFAULT_PRESET_ID } from './menuPresets.js';

export const defaultSalonData = {
  salonInfo: {
    name: "SHIV UNISEX SALON",
    tagline: "Styled with Passion, Crafted with Care",
    stylistName: "Paresh Sharma (Hair Dresser)",
    phone: "",
    address: "",
    gstin: "",
    currency: "₹",
    gstEnabled: false, // GST is an OPT-IN feature (small salons below ₹20L turnover are exempt)
    taxRatePercent: 0, // When GST feature is active: standard 18% or 5% composition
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
    chairUtilizationPercent: 65, // Industry average salon seat occupancy is 50-70%
  },

  // Monthly Salon Overheads (Fixed & Variable Operating Expenses)
  expenses: [
    { id: "exp-1", name: "Shop / Salon Rent", category: "Premises", amount: 35000, frequency: "monthly", isEssential: true },
    { id: "exp-2", name: "Electricity (AC, Blowdryers, Geysers)", category: "Utilities", amount: 12000, frequency: "monthly", isEssential: true },
    { id: "exp-3", name: "Water Supply / Tanker", category: "Utilities", amount: 1500, frequency: "monthly", isEssential: true },
    { id: "exp-4", name: "Commercial Wi-Fi & Phone Bill", category: "Utilities", amount: 1000, frequency: "monthly", isEssential: true },
    { id: "exp-5", name: "Towel Laundry & Linen Cleaning", category: "Hygiene", amount: 3500, frequency: "monthly", isEssential: true },
    { id: "exp-6", name: "Disposables Bulk (Gloves, Neck Strips, Capes)", category: "Hygiene", amount: 2500, frequency: "monthly", isEssential: true },
    { id: "exp-7", name: "Salon POS / Booking Software & Music", category: "Software & Admin", amount: 1200, frequency: "monthly", isEssential: false },
    { id: "exp-8", name: "Social Media Ads & Local Marketing", category: "Marketing", amount: 3500, frequency: "monthly", isEssential: false },
    { id: "exp-9", name: "Client Hospitality (Tea, Coffee, Water, Biscuits)", category: "Hospitality", amount: 2200, frequency: "monthly", isEssential: false },
    { id: "exp-10", name: "Salon Maintenance, AC Servicing & Scissor Sharpening", category: "Maintenance", amount: 2000, frequency: "monthly", isEssential: true },
    { id: "exp-11", name: "Receptionist / Front Desk Salary", category: "Support Staff", amount: 14000, frequency: "monthly", isEssential: false },
    { id: "exp-12", name: "Salon Helper & Cleaning Boy Salary", category: "Support Staff", amount: 9000, frequency: "monthly", isEssential: true },
    { id: "exp-13", name: "Equipment Depreciation & Contingency Fund", category: "Financial", amount: 3000, frequency: "monthly", isEssential: false },
  ],

  // Staff & Labor Structure
  staff: [
    {
      id: "staff-1",
      name: "Paresh Sharma",
      role: "Master Hair Stylist & Director",
      monthlyBaseSalary: 35000,
      commissionPercent: 10,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 75,
      avatarColor: "rose",
    },
    {
      id: "staff-2",
      name: "Senior Hair Stylist",
      role: "Senior Stylist",
      monthlyBaseSalary: 25000,
      commissionPercent: 8,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 65,
      avatarColor: "amber",
    },
    {
      id: "staff-3",
      name: "Junior Stylist & Colorist",
      role: "Junior Stylist",
      monthlyBaseSalary: 18000,
      commissionPercent: 5,
      workingHoursPerDay: 10,
      workingDaysPerMonth: 26,
      billableEfficiencyPercent: 60,
      avatarColor: "blue",
    },
    {
      id: "staff-4",
      name: "Skin & Beauty Specialist",
      role: "Esthetician / Beautician",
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
      name: "Professional Clarifying/Cleansing Shampoo",
      brand: "L'Oréal / Matrix",
      category: "Hair Care",
      packSize: 5000,
      unit: "ml",
      packCost: 2200,
      costPerUnit: 0.44, // ₹0.44 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-2",
      name: "Intense Repair Hair Conditioner / Mask",
      brand: "L'Oréal / Schwarzkopf",
      category: "Hair Care",
      packSize: 1000,
      unit: "ml",
      packCost: 1450,
      costPerUnit: 1.45, // ₹1.45 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-3",
      name: "Heat Protectant & Shine Hair Serum",
      brand: "Streax / Matrix",
      category: "Styling",
      packSize: 100,
      unit: "ml",
      packCost: 650,
      costPerUnit: 6.50, // ₹6.50 per ml
      wastagePercent: 3,
    },
    {
      id: "prod-4",
      name: "Professional Hair Color Tube (Major Shade)",
      brand: "L'Oréal Majirel / Matrix SoColor",
      category: "Hair Color",
      packSize: 60,
      unit: "g",
      packCost: 320,
      costPerUnit: 5.33, // ₹5.33 per gram
      wastagePercent: 8,
    },
    {
      id: "prod-5",
      name: "Developer Oxidant (20/30/40 Vol)",
      brand: "L'Oréal Oxydant",
      category: "Hair Color",
      packSize: 1000,
      unit: "ml",
      packCost: 380,
      costPerUnit: 0.38, // ₹0.38 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-6",
      name: "Blonde Bleaching / Lightener Powder",
      brand: "Schwarzkopf Igora",
      category: "Hair Color",
      packSize: 500,
      unit: "g",
      packCost: 950,
      costPerUnit: 1.90, // ₹1.90 per gram
      wastagePercent: 8,
    },
    {
      id: "prod-7",
      name: "Keratin Treatment Smoothing Formula",
      brand: "Global Keratin / Amazon Series",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 7500,
      costPerUnit: 7.50, // ₹7.50 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-8",
      name: "Hair Botox Intense Restructuring Solution",
      brand: "Cadiveu / Nutree",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 8200,
      costPerUnit: 8.20, // ₹8.20 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-9",
      name: "Nano Plastia Straightening Complex",
      brand: "Floractive",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 9500,
      costPerUnit: 9.50, // ₹9.50 per ml
      wastagePercent: 5,
    },
    {
      id: "prod-10",
      name: "Permanent Straightening / Rebonding Kit (Cream + Neutralizer)",
      brand: "Matrix Opti.Straight / L'Oréal X-Tenso",
      category: "Chemical Treatment",
      packSize: 1000,
      unit: "ml",
      packCost: 3200,
      costPerUnit: 3.20, // ₹3.20 per ml
      wastagePercent: 6,
    },
    {
      id: "prod-11",
      name: "Hair Spa Nourishing Cream Bath",
      brand: "L'Oréal Hair Spa",
      category: "Spa & Treatment",
      packSize: 500,
      unit: "g",
      packCost: 800,
      costPerUnit: 1.60, // ₹1.60 per g
      wastagePercent: 5,
    },
    {
      id: "prod-12",
      name: "Anti-Dandruff / Scalp Purifying Concentrate Ampoule",
      brand: "L'Oréal Scalp Advanced",
      category: "Spa & Treatment",
      packSize: 6,
      unit: "units",
      packCost: 900,
      costPerUnit: 150, // ₹150 per ampoule
      wastagePercent: 0,
    },
    {
      id: "prod-13",
      name: "O3+ Professional Facial Kit",
      brand: "O3+ Professional",
      category: "Skin & Facial",
      packSize: 5,
      unit: "units",
      packCost: 1650,
      costPerUnit: 330, // ₹330 per facial single dose
      wastagePercent: 2,
    },
    {
      id: "prod-14",
      name: "Lotus Herbals Professional Facial Kit",
      brand: "Lotus Professional",
      category: "Skin & Facial",
      packSize: 6,
      unit: "units",
      packCost: 1350,
      costPerUnit: 225, // ₹225 per facial
      wastagePercent: 2,
    },
    {
      id: "prod-15",
      name: "D-Tan Tan Removal Cream Pack",
      brand: "Sara / Raaga D-Tan",
      category: "Skin & Facial",
      packSize: 500,
      unit: "g",
      packCost: 850,
      costPerUnit: 1.70, // ₹1.70 per g
      wastagePercent: 5,
    },
    {
      id: "prod-16",
      name: "Brazilian Hard Peel-off Wax",
      brand: "Rica / Sleek",
      category: "Waxing",
      packSize: 500,
      unit: "g",
      packCost: 650,
      costPerUnit: 1.30, // ₹1.30 per g
      wastagePercent: 5,
    },
    {
      id: "prod-17",
      name: "Lipo / White Chocolate Wax Cartridge",
      brand: "Rica Liposoluble",
      category: "Waxing",
      packSize: 800,
      unit: "g",
      packCost: 750,
      costPerUnit: 0.94, // ₹0.94 per g
      wastagePercent: 5,
    },
    {
      id: "prod-18",
      name: "Normal Honey / Cream Wax Tin",
      brand: "Sleek / Ayur",
      category: "Waxing",
      packSize: 800,
      unit: "g",
      packCost: 350,
      costPerUnit: 0.44, // ₹0.44 per g
      wastagePercent: 5,
    },
    {
      id: "prod-19",
      name: "Organic Threading Cotton Spool",
      brand: "Griffin / Vardhman",
      category: "Threading",
      packSize: 100,
      unit: "units",
      packCost: 150,
      costPerUnit: 1.50, // ₹1.50 per usage
      wastagePercent: 0,
    },
    {
      id: "prod-20",
      name: "Hygiene Disposables Kit (Gloves, Cap, Neck Strip, Ear Guard, Spatula)",
      brand: "Standard Salon Pack",
      category: "Disposables",
      packSize: 100,
      unit: "units",
      packCost: 1200,
      costPerUnit: 12.00, // ₹12 per service
      wastagePercent: 0,
    },
  ],

  // Official Verified Menu for Shiv Unisex Salon (Recreated from Rate Card PDF)
  services: SHIV_OFFICIAL_SERVICES,

  // ── Daily Business Hub (operations layer) ──
  // Empty by default; filled as the salon records real bills, clients & bookings.
  // Kept in the same localStorage + JSON backup + cloud payload as pricing data.
  sales: [],
  clients: [],
  appointments: [],

  // ── Sprint 2: Grow & Team layer ──
  // Pre-seeded so the value is visible on first open; fully editable/deletable.
  membershipPlans: [
    { id: "mem-gold", name: "Gold Member", price: 2000, discountPercent: 15, validityDays: 180, description: "15% off all services for 6 months. Best for regulars." },
    { id: "mem-silver", name: "Silver Member", price: 999, discountPercent: 10, validityDays: 90, description: "10% off all services for 3 months." },
  ],
  clientMemberships: [],
  giftCards: [],
  coupons: [
    { id: "cpn-welcome10", code: "WELCOME10", percent: 10, minBill: 500, active: true, description: "First-visit offer to convert walk-ins." },
    { id: "cpn-festive15", code: "FESTIVE15", percent: 15, minBill: 1500, active: true, description: "Festive upsell: works on combos above Rs.1500." },
  ],
  attendance: [],
  payouts: [],
  purchases: [],
  packagePlans: [
    { id: "pack-glow5000", name: "Glow Wallet 5000", price: 5000, value: 6000, validityDays: 180, description: "Pay Rs.5000, get Rs.6000 service value. Locked to buyer." },
  ],
  clientPackages: [],
  // Fraud-proofing + GST: sequential invoice counter and append-only register log.
  invoiceSeq: 0,
  activityLog: [],
};
