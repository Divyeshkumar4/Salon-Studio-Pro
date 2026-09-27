import React, { useState, useMemo } from 'react';
import {
  Printer,
  FileSpreadsheet,
  Scissors,
  Download,
  Eye,
  CheckCircle2,
  Sparkles,
  Award,
  Moon,
  Sun,
  LayoutGrid,
  Table as TableIcon,
  Clock,
  Layers,
  Search,
  X,
  AlertOctagon,
  AlertCircle,
  ArrowUpDown,
  Wrench,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Check,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculateLengthAdjustedPricing,
  getServiceLengthTiers,
  HAIR_LENGTH_TIERS,
  isHairVariableService,
  inferServiceGender,
} from '../utils/pricingCalculations';
import { sanitizeCsvCell } from '../utils/security';
import SalonLogo from './SalonLogo';
import SmartPriceApply from './SmartPriceApply';

export default function MenuCardTab({
  salonData,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onApplyThinRecommendedPrices,
}) {
  const { salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'lengthRates' | 'audit'
  const [menuGender, setMenuGender] = useState('all'); // 'all' | 'women' | 'men'
  // Ink-saver white is the print default: dark luxury looks premium on screen
  // but wastes ink and washes out on paper/PDF without background graphics.
  const [printTheme, setPrintTheme] = useState('light'); // 'dark' | 'light'
  const [auditViewType, setAuditViewType] = useState('auto'); // 'auto' | 'cards' | 'table'

  // Owner Audit toolbar state — plain-English filters so owners find
  // losing services in seconds instead of scrolling 89 rows.
  const [auditSearch, setAuditSearch] = useState('');
  const [auditHealth, setAuditHealth] = useState('all'); // 'all' | 'loss' | 'low-margin' | 'healthy'
  const [auditCategory, setAuditCategory] = useState('all');
  const [auditSort, setAuditSort] = useState('loss-first'); // worst-first is the salon-floor priority
  const [showAuditHelp, setShowAuditHelp] = useState(false);

  // Pre-calculate economics + smart suggestion for audit view — one corrupt service must never blank the card.
  const evaluatedServices = useMemo(() => {
    return (services || []).map((s) => {
      try {
        const eco = calculateServiceEconomics(s, salonData);
        let sug = null;
        try {
          sug = calculatePriceSuggestion(s, salonData, eco);
        } catch {
          sug = null;
        }
        return {
          ...s,
          eco,
          sug,
        };
      } catch {
        return {
          ...s,
          eco: {
            healthStatus: 'unknown',
            currentNetProfit: 0,
            currentNetMarginPercent: 0,
            recommendedPrice: Number(s?.currentMenuPrice) || 0,
            priceDifference: 0,
            baseCost: 0,
            productCost: 0,
            laborCost: 0,
            overheadCost: 0,
          },
          sug: null,
        };
      }
    });
  }, [services, salonData]);

  // Hair length variable services for specialized length rate card
  const lengthVariableServices = useMemo(() => {
    return evaluatedServices.filter((s) => isHairVariableService(s));
  }, [evaluatedServices]);

  // Filter services by gender for the customer card
  const customerServices = useMemo(() => {
    if (menuGender === 'all') return evaluatedServices;
    return evaluatedServices.filter((s) => {
      const g = s.gender || inferServiceGender(s);
      return g === menuGender;
    });
  }, [evaluatedServices, menuGender]);

  // Group services by category for the customer card — 'General' fallback matches ServicesTab.
  const groupedCategories = useMemo(() => {
    const groups = {};
    for (const item of customerServices) {
      const cat = item.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [customerServices]);

  // Featured combo packages with client savings for customer card showcase
  const featuredCombos = useMemo(() => {
    return customerServices.filter(
      (s) => s.isCombo || (Number(s.regularPrice) > Number(s.currentMenuPrice))
    );
  }, [customerServices]);

  // ---- Owner Audit: portfolio summary (pure derivations, no math re-implementation) ----
  const auditCategories = useMemo(() => {
    const cats = new Set(evaluatedServices.map((s) => s.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [evaluatedServices]);

  const auditSummary = useMemo(() => {
    const loss = evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss');
    const thin = evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin');
    const healthy = evaluatedServices.filter((s) => s.eco?.healthStatus === 'healthy');
    const totalLossPerBooking = loss.reduce((sum, s) => sum + Math.abs(Math.min(0, s.eco.currentNetProfit)), 0);
    const recoverablePerBooking = [...loss, ...thin].reduce(
      (sum, s) => sum + Math.max(0, s.eco.recommendedNetProfit - s.eco.currentNetProfit),
      0
    );
    return {
      lossCount: loss.length,
      thinCount: thin.length,
      healthyCount: healthy.length,
      totalLossPerBooking,
      recoverablePerBooking,
    };
  }, [evaluatedServices]);

  // ---- Owner Audit: search + filter + sort (worst-first default) ----
  const filteredAuditServices = useMemo(() => {
    const term = (auditSearch || '').trim().toLowerCase();
    const list = evaluatedServices.filter((s) => {
      if (term) {
        const hay = `${s.name || ''} ${(s.category || '')} ${s.description || ''}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (auditCategory !== 'all' && (s.category || 'General') !== auditCategory) return false;
      if (auditHealth !== 'all' && s.eco?.healthStatus !== auditHealth) return false;
      return true;
    });
    const sorted = [...list];
    switch (auditSort) {
      case 'loss-first':
        sorted.sort((a, b) => a.eco.currentNetProfit - b.eco.currentNetProfit);
        break;
      case 'gap-desc':
        sorted.sort((a, b) => b.eco.priceDifference - a.eco.priceDifference);
        break;
      case 'margin-asc':
        sorted.sort((a, b) => a.eco.currentNetMarginPercent - b.eco.currentNetMarginPercent);
        break;
      case 'profit-desc':
        sorted.sort((a, b) => b.eco.currentNetProfit - a.eco.currentNetProfit);
        break;
      case 'name-asc':
        sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      default:
        break;
    }
    return sorted;
  }, [evaluatedServices, auditSearch, auditCategory, auditHealth, auditSort]);

  const resetAuditFilters = () => {
    setAuditSearch('');
    setAuditHealth('all');
    setAuditCategory('all');
    setAuditSort('loss-first');
  };

  const handlePrint = () => {
    const applyTheme = () => {
      if (printTheme === 'light') {
        document.body.classList.add('print-light-theme');
      } else {
        document.body.classList.remove('print-light-theme');
      }
    };
    applyTheme();
    const cleanup = () => {
      document.body.classList.remove('print-light-theme');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // Fallback cleanup if afterprint doesn't fire (dialog cancelled quickly).
    setTimeout(cleanup, 3000);
  };

  const handleExportCSV = () => {
    // Plain-English headers: owners open this CSV in Excel, not accountants.
    const headers = [
      'Category',
      'Service Name',
      'Chair Time (mins)',
      'Products & Chemical Formulas Cost',
      'Stylist Direct Labor Cost',
      'Facility & Chair Overhead Share',
      'Base Cost (Zero-Margin Floor)',
      'Current Menu Price',
      'Target Safe Price (TDABC Benchmark)',
      'Retained Net Margin',
      'Net Margin %',
      'Portfolio Margin Status',
    ];

    // Export exactly what the owner sees — even when filters match zero rows (header-only CSV).
    const exportList = filteredAuditServices;
    const statusLabel = (h) => (h === 'loss' ? 'Below Cost' : h === 'low-margin' ? 'Narrow Margin' : h === 'healthy' ? 'Healthy Target' : 'Audit Required');
    const rows = exportList.map((s) => [
      sanitizeCsvCell(s.category || ''),
      sanitizeCsvCell(s.name || ''),
      sanitizeCsvCell(s.durationMinutes),
      sanitizeCsvCell((Number(s.eco?.productCost) || 0).toFixed(2)),
      sanitizeCsvCell((Number(s.eco?.laborCost) || 0).toFixed(2)),
      sanitizeCsvCell((Number(s.eco?.overheadCost) || 0).toFixed(2)),
      sanitizeCsvCell((Number(s.eco?.totalCurrentCost) || 0).toFixed(2)),
      sanitizeCsvCell(s.currentMenuPrice),
      sanitizeCsvCell(s.eco?.recommendedPrice),
      sanitizeCsvCell((Number(s.eco?.currentNetProfit) || 0).toFixed(2)),
      sanitizeCsvCell((Number(s.eco?.currentNetMarginPercent) || 0).toFixed(1) + '%'),
      sanitizeCsvCell(statusLabel(s.eco?.healthStatus)),
    ]);

    const csvContent = '\uFEFF' + [headers.map(sanitizeCsvCell).join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const safeName = String(salonInfo?.name || 'salon').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 40) || 'salon';
    const dateTag = new Date().toISOString().slice(0, 10);
    const filterTag = `${auditHealth !== 'all' ? auditHealth : 'all'}-${auditCategory !== 'all' ? String(auditCategory).toLowerCase().replace(/[^a-z0-9]+/g, '') : 'all'}`.slice(0, 40);
    link.setAttribute('download', `${safeName}_audit_${dateTag}_${filterTag}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar (Hidden when printing) */}
      <div className="surface-card rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 no-print">
        <div>
          <p className="h-kicker"><span className="h-kicker__index">01</span> Rate Cards &amp; Financial Audit</p>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gold-500/10 border border-gold-500/25 text-gold-300">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Rate Cards &amp; Portfolio Profitability Audit
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Present luxury client-facing rate cards or conduct confidential owner profitability audits with 1-click price realignment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          {/* View Mode Toggle */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner max-w-full overflow-x-auto touch-scroll scrollbar-none">
            <button
              onClick={() => setViewMode('customer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'customer'
                  ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Client Menu Card
            </button>
            <button
              onClick={() => setViewMode('lengthRates')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'lengthRates'
                  ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Hair Length Matrix
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'audit'
                  ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Confidential Margin Audit
            </button>
          </div>

          {/* Client Rate Card Gender Segment Filter */}
          {viewMode === 'customer' && (
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner" title="Filter Rate Card by Client Gender">
              <button
                type="button"
                onClick={() => setMenuGender('all')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                  menuGender === 'all'
                    ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All Menu
              </button>
              <button
                type="button"
                onClick={() => setMenuGender('women')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                  menuGender === 'women'
                    ? 'bg-rose-500 text-white shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-rose-300'
                }`}
              >
                👩 Women
              </button>
              <button
                type="button"
                onClick={() => setMenuGender('men')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                  menuGender === 'men'
                    ? 'bg-blue-600 text-white shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-blue-300'
                }`}
              >
                👨 Men
              </button>
            </div>
          )}

          {/* Print Theme Switcher (Dark vs Light) */}
          {(viewMode === 'customer' || viewMode === 'lengthRates') && (
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner" title="Select PDF print theme">
              <button
                type="button"
                onClick={() => setPrintTheme('dark')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] flex items-center gap-1.5 cursor-pointer ${
                  printTheme === 'dark'
                    ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Dark luxury beauty salon print aesthetic"
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dark Luxury</span>
              </button>
              <button
                type="button"
                onClick={() => setPrintTheme('light')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] flex items-center gap-1.5 cursor-pointer ${
                  printTheme === 'light'
                    ? 'bg-gold-500 text-[#1a1408] shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Ink-saver clean white paper print (Recommended for desktop printers)"
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ink-Saver Light</span>
              </button>
            </div>
          )}

          {/* Export / Print Buttons */}
          {viewMode === 'audit' && (
            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700/80 transition min-h-[44px] active:scale-95 shadow-sm cursor-pointer"
              title="Download portfolio audit as a CSV spreadsheet"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
              <span>Export Audit CSV</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-black/40 transition active:scale-95 min-h-[44px] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#1a1408]" />
            <span>Print / Save PDF Rate Card</span>
          </button>
        </div>
      </div>

      {/* ================= MODE 1: CLIENT MENU CARD (SHIV UNISEX SALON EDITION) ================= */}
      {viewMode === 'customer' && (
        <div className={`rounded-2xl p-5 sm:p-8 md:p-10 border shadow-2xl max-w-4xl mx-auto relative overflow-hidden print-menu-card-container ${
          printTheme === 'light'
            ? 'bg-white text-stone-900 border-stone-200'
            : 'bg-[#141110] text-slate-200 border-white/[0.08]'
        }`}>
          {/* Calm gold vignette - hidden when printing */}
          <div className={`absolute inset-0 pointer-events-none print:hidden ${
            printTheme === 'light'
              ? 'bg-[radial-gradient(ellipse_at_top,rgba(180,120,40,0.06)_0%,transparent_60%)]'
              : 'bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.07)_0%,transparent_60%)]'
          }`} />

          {/* Salon Cover Header */}
          <div className={`text-center pb-7 space-y-2 relative z-10 print:pb-4 print-category-header border-b ${
            printTheme === 'light' ? 'border-stone-200' : 'border-white/[0.07]'
          }`}>
            <div className="mx-auto flex justify-center mb-1">
              <SalonLogo size={56} />
            </div>

            <div className="space-y-1">
              <h1 className={`font-brand text-2xl sm:text-4xl font-bold uppercase print-text-dark ${
                printTheme === 'light' ? 'text-stone-900' : 'text-white'
              }`} style={{ letterSpacing: '0.22em' }}>
                {salonInfo.name || 'SHIV UNISEX SALON'}
              </h1>
              <div className={`text-[11px] sm:text-xs font-semibold uppercase print-text-muted ${
                printTheme === 'light' ? 'text-amber-700' : 'text-amber-300/90'
              }`} style={{ letterSpacing: '0.34em' }}>
                {menuGender === 'women' ? "Women's Luxury Rate Card" : menuGender === 'men' ? "Men's Luxury Rate Card" : "Luxury Rate Card"}
              </div>
            </div>

            <div className={`w-20 h-px mx-auto my-2 ${
              printTheme === 'light'
                ? 'bg-gradient-to-r from-transparent via-amber-600/60 to-transparent'
                : 'bg-gradient-to-r from-transparent via-amber-400/60 to-transparent'
            }`} />

            <p className={`text-xs sm:text-[13px] italic tracking-wide ${
              printTheme === 'light' ? 'text-stone-500' : 'text-slate-400'
            }`}>
              "{salonInfo.tagline || 'Styled with Passion, Crafted with Care.'}"
            </p>
            <p className={`text-[11px] uppercase font-medium print-text-muted ${
              printTheme === 'light' ? 'text-stone-500' : 'text-slate-500'
            }`} style={{ letterSpacing: '0.18em' }}>
              {salonInfo.stylistName || 'Paresh Sharma'} • Master Hair Dresser
            </p>
          </div>

          {/* Featured Value Combos & Package Offers */}
          {featuredCombos.length > 0 && (
            <div className={`mt-6 mb-7 p-4 sm:p-5 rounded-2xl border relative z-10 print-service-item ${
              printTheme === 'light'
                ? 'bg-amber-500/[0.04] border-amber-800/20'
                : 'bg-gold-500/[0.03] border-gold-500/20 shadow-inner'
            }`}>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08] print-border-light">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-amber-500 print:text-amber-700 font-bold text-sm">✨ Value Combos &amp; Special Packages</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 print:border-emerald-700 print:text-emerald-800">
                    Bundle &amp; Save
                  </span>
                </div>
                <span className={`text-[11px] italic ${printTheme === 'light' ? 'text-stone-500' : 'text-slate-400'}`}>
                  Max client savings
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {featuredCombos.slice(0, 3).map((combo) => {
                  const regPrice = Number(combo.regularPrice) || (combo.comboServiceIds?.length ? combo.comboServiceIds.reduce((sum, cid) => {
                    const s = services.find((x) => x.id === cid);
                    return sum + (Number(s?.currentMenuPrice) || 0);
                  }, 0) : 0);
                  const curPrice = Number(combo.currentMenuPrice) || 0;
                  const discountAmt = Math.max(0, regPrice - curPrice);
                  const discountPct = regPrice > 0 ? Math.round((discountAmt / regPrice) * 100) : 0;

                  return (
                    <div
                      key={combo.id}
                      className={`p-3 rounded-xl border flex flex-col justify-between ${
                        printTheme === 'light'
                          ? 'bg-white border-stone-200 shadow-sm'
                          : 'bg-black/30 border-white/[0.06]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className={`text-xs font-bold leading-tight ${printTheme === 'light' ? 'text-stone-900' : 'text-white'}`}>
                            {combo.name}
                          </h4>
                          {discountAmt > 0 && (
                            <span className="shrink-0 text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              SAVE {curr}{discountAmt}
                            </span>
                          )}
                        </div>
                        {combo.description && (
                          <p className={`text-[10px] mt-1 line-clamp-2 ${printTheme === 'light' ? 'text-stone-500' : 'text-slate-400'}`}>
                            {combo.description}
                          </p>
                        )}
                      </div>
                      <div className="pt-2 mt-2 border-t border-white/[0.04] flex items-baseline justify-between">
                        <span className="text-[10px] uppercase font-semibold text-slate-400">Bundle Offer</span>
                        <div className="flex items-baseline gap-1.5 font-mono">
                          {regPrice > curPrice && (
                            <span className={`line-through text-[11px] ${printTheme === 'light' ? 'text-stone-400' : 'text-slate-500'}`}>
                              {curr}{regPrice}
                            </span>
                          )}
                          <span className={`text-sm font-black ${printTheme === 'light' ? 'text-emerald-800' : 'text-emerald-400'}`}>
                            {curr}{curPrice}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Grouped Services Menu Flow */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7 mt-7 relative z-10 print-menu-columns print:mt-4">
            {Object.entries(groupedCategories).map(([category, items]) => (
              <div key={category} className="space-y-2.5 mb-5 print:mb-5 print:break-inside-auto">
                {/* Category Header — single gold accent */}
                <div className={`flex items-center gap-3 pb-2 print-category-header border-b ${
                  printTheme === 'light' ? 'border-amber-700/25' : 'border-amber-400/20'
                }`}>
                  <h3 className={`text-[13px] font-bold uppercase print-text-dark ${
                    printTheme === 'light' ? 'text-amber-800' : 'text-amber-300'
                  }`} style={{ letterSpacing: '0.18em' }}>
                    {category}
                  </h3>
                  <div className={`h-px flex-1 ${
                    printTheme === 'light'
                      ? 'bg-gradient-to-r from-amber-700/25 to-transparent'
                      : 'bg-gradient-to-r from-amber-400/25 to-transparent'
                  }`} />
                </div>

                {/* Items in this Category */}
                <div className="space-y-0">
                  {items.map((service) => {
                    const regPrice = Number(service.regularPrice) || (service.isCombo && service.comboServiceIds?.length ? service.comboServiceIds.reduce((sum, cid) => {
                      const s = services.find((x) => x.id === cid);
                      return sum + (Number(s?.currentMenuPrice) || 0);
                    }, 0) : 0);
                    const currentPrice = Number(service.currentMenuPrice) || 0;
                    const hasDiscount = regPrice > currentPrice;
                    const discountAmt = hasDiscount ? regPrice - currentPrice : 0;
                    const discountPct = hasDiscount && regPrice > 0 ? Math.round((discountAmt / regPrice) * 100) : 0;
                    const tiers = getServiceLengthTiers(service, null, salonData);

                    return (
                      <div
                        key={service.id}
                        className={`flex items-baseline justify-between gap-3 text-[13px] sm:text-sm py-[7px] print-service-item print-border-light border-b ${
                          printTheme === 'light' ? 'border-stone-100' : 'border-white/[0.05]'
                        }`}
                      >
                        <div className="pr-2 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`font-medium print-text-dark ${
                              printTheme === 'light' ? 'text-stone-800' : 'text-slate-200'
                            }`}>
                              {service.name}{service.hasHairLengthMatrix ? '*' : ''}
                            </span>
                            {service.isCombo && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 border border-amber-500/30 print:border-amber-600 print:text-amber-700">
                                Value Combo
                              </span>
                            )}
                            {hasDiscount && (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 print:border-emerald-700 print:text-emerald-800 tracking-wider">
                                SAVE {curr}{discountAmt} ({discountPct}% OFF)
                              </span>
                            )}
                          </div>
                          {service.description && (
                            <p className={`text-[11px] italic line-clamp-1 print-text-muted ${
                              printTheme === 'light' ? 'text-stone-500' : 'text-slate-500'
                            }`}>
                              {service.description}
                            </p>
                          )}
                          {service.hasHairLengthMatrix && (
                            <p className={`text-[10px] font-mono mt-0.5 ${
                              printTheme === 'light' ? 'text-amber-800/90 font-semibold' : 'text-gold-300/90 font-medium'
                            }`}>
                              Short: {curr}{tiers?.short || currentPrice} • Med: {curr}{tiers?.medium} • Long: {curr}{tiers?.long} • XL: {curr}{tiers?.extraLong}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right font-mono tabular-nums">
                          {hasDiscount ? (
                            <div className="flex items-baseline gap-1.5 justify-end">
                              <span className={`line-through text-xs ${printTheme === 'light' ? 'text-stone-400' : 'text-slate-500'}`}>
                                {curr}{regPrice}
                              </span>
                              <span className={`font-bold text-sm ${printTheme === 'light' ? 'text-emerald-800' : 'text-emerald-400'}`}>
                                {curr}{currentPrice}{service.hasHairLengthMatrix ? '*' : ''}
                              </span>
                            </div>
                          ) : (
                            <div className={`font-bold text-sm print-text-dark ${
                              printTheme === 'light' ? 'text-stone-900' : 'text-white'
                            }`}>
                              {curr}{currentPrice}{service.hasHairLengthMatrix ? '*' : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className={`mt-8 pt-5 border-t text-center relative z-10 space-y-2 print:mt-6 print:pt-4 print-service-item print-border-light ${
            printTheme === 'light' ? 'border-stone-200' : 'border-white/[0.07]'
          }`}>
            <p className={`text-xs italic max-w-md mx-auto leading-relaxed print-text-dark ${
              printTheme === 'light' ? 'text-stone-500' : 'text-slate-400'
            }`}>
              Styled with passion, crafted with care.
            </p>

            <div className={`pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] print-border-light ${
              printTheme === 'light' ? 'border-stone-100 text-stone-500' : 'border-white/[0.05] text-slate-500'
            }`}>
              <span className={`font-semibold uppercase ${
                printTheme === 'light' ? 'text-stone-500' : 'text-slate-400'
              }`} style={{ letterSpacing: '0.14em' }}>
                Terms & conditions apply
              </span>
              <span className="print-text-muted">
                {salonInfo.gstEnabled && salonInfo.taxRatePercent > 0
                  ? salonInfo.taxInclusive !== false
                    ? `Inclusive of ${salonInfo.taxRatePercent}% GST • `
                    : `+ ${salonInfo.taxRatePercent}% GST at checkout • `
                  : ''}
                Rates vary with hair length & volume.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 2: HAIR LENGTH TIERED RATE CARD ================= */}
      {viewMode === 'lengthRates' && (
        <div
          className={`rounded-2xl p-5 sm:p-8 md:p-10 border shadow-2xl max-w-4xl mx-auto relative overflow-hidden print-menu-card-container ${
            printTheme === 'light'
              ? 'bg-white text-stone-900 border-stone-200'
              : 'bg-[#141110] text-slate-200 border-white/[0.08]'
          }`}
        >
          {/* Calm gold vignette */}
          <div className={`absolute inset-0 pointer-events-none print:hidden ${
            printTheme === 'light'
              ? 'bg-[radial-gradient(ellipse_at_top,rgba(180,120,40,0.06)_0%,transparent_60%)]'
              : 'bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.07)_0%,transparent_60%)]'
          }`} />

          {/* Header */}
          <div className={`text-center pb-6 space-y-2 relative z-10 print:pb-3 border-b ${
            printTheme === 'light' ? 'border-stone-200' : 'border-white/[0.07]'
          }`}>
            <div className="mx-auto flex justify-center mb-1">
              <SalonLogo size={52} />
            </div>

            <div className="space-y-1">
              <h1
                className={`text-xl sm:text-3xl font-bold uppercase ${
                  printTheme === 'light' ? 'text-stone-900' : 'text-white'
                }`} style={{ letterSpacing: '0.2em' }}
              >
                {salonInfo.name || 'SHIV UNISEX SALON'}
              </h1>
              <div className={`text-[11px] sm:text-xs font-semibold uppercase ${
                printTheme === 'light' ? 'text-amber-700' : 'text-amber-300/90'
              }`} style={{ letterSpacing: '0.28em' }}>
                Hair Length Rate Card
              </div>
            </div>

            <p className={`text-xs ${printTheme === 'light' ? 'text-stone-500' : 'text-slate-500'}`}>
              Prices adjust with hair length & density • Consult stylist for exact quote
            </p>
          </div>

          {/* Length & Density Table */}
          <div className="mt-6 relative z-10 space-y-4">
            <div className={`overflow-x-auto touch-scroll rounded-xl border ${
              printTheme === 'light' ? 'border-stone-200' : 'border-white/[0.07]'
            }`}>
              <table className="w-full text-left text-[13px] min-w-[620px]">
                <thead
                  className={`text-[11px] uppercase font-semibold border-b ${
                    printTheme === 'light'
                      ? 'bg-stone-50 text-stone-500 border-stone-200'
                      : 'bg-white/[0.02] text-neutral-400 border-white/[0.06]'
                  }`} style={{ letterSpacing: '0.08em' }}
                >
                  <tr>
                    <th className="px-3.5 py-3.5 font-medium">Service</th>
                    <th className="px-3 py-3.5 text-center font-medium tabular-nums">Short</th>
                    <th className="px-3 py-3.5 text-center font-medium tabular-nums">Medium</th>
                    <th className="px-3 py-3.5 text-center font-medium tabular-nums">Long</th>
                    <th className="px-3 py-3.5 text-center font-medium tabular-nums">Extra Long</th>
                    <th className="px-3.5 py-3.5 text-right font-medium tabular-nums">Thick Hair</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y tabular-nums ${
                    printTheme === 'light'
                      ? 'divide-stone-100 text-stone-700'
                      : 'divide-white/[0.06] text-neutral-300'
                  }`}
                >
                  {lengthVariableServices.map((s) => {
                    const shortEco = calculateLengthAdjustedPricing(s, 'short', salonData, 'normal');
                    const medEco = calculateLengthAdjustedPricing(s, 'medium', salonData, 'normal');
                    const longEco = calculateLengthAdjustedPricing(s, 'long', salonData, 'normal');
                    const xlEco = calculateLengthAdjustedPricing(s, 'extraLong', salonData, 'normal');
                    const thickEco = calculateLengthAdjustedPricing(s, 'medium', salonData, 'thick');

                    const shortPrice = shortEco.tierMenuPrice || shortEco.recommendedPrice;
                    const medPrice = medEco.tierMenuPrice || medEco.recommendedPrice;
                    const longPrice = longEco.tierMenuPrice || longEco.recommendedPrice;
                    const xlPrice = xlEco.tierMenuPrice || xlEco.recommendedPrice;
                    const thickPrice = thickEco.tierMenuPrice || thickEco.recommendedPrice;

                    return (
                      <tr
                        key={s.id}
                        className={printTheme === 'light' ? 'hover:bg-stone-50' : 'hover:bg-white/[0.03] transition-colors duration-150'}
                      >
                        <td className="px-3.5 py-3.5 whitespace-nowrap">
                          <div className={`font-medium ${printTheme === 'light' ? 'text-stone-800' : 'text-slate-100'}`}>
                            {s.name}
                          </div>
                          <div className={`text-[11px] font-normal ${printTheme === 'light' ? 'text-stone-400' : 'text-slate-500'}`}>
                            {s.durationMinutes} min • {s.category}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {curr}{shortPrice}
                        </td>
                        <td className={`py-3 px-3 text-center whitespace-nowrap font-bold ${
                          printTheme === 'light' ? 'text-stone-900' : 'text-white'
                        }`}>
                          {curr}{medPrice}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {curr}{longPrice}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {curr}{xlPrice}
                        </td>
                        <td className={`py-3 px-3.5 text-right whitespace-nowrap ${
                          printTheme === 'light' ? 'text-stone-600' : 'text-slate-400'
                        }`}>
                          {curr}{thickPrice}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Note */}
            <div
              className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                printTheme === 'light'
                  ? 'bg-stone-50 border-stone-200 text-stone-500'
                  : 'bg-white/[0.02] border-white/[0.06] text-slate-400'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5">
                <span className={`font-semibold uppercase ${
                  printTheme === 'light' ? 'text-stone-600' : 'text-slate-300'
                }`} style={{ letterSpacing: '0.1em', fontSize: '11px' }}>
                  Please consult stylist before billing
                </span>
                <span className="font-medium">
                  {salonInfo.stylistName || 'Paresh Sharma'}
                </span>
              </div>
              <p className="leading-relaxed">
                Final price depends on measured hair length, density and extra product used. Medium length is the base rate.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 3: OWNER COST AUDIT — plain-English, actionable ================= */}
      {viewMode === 'audit' && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
          {/* Header: what this page is + who should see it */}
          <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap justify-between items-start gap-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <SalonLogo size={30} />
              <div className="min-w-0">
                <div className="font-bold text-white tracking-tight flex items-center gap-1.5 flex-wrap">
                  <Award className="w-4 h-4 text-gold-300 shrink-0" />
                  <span>Confidential Margin &amp; Unit Cost Audit</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase tracking-widest bg-gold-500/12 text-gold-200 border border-gold-500/25">
                    Owner Confidential
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                  Executive management audit: Real-time Time-Driven Activity-Based Costing (TDABC) breakdown across all {evaluatedServices.length} menu services.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAuditHelp((v) => !v)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-300 hover:text-gold-200 transition min-h-[28px]"
                  aria-expanded={showAuditHelp}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showAuditHelp ? 'Hide interpretation guide' : 'How do I interpret these metrics?'}
                </button>
              </div>
            </div>

            {/* Sub-view switcher: Cards vs Table */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner no-print">
              <button
                type="button"
                onClick={() => setAuditViewType('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[36px] ${
                  (auditViewType === 'cards' || auditViewType === 'auto')
                    ? 'bg-gold-500 text-[#1a1408] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Visual card grid layout"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setAuditViewType('table')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[36px] ${
                  auditViewType === 'table'
                    ? 'bg-gold-500 text-[#1a1408] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="High-density matrix table view"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>
          </div>

          {/* Plain-English guide (collapsible, never prints) */}
          {showAuditHelp && (
            <div className="px-4 sm:px-5 py-3.5 bg-gold-500/[0.06] border-b border-gold-500/20 text-xs text-slate-300 leading-relaxed no-print">
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 max-w-4xl">
                <p><strong className="text-white">Base Cost (Min. Floor):</strong> Direct chemical formulas + billable stylist minutes + chair facility overhead. Never price below this floor.</p>
                <p><strong className="text-white">Current Menu Price:</strong> Published price currently billed to salon clients at front desk checkout.</p>
                <p><strong className="text-white">Target Safe Price:</strong> Exact TDABC formula covering full direct costs, stylist commission, and your target net profit margin.</p>
                <p><strong className="text-white">Retained Margin:</strong> True net earnings remaining per client booking after chemical recipes, stylist compensation, and rent are paid.</p>
                <p><strong className="text-rose-300">Below Cost:</strong> Service operates at an immediate cash deficit on every booking. Immediate price realignment recommended.</p>
                <p><strong className="text-amber-300">Narrow Margin:</strong> Generates a minor buffer, but vulnerability to client discounts or chemical over-application leads to deficit.</p>
              </div>
            </div>
          )}

          {/* Portfolio summary — owner sees the full picture in 5 seconds */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-3.5 sm:p-4 bg-slate-950/50 border-b border-slate-800">
            <div className="pro-panel p-3 rounded-xl pro-accent-danger bg-rose-950/20">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300 uppercase tracking-wide">
                <TrendingDown className="w-3.5 h-3.5" /> Below Cost Services
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">{auditSummary.lossCount}</div>
              <div className="text-[11px] text-slate-400">
                {auditSummary.lossCount > 0
                  ? `~${curr}${Math.round(auditSummary.totalLossPerBooking).toLocaleString('en-IN')} cumulative cash deficit per booking cycle`
                  : 'Zero services priced below base cost. Portfolio protected.'}
              </div>
            </div>
            <div className="pro-panel p-3 rounded-xl pro-accent-warning bg-amber-950/20">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wide">
                <AlertCircle className="w-3.5 h-3.5" /> Narrow Margin Buffer
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">{auditSummary.thinCount}</div>
              <div className="text-[11px] text-slate-400">Covers base cost, but small discounts eliminate net margin</div>
            </div>
            <div className="pro-panel p-3 rounded-xl pro-accent-success bg-emerald-950/20">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                <CheckCircle2 className="w-3.5 h-3.5" /> Healthy Target Margin
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">{auditSummary.healthyCount}</div>
              <div className="text-[11px] text-slate-400">Achieving or exceeding target profit margin benchmark</div>
            </div>
            <div className="pro-panel p-3 rounded-xl pro-accent-brand bg-gold-500/[0.07]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gold-200 uppercase tracking-wide">
                <TrendingUp className="w-3.5 h-3.5" /> Recoverable Net Profit
              </div>
              <div className="text-xl font-black text-white font-mono mt-1">
                {curr}{Math.round(auditSummary.recoverablePerBooking).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-400">Additional net margin unlocked by realigning below-cost services</div>
            </div>
          </div>

          {/* One-tap fixes — only raises losing/thin, never touches healthy prices */}
          {(auditSummary.lossCount > 0 || auditSummary.thinCount > 0) && (
            <div className="px-3.5 sm:px-4 py-3 flex flex-col md:flex-row md:items-center gap-2.5 bg-slate-950/70 border-b border-slate-800 no-print">
              <p className="text-xs text-slate-300 flex-1">
                <strong className="text-white">Immediate Profitability Protection:</strong> Realign loss-making and narrow-margin services to their mathematically recommended safe prices with a single click. Healthy services above target are never altered.
              </p>
              <div className="flex flex-wrap gap-2">
                {auditSummary.lossCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onApplyAllRecommendedPrices && onApplyAllRecommendedPrices()}
                    disabled={!onApplyAllRecommendedPrices}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 min-h-[44px] active:scale-95"
                    title="Raise all below-cost services to their recommended safe prices"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Realign {auditSummary.lossCount} Below-Cost Services
                  </button>
                )}
                {auditSummary.thinCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onApplyThinRecommendedPrices && onApplyThinRecommendedPrices()}
                    disabled={!onApplyThinRecommendedPrices}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-200 font-semibold text-xs rounded-xl border border-amber-500/40 transition flex items-center gap-1.5 min-h-[44px] active:scale-95"
                    title="Raise narrow-margin services to target safe prices"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Protect {auditSummary.thinCount} Narrow-Margin Services
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Toolbar: search + filters + sort (never prints) */}
          <div className="p-3.5 sm:p-4 space-y-3 border-b border-slate-800 bg-slate-900/40 no-print">
            <div className="flex flex-col lg:flex-row gap-2.5 lg:items-center">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search services by name, category, or chemical treatment…"
                  enterKeyHint="search"
                  inputMode="search"
                  autoComplete="off"
                  aria-label="Search audit services"
                  className="pro-input w-full pl-9 pr-9 py-2.5 text-sm placeholder:text-slate-500 min-h-[48px] sm:min-h-[44px]"
                />
                {auditSearch && (
                  <button
                    type="button"
                    onClick={() => setAuditSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-1"
                    title="Clear search query"
                    aria-label="Clear audit search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={auditCategory}
                  onChange={(e) => setAuditCategory(e.target.value)}
                  className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px] max-w-[180px]"
                  aria-label="Filter by salon category"
                  title="Filter by salon category"
                >
                  {auditCategories.map((c) => (
                    <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={auditSort}
                    onChange={(e) => setAuditSort(e.target.value)}
                    className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px]"
                    aria-label="Sort audit services"
                    title="Prioritize by highest cash deficit to protect business margin"
                  >
                    <option value="loss-first">Highest Cash Deficit First</option>
                    <option value="gap-desc">Largest Price Gap First</option>
                    <option value="margin-asc">Lowest Profit Margin (%) First</option>
                    <option value="profit-desc">Highest Net Profit First</option>
                    <option value="name-asc">Alphabetical (A to Z)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mobile-snap-row flex items-center gap-1.5 overflow-x-auto pb-0.5 touch-scroll scrollbar-none -mx-1 px-1">
              {[
                { key: 'all', label: `All Services (${evaluatedServices.length})` },
                { key: 'loss', label: `Below Cost (${auditSummary.lossCount})` },
                { key: 'low-margin', label: `Narrow Margin (${auditSummary.thinCount})` },
                { key: 'healthy', label: `Healthy Margin (${auditSummary.healthyCount})` },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setAuditHealth(f.key)}
                  aria-pressed={auditHealth === f.key}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition min-h-[44px] inline-flex items-center gap-1.5 ${
                    auditHealth === f.key
                      ? f.key === 'loss'
                        ? 'bg-rose-500/20 text-rose-200 border-rose-500/50'
                        : f.key === 'low-margin'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                        : f.key === 'healthy'
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50'
                        : 'bg-gold-500 text-[#1a1408] border-gold-600'
                      : 'bg-slate-950/70 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  {f.key === 'loss' && <AlertOctagon className="w-3.5 h-3.5" />}
                  {f.key === 'low-margin' && <AlertCircle className="w-3.5 h-3.5" />}
                  {f.key === 'healthy' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {f.label}
                </button>
              ))}
              {(auditSearch || auditHealth !== 'all' || auditCategory !== 'all') && (
                <button
                  type="button"
                  onClick={resetAuditFilters}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white whitespace-nowrap min-h-[44px]"
                >
                  Clear Filters
                </button>
              )}
              <span className="ml-auto text-[11px] text-slate-500 whitespace-nowrap pl-2">
                Displaying {filteredAuditServices.length} of {evaluatedServices.length} services
              </span>
            </div>
          </div>

          {filteredAuditServices.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-white">No services match your filters</p>
              <p className="text-xs text-slate-400 mt-1">Refine your search term or clear filters to view the complete salon service catalog.</p>
              <button
                type="button"
                onClick={resetAuditFilters}
                className="mt-3 px-4 py-2.5 pro-btn-secondary text-xs font-bold min-h-[44px]"
              >
                Display all {evaluatedServices.length} services
              </button>
            </div>
          ) : (
            <>
          {/* VIEW A: Owner-friendly cards */}
          {(auditViewType === 'cards' || auditViewType === 'auto') && (
            <div className={`${auditViewType === 'auto' ? 'md:hidden' : ''} p-3.5 sm:p-4 space-y-3`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredAuditServices.map((service) => {
                  const isLoss = service.eco.healthStatus === 'loss';
                  const isLow = service.eco.healthStatus === 'low-margin';
                  const gap = service.eco.priceDifference;
                  const needsFix = isLoss || isLow;
                  const marginPct = service.eco.currentNetMarginPercent;
                  const barWidth = Math.max(0, Math.min(100, marginPct));
                  const barColor = isLoss ? 'bg-rose-500' : isLow ? 'bg-amber-400' : 'bg-emerald-400';

                  return (
                    <div
                      key={service.id}
                      className={`optimize-card-render p-4 rounded-2xl border transition shadow-md flex flex-col justify-between ${
                        isLoss
                          ? 'bg-rose-950/20 border-rose-600/40'
                          : isLow
                          ? 'bg-amber-950/20 border-amber-500/30'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 uppercase tracking-wider border border-slate-700/50">
                              {service.category}
                            </span>
                            <h4 className="font-bold text-[15px] leading-snug text-white mt-1.5 break-words" title={service.name}>
                              {service.name}
                            </h4>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                              <Clock className="w-3.5 h-3.5 text-slate-500" />
                              <span>{service.durationMinutes} mins chair duration</span>
                            </div>
                          </div>
                          <div className="shrink-0 pt-0.5">
                            {isLoss ? (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-500/20 text-rose-200 border border-rose-500/40 flex items-center gap-1">
                                <AlertOctagon className="w-3.5 h-3.5" /> Below Cost
                              </span>
                            ) : isLow ? (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/20 text-amber-200 border border-amber-500/40 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" /> Narrow Margin
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Healthy Margin
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Where the money goes — plain words, exact numbers */}
                        <div className="grid grid-cols-3 gap-1.5 my-3 p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px]">
                          <div className="text-center p-1.5 rounded-lg bg-slate-950/70" title="Direct chemical recipes and disposable consumables">
                            <span className="text-[10px] text-slate-400 block font-semibold">Chemicals</span>
                            <span className="font-bold text-slate-100 font-mono">{curr}{service.eco.productCost.toFixed(0)}</span>
                          </div>
                          <div className="text-center p-1.5 rounded-lg bg-slate-950/70" title="Stylist labor compensation for hands-on styling duration">
                            <span className="text-[10px] text-slate-400 block font-semibold">Stylist Labor</span>
                            <span className="font-bold text-slate-100 font-mono">{curr}{service.eco.laborCost.toFixed(0)}</span>
                          </div>
                          <div className="text-center p-1.5 rounded-lg bg-slate-950/70" title="Facility rent, electricity, air conditioning & upkeep allocation">
                            <span className="text-[10px] text-slate-400 block font-semibold">Chair Overhead</span>
                            <span className="font-bold text-slate-100 font-mono">{curr}{service.eco.overheadCost.toFixed(0)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-800/80 space-y-1.5 text-[13px]">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-xs" title="Minimum base cost to salon — pricing below this level causes immediate losses">Base Cost Floor</span>
                          <span className="font-black text-white font-mono">{curr}{service.eco.baseCost.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-xs">Current Menu Price</span>
                          <span className="font-black text-white font-mono">{curr}{Number(service.currentMenuPrice).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-amber-300/90 text-xs font-semibold" title="Mathematically verified TDABC price covering costs, commissions and target profit">Target Safe Price</span>
                          <span className="font-black text-amber-300 font-mono">{curr}{Number(service.eco.recommendedPrice).toLocaleString('en-IN')}</span>
                        </div>
                        {needsFix && gap > 0 && (
                          <p className="text-[11px] text-slate-400">
                            Realign by <strong className="text-white font-mono">+{curr}{Math.round(gap).toLocaleString('en-IN')}</strong> to eliminate operational deficit.
                          </p>
                        )}
                        <div className={`flex justify-between items-center pt-2 border-t border-slate-800 font-bold ${
                          service.eco.currentNetProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}>
                          <span className="text-xs">{service.eco.currentNetProfit >= 0 ? 'Retained Net Margin' : 'Net Out-of-Pocket Loss'}</span>
                          <span className="font-mono text-sm">
                            {service.eco.currentNetProfit >= 0 ? `+${curr}${service.eco.currentNetProfit.toFixed(0)}` : `-${curr}${Math.abs(service.eco.currentNetProfit).toFixed(0)}`}
                            {' '}({service.eco.currentNetMarginPercent.toFixed(1)}%)
                          </span>
                        </div>
                        {/* Profit bar — instant visual scan */}
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden" title={`Retained Net Margin: ${marginPct.toFixed(1)}%`}>
                          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${barWidth}%` }} />
                        </div>
                        {needsFix && onUpdateServicePrice && service.sug && service.sug.shouldShowApply && (
                          <div className="no-print mt-1">
                            <SmartPriceApply
                              suggestion={service.sug}
                              curr={curr}
                              onApply={(price) => onUpdateServicePrice(service.id, price)}
                              layout="full"
                              showPrice={false}
                            />
                          </div>
                        )}
                        {needsFix && onUpdateServicePrice && (!service.sug || !service.sug.shouldShowApply) && service.sug?.action !== 'keep' && !service.sug && (
                          <button
                            type="button"
                            onClick={() => onUpdateServicePrice(service.id, service.eco.recommendedPrice)}
                            className="no-print w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-bold bg-gold-500 hover:bg-gold-400 text-[#1a1408] transition min-h-[48px] active:scale-[0.98]"
                            title={`Set ${service.name} to its Target Safe Price of ${curr}${service.eco.recommendedPrice}`}
                          >
                            Set to Safe Price {curr}{Number(service.eco.recommendedPrice).toLocaleString('en-IN')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW B: Compact owner table — 7 readable columns instead of 11 */}
          {(auditViewType === 'table' || auditViewType === 'auto') && (
            <div className={`${auditViewType === 'auto' ? 'hidden md:block' : ''}`}>
              <div className="overflow-x-auto touch-scroll mobile-table-scroll">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-slate-950/90 border-b border-slate-800 text-slate-400 text-[11px] font-bold">
                    <tr>
                      <th className="py-3 px-4 font-semibold min-w-[220px] sm:sticky sm:left-0 bg-slate-950 z-20">
                        Service Details
                        <span className="block text-[10px] font-normal text-slate-500">Name • category • chair duration</span>
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap text-right" title="Base Cost: Direct chemical formulas + stylist labor + facility overhead share">
                        Base Cost Floor
                        <span className="block text-[10px] font-normal text-slate-500">creams + labor + facility</span>
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap text-right" title="Published price currently billed to clients">
                        Current Menu Price
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap text-right text-amber-300" title="Mathematically verified price covering full costs and profit targets">
                        Target Safe Price
                        <span className="block text-[10px] font-normal text-amber-200/70">covers cost + target margin</span>
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap text-right min-w-[150px]" title="Net profit remaining per client booking after all expenses">
                        Retained Net Profit
                        <span className="block text-[10px] font-normal text-slate-500">amount + margin %</span>
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap" title="Below Cost = immediate loss. Narrow Margin = thin buffer. Healthy = on target.">
                        Margin Status
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap text-right no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredAuditServices.map((service) => {
                      const isLoss = service.eco.healthStatus === 'loss';
                      const isLow = service.eco.healthStatus === 'low-margin';
                      const needsFix = isLoss || isLow;
                      const marginPct = service.eco.currentNetMarginPercent;
                      const barWidth = Math.max(0, Math.min(100, marginPct));
                      const barColor = isLoss ? 'bg-rose-500' : isLow ? 'bg-amber-400' : 'bg-emerald-400';
                      return (
                      <tr key={service.id} className={`transition hover:bg-slate-800/40 ${isLoss ? 'bg-rose-950/[0.12]' : isLow ? 'bg-amber-950/[0.08]' : ''}`}>
                        <td className="py-3 px-4 sm:sticky sm:left-0 bg-slate-900/95 sm:bg-slate-900 z-10 min-w-[220px]">
                          <div className="font-semibold text-slate-100 text-[13px] leading-snug break-words">{service.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{service.category} • {service.durationMinutes}m chair duration</div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="font-bold text-white font-mono">{curr}{service.eco.baseCost.toFixed(0)}</div>
                          <div className="text-[10px] text-slate-500 font-mono" title={`Chemicals ${curr}${service.eco.productCost.toFixed(0)} + Stylist labor ${curr}${service.eco.laborCost.toFixed(0)} + Facility overhead ${curr}${service.eco.overheadCost.toFixed(0)}`}>
                            {curr}{service.eco.productCost.toFixed(0)} + {curr}{service.eco.laborCost.toFixed(0)} + {curr}{service.eco.overheadCost.toFixed(0)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap font-bold text-slate-100 font-mono">{curr}{Number(service.currentMenuPrice).toLocaleString('en-IN')}</td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="font-bold text-amber-300 font-mono">{curr}{Number(service.eco.recommendedPrice).toLocaleString('en-IN')}</div>
                          {service.eco.priceDifference > 0 ? (
                            <div className="text-[10px] text-slate-400 font-mono">+{curr}{Math.round(service.eco.priceDifference).toLocaleString('en-IN')} needed</div>
                          ) : (
                            <div className="text-[10px] text-emerald-400">On Target ✓</div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap min-w-[150px]">
                          <div className={`font-bold font-mono ${service.eco.currentNetProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                            {service.eco.currentNetProfit >= 0 ? `+${curr}${service.eco.currentNetProfit.toFixed(0)}` : `-${curr}${Math.abs(service.eco.currentNetProfit).toFixed(0)}`}
                            <span className="text-[11px] font-semibold"> ({marginPct.toFixed(1)}%)</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1.5 ml-auto max-w-[120px]" title={`Retained Margin: ${marginPct.toFixed(1)}%`}>
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${barWidth}%` }} />
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {isLoss ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-200 border border-rose-500/40"><AlertOctagon className="w-3.5 h-3.5" />Below Cost</span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-200 border border-amber-500/40"><AlertCircle className="w-3.5 h-3.5" />Narrow Margin</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-200 border border-emerald-500/40"><CheckCircle2 className="w-3.5 h-3.5" />Healthy Margin</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap no-print">
                          {needsFix && onUpdateServicePrice && service.sug ? (
                            <SmartPriceApply
                              suggestion={service.sug}
                              curr={curr}
                              onApply={(price) => onUpdateServicePrice(service.id, price)}
                              layout="inline"
                            />
                          ) : needsFix && onUpdateServicePrice ? (
                            <button
                              type="button"
                              onClick={() => onUpdateServicePrice(service.id, service.eco.recommendedPrice)}
                              className="px-3 py-2 rounded-lg text-[11px] font-bold bg-gold-500 hover:bg-gold-400 text-[#1a1408] transition min-h-[40px] active:scale-95"
                              title={`Set to Target Safe Price ${curr}${service.eco.recommendedPrice}`}
                            >
                              Use {curr}{Number(service.eco.recommendedPrice).toLocaleString('en-IN')}
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="px-4 py-2.5 text-[11px] text-slate-500 border-t border-slate-800">
                Displaying {filteredAuditServices.length} of {evaluatedServices.length} services • Sorted by highest cash deficit first • Export Audit CSV produces a complete unrounded financial spreadsheet.
              </p>
            </div>
          )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
