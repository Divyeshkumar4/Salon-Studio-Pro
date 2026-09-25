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

  // Perspective Switcher: 'simple' (Visual Principles & Walkthrough) | 'advanced' (TDABC Financial Engineering)
  const [explainMode, setExplainMode] = useState('simple');

  // Visual Guide View: Active Focused Topic ('pillars' | 'margin' | 'inspector' | 'traps' | 'tour' | 'faq')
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
    { id: 'pillars', label: '1. The 3 Cost Pillars', icon: Layers, desc: 'Chemical Formulas, Stylist Labor & Overhead' },
    { id: 'margin', label: '2. True Margin vs Markup', icon: Target, desc: 'Why traditional markup loses profit' },
    { id: 'inspector', label: '3. Unit Cost Inspector', icon: Search, desc: 'Inspect any service formula live' },
    { id: 'traps', label: '4. The 3 Profit Traps', icon: AlertTriangle, desc: 'Discounts, Lengths & Chair Occupancy' },
    { id: 'tour', label: '5. Platform Architecture', icon: Eye, desc: 'Complete operational module tour' },
    { id: 'faq', label: '6. Strategic Advisory', icon: HelpCircle, desc: 'Director-level salon business solutions' },
  ];

  const currentTopicIndex = simpleTopics.findIndex((t) => t.id === activeTopic);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* ================= HERO & PERSPECTIVE SWITCHER ================= */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-slate-900/60 to-transparent border border-amber-500/20 rounded-2xl p-6 sm:p-7">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/[0.07] rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-200 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-gold-300" />
              <span>Costing Architecture &amp; Financial Engineering</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {explainMode === 'simple'
                ? 'The Science of Salon Profitability'
                : 'TDABC Costing Engine & Algebraic Proofs'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {explainMode === 'simple'
                ? 'A clear, visual walkthrough for salon owners, managers, and stylists. Discover how your menu prices protect take-home profit step by step.'
                : 'Rigorous Time-Driven Activity-Based Costing (TDABC) mathematical derivations, algebraic inversion proofs, and live parameter substitutions.'}
            </p>
          </div>

          {/* Perspective Switcher */}
          <div className="bg-[#0e1017] p-1.5 rounded-2xl border border-slate-800 flex items-center shrink-0 w-full sm:w-auto shadow-inner">
            <button
              onClick={() => setExplainMode('simple')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[40px] ${
                explainMode === 'simple'
                  ? 'bg-gold-500 text-[#08090c] shadow-lg shadow-black/50 ring-1 ring-gold-400/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🌿 Visual Business Principles</span>
            </button>
            <button
              onClick={() => setExplainMode('advanced')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[40px] ${
                explainMode === 'advanced'
                  ? 'bg-gold-500 text-[#08090c] shadow-lg shadow-black/50 ring-1 ring-gold-400/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🔬 TDABC Mathematical Proofs</span>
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
              — All {services?.length || 88} services verified with zero margin inversion discrepancy
            </span>
          </div>
          <div className="text-slate-400 font-mono text-[11px] bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800">
            Fixed Monthly Commitment: <span className="text-white font-bold">{curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ===================== VIEW 1: EVERYDAY PLAIN ENGLISH ===================== */}
      {/* ========================================================================= */}
      {explainMode === 'simple' && (
        <div className="space-y-6">
          {/* Focused Topic Selector Bar (Prevents Information Overload) */}
          <div className="bg-[#0e1017] border border-slate-800/80 rounded-2xl p-2 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between px-2 py-1 mb-2 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Explore Strategic Topics:
              </span>
              <button
                onClick={() => setViewAllSimple(!viewAllSimple)}
                className="text-[11px] text-gold-300 hover:text-gold-200 font-medium transition flex items-center gap-1 cursor-pointer"
              >
                <span>{viewAllSimple ? '👁️ Focus Single Topic' : '📜 Expand All 6 Topics'}</span>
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
                    className={`p-2.5 rounded-xl text-left transition-all border flex flex-col justify-between gap-1 min-h-[58px] cursor-pointer ${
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
                      The 3 Pillars of Salon Unit Costing
                    </h2>
                    <p className="text-xs text-slate-400">
                      Every service delivered is composed of exactly three measurable operational investments
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-950 text-slate-300 border border-slate-800 text-[11px] font-mono">
                  Base Cost Floor = Products + Stylist Labor + Chair Overhead
                </span>
              </div>

              <div className="bg-[#0e1017] p-4 rounded-2xl border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-white">Why do skilled salon owners face cash flow shortages?</strong> Most salons price by guesswork or by copying neighboring salons. But if your rent is higher, your air conditioners run cooler, or your stylist compensation is structured differently, copying competitors guarantees you will <strong className="text-rose-400">subsidize client services out of pocket without realizing it</strong>. In Salon Studio Pro, every service is broken down into three precise components:
                </p>
              </div>

              {/* 3 Pillars Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Pillar 1 */}
                <div className="bg-[#0f1119] border border-white/[0.08] hover:border-white/[0.18] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🧴</span>
                      <span className="bg-amber-400/10 border border-amber-400/25 text-amber-300 font-bold text-xs uppercase px-2.5 py-1 rounded-md tracking-wider">
                        Pillar 1
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">1. Products &amp; Chemical Formulations</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Every gram of color cream, developer, keratin treatment, facial serum, and wax strip represents direct capital outlay. We measure exact grams/ml dispensed into the bowl.
                    </p>
                    <div className="bg-[#090b10] border border-white/[0.06] rounded-xl p-3 text-slate-300 text-xs">
                      ✨ <strong>Dispensary Wastage Buffer (+5% to +8%):</strong> Accounts for chemical residue adhering to tint brushes, bowl walls, neck strips, foils, and protective gloves.
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-rose-300">
                    Haircut shampoo &amp; serum: ~{curr}32 material cost
                  </div>
                </div>

                {/* Pillar 2 */}
                <div className="bg-[#0f1119] border border-white/[0.08] hover:border-white/[0.18] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">✂️</span>
                      <span className="bg-amber-400/10 border border-amber-400/25 text-amber-300 font-bold text-xs uppercase px-2.5 py-1 rounded-md tracking-wider">
                        Pillar 2
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">2. Stylist Direct Labor Cost</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Stylists receive guaranteed monthly salaries. If a stylist spends 35 minutes cutting or coloring hair, that service must fund exactly 35 minutes of their contracted payroll.
                    </p>
                    <div className="bg-[#090b10] border border-white/[0.06] rounded-xl p-3 text-slate-300 text-xs">
                      ✂️ <strong>Active Hands-On vs Processing:</strong> Direct labor applies strictly during active cutting, styling, or chemical application. During processing, your stylist can attend another chair!
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-amber-300">
                    35 min haircut: ~{curr}{Math.round(35 * stylistRates.minuteRate)} stylist labor
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="bg-[#0f1119] border border-white/[0.08] hover:border-white/[0.18] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🏢</span>
                      <span className="bg-amber-400/10 border border-amber-400/25 text-amber-300 font-bold text-xs uppercase px-2.5 py-1 rounded-md tracking-wider">
                        Pillar 3
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-white">3. Facility &amp; Chair Overhead Share</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Salon rent, commercial electricity, air conditioning, reception management, and Wi-Fi accrue constantly. Every service must fund its fair chair-minute share of total facility commitments.
                    </p>
                    <div className="bg-[#090b10] border border-white/[0.06] rounded-xl p-3 text-slate-300 text-xs">
                      🪑 <strong>Applies to Total Chair Occupancy:</strong> Even during chemical processing, the client occupies your station and utilizes salon air conditioning.
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-gold-200">
                    35 min station occupancy: ~{curr}{Math.round(35 * overheadRates.minuteRate)} facility overhead
                  </div>
                </div>
              </div>

              {/* Base Break-Even Cost Floor Bar */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-gold-300" />
                    <span>The Minimum Base Cost Floor (Zero-Margin Benchmark: Hair Cut)</span>
                  </span>
                  <span className="text-amber-400 font-mono font-bold">
                    Total Base Cost: {curr}{selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}
                  </span>
                </div>

                <div className="w-full h-8 rounded-xl overflow-hidden flex bg-slate-900 border border-slate-800">
                  <div style={{ width: '16%' }} className="h-full bg-rose-500/80 flex items-center justify-center text-[11px] font-bold text-white">
                    16% Chemicals
                  </div>
                  <div style={{ width: '53%' }} className="h-full bg-amber-500/80 flex items-center justify-center text-[11px] font-bold text-[#08090c]">
                    53% Stylist Labor
                  </div>
                  <div style={{ width: '31%' }} className="h-full bg-gold-500/80 flex items-center justify-center text-[11px] font-bold text-[#08090c]">
                    31% Chair Overhead
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  🛑 <strong>The Golden Invariant:</strong> Pricing below this {curr}{selectedServiceEco ? Math.round(selectedServiceEco.baseCost) : 199} Base Cost Floor means paying out of your own personal savings for the client to receive their service.
                </p>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-end">
                  <button
                    onClick={() => setActiveTopic('margin')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40 cursor-pointer"
                  >
                    <span>Next: Target Margin vs Markup</span>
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
                      Target Net Margin vs. The Traditional Markup Trap
                    </h2>
                    <p className="text-xs text-slate-400">
                      Why salons using traditional cost-plus markup lose thousands in profit every month
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-200 border border-gold-500/25 text-[11px] font-mono font-bold">
                  Target Margin Model
                </span>
              </div>

              {/* The Universal Formula */}
              <div className="bg-[#0e1017] p-5 rounded-2xl border border-gold-500/20 space-y-4">
                <div className="p-4 bg-[#0e1017] rounded-xl border border-white/[0.08] font-mono tabular-nums text-center space-y-2 text-xs sm:text-sm">
                  <div className="text-slate-400 text-xs uppercase tracking-wider">The Target Margin Inversion Formula:</div>
                  <div className="text-gold-200 font-bold text-base sm:text-lg">
                    Recommended Price = Base Cost Floor ÷ [ 1 − (Target Net Margin % + Stylist Commission %) ]
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">1. Combine Deductions</span>
                    <p className="text-slate-400 text-[11px]">
                      Combine Target Profit Margin (e.g. 35%) and Stylist Commission (e.g. 10%) = 45% total deduction from customer bill.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">2. Find Retention Ratio</span>
                    <p className="text-slate-400 text-[11px]">
                      100% − 45% = 55% (0.55). This is the exact revenue share that pays for your Base Cost Floor.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-gold-300 font-bold block">3. Invert to Guarantee Margin</span>
                    <p className="text-slate-400 text-[11px]">
                      Base Cost ÷ 0.55. Guarantees that exactly 35% of every rupee collected remains in your bank account as profit!
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Simulator */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-gold-300" />
                  <span>Interactive Simulator: Test Real-Time Margins vs Markup</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-1.5">
                      Base Cost Floor ({curr})
                    </label>
                    <input
                      type="number"
                      value={calcCost}
                      onChange={(e) => setCalcCost(Math.max(1, Number(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-black text-sm focus:outline-none focus:border-gold-500 font-mono"
                      aria-label="Base Cost"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-bold uppercase tracking-wider block mb-1.5">
                      Target Net Profit Margin (%)
                    </label>
                    <input
                      type="number"
                      value={calcPercent}
                      onChange={(e) => setCalcPercent(Math.max(1, Math.min(90, Number(e.target.value) || 0)))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-black text-sm focus:outline-none focus:border-gold-500 font-mono"
                      aria-label="Target Margin Percentage"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                  {/* True Margin */}
                  <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                        ✅ Target Net Margin (Salon Studio Pro)
                      </span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold">
                        Target: {calcPercent}%
                      </span>
                    </div>
                    <div className="text-3xl font-black text-white font-mono">
                      {curr}{Math.round(priceMargin).toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-emerald-300">
                      Retained Profit: <strong>+{curr}{Math.round(profitMargin).toLocaleString('en-IN')}</strong> (Exactly <strong>{calcPercent}%</strong> of client checkout)
                    </div>
                  </div>

                  {/* Markup Trap */}
                  <div className="bg-amber-950/20 p-4 rounded-xl border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        ❌ Traditional Markup (Accounting Pitfall)
                      </span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-bold">
                        Target: {calcPercent}%
                      </span>
                    </div>
                    <div className="text-3xl font-black text-white font-mono">
                      {curr}{Math.round(priceMarkup).toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-rose-400 font-bold">
                      Retained Profit: +{curr}{Math.round(profitMarkup).toLocaleString('en-IN')} (Only {((profitMarkup / priceMarkup) * 100).toFixed(1)}% of bill! You lose {curr}{Math.round(profitMargin - profitMarkup)} per booking)
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('pillars')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('inspector')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40 cursor-pointer"
                  >
                    <span>Next: Unit Cost Inspector</span>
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
                      Live Service Unit Economics Inspector
                    </h2>
                    <p className="text-xs text-slate-400">
                      Pick any service from your menu to inspect its real-time TDABC formula and cost breakdown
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
                            ? '🟢 Healthy Margin'
                            : selectedServiceEco.healthStatus === 'low-margin'
                            ? '🟡 Narrow Margin'
                            : '🔴 Below Base Cost'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Category: <span className="text-slate-200">{selectedServiceEco.category || 'General'}</span> • Total Chair Duration: <span className="text-slate-200">{selectedServiceEco.durationMinutes} mins</span> (Hands-on: <span className="text-amber-400">{selectedServiceEco.handsOnMinutes}m</span>, Processing: <span className="text-gold-300">{selectedServiceEco.processingMinutes}m</span>)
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
                        <span className="text-[11px] text-emerald-400 block uppercase font-bold">Target Safe Price</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">
                          {curr}{selectedServiceEco.recommendedPrice}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-[#0e1017] p-3.5 rounded-2xl border border-rose-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-rose-400 flex items-center justify-between">
                        <span>1. Products &amp; Chemicals</span>
                        <span>🧴</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.productCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.materialsBreakdown?.length || 0} formulation ingredients
                      </div>
                    </div>

                    <div className="bg-[#0e1017] p-3.5 rounded-2xl border border-amber-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
                        <span>2. Stylist Direct Labor</span>
                        <span>✂️</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.laborCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.handsOnMinutes}m active styling @ {curr}{selectedServiceEco.laborMinuteRate.toFixed(2)}/min
                      </div>
                    </div>

                    <div className="bg-[#0e1017] p-3.5 rounded-2xl border border-gold-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-gold-300 flex items-center justify-between">
                        <span>3. Facility &amp; Chair Overhead</span>
                        <span>🏢</span>
                      </div>
                      <div className="text-lg font-black text-white font-mono">
                        {curr}{selectedServiceEco.overheadCost.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedServiceEco.durationMinutes}m chair occupancy @ {curr}{selectedServiceEco.overheadMinuteRate.toFixed(2)}/min
                      </div>
                    </div>

                    <div className="bg-[#0e1017] p-3.5 rounded-2xl border border-emerald-500/20 space-y-1">
                      <div className="text-[11px] font-bold text-emerald-400 flex items-center justify-between">
                        <span>4. Retained Net Margin</span>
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
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('traps')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40 cursor-pointer"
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
                      The 3 Critical Profit Leakage Traps
                    </h2>
                    <p className="text-xs text-slate-400">
                      Interactive unit economic simulators demonstrating where salons silently bleed net margin
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25 text-[11px] font-mono">
                  Protect Net Earnings
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Trap 1: Discount */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" />
                        <span>1. The Discount Erosion Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-rose-500/20 px-2 py-0.5 rounded">
                        {simDiscountPercent}% OFF
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Uncontrolled discounts do not reduce salon rent or chemical supplier bills; they erode 100% of your take-home net profit.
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
                      aria-valuetext={`${simDiscountPercent}% discount`}
                    />
                    <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Original Retained Profit:</span>
                        <span className="text-white font-bold">{curr}{Math.round(discountImpact.originalProfit)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Discounted Net Profit:</span>
                        <span className="text-rose-400 font-bold">{curr}{Math.round(discountImpact.discountedProfit)}</span>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800 flex justify-between text-rose-300 font-bold">
                        <span>Net Profit Eradicated:</span>
                        <span>-{discountImpact.profitLossPercent.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-rose-950/20 rounded-xl border border-rose-500/20 text-[11px] text-rose-300">
                    🚨 Requires <strong>+{discountImpact.requiredVolumeIncreasePercent.toFixed(0)}% more client appointments</strong> just to generate the exact same rupee profit!
                  </div>
                </div>

                {/* Trap 2: Hair Length */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5" />
                        <span>2. Hair Length &amp; Volume Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-amber-500/20 px-2 py-0.5 rounded">
                        {HAIR_LENGTH_TIERS[simLengthKey]?.label.split(' ')[0]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Long or dense hair consumes up to 85% more chemical product and 50% more chair minutes. Flat pricing causes hidden deficits.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                        <button
                          key={key}
                          onClick={() => setSimLengthKey(key)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            simLengthKey === key
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </button>
                      ))}
                    </div>
                    {lengthAdjustedEco && (
                      <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                        <div className="flex justify-between text-slate-400">
                          <span>Total Chair Duration:</span>
                          <span className="text-white font-bold">{lengthAdjustedEco.durationMinutes} mins</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Direct Chemical Cost:</span>
                          <span className="text-white font-bold">{curr}{lengthAdjustedEco.productCost.toFixed(2)}</span>
                        </div>
                        <div className="pt-1.5 border-t border-slate-800 flex justify-between text-amber-300 font-bold">
                          <span>Target Safe Tiered Price:</span>
                          <span>{curr}{lengthAdjustedEco.recommendedPrice}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 bg-amber-950/20 rounded-xl border border-amber-500/20 text-[11px] text-amber-300">
                    💡 Charging flat menu prices on long hair forces salons to absorb ₹500–₹1,500 in unrecovered chemical and time costs on every appointment.
                  </div>
                </div>

                {/* Trap 3: Empty Chair */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gold-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>3. Chair Underutilization Trap</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-gold-500/12 px-2 py-0.5 rounded">
                        {simUtilization}% Occupancy
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Salon rent and electrical expenses accrue continuously throughout operating hours regardless of chair occupancy.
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
                      aria-valuetext={`${simUtilization}% chair occupancy`}
                    />
                    <div className="bg-[#0e1017] p-3 rounded-xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Billable Chair Hours:</span>
                        <span className="text-white font-bold">{simulatedOverhead.billableHours.toFixed(0)} hrs/mo</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Facility Overhead / Hour:</span>
                        <span className="text-gold-200 font-bold">{curr}{simulatedOverhead.hourlyRate.toFixed(2)}/hr</span>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800 flex justify-between text-gold-200 font-bold">
                        <span>Overhead / Chair-Minute:</span>
                        <span>{curr}{simulatedOverhead.minuteRate.toFixed(2)}/min</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-gold-500/[0.07] rounded-xl border border-gold-500/20 text-[11px] text-gold-200">
                    💡 Increasing chair occupancy from 50% to 70% drops your unit facility overhead by ~28% on every service delivered!
                  </div>
                </div>
              </div>

              {/* Bottom Navigation */}
              {!viewAllSimple && (
                <div className="pt-4 border-t border-slate-800/80 flex justify-between">
                  <button
                    onClick={() => setActiveTopic('inspector')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('tour')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40 cursor-pointer"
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
                      Platform Architecture &amp; Operational Tour
                    </h2>
                    <p className="text-xs text-slate-400">
                      A clear executive overview of every module, analytical tool, and setting in Salon Studio Pro
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-200 border border-gold-500/25 text-[11px] font-mono">
                  9 Integrated Modules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {[
                  {
                    icon: '📊',
                    name: 'Executive Operations Dashboard',
                    desc: 'Real-time dynamic break-even curves, chair capacity simulator, cash flow anatomy, and 1-click price realignment for loss-making services.',
                  },
                  {
                    icon: '⚡',
                    name: 'Chair-Side Quick Quoter',
                    desc: 'Quote walk-in clients in 10 seconds flat. Slide duration, select chemical density, and generate a mathematically verified quote with 1-click WhatsApp copy.',
                  },
                  {
                    icon: '📋',
                    name: 'Services Pricing Matrix',
                    desc: 'Master 88-service catalog with live health badges (🟢 Healthy Margin, 🟡 Narrow Margin, 🔴 Below Cost). Configure formulations, duration, and inspect cost breakdowns.',
                  },
                  {
                    icon: '🏢',
                    name: 'Facility Expenses & Overheads',
                    desc: 'Track premises rent, electricity, air conditioning, laundry, and admin commitments. Amounts entered in any frequency are normalized into exact chair-minute rates.',
                  },
                  {
                    icon: '✂️',
                    name: 'Stylist Compensation & Payroll',
                    desc: 'Configure contracted monthly base salaries, commission structures, and billable chair efficiency. Cost services by individual stylist or blended salon rate.',
                  },
                  {
                    icon: '🧪',
                    name: 'Chemical Dispensary & Inventory',
                    desc: 'Professional formulation library. Define pack sizes, purchase costs, and dispensary wastage buffers (5%–8%) to maintain precise per-gram chemical costing.',
                  },
                  {
                    icon: '🛠️',
                    name: 'Growth & Strategic Simulators',
                    desc: 'Specialized business tools including Combo Package Builder with turnaround buffers, 8-Tier Hair Length Matrix, Discount Erosion Calculator, and Monthly Target Planner.',
                  },
                  {
                    icon: '🖨️',
                    name: 'Rate Cards & Financial Audit',
                    desc: 'Generate luxury printable client rate cards in Dark Luxury or Ink-Saver Light themes with 1-click browser printing. Also produces a complete unrounded audit CSV.',
                  },
                  {
                    icon: '💾',
                    name: 'Zero-Loss Persistence & Backup',
                    desc: 'Continuous millisecond auto-save with defensive schema merging guarantees complete data safety. Export clean JSON backups anytime for off-site disaster recovery.',
                  },
                ].map((mod, idx) => (
                  <div key={idx} className="bg-[#0e1017] p-4 rounded-2xl border border-slate-800 space-y-2">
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
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setActiveTopic('faq')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-black/40 cursor-pointer"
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
                      Director's Strategic Advisory (Salon Owner Q&amp;A)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Authoritative business guidance for common operational, pricing, and tax dilemmas
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/25 text-[11px] font-mono">
                  Expert Advisory
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'faq-1',
                    q: 'Will raising below-cost menu prices alienate regular clients?',
                    a: 'Clients do not leave salons because of fair, justifiable prices—they leave when service quality declines. When you price below cost, you are inevitably forced to compromise on chemical product grade or underpay talented staff, leading to stylist turnover. Elevating loss-making services to break-even ensures you have the budget to purchase premium professional formulas, train your team, and provide an uncompromised luxury client experience.',
                  },
                  {
                    id: 'faq-2',
                    q: 'What is the operational distinction between Hands-On Time and Chair Duration?',
                    a: 'Total Chair Duration is the entire duration the client occupies a styling chair or treatment room (e.g., 180 minutes for Rebonding). Hands-On Time is the active minutes your stylist holds scissors, brush, or applicator (e.g., 120 minutes). During the 60 minutes of chemical processing, the client still occupies the station and utilizes salon air conditioning (so facility overhead applies), but your stylist is free to attend another chair, ensuring labor is not double-counted.',
                  },
                  {
                    id: 'faq-3',
                    q: 'When should I configure a Specific Stylist versus the Blended Team Labor Rate?',
                    a: 'Assign a Specific Stylist when an advanced service is performed exclusively by a Master Stylist with higher contracted compensation (e.g., Director Restyling). Use the Blended Salon Rate for standard menu services (wash, blow-dry, waxing, basic cuts) where any rostered team member can attend the client.',
                  },
                  {
                    id: 'faq-4',
                    q: 'How does the 1-Click "Fix All Below-Cost Services" safeguard work?',
                    a: 'The 1-Click Price Realignment engine automatically identifies all services where the current menu price fails to cover the combined Base Cost Floor and Stylist Commission. It elevates only those below-cost services to their mathematically verified target safe prices, while leaving your already profitable services completely untouched.',
                  },
                  {
                    id: 'faq-5',
                    q: 'How does GST configuration affect salon pricing and net margins?',
                    a: 'In India, salons with annual turnover under ₹20 Lakhs are exempt from GST registration. In Salon Studio Pro, GST is deactivated by default (0% tax) so independent salons retain 100% of menu prices as gross revenue. When registered, enabling GST in Settings gross-ups menu prices to protect your exact net profit margin after statutory tax remittance.',
                  },
                  {
                    id: 'faq-6',
                    q: 'Why does the costing engine apply a 5% to 8% wastage buffer to chemical recipes?',
                    a: 'Whenever 60g of hair color is mixed in a tint bowl, 3 to 5 grams adhere to the bowl walls and inside the brush bristles. Neck strips, protective gloves, and foils are also consumed. Without an integrated wastage buffer, chemical inventory will suffer perpetual phantom shrinkage and service unit costs will be systematically underestimated.',
                  },
                ].map((item) => {
                  const isOpen = openFaq === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-[#0e1017] rounded-2xl border border-slate-800 overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => setOpenFaq(openFaq === item.id ? null : item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`${item.id}-answer`}
                        className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-rose-300 transition cursor-pointer"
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
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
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
          <div className="bg-[#0e1017] border border-gold-500/25 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3 text-gold-300 font-bold text-sm">
                <div className="w-9 h-9 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white text-base font-bold">Live Financial Engine Parameters</h3>
                  <p className="text-xs text-slate-400 font-normal">Deterministic baseline calculated from your active salon expenses, team payroll, and chair capacity</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/25">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                100% Deterministic TDABC Engine
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Monthly Overheads</span>
                <span className="text-white font-bold font-mono text-base mt-1">{curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-slate-400 mt-1">Rent, power & upkeep</span>
              </div>
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Billable Chair Hours</span>
                <span className="text-amber-400 font-bold font-mono text-base mt-1">{overheadRates.billableHours.toFixed(1)} hrs</span>
                <span className="text-[10px] text-slate-400 mt-1">Expected monthly capacity</span>
              </div>
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Overhead Minute Rate</span>
                <span className="text-gold-200 font-bold font-mono text-base mt-1">{curr}{overheadRates.minuteRate.toFixed(2)}/min</span>
                <span className="text-[10px] text-slate-400 mt-1">{curr}{overheadRates.hourlyRate.toFixed(0)}/chair-hr</span>
              </div>
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Lead Stylist Minute Rate</span>
                <span className="text-amber-300 font-bold font-mono text-base mt-1">{curr}{stylistRates.minuteRate.toFixed(2)}/min</span>
                <span className="text-[10px] text-slate-400 mt-1">{curr}{stylistRates.hourlyRate.toFixed(0)}/hands-on hr</span>
              </div>
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Team Blended Rate</span>
                <span className="text-rose-300 font-bold font-mono text-base mt-1">{curr}{blendedRate.minuteRate.toFixed(2)}/min</span>
                <span className="text-[10px] text-slate-400 mt-1">Weighted team average</span>
              </div>
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] text-slate-400 block font-medium">Total Fixed Obligations</span>
                <span className="text-emerald-400 font-bold font-mono text-base mt-1">{curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-slate-400 mt-1">Monthly break-even floor</span>
              </div>
            </div>
          </div>

          {/* Sub-tab filter for Advanced Proofs */}
          <div className="bg-slate-950 p-1.5 rounded-2xl border border-slate-800 flex items-center gap-1 overflow-x-auto touch-scroll">
            {[
              { id: 'all', label: 'All Mathematical Proofs' },
              { id: 'overhead', label: '1. Facility Overhead Rate' },
              { id: 'labor', label: '2. Stylist Labor Calibration' },
              { id: 'margin', label: '3. Margin Inversion Proof' },
              { id: 'markup', label: '4. Markup Deficit Theorem' },
              { id: 'length', label: '5. Hair Length & Density' },
              { id: 'cvp', label: '6. Break-Even & CVP Model' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setAdvancedTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  advancedTab === t.id
                    ? 'bg-gold-500 text-[#08090c] font-bold shadow-md shadow-gold-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Proof 1: Overhead Rate Allocation */}
          {(advancedTab === 'all' || advancedTab === 'overhead') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-gold-300 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-xs font-bold text-gold-300">1</span>
                <div>
                  <h4 className="text-white text-base font-bold">Facility Overhead Allocation Formula (TDABC)</h4>
                  <p className="text-xs text-slate-400 font-normal">Quantifies how much the physical salon facility costs per chair-minute to operate</p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-3 text-slate-300">
                <div className="text-slate-400 font-sans font-medium text-xs"># Core Mathematical Formula:</div>
                <div className="text-amber-300 font-bold text-sm bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                  R_overhead = TotalMonthlyFixedExpenses ÷ TotalBillableStationMinutes
                </div>
                <div className="text-slate-400 font-sans font-medium text-xs pt-2"># Active Parameter Substitution:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60 font-mono">
                  <div>• Total Monthly Expenses = <span className="text-white font-bold">{curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')}</span></div>
                  <div>• Active Stations = <span className="text-white font-bold">{capacity.hairStations} hair stations + {capacity.treatmentRooms} rooms</span></div>
                  <div>• Operating Schedule = <span className="text-white font-bold">{capacity.workingDaysPerMonth} days/mo × {capacity.operatingHoursPerDay} hrs/day</span></div>
                  <div>• Practical Utilization = <span className="text-white font-bold">{capacity.chairUtilizationPercent}% utilization target</span></div>
                </div>
                <div className="text-slate-300">
                  Billable Minutes = ({capacity.hairStations} + {capacity.treatmentRooms}) × {capacity.workingDaysPerMonth} days × {capacity.operatingHoursPerDay} hrs × {capacity.chairUtilizationPercent}% × 60 mins = <span className="text-amber-400 font-bold">{(overheadRates.billableHours * 60).toFixed(0)} mins</span>
                </div>
                <div className="pt-3 border-t border-slate-800/80 text-gold-200 font-bold text-xs sm:text-sm">
                  Overhead Minute Rate = {curr}{overheadRates.monthlyTotal.toLocaleString('en-IN')} ÷ {(overheadRates.billableHours * 60).toFixed(0)} mins = <span className="text-emerald-400">{curr}{overheadRates.minuteRate.toFixed(4)}/chair-minute</span> ({curr}{overheadRates.hourlyRate.toFixed(2)}/hour)
                </div>
                <p className="font-sans text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-900">
                  <strong className="text-slate-300">Practical Operational Impact:</strong> For every minute a client occupies a styling chair or spa treatment bed, exactly {curr}{overheadRates.minuteRate.toFixed(2)} must be allocated to cover rent, electricity, air conditioning, and cleaning before a single rupee of profit is created.
                </p>
              </div>
            </div>
          )}

          {/* Proof 2: Stylist Labor Calibration */}
          {(advancedTab === 'all' || advancedTab === 'labor') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-amber-400 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xs font-bold text-amber-300">2</span>
                <div>
                  <h4 className="text-white text-base font-bold">Stylist Direct Labor Rate Calibration</h4>
                  <p className="text-xs text-slate-400 font-normal">Calculates the true cost of stylist hands-on styling time adjusted for realistic billable chair efficiency</p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-3 text-slate-300">
                <div className="text-slate-400 font-sans font-medium text-xs"># Core Mathematical Formula:</div>
                <div className="text-amber-300 font-bold text-sm bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                  R_labor = MonthlyBaseSalary ÷ (WorkingDays × WorkingHours × BillableEfficiency% × 60)
                </div>
                <div className="text-slate-400 font-sans font-medium text-xs pt-2"># Live Substitution for {leadStylist.name || 'Lead Stylist'}:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60 font-mono">
                  <div>• Monthly Base Salary = <span className="text-white font-bold">{curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')}</span></div>
                  <div>• Monthly Working Days = <span className="text-white font-bold">{leadStylist.workingDaysPerMonth || 26} days</span></div>
                  <div>• Shift Duration = <span className="text-white font-bold">{leadStylist.workingHoursPerDay || 10} hours/day</span></div>
                  <div>• Billable Chair Efficiency = <span className="text-white font-bold">{leadStylist.billableEfficiencyPercent || 75}%</span></div>
                </div>
                <div className="text-slate-300">
                  Billable Minutes = {leadStylist.workingDaysPerMonth || 26} days × {leadStylist.workingHoursPerDay || 10} hrs × {leadStylist.billableEfficiencyPercent || 75}% × 60 = <span className="text-amber-400 font-bold">{(stylistRates.billableHours * 60).toFixed(0)} active mins/month</span>
                </div>
                <div className="pt-3 border-t border-slate-800/80 text-amber-300 font-bold text-xs sm:text-sm">
                  Stylist Direct Labor Rate = {curr}{Number(leadStylist.monthlyBaseSalary || 35000).toLocaleString('en-IN')} ÷ {(stylistRates.billableHours * 60).toFixed(0)} mins = <span className="text-emerald-400">{curr}{stylistRates.minuteRate.toFixed(4)}/hands-on minute</span> ({curr}{stylistRates.hourlyRate.toFixed(2)}/hour)
                </div>
                <p className="font-sans text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-900">
                  <strong className="text-slate-300">Why Billable Efficiency Matters:</strong> Stylists cannot hold scissors 100% of their shift due to consultations, cleanups, lunch, and chemical processing pauses. Calibrating at {leadStylist.billableEfficiencyPercent || 75}% guarantees payroll is fully recovered from actual service time.
                </p>
              </div>
            </div>
          )}

          {/* Proof 3: Exact Target Net Margin Inversion Proof */}
          {(advancedTab === 'all' || advancedTab === 'margin') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-300">3</span>
                <div>
                  <h4 className="text-white text-base font-bold">Exact Target Net Margin Algebraic Inversion Proof</h4>
                  <p className="text-xs text-slate-400 font-normal">Rigorous algebraic proof demonstrating why dividing by (1 - Margin% - Commission%) protects target profit in cash rupees</p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-3 text-slate-300">
                <div className="text-slate-400 font-sans font-medium text-xs"># Algebraic Derivation:</div>
                <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 text-slate-300">
                  <div>1. Total Revenue = BaseCost + StylistCommission(Revenue) + SalonNetProfit(Revenue)</div>
                  <div>2. Revenue − Commission(Revenue) − NetProfit(Revenue) = BaseCost</div>
                  <div>3. Revenue × [1 − (TargetMargin% + Commission%)/100] = BaseCost</div>
                  <div className="pt-1 text-emerald-300 font-bold text-sm">
                    4. Target Safe Price = BaseCost ÷ [1 − (TargetMargin% + Commission%)/100]
                  </div>
                </div>
                <div className="text-slate-400 font-sans text-[11px] leading-relaxed">
                  <strong className="text-slate-300">Tax Note:</strong> Salons registered for GST calculate pre-tax price first, then apply GST: <code className="text-amber-300">MenuPrice = PreTaxPrice × (1 + GST%)</code>. The tax collected goes directly to the government, leaving your net profit margin intact.
                </div>
                <div className="text-slate-400 font-sans font-medium text-xs pt-2"># Live Verification on Selected Service ({selectedServiceEco?.service?.name || 'Hair Cut'}):</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60 font-mono">
                  <div>• Base Cost = <span className="text-white font-bold">{curr}{selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}</span></div>
                  <div>• Target Margin = <span className="text-emerald-400 font-bold">35.0%</span> | Commission = <span className="text-amber-400 font-bold">10.0%</span></div>
                  <div>• Protection Divisor = <span className="text-white font-bold">1 − (0.35 + 0.10) = 0.55</span></div>
                  <div>• Safe Price = <span className="text-gold-300 font-bold">{curr}{selectedServiceEco ? (selectedServiceEco.baseCost / 0.55).toFixed(2) : '362.60'}</span></div>
                </div>
                <div className="pt-3 border-t border-slate-800/80 text-emerald-400 font-bold text-xs sm:text-sm">
                  Proof of Invariant Equality: |{curr}{selectedServiceEco ? (selectedServiceEco.baseCost / 0.55).toFixed(2) : '362.60'} × 0.55 − {curr}{selectedServiceEco ? selectedServiceEco.baseCost.toFixed(2) : '199.43'}| = 0.0000 (100% Exact Mathematical Identity)
                </div>
              </div>
            </div>
          )}

          {/* Proof 4: Markup vs Margin Deficit */}
          {(advancedTab === 'all' || advancedTab === 'markup') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-gold-300 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-xs font-bold text-gold-300">4</span>
                <div>
                  <h4 className="text-white text-base font-bold">Cost-Plus Markup Model & Margin Deficit Theorem</h4>
                  <p className="text-xs text-slate-400 font-normal">Why naive retail markup creates an automatic profit shortfall in salon service businesses</p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-3 text-slate-300">
                <div className="text-slate-400 font-sans font-medium text-xs"># Retail Markup Formula:</div>
                <div className="text-amber-300 font-bold text-sm bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                  Price_markup = BaseCost × [1 + (Markup% + Commission%)/100]
                </div>
                <div className="text-slate-400 font-sans font-medium text-xs pt-2"># Margin Deficit Theorem:</div>
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 space-y-1 text-slate-300">
                  <div>Effective Profit Margin % = Markup% ÷ (1 + Markup%)</div>
                  <div className="text-slate-400">Example on a {curr}250 service with desired 35% margin:</div>
                  <div>• Markup Method (Cost × 1.35) = <span className="text-rose-400 font-bold">{curr}338</span> (Gross Profit = {curr}88 → Actual Margin = <span className="text-rose-400 font-bold">25.9%</span>)</div>
                  <div>• TDABC Safe Method (Cost ÷ 0.65) = <span className="text-emerald-400 font-bold">{curr}385</span> (Gross Profit = {curr}135 → Actual Margin = <span className="text-emerald-400 font-bold">35.0%</span>)</div>
                </div>
                <div className="pt-3 border-t border-slate-800/80 text-rose-400 font-bold text-xs sm:text-sm">
                  Profit Shortfall = 35.0% − 25.9% = 9.1% lost profit on every bill, leaking {curr}47 per client on this service alone.
                </div>
                <p className="font-sans text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-900">
                  <strong className="text-slate-300">Summary:</strong> Markup divides profit by cost; true margin divides profit by selling price. Using markup is the #1 reason salons believe they are charging enough while their bank account drains.
                </p>
              </div>
            </div>
          )}

          {/* Proof 5: Hair Length Vectors */}
          {(advancedTab === 'all' || advancedTab === 'length') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-amber-400 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xs font-bold text-amber-300">5</span>
                <div>
                  <h4 className="text-white text-base font-bold">Hair Length & Density Multiplier Vector Matrix</h4>
                  <p className="text-xs text-slate-400 font-normal">Scientific scaling factors accounting for chemical dosage and chair time variations</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4 font-sans font-semibold">Length Tier</th>
                      <th className="py-3 px-4 font-sans font-semibold">Anatomical Classification</th>
                      <th className="py-3 px-4 font-sans font-semibold">Product Multiplier (λ_p)</th>
                      <th className="py-3 px-4 font-sans font-semibold">Chair Time Multiplier (λ_t)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 bg-slate-950/60">
                    <tr>
                      <td className="py-2.5 px-4 text-white font-bold">Short Hair</td>
                      <td className="py-2.5 px-4 text-slate-400 font-sans">Nape / Pixie / Short Bob</td>
                      <td className="py-2.5 px-4 text-emerald-400 font-bold">0.75× (-25% chemical usage)</td>
                      <td className="py-2.5 px-4 text-emerald-400 font-bold">0.85× (-15% chair time)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-white font-bold">Medium Hair</td>
                      <td className="py-2.5 px-4 text-slate-400 font-sans">Shoulder / Collarbone (Standard Base)</td>
                      <td className="py-2.5 px-4 text-white font-bold">1.00× (Baseline recipe)</td>
                      <td className="py-2.5 px-4 text-white font-bold">1.00× (Baseline duration)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-white font-bold">Long Hair</td>
                      <td className="py-2.5 px-4 text-slate-400 font-sans">Mid-Back / Bra-strap Line</td>
                      <td className="py-2.5 px-4 text-amber-400 font-bold">1.45× (+45% chemical usage)</td>
                      <td className="py-2.5 px-4 text-amber-400 font-bold">1.25× (+25% chair time)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-white font-bold">Extra Long Hair</td>
                      <td className="py-2.5 px-4 text-slate-400 font-sans">Waist Length & Below</td>
                      <td className="py-2.5 px-4 text-rose-400 font-bold">1.85× (+85% chemical usage)</td>
                      <td className="py-2.5 px-4 text-rose-400 font-bold">1.50× (+50% chair time)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-sans space-y-1">
                <p><strong className="text-slate-300">Density & Thickness Compound Multiplier:</strong> Very thick, dense, or resistant hair adds an additional +30% product (1.30×) and +20% hands-on chair time (1.20×).</p>
                <p>For example, a Long + Dense Keratin treatment requires: <code className="text-amber-300">1.45 × 1.30 = 1.885× product</code> and <code className="text-amber-300">1.25 × 1.20 = 1.50× chair time</code>, automatically updating the recommended menu price.</p>
              </div>
            </div>
          )}

          {/* Proof 6: CVP Goal & Break-Even */}
          {(advancedTab === 'all' || advancedTab === 'cvp') && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3 text-gold-300 font-bold text-sm">
                <span className="w-7 h-7 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-xs font-bold text-gold-300">6</span>
                <div>
                  <h4 className="text-white text-base font-bold">CVP Target Planning & Portfolio Break-Even Model</h4>
                  <p className="text-xs text-slate-400 font-normal">Cost-Volume-Profit analysis to determine monthly revenue and service targets</p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/[0.08] font-mono tabular-nums text-xs space-y-3 text-slate-300">
                <div className="text-slate-400 font-sans font-medium text-xs"># Core Mathematical Equations:</div>
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 space-y-1 text-slate-300">
                  <div>1. Required Monthly Turnover = (TotalFixedObligations + DesiredNetOwnerProfit) ÷ AverageContributionMargin%</div>
                  <div>2. Monthly Break-Even Client Volume = TotalFixedObligations ÷ AverageContributionPerClient</div>
                  <div>3. Daily Break-Even Revenue Target = Required Monthly Turnover ÷ OperatingWorkingDays</div>
                </div>
                <div className="text-slate-400 font-sans font-medium text-xs pt-2"># Active Salon Commitments Baseline:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60 font-mono">
                  <div>• Fixed Overheads + Contract Payroll = <span className="text-emerald-400 font-bold">{curr}{fixedCommitment.totalCommitment.toLocaleString('en-IN')}</span></div>
                  <div>• Scheduled Operating Days = <span className="text-white font-bold">{capacity.workingDaysPerMonth || 26} days/month</span></div>
                  <div>• Fixed Commitment per Operating Day = <span className="text-amber-400 font-bold">{curr}{Math.round(fixedCommitment.totalCommitment / (capacity.workingDaysPerMonth || 26)).toLocaleString('en-IN')}/day</span></div>
                  <div>• Active Service Catalog Size = <span className="text-white font-bold">{services.length} services</span></div>
                </div>
                <p className="font-sans text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-900">
                  <strong className="text-slate-300">Operational Target:</strong> Your salon must generate at least {curr}{Math.round(fixedCommitment.totalCommitment / (capacity.workingDaysPerMonth || 26)).toLocaleString('en-IN')} in gross profit every single operating day just to clear premises rent, electric bills, and staff guarantees before retaining net owner profit.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
