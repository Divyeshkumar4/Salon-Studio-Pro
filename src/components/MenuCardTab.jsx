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
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  isHairVariableService,
} from '../utils/pricingCalculations';
import SalonLogo from './SalonLogo';

export default function MenuCardTab({ salonData }) {
  const { salonInfo, services } = salonData;
  const curr = salonInfo.currency || '₹';

  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'lengthRates' | 'audit'
  // Ink-saver white is the print default: dark luxury looks premium on screen
  // but wastes ink and washes out on paper/PDF without background graphics.
  const [printTheme, setPrintTheme] = useState('light'); // 'dark' | 'light'
  const [auditViewType, setAuditViewType] = useState('auto'); // 'auto' | 'cards' | 'table'

  // Pre-calculate economics for audit view
  const evaluatedServices = useMemo(() => {
    return services.map((s) => ({
      ...s,
      eco: calculateServiceEconomics(s, salonData),
    }));
  }, [services, salonData]);

  // Hair length variable services for specialized length rate card
  const lengthVariableServices = useMemo(() => {
    return evaluatedServices.filter((s) => isHairVariableService(s));
  }, [evaluatedServices]);

  // Group services by category for the customer card
  const groupedCategories = useMemo(() => {
    const groups = {};
    for (const item of evaluatedServices) {
      const cat = item.category || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [evaluatedServices]);

  const handlePrint = () => {
    if (printTheme === 'light') {
      document.body.classList.add('print-light-theme');
    } else {
      document.body.classList.remove('print-light-theme');
    }
    window.print();
    // Safety cleanup after print dialog
    setTimeout(() => {
      document.body.classList.remove('print-light-theme');
    }, 1000);
  };

  const handleExportCSV = () => {
    const headers = [
      'Category',
      'Service Name',
      'Duration (Mins)',
      'Product Cost (COGS)',
      'Labor Cost',
      'Overhead Cost',
      'Total Base Cost',
      'Current Price',
      'Recommended Price',
      'Net Profit',
      'Net Margin %',
      'Health Status',
    ];

    const rows = evaluatedServices.map((s) => [
      `"${(s.category || '').replace(/"/g, '""')}"`,
      `"${(s.name || '').replace(/"/g, '""')}"`,
      s.durationMinutes,
      s.eco.productCost.toFixed(2),
      s.eco.laborCost.toFixed(2),
      s.eco.overheadCost.toFixed(2),
      s.eco.baseCost.toFixed(2),
      s.currentMenuPrice,
      s.eco.recommendedPrice,
      s.eco.currentNetProfit.toFixed(2),
      s.eco.currentNetMarginPercent.toFixed(1) + '%',
      s.eco.healthStatus,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${salonInfo.name.toLowerCase().replace(/\s+/g, '_')}_cost_audit.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar (Hidden when printing) */}
      <div className="pro-card rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-300">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Client Menu & Cost Audit
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Clean client rate card plus private cost audit. Print or save as PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          {/* View Mode Toggle */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner max-w-full overflow-x-auto touch-scroll scrollbar-none">
            <button
              onClick={() => setViewMode('customer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'customer'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Client Menu Card
            </button>
            <button
              onClick={() => setViewMode('lengthRates')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'lengthRates'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Hair Length Rates
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] cursor-pointer whitespace-nowrap ${
                viewMode === 'audit'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Owner Cost Audit
            </button>
          </div>

          {/* Print Theme Switcher (Dark vs Light) */}
          {(viewMode === 'customer' || viewMode === 'lengthRates') && (
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner" title="Select PDF print theme">
              <button
                type="button"
                onClick={() => setPrintTheme('dark')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] flex items-center gap-1.5 cursor-pointer ${
                  printTheme === 'dark'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Dark premium print"
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setPrintTheme('light')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[40px] flex items-center gap-1.5 cursor-pointer ${
                  printTheme === 'light'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Ink-saver clean white paper print"
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ink-Saver White</span>
              </button>
            </div>
          )}

          {/* Export / Print Buttons */}
          {viewMode === 'audit' && (
            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700/80 transition min-h-[44px] active:scale-95 shadow-sm cursor-pointer"
              title="Download as CSV spreadsheet"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-indigo-950/40 transition active:scale-95 min-h-[44px] cursor-pointer"
          >
              <Printer className="w-4 h-4 text-white" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

      {/* ================= MODE 1: CLIENT MENU CARD (SHIV UNISEX SALON EDITION) ================= */}
      {viewMode === 'customer' && (
        <div className={`rounded-2xl p-5 sm:p-8 md:p-10 border shadow-2xl max-w-4xl mx-auto relative overflow-hidden print-menu-card-container ${
          printTheme === 'light'
            ? 'bg-white text-stone-900 border-stone-200'
            : 'bg-[#0A0F1E] text-slate-200 border-white/[0.08]'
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
              <h1 className={`text-2xl sm:text-4xl font-bold uppercase print-text-dark ${
                printTheme === 'light' ? 'text-stone-900' : 'text-white'
              }`} style={{ letterSpacing: '0.22em' }}>
                {salonInfo.name || 'SHIV UNISEX SALON'}
              </h1>
              <div className={`text-[11px] sm:text-xs font-semibold uppercase print-text-muted ${
                printTheme === 'light' ? 'text-amber-700' : 'text-amber-300/90'
              }`} style={{ letterSpacing: '0.34em' }}>
                Luxury Rate Card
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
                  {items.map((service) => (
                    <div
                      key={service.id}
                      className={`flex items-baseline justify-between gap-3 text-[13px] sm:text-sm py-[7px] print-service-item print-border-light border-b ${
                        printTheme === 'light' ? 'border-stone-100' : 'border-white/[0.05]'
                      }`}
                    >
                      <div className="pr-2 min-w-0">
                        <span className={`font-medium print-text-dark ${
                          printTheme === 'light' ? 'text-stone-800' : 'text-slate-200'
                        }`}>
                          {service.name}
                        </span>
                        {service.description && (
                          <p className={`text-[11px] italic line-clamp-1 print-text-muted ${
                            printTheme === 'light' ? 'text-stone-500' : 'text-slate-500'
                          }`}>
                            {service.description}
                          </p>
                        )}
                      </div>
                      <div className={`shrink-0 font-bold tabular-nums text-sm print-text-dark ${
                        printTheme === 'light' ? 'text-stone-900' : 'text-white'
                      }`}>
                        {curr}{service.currentMenuPrice}
                      </div>
                    </div>
                  ))}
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
              : 'bg-[#0A0F1E] text-slate-200 border-white/[0.08]'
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
                      : 'bg-white/[0.02] text-slate-400 border-white/[0.06]'
                  }`} style={{ letterSpacing: '0.08em' }}
                >
                  <tr>
                    <th className="py-3 px-3.5 font-semibold">Service</th>
                    <th className="py-3 px-3 text-center font-semibold">Short</th>
                    <th className="py-3 px-3 text-center font-semibold">Medium</th>
                    <th className="py-3 px-3 text-center font-semibold">Long</th>
                    <th className="py-3 px-3 text-center font-semibold">Extra Long</th>
                    <th className="py-3 px-3.5 text-right font-semibold">Thick Hair</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y tabular-nums ${
                    printTheme === 'light'
                      ? 'divide-stone-100 text-stone-700'
                      : 'divide-white/[0.05] text-slate-300'
                  }`}
                >
                  {lengthVariableServices.map((s) => {
                    const shortPrice = calculateLengthAdjustedPricing(s, 'short', salonData, 'normal').recommendedPrice;
                    const medPrice = calculateLengthAdjustedPricing(s, 'medium', salonData, 'normal').recommendedPrice;
                    const longPrice = calculateLengthAdjustedPricing(s, 'long', salonData, 'normal').recommendedPrice;
                    const xlPrice = calculateLengthAdjustedPricing(s, 'extraLong', salonData, 'normal').recommendedPrice;
                    const thickPrice = calculateLengthAdjustedPricing(s, 'medium', salonData, 'thick').recommendedPrice;

                    return (
                      <tr
                        key={s.id}
                        className={printTheme === 'light' ? 'hover:bg-stone-50' : 'hover:bg-white/[0.02]'}
                      >
                        <td className="py-3 px-3.5 whitespace-nowrap">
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

      {/* ================= MODE 3: INTERNAL COST & MARGIN AUDIT LEDGER ================= */}
      {viewMode === 'audit' && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
          <div className="p-3.5 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <SalonLogo size={28} />
              <div>
                <span className="font-bold text-white tracking-wide flex items-center gap-1.5 truncate">
                  <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Master Salon Cost & Margin Audit Sheet</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono block">
                  {evaluatedServices.length} Total Services Verified
                </span>
              </div>
            </div>

            {/* Sub-view switcher: Cards vs Full Spreadsheet Table */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shadow-inner">
              <button
                type="button"
                onClick={() => setAuditViewType('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  (auditViewType === 'cards' || auditViewType === 'auto')
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Mobile Cards view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setAuditViewType('table')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  auditViewType === 'table'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Full Table Spreadsheet view"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>
          </div>

          {/* VIEW A: Audit Cards (Optimized for Mobile Screens < 768px or user preference) */}
          {(auditViewType === 'cards' || auditViewType === 'auto') && (
            <div className={`${auditViewType === 'auto' ? 'md:hidden' : ''} p-3.5 sm:p-4 space-y-3`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {evaluatedServices.map((service) => {
                  const isLoss = service.eco.healthStatus === 'loss';
                  const isLow = service.eco.healthStatus === 'low-margin';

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
                            <h4 className="font-bold text-sm text-white mt-1 truncate" title={service.name}>
                              {service.name}
                            </h4>
                          </div>
                          <div className="shrink-0">
                            {isLoss ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                LOSS
                              </span>
                            ) : isLow ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                THIN
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                SAFE
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{service.durationMinutes} mins chair duration</span>
                        </div>

                        {/* Cost Breakdown Pill Grid */}
                        <div className="grid grid-cols-3 gap-1.5 my-2.5 p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-mono">
                          <div className="text-center p-1 rounded bg-slate-950/70">
                            <span className="text-[9px] text-slate-400 block font-sans">Creams</span>
                            <span className="font-bold text-slate-200">{curr}{service.eco.productCost.toFixed(0)}</span>
                          </div>
                          <div className="text-center p-1 rounded bg-slate-950/70">
                            <span className="text-[9px] text-slate-400 block font-sans">Labor</span>
                            <span className="font-bold text-slate-200">{curr}{service.eco.laborCost.toFixed(0)}</span>
                          </div>
                          <div className="text-center p-1 rounded bg-slate-950/70">
                            <span className="text-[9px] text-slate-400 block font-sans">Overhead</span>
                            <span className="font-bold text-slate-200">{curr}{service.eco.overheadCost.toFixed(0)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Pricing Comparison */}
                      <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center text-slate-300">
                          <span className="text-slate-400">Total Base Cost:</span>
                          <span className="font-black text-white font-mono">{curr}{service.eco.baseCost.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-300">
                          <span className="text-slate-400">Current Rate Card:</span>
                          <span className="font-black text-white font-mono">{curr}{service.currentMenuPrice}</span>
                        </div>
                        <div className="flex justify-between items-center text-amber-300">
                          <span className="text-amber-400/90">Recommended Quote:</span>
                          <span className="font-black text-amber-400 font-mono">{curr}{service.eco.recommendedPrice}</span>
                        </div>
                        <div className={`flex justify-between items-center pt-1 border-t border-slate-800 font-bold ${
                          service.eco.currentNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          <span>{service.eco.currentNetProfit >= 0 ? 'Net Profit Kept:' : 'Loss per Client:'}</span>
                          <span className="font-mono">
                            {service.eco.currentNetProfit >= 0 ? `+${curr}${service.eco.currentNetProfit.toFixed(0)}` : `-${curr}${Math.abs(service.eco.currentNetProfit).toFixed(0)}`}
                            {' '}({service.eco.currentNetMarginPercent.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW B: Full Spreadsheet Table (Desktop default or toggled on mobile) */}
          {(auditViewType === 'table' || auditViewType === 'auto') && (
            <div className={`${auditViewType === 'auto' ? 'hidden md:block' : ''}`}>
              {/* Horizontal Scroll Hint Banner for Mobile */}
              <div className="md:hidden px-3.5 py-2 bg-slate-950/90 text-slate-400 text-xs flex items-center justify-between border-b border-slate-800">
                <span>👉 Swipe table horizontally to view all columns</span>
                <span className="text-amber-400 font-bold font-mono">11 Cols ↔</span>
              </div>

              <div className="overflow-x-auto touch-scroll">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950/90 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                    <tr>
                      <th className="py-3.5 px-3 sm:sticky sm:left-0 bg-slate-950 z-20 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[180px]">Service Name</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Time</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Product</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Labor</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Overhead</th>
                      <th className="py-3.5 px-2 whitespace-nowrap font-bold text-slate-200">Base Cost</th>
                      <th className="py-3.5 px-2 whitespace-nowrap font-bold text-white">Menu Price</th>
                      <th className="py-3.5 px-2 text-amber-400 font-bold whitespace-nowrap">Rec. Quote</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Net Profit</th>
                      <th className="py-3.5 px-2 whitespace-nowrap">Margin %</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Health Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {evaluatedServices.map((service) => (
                      <tr key={service.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 font-sans font-bold text-slate-100 whitespace-nowrap sm:sticky sm:left-0 bg-slate-900/95 z-10 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[180px]">
                          {service.name}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">{service.durationMinutes}m</td>
                        <td className="py-3 px-2 whitespace-nowrap">{curr}{service.eco.productCost.toFixed(0)}</td>
                        <td className="py-3 px-2 whitespace-nowrap">{curr}{service.eco.laborCost.toFixed(0)}</td>
                        <td className="py-3 px-2 whitespace-nowrap">{curr}{service.eco.overheadCost.toFixed(0)}</td>
                        <td className="py-3 px-2 whitespace-nowrap font-black text-white">{curr}{service.eco.baseCost.toFixed(0)}</td>
                        <td className="py-3 px-2 whitespace-nowrap font-black">{curr}{service.currentMenuPrice}</td>
                        <td className="py-3 px-2 text-amber-400 font-black whitespace-nowrap">{curr}{service.eco.recommendedPrice}</td>
                        <td
                          className={`py-3 px-2 font-black whitespace-nowrap ${
                            service.eco.currentNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {curr}{service.eco.currentNetProfit.toFixed(0)}
                        </td>
                        <td
                          className={`py-3 px-2 font-black whitespace-nowrap ${
                            service.eco.currentNetMarginPercent >= 30
                              ? 'text-emerald-400'
                              : service.eco.currentNetMarginPercent >= 15
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {service.eco.currentNetMarginPercent.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 font-sans uppercase text-[10px] font-bold whitespace-nowrap">
                          {service.eco.healthStatus === 'loss' ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">LOSS</span>
                          ) : service.eco.healthStatus === 'low-margin' ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">THIN</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">SAFE</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
