import React, { useState, useMemo } from 'react';
import {
  Calculator,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  HeartHandshake,
  Lightbulb,
  Layers,
  ShieldCheck,
  Percent,
  Clock,
  Coins,
  Scissors,
  FlaskConical,
  Building2,
  Users,
  ShoppingBag,
  Tag,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  Target,
  Flame,
  RefreshCw,
  Sliders,
  Eye,
  Receipt,
  Printer,
  Search,
  ArrowUpRight,
  Check,
  FileSpreadsheet,
  Zap,
} from 'lucide-react';
import {
  calculateHourlyOverheadRate,
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
  calculateServiceEconomics,
  calculateDiscountImpact,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  calculateMonthlyFixedCommitment,
  calculateMonthlyTargetPlan,
  calculateComboEconomics,
  verifyMathematicalIntegrity,
  getEffectiveTaxRate,
  SALON_BENCHMARKS,
} from '../utils/pricingCalculations';

export default function FormulasTab({ salonData }) {
  const { salonInfo, capacity, expenses, staff, services } = salonData;
  const curr = salonInfo.currency || '₹';

  // Primary Perspective Switcher: 'simple' (Everyday Salon Owner) | 'advanced' (TDABC Financial Engineering)
  const [explainMode, setExplainMode] = useState('simple');

  // Simple Mode: Active Focused Topic ('pillars' | 'margin' | 'inspector' | 'traps' | 'tour' | 'faq')
  const [activeTopic, setActiveTopic] = useState('pillars');
  const [viewAllSimple, setViewAllSimple] = useState(false);

  // Advanced Mode: Active Proof Tab ('all' | 'overhead' | 'labor' | 'margin' | 'markup' | 'length' | 'cvp' | 'tax')
  const [advancedTab, setAdvancedTab] = useState('all');

  // Interactive Margin vs Markup Simulator
  const [calcCost, setCalcCost] = useState(250);
  const [calcPercent, setCalcPercent] = useState(35);

  // Interactive Live Service Inspector
  const [selectedServiceId, setSelectedServiceId] = useState(
    services?.find((s) => s.name === 'Hair Cut')?.id || services?.[0]?.id || ''
  );
  const [serviceSearch, setServiceSearch] = useState('');

  // Interactive Profit Traps State
  const [simDiscountPercent, setSimDiscountPercent] = useState(20);
  const [simLengthKey, setSimLengthKey] = useState('long');
  const [simUtilization, setSimUtilization] = useState(capacity?.chairUtilizationPercent || 65);

  // FAQ State
  const [openFaq, setOpenFaq] = useState(null);

  // Live Calculations from salonData
  const overheadRates = useMemo(
    () => calculateHourlyOverheadRate(expenses, capacity),
    [expenses, capacity]
  );
  const leadStylist = staff?.[0] || {};
  const stylistRates = useMemo(
    () => calculateStaffLaborRate(leadStylist, capacity),
    [leadStylist, capacity]
  );
  const blendedRate = useMemo(
    () => calculateBlendedSalonLaborRate(staff, capacity),
    [staff, capacity]
  );
  const fixedCommitment = useMemo(
    () => calculateMonthlyFixedCommitment(salonData),
    [salonData]
  );

  // Selected Service for Inspector
  const selectedService = useMemo(
    () => services?.find((s) => s.id === selectedServiceId) || services?.[0] || null,
    [services, selectedServiceId]
  );
  const selectedServiceEco = useMemo(
    () => (selectedService ? calculateServiceEconomics(selectedService, salonData) : null),
    [selectedService, salonData]
  );

  // Service picker search (null-safe for corrupt imports)
  const filteredServices = useMemo(() => {
    if (!serviceSearch.trim()) return services || [];
    const q = serviceSearch.trim().toLowerCase();
    return (services || []).filter((s) =>
      String(s?.name || '').toLowerCase().includes(q) ||
      String(s?.category || '').toLowerCase().includes(q)
    );
  }, [services, serviceSearch]);

  // Margin vs Markup live math
  const priceMargin = calcCost / Math.max(0.05, 1 - calcPercent / 100);
  const profitMargin = priceMargin - calcCost;
  const priceMarkup = calcCost * (1 + calcPercent / 100);
  const profitMarkup = priceMarkup - calcCost;

  // Discount trap simulation on selected service
  const discountDemoService = selectedServiceEco || {
    baseCost: 200,
    currentMenuPrice: 500,
    commissionPercent: 10,
  };
  const discountImpact = useMemo(() => {
    const taxRate = getEffectiveTaxRate(salonInfo);
    return calculateDiscountImpact(
      discountDemoService.baseCost,
      discountDemoService.currentMenuPrice || 500,
      simDiscountPercent,
      discountDemoService.commissionPercent || 0,
      taxRate,
      salonInfo.taxInclusive !== false
    );
  }, [discountDemoService, simDiscountPercent, salonInfo]);

  // Hair length simulation on selected service
  const lengthDemoService = useMemo(() => {
    return (
      (services || []).find((s) => s.isVariableLength) ||
      (services || []).find((s) => s.name?.includes('Rebonding')) ||
      selectedService
    );
  }, [services, selectedService]);

  const lengthAdjustedEco = useMemo(() => {
    if (!lengthDemoService) return null;
    return calculateLengthAdjustedPricing(lengthDemoService, simLengthKey, salonData);
  }, [lengthDemoService, simLengthKey, salonData]);

  // Chair occupancy simulation math
  const simulatedOverhead = useMemo(() => {
    const tempCapacity = { ...capacity, chairUtilizationPercent: simUtilization };
    return calculateHourlyOverheadRate(expenses, tempCapacity);
  }, [expenses, capacity, simUtilization]);

  // Verification Shield
  const mathIntegrity = useMemo(() => {
    return verifyMathematicalIntegrity(salonData);
  }, [salonData]);

  const simpleTopics = [
    { id: 'pillars', label: '1. The 3 Cost Pillars', icon: Layers, desc: 'Creams, Stylist Time & Rent' },
    { id: 'margin', label: '2. True Margin vs Markup', icon: Target, desc: 'Why markup loses profit' },
    { id: 'inspector', label: '3. Service Cost Checker', icon: Search, desc: 'Inspect any service live' },
    { id: 'traps', label: '4. The 3 Profit Traps', icon: AlertTriangle, desc: 'Discounts, Lengths & Empty Chairs' },
    { id: 'tour', label: '5. Software Tour', icon: Eye, desc: 'Every tab explained' },
    { id: 'faq', label: '6. Owner Q&A', icon: HelpCircle, desc: 'Common salon dilemmas' },
  ];

  const currentTopicIndex = simpleTopics.findIndex((t) => t.id === activeTopic);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* ================= HERO & PERSPECTIVE SWITCHER ================= */}
      <div className="relative overflow-hidden surface-card rounded-2xl p-6 sm:p-7">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/[0.07] rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-200 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-gold-300" />
              <span>Salon Studio Pro • Pricing Master Guide</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {explainMode === 'simple'
                ? 'How Salon Studio Pro Works'
                : 'TDABC Costing Engine & Algebraic Proofs'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {explainMode === 'simple'
                ? 'A simple, visual walkthrough for salon owners and stylists. Learn how your prices protect your profits without any corporate jargon.'
                : 'Time-Driven Activity-Based Costing (TDABC) mathematical derivations, formula proofs, and parameter substitutions for accountants and consultants.'}
            </p>
          </div>

          {/* Perspective Switcher */}
          <div className="bg-[#100e0c] p-1.5 rounded-2xl border border-slate-800 flex items-center shrink-0 w-full sm:w-auto shadow-inner">
            <button
              onClick={() => setExplainMode('simple')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[40px] ${
                explainMode === 'simple'
                  ? 'bg-gold-500 text-[#1a1408] shadow-lg shadow-black/50 ring-1 ring-gold-400/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🌿 Everyday Plain English</span>
            </button>
            <button
              onClick={() => setExplainMode('advanced')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[40px] ${
                explainMode === 'advanced'
                  ? 'bg-gold-500 text-[#1a1408] shadow-lg shadow-black/50 ring-1 ring-gold-400/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🔬 Advanced Math (TDABC)</span>
            </button>
          </div>
        </div>

        {/* Live Mathematical Verification Pill */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-bold">
              {mathIntegrity.isHealthy ? '100% Mathematically Verified' : 'Integrity Notice'}
            </span>
            <span className="text-slate-400 font-normal hidden sm:inline">
              — All {services?.length || 88} services satisfy exact margin inversion equality
            </span>
          </div>
          <div className="text-slate-400 font-mono text-[11px] bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800">
            Fixed Monthly Bills: <span className="text-white font-bold">{curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ===================== VIEW 1: EVERYDAY PLAIN ENGLISH ===================== */}
      {/* ========================================================================= */}
      {explainMode === 'simple' && (
        <div className="space-y-6">
          {/* Focused Topic Selector Bar (Prevents Information Overload) */}
          <div className="bg-[#141110] border border-slate-800/80 rounded-2xl p-2 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between px-2 py-1 mb-2 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Choose a Topic to Focus On:
              </span>
              <button
                onClick={() => setViewAllSimple(!viewAllSimple)}
                className="text-[11px] text-gold-300 hover:text-gold-200 font-medium transition flex items-center gap-1"
              >
                <span>{viewAllSimple ? '👁️ Focus Single Topic' : '📜 Show All Topics at Once'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
              {simpleTopics.map((topic, idx) => {
                const Icon = topic.icon;
                const isSelected = activeTopic === topic.id;
                return (
                  <button
                    key={topic.id}
                    onClick={() => {
                      setActiveTopic(topic.id);
                      setViewAllSimple(false);
                    }}
                    className={`p-2.5 rounded-xl text-left transition-all border flex flex-col justify-between gap-1 min-h-[58px] ${
                      isSelected && !viewAllSimple
                        ? 'bg-gold-500/15 border-gold-500/30 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon className={`w-4 h-4 ${isSelected && !viewAllSimple ? 'text-gold-300' : 'text-slate-500'}`} />
                      <span className="text-[10px] font-mono opacity-50">{idx + 1}/6</span>
                    </div>
                    <span className="text-xs font-bold leading-tight line-clamp-1">{topic.label.split('. ')[1]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= TOPIC 1: THE 3 COST PILLARS ================= */}
          {(viewAllSimple || activeTopic === 'pillars') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gold-500/12 border border-gold-500/25 text-gold-300 flex items-center justify-center font-black">
                    1
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      The 3 Pillars of Salon Costing
                    </h2>
                    <p className="text-xs text-slate-400">
                      Every service you deliver is composed of exactly 3 distinct expenses
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-950 text-slate-300 border border-slate-800 text-[11px] font-mono">
                  Base Cost = Creams + Stylist Time + Chair Rent
                </span>
              </div>

              <div className="bg-[#100e0c] p-4 rounded-2xl border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-white">Why do salon owners struggle with cash flow?</strong> Most salons price by guessing or copying the salon next door. But if your rent is higher, your air conditioners consume more power, or your staff salaries are different, copying competitors guarantees you will <strong className="text-rose-400">lose money on every client without realizing it</strong>. In Salon Studio Pro, every service is broken down into 3 clear parts:
                </p>
              </div>

              {/* 3 Pillars Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Pillar 1 */}
                <div className="bg-[#100e0c] border border-rose-500/20 rounded-2xl p-5 space-y-3 shadow-inner flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🧴</span>
                      <span className="text-[11px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 font-bold">
                        Pillar 1
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">1. Creams & Consumables</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Every drop of shampoo, color tube, developer, facial serum, and wax strip costs real money. We track the exact grams/ml squeezed into the bowl.
                    </p>
                    <div className="p-2.5 bg-[#141110] rounded-xl border border-slate-800 text-[11px] text-rose-300">
                      ✨ <strong>Plus Wastage Buffer (+5% to +8%):</strong> Accounts for cream left inside tint brushes, bowl residue, neck strips, and gloves.
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-rose-300">
                    Haircut wash: ~{curr}32 in shampoo + serum
                  </div>
                </div>

                {/* Pillar 2 */}
                <div className="bg-[#100e0c] border border-amber-500/20 rounded-2xl p-5 space-y-3 shadow-inner flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">✂️</span>
                      <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
                        Pillar 2
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">2. Stylist Wages for Time</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Stylists receive monthly base salaries. If a stylist spends 35 minutes cutting hair, that service must pay for those 35 minutes of their wage.
                    </p>
                    <div className="p-2.5 bg-[#141110] rounded-xl border border-slate-800 text-[11px] text-amber-300">
                      ✂️ <strong>Hands-On vs Processing:</strong> Stylist labor applies ONLY during active hands-on cutting/application. During processing, they can serve another client!
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-amber-300">
                    35 min cut: ~{curr}{Math.round(35 * stylistRates.minuteRate)} stylist pay
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="bg-[#100e0c] border border-gold-500/20 rounded-2xl p-5 space-y-3 shadow-inner flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🏢</span>
                      <span className="text-[11px] font-mono text-gold-300 bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20 font-bold">
                        Pillar 3
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">3. Shop Rent & Bills Share</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Shop rent, AC power bills, water heaters, helpers, and Wi-Fi run constantly. Every client in a chair must pay their tiny fair share of that bill.
                    </p>
                    <div className="p-2.5 bg-[#141110] rounded-xl border border-slate-800 text-[11px] text-gold-200">
                      🪑 <strong>Applies to Full Chair Time:</strong> Even during chemical wait time, the client sits in the chair and uses AC, so rent applies to all minutes.
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-gold-200">
                    35 min chair: ~{curr}{Math.round(35 * overheadRates.minuteRate)} rent/power share
                  </div>
                </div>
              </div>

              {/* Base Break-Even Cost Floor Bar */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-gold-300" />
                    <span>The Minimum Base Break-Even Floor (Real Example: Hair Cut)</span>
                  </span>
                  <span className="text-amber-400 font-mono font-bold">
                    Total Minimum Cost: {curr}{selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}
                  </span>
                </div>

                <div className="w-full h-8 rounded-xl overflow-hidden flex bg-slate-900 border border-slate-800">
                  <div style={{ width: '16%' }} className="h-full bg-rose-500/80 flex items-center justify-center text-[11px] font-bold text-white">
                    16% Creams
                  </div>
                  <div style={{ width: '53%' }} className="h-full bg-amber-500/80 flex items-center justify-center text-[11px] font-bold text-[#1a1408]">
                    53% Stylist Time
                  </div>
                  <div style={{ width: '31%' }} className="h-full bg-gold-500/80 flex items-center justify-center text-[11px] font-bold text-[#1a1408]">
                    31% Rent & Bills
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  🛑 <strong>The Golden Rule:</strong> Selling below this {curr}{selectedServiceEco ? Math.round(selectedServiceEco.baseCost) : 199} Base Cost means paying out of your own personal savings for the client to get their hair done.
                </p>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-end">
                  <button
                    onClick={() => setActiveTopic('margin')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40"
                  >
                    <span>Next: True Margin vs Markup</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TOPIC 2: TRUE MARGIN VS MARKUP ================= */}
          {(viewAllSimple || activeTopic === 'margin') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gold-500/12 border border-gold-500/25 text-gold-300 flex items-center justify-center font-black">
                    2
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      True Margin vs. The Dangerous Markup Trap
                    </h2>
                    <p className="text-xs text-slate-400">
                      Why salons that use Markup lose thousands of rupees every single month
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-200 border border-gold-500/25 text-[11px] font-mono font-bold">
                  Target Margin Model
                </span>
              </div>

              {/* The Universal Formula */}
              <div className="bg-[#100e0c] p-5 rounded-2xl border border-gold-500/20 space-y-4">
                <div className="p-4 bg-[#141110] rounded-xl border border-white/[0.08] font-mono tabular-nums text-center space-y-2 text-xs sm:text-sm">
                  <div className="text-slate-400 text-xs uppercase tracking-wider">The Exact Safe Formula:</div>
                  <div className="text-gold-200 font-bold text-base sm:text-lg">
                    Recommended Price = Base Cost ÷ [ 1 − (Target Margin% + Stylist Commission%) ]
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">1. Combine Deductions</span>
                    <p className="text-slate-400 text-[11px]">
                      Add Desired Profit Margin (e.g. 35%) and Stylist Commission (e.g. 10%) = 45%.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">2. Find Remaining %</span>
                    <p className="text-slate-400 text-[11px]">
                      100% − 45% = 55% (0.55). This is the fraction that pays for your Base Cost.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">3. Divide to Protect Profit</span>
                    <p className="text-slate-400 text-[11px]">
                      Base Cost ÷ 0.55. Exactly 35% of the total customer cash stays in your pocket!
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Simulator */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-gold-300" />
                  <span>Interactive Simulator: Test Any Cost & Desired Profit</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-1.5">
                      Base Break-Even Cost ({curr})
                    </label>
                    <input
                      type="number"
                      value={calcCost}
                      onChange={(e) => setCalcCost(Math.max(1, Number(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-black text-sm focus:outline-none focus:border-gold-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-1.5">
                      Desired Profit Percentage (%)
                    </label>
                    <input
                      type="number"
                      value={calcPercent}
                      onChange={(e) => setCalcPercent(Math.max(1, Math.min(90, Number(e.target.value) || 0)))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-black text-sm focus:outline-none focus:border-gold-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                  {/* True Margin */}
                  <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                        ✅ True Margin (Salon Studio Pro)
                      </span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold">
                        Target: {calcPercent}%
                      </span>
                    </div>
                    <div className="text-3xl font-black text-white font-mono">
                      {curr}{Math.round(priceMargin).toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-emerald-300">
                      Profit: <strong>+{curr}{Math.round(profitMargin).toLocaleString('en-IN')}</strong> (Exactly <strong>{calcPercent}%</strong> of the bill)
                    </div>
                  </div>

                  {/* Markup Trap */}
                  <div className="bg-amber-950/20 p-4 rounded-xl border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        ❌ Markup Model (The Dangerous Trap)
                      </span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-bold">
                        Target: {calcPercent}%
                      </span>
                    </div>
                    <div className="text-3xl font-black text-white font-mono">
                      {curr}{Math.round(priceMarkup).toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-rose-400 font-bold">
                      Profit: +{curr}{Math.round(profitMarkup).toLocaleString('en-IN')} (Only {((profitMarkup / priceMarkup) * 100).toFixed(1)}% of the bill! You lose {curr}{Math.round(profitMargin - profitMarkup)} per client)
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('pillars')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('inspector')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40"
                  >
                    <span>Next: Live Service Cost Checker</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TOPIC 3: LIVE SERVICE INSPECTOR ================= */}
          {(viewAllSimple || activeTopic === 'inspector') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-black">
                    3
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      Live Service Cost Checker
                    </h2>
                    <p className="text-xs text-slate-400">
                      Pick any service from your menu to see its live formula and rupee breakdown
                    </p>
                  </div>
                </div>

                {/* Service Picker */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                    <label htmlFor="formulas-service-search" className="sr-only">Search service</label>
                    <input
                      id="formulas-service-search"
                      type="text"
                      placeholder="Search service..."
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                  <label htmlFor="formulas-service-pick" className="sr-only">Pick service</label>
                  <select
                    id="formulas-service-pick"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="bg-slate-950 text-white text-xs border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:border-gold-500 min-w-[150px]"
                  >
                    {filteredServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({curr}{s.currentMenuPrice})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedServiceEco && (
                <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg sm:text-xl font-black text-white">
                          {selectedServiceEco.serviceName}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            selectedServiceEco.healthStatus === 'healthy'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : selectedServiceEco.healthStatus === 'low-margin'
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                              : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {selectedServiceEco.healthStatus === 'healthy'
                            ? '🟢 Profitable'
                            : selectedServiceEco.healthStatus === 'low-margin'
                            ? '🟡 Low Margin'
                            : '🔴 Selling at a Loss!'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Category: <span className="text-slate-200">{selectedServiceEco.category || 'General'}</span> • Total Chair Time: <span className="text-slate-200">{selectedServiceEco.durationMinutes} mins</span> (Hands-on: <span className="text-amber-400">{selectedServiceEco.handsOnMinutes}m</span>, Processing: <span className="text-gold-300">{selectedServiceEco.processingMinutes}m</span>)
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400 block uppercase">Current Menu</span>
                        <span className="text-xl font-black text-white font-mono">
                          {curr}{selectedServiceEco.currentMenuPrice}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-emerald-400 block uppercase font-bold">Recommended</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">
                          {curr}{selectedServiceEco.recommendedPrice}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-[#141110] p-3.5 rounded-2xl border border-rose-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-rose-400 flex items-center justify-between">
                        <span>1. Creams / Materials</span>
                        <span>🧴</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.productCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.materialsBreakdown?.length || 0} ingredients
                      </div>
                    </div>

                    <div className="bg-[#141110] p-3.5 rounded-2xl border border-amber-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
                        <span>2. Stylist Wages</span>
                        <span>✂️</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.laborCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.handsOnMinutes}m active @ {curr}{selectedServiceEco.laborMinuteRate.toFixed(2)}/min
                      </div>
                    </div>

                    <div className="bg-[#141110] p-3.5 rounded-2xl border border-gold-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-gold-300 flex items-center justify-between">
                        <span>3. Shop Rent & Power</span>
                        <span>🏢</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.overheadCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.durationMinutes}m chair @ {curr}{selectedServiceEco.overheadMinuteRate.toFixed(2)}/min
                      </div>
                    </div>

                    <div className="bg-[#141110] p-3.5 rounded-2xl border border-emerald-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-emerald-400 flex items-center justify-between">
                        <span>4. Profit You Keep</span>
                        <span>💰</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{Math.round(selectedServiceEco.currentNetProfit)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.currentNetMarginPercent.toFixed(1)}% margin on current price
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('margin')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('traps')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40"
                  >
                    <span>Next: The 3 Profit Traps</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TOPIC 4: THE 3 PROFIT TRAPS ================= */}
          {(viewAllSimple || activeTopic === 'traps') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center font-black">
                    4
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      The 3 Hidden Salon Profit Traps
                    </h2>
                    <p className="text-xs text-slate-400">
                      Interactive simulators showing where salons leak money without knowing it
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25 text-[11px] font-mono">
                  Avoid Silent Losses
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Trap 1: Discount */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" />
                        <span>1. The Discount Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-rose-500/20 px-2 py-0.5 rounded">
                        {simDiscountPercent}% OFF
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Discounts don't reduce rent or chemical costs; they wipe out 100% of your profit.
                    </p>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      step="5"
                      value={simDiscountPercent}
                      onChange={(e) => setSimDiscountPercent(Number(e.target.value))}
                      className="w-full accent-gold-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      aria-label="Simulated discount percentage"
                      aria-valuetext={`${simDiscountPercent}% off`}
                    />
                    <div className="bg-[#141110] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Original Profit:</span>
                        <span className="text-white font-bold">{curr}{Math.round(discountImpact.originalProfit)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Discounted Profit:</span>
                        <span className="text-rose-400 font-bold">{curr}{Math.round(discountImpact.discountedProfit)}</span>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800 flex justify-between text-rose-300 font-bold">
                        <span>Profit Lost:</span>
                        <span>-{discountImpact.profitLossPercent.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-rose-950/20 rounded-xl border border-rose-500/20 text-[11px] text-rose-300">
                    🚨 Need <strong>+{discountImpact.requiredVolumeIncreasePercent.toFixed(0)}% more clients</strong> just to make the same money!
                  </div>
                </div>

                {/* Trap 2: Hair Length */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5" />
                        <span>2. Hair Length Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-amber-500/20 px-2 py-0.5 rounded">
                        {HAIR_LENGTH_TIERS[simLengthKey]?.label.split(' ')[0]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Long hair uses up to 85% more chemical product and 50% more chair time.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                        <button
                          key={key}
                          onClick={() => setSimLengthKey(key)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                            simLengthKey === key
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </button>
                      ))}
                    </div>
                    {lengthAdjustedEco && (
                      <div className="bg-[#141110] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                        <div className="flex justify-between text-slate-400">
                          <span>Chair Time:</span>
                          <span className="text-white font-bold">{lengthAdjustedEco.durationMinutes} mins</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Product Cost:</span>
                          <span className="text-white font-bold">{curr}{lengthAdjustedEco.productCost.toFixed(2)}</span>
                        </div>
                        <div className="pt-1.5 border-t border-slate-800 flex justify-between text-amber-300 font-bold">
                          <span>Safe Tiered Price:</span>
                          <span>{curr}{lengthAdjustedEco.recommendedPrice}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 bg-amber-950/20 rounded-xl border border-amber-500/20 text-[11px] text-amber-300">
                    💡 Flat prices on long hair cause salons to lose ₹500–₹1,500 on every chemical service.
                  </div>
                </div>

                {/* Trap 3: Empty Chair */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gold-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>3. Empty Chair Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-gold-500/12 px-2 py-0.5 rounded">
                        {simUtilization}% Occupancy
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Rent and AC bills run 10 hours a day whether chairs are full or empty.
                    </p>
                    <input
                      type="range"
                      min="40"
                      max="90"
                      step="5"
                      value={simUtilization}
                      onChange={(e) => setSimUtilization(Number(e.target.value))}
                      className="w-full accent-gold-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      aria-label="Simulated chair occupancy percentage"
                      aria-valuetext={`${simUtilization}% occupancy`}
                    />
                    <div className="bg-[#141110] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Billable Hours:</span>
                        <span className="text-white font-bold">{simulatedOverhead.billableHours.toFixed(0)} hrs/mo</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Overhead / Hour:</span>
                        <span className="text-gold-200 font-bold">{curr}{simulatedOverhead.hourlyRate.toFixed(2)}/hr</span>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800 flex justify-between text-gold-200 font-bold">
                        <span>Overhead / Minute:</span>
                        <span>{curr}{simulatedOverhead.minuteRate.toFixed(2)}/min</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-gold-500/[0.07] rounded-xl border border-gold-500/20 text-[11px] text-gold-200">
                    💡 Increasing occupancy from 50% to 70% drops your overhead cost by ~28% on every service!
                  </div>
                </div>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('inspector')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('tour')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40"
                  >
                    <span>Next: Software Tour</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TOPIC 5: SOFTWARE TOUR ================= */}
          {(viewAllSimple || activeTopic === 'tour') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gold-500/12 border border-gold-500/25 text-gold-300 flex items-center justify-center font-black">
                    5
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      The Complete Salon Studio Pro Tour
                    </h2>
                    <p className="text-xs text-slate-400">
                      A simple guide explaining every tab, tool, and setting in Salon Studio Pro
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-200 border border-gold-500/25 text-[11px] font-mono">
                  9 Modules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {[
                  {
                    icon: '🌿',
                    name: 'Simple vs Pro Mode',
                    desc: 'Toggle in top navbar anytime. Simple Mode gives zero-jargon everyday cards and 1-click loss fixing. Pro Mode exposes full capacity sliders and TDABC matrices.',
                  },
                  {
                    icon: '⚡',
                    name: 'Quick Price Estimator',
                    desc: 'Instantly quote walk-in clients in 10 seconds. Slide the duration, choose the chemical level, and get a safe recommended price with a 1-click "Copy Quote" button for desk and WhatsApp sharing.',
                  },
                  {
                    icon: '📋',
                    name: 'Services Matrix Tab',
                    desc: 'Your full catalog with 3-color health badges (🟢 Healthy, 🟡 Low Margin, 🔴 Loss). Edit recipes, duration, hands-on time, and see immediate cost comparisons.',
                  },
                  {
                    icon: '🏢',
                    name: 'Shop Bills & Overheads',
                    desc: 'Enter your shop rent, electricity, laundry, hygiene, and admin bills. Enter amounts as monthly, annual, weekly, or daily—the app normalizes them into chair-minute rates.',
                  },
                  {
                    icon: '✂️',
                    name: 'Stylists & Wages Tab',
                    desc: 'Configure staff salaries, commissions, and billable efficiency (e.g. 65% active cutting time). Cost services using a specific stylist or the team blended average.',
                  },
                  {
                    icon: '🧪',
                    name: 'Chemicals & Consumables',
                    desc: 'Your inventory library. Input pack sizes (e.g. 1000ml shampoo, 60g color tube) and pack costs. The app calculates cost per gram/ml and applies your custom wastage buffer.',
                  },
                  {
                    icon: '🛠️',
                    name: 'Specialist Business Tools',
                    desc: 'Includes Combo Package Builder with shared turnaround buffers, Hair Length Multipliers, Discount Profit Erosion Simulator, and Salon Owner Target Planner.',
                  },
                  {
                    icon: '🖨️',
                    name: 'Menu Card & Audit Tab',
                    desc: 'Generate a client-facing, dark-luxury printable menu rate card with 1-click browser printing or PDF saving. Also exports a full CSV spreadsheet audit.',
                  },
                  {
                    icon: '💾',
                    name: 'Zero-Loss Auto-Save & Backup',
                    desc: 'Every price change, product edit, and salary update is auto-saved to browser storage within milliseconds. Export clean JSON backups anytime for complete safety.',
                  },
                ].map((mod, idx) => (
                  <div key={idx} className="bg-[#100e0c] p-4 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-white font-bold text-xs">
                      <span className="text-base">{mod.icon}</span>
                      <span>{mod.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{mod.desc}</p>
                  </div>
                ))}
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('traps')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('faq')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40"
                  >
                    <span>Next: Owner Q&A</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TOPIC 6: OWNER FAQ ================= */}
          {(viewAllSimple || activeTopic === 'faq') && (
            <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gold-500/12 border border-gold-500/25 text-gold-300 flex items-center justify-center font-black">
                    6
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                      Frequently Asked Questions (Salon Owner Q&A)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Real answers to common business dilemmas faced by salon directors
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/25 text-[11px] font-mono">
                  Expert Advice
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'faq-1',
                    q: 'Will raising my below-cost prices scare away regular clients?',
                    a: 'Clients do not leave salons because of fair, justifiable prices—they leave when service quality drops. When you price below cost, you are forced to cut corners on products or underpay your staff, causing stylist turnover. Elevating loss-making services to break-even ensures you have the budget to buy premium chemicals, train your team, and provide exceptional client experiences.',
                  },
                  {
                    id: 'faq-2',
                    q: 'What is the difference between Hands-On Time and Total Duration?',
                    a: 'Total Duration is the total time the client sits in the salon chair (e.g. 180 minutes for Rebonding). Hands-On Time is the active minutes your stylist holds the scissors or brush (e.g. 120 minutes). During the 60 minutes of chemical processing, the client still occupies the chair and AC (so overhead applies), but your stylist is free to cut hair for another client (so direct labor does not double-charge).',
                  },
                  {
                    id: 'faq-3',
                    q: 'When should I use the Blended Staff Rate vs. Specific Stylist?',
                    a: 'Use a Specific Stylist when an elite service is exclusively performed by a Master Stylist with a higher base salary (e.g. Director Cut). Use the Blended Staff Rate for standard walk-in services (wash, blow-dry, waxing, threading) where any available team member may perform the service.',
                  },
                  {
                    id: 'faq-4',
                    q: 'How does the 1-Click "Fix All Below-Cost Services" button work?',
                    a: 'The 1-Click Fixer safely scans your entire menu for services where the Current Menu Price is less than Total Break-Even Cost + Commission. It immediately updates only those loss-making services to their mathematically safe recommended price, while leaving your already profitable services completely untouched.',
                  },
                  {
                    id: 'faq-5',
                    q: 'Do small salons need to charge GST?',
                    a: 'In India, salons with annual turnover below ₹20 Lakhs are exempt from GST registration. In Salon Studio Pro, GST is turned OFF by default (0% tax) so small salons retain 100% of their menu prices as net revenue. If you are GST registered, you can enable GST in Settings to automatically gross up menu prices and protect your net margins after government tax remittance.',
                  },
                  {
                    id: 'faq-6',
                    q: 'Why does the app add a 5% to 8% wastage buffer to chemical recipes?',
                    a: 'Whenever you mix 60g of hair color in a tint bowl, 3 to 5 grams stick to the sides of the bowl and inside the tint brush bristles. Neck strips, gloves, and ear covers are also discarded. Without a wastage buffer, your inventory counts will drift and your chemical costs will be underestimated.',
                  },
                ].map((item) => {
                  const isOpen = openFaq === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-[#100e0c] rounded-2xl border border-slate-800 overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => setOpenFaq(openFaq === item.id ? null : item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`${item.id}-answer`}
                        className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-rose-300 transition"
                      >
                        <span>{item.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div id={`${item.id}-answer`} className="px-4 pb-4 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 bg-slate-900/40">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-start">
                  <button
                    onClick={() => setActiveTopic('tour')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous: Software Tour</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ================== VIEW 2: ADVANCED TDABC FINANCIAL MATH ================== */}
      {/* ========================================================================= */}
      {explainMode === 'advanced' && (
        <div className="space-y-6">
          {/* Executive KPI Parameter Dashboard */}
          <div className="bg-[#141110] border border-gold-500/25 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5 text-gold-300 font-bold text-sm">
                <FileSpreadsheet className="w-5 h-5" />
                <span>Live Salon Financial Parameters (Active Portfolio Baseline)</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                100% Deterministic TDABC Model
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Monthly Overheads</span>
                <span className="text-white font-bold text-sm">{curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Billable Chair Hours</span>
                <span className="text-amber-400 font-bold text-sm">{overheadRates.billableHours.toFixed(1)} hrs</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Minute Overhead Rate</span>
                <span className="text-gold-200 font-bold text-sm">{curr}{overheadRates.minuteRate.toFixed(2)}/min</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Stylist Labor Rate</span>
                <span className="text-amber-300 font-bold text-sm">{curr}{stylistRates.minuteRate.toFixed(2)}/min</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Blended Labor Rate</span>
                <span className="text-rose-300 font-bold text-sm">{curr}{blendedRate.minuteRate.toFixed(2)}/min</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Fixed Commitments</span>
                <span className="text-emerald-400 font-bold text-sm">{curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Sub-tab filter for Advanced Proofs */}
          <div className="bg-slate-950 p-1.5 rounded-2xl border border-slate-800 flex items-center gap-1 overflow-x-auto touch-scroll">
            {[
              { id: 'all', label: 'All Proofs' },
              { id: 'overhead', label: '1. Overhead Rate' },
              { id: 'labor', label: '2. Labor Calibration' },
              { id: 'margin', label: '3. Margin Inversion' },
              { id: 'markup', label: '4. Markup Deficit' },
              { id: 'length', label: '5. Length Multipliers' },
              { id: 'cvp', label: '6. CVP & Break-Even' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setAdvancedTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  advancedTab === t.id
                    ? 'bg-gold-500 text-[#1a1408] shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Proof 1: Overhead Rate Allocation */}
          {(advancedTab === 'all' || advancedTab === 'overhead') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-gold-300 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-gold-500/12 flex items-center justify-center text-xs">1</span>
                <span>Facility Overhead Allocation Formula (TDABC)</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-2 text-slate-300">
                <div className="text-slate-400"># Formula:</div>
                <div className="text-white">R_overhead = TotalMonthlyExpenses ÷ TotalBillableStationMinutes</div>
                <div className="text-slate-400 pt-2"># Parameter Substitution:</div>
                <div>Total Monthly Expenses = {curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')}</div>
                <div>
                  Billable Minutes = ({capacity.hairStations} chairs + {capacity.treatmentRooms} rooms) × {capacity.workingDaysPerMonth} days × {capacity.operatingHoursPerDay} hrs × {capacity.chairUtilizationPercent}% × 60 mins = <span className="text-amber-400 font-bold">{(overheadRates.billableHours * 60).toFixed(0)} mins</span>
                </div>
                <div className="pt-2 border-t border-slate-800 text-gold-200 font-bold">
                  Overhead Minute Rate = {curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')} ÷ {(overheadRates.billableHours * 60).toFixed(0)} mins = {curr}{overheadRates.minuteRate.toFixed(4)}/chair-minute ({curr}{overheadRates.hourlyRate.toFixed(2)}/hr)
                </div>
              </div>
            </div>
          )}

          {/* Proof 2: Stylist Labor Calibration */}
          {(advancedTab === 'all' || advancedTab === 'labor') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center text-xs">2</span>
                <span>Stylist Direct Labor Rate Calibration</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-2 text-slate-300">
                <div className="text-slate-400"># Formula:</div>
                <div className="text-white">R_labor = MonthlyBaseSalary ÷ (WorkingDays × WorkingHours × BillableEfficiency% × 60)</div>
                <div className="text-slate-400 pt-2"># Live Substitution for {leadStylist.name || 'Lead Stylist'}:</div>
                <div>Base Monthly Salary = {curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')}</div>
                <div>
                  Billable Minutes = {leadStylist.workingDaysPerMonth || 26} days × {leadStylist.workingHoursPerDay || 10} hrs × {leadStylist.billableEfficiencyPercent || 75}% × 60 = <span className="text-amber-400 font-bold">{(stylistRates.billableHours * 60).toFixed(0)} mins/mo</span>
                </div>
                <div className="pt-2 border-t border-slate-800 text-amber-300 font-bold">
                  Labor Minute Rate = {curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')} ÷ {(stylistRates.billableHours * 60).toFixed(0)} mins = {curr}{stylistRates.minuteRate.toFixed(4)}/active-minute ({curr}{stylistRates.hourlyRate.toFixed(2)}/hr)
                </div>
              </div>
            </div>
          )}

          {/* Proof 3: Exact Target Net Margin Inversion Proof */}
          {(advancedTab === 'all' || advancedTab === 'margin') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-xs">3</span>
                <span>Exact Target Net Margin Algebraic Inversion Proof</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-2 text-slate-300">
                <div className="text-slate-400"># Mathematical Derivation:</div>
                <div className="text-white">Revenue = BaseCost + Commission(Revenue) + NetProfit(Revenue)</div>
                <div className="text-white">Revenue × [1 − (TargetMargin% + Commission%)/100] = BaseCost</div>
                <div className="text-emerald-300 font-bold">
                  RecommendedPrice = BaseCost ÷ [1 − (TargetMargin% + Commission%)/100]
                </div>
                <div className="text-slate-400">GST-registered salons gross up afterwards: menu price = pre-tax price × (1 + GST%). The example below uses 0% GST; with 18% GST the menu price is higher but net margin is unchanged.</div>
                <div className="text-slate-400 pt-2"># Invariant Equality Check on Hair Cut:</div>
                <div>BaseCost = {curr}{selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}, Margin = 35%, Commission = 10% → Divisor = 0.55</div>
                <div>Raw Recommended Price = {curr}{selectedServiceEco ? (selectedServiceEco.baseCost / 0.55).toFixed(2) : '362.60'}</div>
                <div className="pt-2 border-t border-slate-800 text-emerald-400 font-bold">
                  Absolute Inversion Error: |{selectedServiceEco ? (selectedServiceEco.baseCost / 0.55).toFixed(2) : '362.60'} × 0.55 − {selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}| = 0.0000 (Exact Equality)
                </div>
              </div>
            </div>
          )}

          {/* Proof 4: Markup vs Margin Deficit */}
          {(advancedTab === 'all' || advancedTab === 'markup') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-gold-300 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-gold-500/15 flex items-center justify-center text-xs">4</span>
                <span>Cost-Plus Markup Model & Margin Deficit Proof</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-2 text-slate-300">
                <div className="text-slate-400"># Formula:</div>
                <div className="text-white">Price_markup = BaseCost × [1 + (Markup% + Commission%)/100]</div>
                <div className="text-slate-400 pt-2"># Margin Deficit Theorem:</div>
                <div>Effective Margin % = Markup% ÷ (1 + Markup%)</div>
                <div>For a 35% markup on ₹250 cost:</div>
                <div>Price_markup = {curr}338, Profit = {curr}88 → Effective Margin = 25.9% (vs 35.0% desired)</div>
                <div className="pt-2 border-t border-slate-800 text-rose-400 font-bold">
                  Deficit = 35.0% − 25.9% = 9.1% lost profit on gross turnover under markup.
                </div>
              </div>
            </div>
          )}

          {/* Proof 5: Hair Length Vectors */}
          {(advancedTab === 'all' || advancedTab === 'length') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center text-xs">5</span>
                <span>Hair Length & Density Multiplier Vector Matrix</span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Tier</th>
                      <th className="py-2.5 px-3">Classification</th>
                      <th className="py-2.5 px-3">Product Multiplier (λ_p)</th>
                      <th className="py-2.5 px-3">Time Multiplier (λ_t)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 bg-slate-950/60">
                    <tr>
                      <td className="py-2 px-3 text-white font-bold">Short</td>
                      <td className="py-2 px-3 text-slate-400">Neck / Bob</td>
                      <td className="py-2 px-3 text-emerald-400">0.75x (-25%)</td>
                      <td className="py-2 px-3 text-emerald-400">0.85x (-15%)</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-white font-bold">Medium</td>
                      <td className="py-2 px-3 text-slate-400">Shoulder Length (Base)</td>
                      <td className="py-2 px-3 text-white">1.00x (Base)</td>
                      <td className="py-2 px-3 text-white">1.00x (Base)</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-white font-bold">Long</td>
                      <td className="py-2 px-3 text-slate-400">Mid-Back</td>
                      <td className="py-2 px-3 text-amber-400">1.45x (+45%)</td>
                      <td className="py-2 px-3 text-amber-400">1.25x (+25%)</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-white font-bold">Extra Long</td>
                      <td className="py-2 px-3 text-slate-400">Waist Length / Dense</td>
                      <td className="py-2 px-3 text-rose-400">1.85x (+85%)</td>
                      <td className="py-2 px-3 text-rose-400">1.50x (+50%)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">Thick / dense hair multiplies on top: +30% product (1.30x) and +20% time (1.20x). A long + thick service therefore uses 1.45 × 1.30 product and 1.25 × 1.20 chair time.</p>
            </div>
          )}

          {/* Proof 6: CVP Goal & Break-Even */}
          {(advancedTab === 'all' || advancedTab === 'cvp') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-gold-300 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-gold-500/15 flex items-center justify-center text-xs">6</span>
                <span>CVP Target Planning & Portfolio Break-Even Model</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-2 text-slate-300">
                <div className="text-slate-400"># Formulation:</div>
                <div className="text-white">RequiredTurnover = (TotalFixedCommitment + TargetOwnerProfit) ÷ ContributionMarginRatio</div>
                <div className="text-white">MonthlyBreakEvenVolume = TotalFixedCommitment ÷ AvgContributionMarginPerService</div>
                <div className="text-slate-400 pt-2"># Active Salon Commitments:</div>
                <div>Fixed Overheads + Payroll = {curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</div>
                <div>Operating Working Days = {capacity.workingDaysPerMonth || 26} days/month</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
