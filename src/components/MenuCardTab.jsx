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
  const [printTheme, setPrintTheme] = useState('dark'); // 'dark' | 'light'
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
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-xl shadow-black/20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Luxury Client Menu & Private Cost Audit
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Replicates the official Shiv Unisex Salon rate card styling with high-contrast luxury aesthetics and printable media formatting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start sm:justify-end">
          {/* View Mode Toggle */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center shadow-inner">
            <button
              onClick={() => setViewMode('customer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] cursor-pointer ${
                viewMode === 'customer'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Client Menu Card
            </button>
            <button
              onClick={() => setViewMode('lengthRates')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] cursor-pointer ${
                viewMode === 'lengthRates'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Hair Length Rates
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] cursor-pointer ${
                viewMode === 'audit'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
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
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] flex items-center gap-1.5 cursor-pointer ${
                    printTheme === 'dark'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Official Shiv Unisex Salon Black & Gold"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Luxury Black</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintTheme('light')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] flex items-center gap-1.5 cursor-pointer ${
                    printTheme === 'light'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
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
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700/80 transition min-h-[38px] active:scale-95 shadow-sm cursor-pointer"
                title="Download as CSV spreadsheet"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export CSV</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400 hover:from-amber-300 hover:to-rose-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-rose-950/40 transition active:scale-95 min-h-[38px] cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

      {/* ================= MODE 1: CLIENT MENU CARD (SHIV UNISEX SALON EDITION) ================= */}
      {viewMode === 'customer' && (
        <div className={`text-neutral-100 rounded-3xl p-5 sm:p-8 md:p-12 border-2 border-stone-800/90 shadow-2xl max-w-4xl mx-auto font-['Playfair_Display',serif] relative overflow-hidden print-menu-card-container ${
          printTheme === 'light' ? 'bg-white text-stone-900 border-stone-300' : 'bg-[#05070e]'
        }`}>
          {/* Subtle Textured Background Vignette - hidden when printing */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.03)_0%,rgba(0,0,0,0.85)_100%)] pointer-events-none print:hidden" />

          {/* Elegant Salon Cover Header matching Shiv Unisex Salon Page 1 */}
          <div className="text-center pb-8 border-b-2 border-amber-500/30 space-y-2 relative z-10 print:pb-4 print-category-header">
            <div className="mx-auto flex justify-center mb-1">
              <SalonLogo size={64} />
            </div>

            <div className="space-y-0.5">
              <h1 className={`text-3xl sm:text-5xl font-black tracking-widest uppercase font-['Cinzel',serif] print-text-dark ${
                printTheme === 'light' ? 'text-stone-950' : 'text-white'
              }`}>
                {salonInfo.name || 'SHIV UNISEX'}
              </h1>
              <div className="text-2xl sm:text-4xl font-extrabold tracking-wider text-rose-500 uppercase italic">
                SALON
              </div>
            </div>

            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto my-2" />

            <p className="text-xs sm:text-sm italic text-amber-500 font-sans tracking-wide">
              "{salonInfo.tagline || 'Styled with Passion, Crafted with Care.'}"
            </p>
            <p className={`text-xs uppercase tracking-widest font-sans font-semibold print-text-muted ${
              printTheme === 'light' ? 'text-stone-600' : 'text-stone-400'
            }`}>
              Master Hair Dresser: <span className={`font-bold print-text-dark ${printTheme === 'light' ? 'text-stone-950' : 'text-white'}`}>{salonInfo.stylistName || 'Paresh Sharma'}</span>
            </p>
          </div>

          {/* Grouped Services Menu Flow */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 mt-8 relative z-10 print-menu-columns print:mt-4">
            {Object.entries(groupedCategories).map(([category, items]) => (
              <div key={category} className="space-y-3 mb-6 print:mb-5 print:break-inside-auto">
                {/* Category Header */}
                <div className="flex items-center gap-3 border-b-2 border-rose-500/40 pb-1.5 print-category-header">
                  <h3 className={`text-lg font-black uppercase tracking-widest font-['Cinzel',serif] ${
                    printTheme === 'light' ? 'text-amber-600' : 'text-amber-400'
                  }`}>
                    {category}
                  </h3>
                  <div className="h-0.5 flex-1 bg-gradient-to-r from-rose-500/40 to-transparent" />
                </div>

                {/* Items in this Category */}
                <div className="space-y-2 font-sans">
                  {items.map((service) => (
                    <div
                      key={service.id}
                      className={`flex items-baseline justify-between text-xs sm:text-sm group border-b pb-1.5 print-service-item print-border-light ${
                        printTheme === 'light' ? 'border-stone-200' : 'border-stone-800/60'
                      }`}
                    >
                      <div className="pr-3">
                        <span className={`font-bold transition print-text-dark ${
                          printTheme === 'light'
                            ? 'text-stone-900 group-hover:text-amber-600'
                            : 'text-stone-200 group-hover:text-amber-300'
                        }`}>
                          {service.name}
                        </span>
                        {service.description && (
                          <p className={`text-[11px] italic line-clamp-1 font-['Playfair_Display',serif] print-text-muted ${
                            printTheme === 'light' ? 'text-stone-600' : 'text-stone-400'
                          }`}>
                            {service.description}
                          </p>
                        )}
                      </div>
                      <div className={`shrink-0 font-black font-mono text-sm tracking-wider print-text-dark ${
                        printTheme === 'light' ? 'text-stone-950' : 'text-white'
                      }`}>
                        {curr}{service.currentMenuPrice}/-*
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Master Stylist Tribute Page Footer */}
          <div className={`mt-10 pt-6 border-t-2 text-center relative z-10 space-y-2 print:mt-6 print:pt-4 print-service-item print-border-light ${
            printTheme === 'light' ? 'border-stone-300' : 'border-stone-800'
          }`}>
            <p className={`text-xs sm:text-sm italic max-w-lg mx-auto font-sans leading-relaxed print-text-dark ${
              printTheme === 'light' ? 'text-stone-700' : 'text-stone-300'
            }`}>
              “Meet the hands behind your perfect look. Styled with passion, crafted with care.”
            </p>
            <div className={`text-sm font-bold font-sans tracking-wide ${
              printTheme === 'light' ? 'text-amber-600' : 'text-amber-400'
            }`}>
              {salonInfo.stylistName || 'Paresh Sharma'} • Master Hair Dresser
            </div>

            <div className={`pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-sans print-border-light ${
              printTheme === 'light' ? 'border-stone-200 text-stone-600' : 'border-stone-800/80 text-stone-400'
            }`}>
              <span className={`font-bold tracking-widest ${
                printTheme === 'light' ? 'text-amber-600' : 'text-amber-400/90'
              }`}>
                ( * ) TERMS AND CONDITIONS APPLIED
              </span>
              <span className="text-[11px] print-text-muted">
                {salonInfo.gstEnabled && salonInfo.taxRatePercent > 0
                  ? salonInfo.taxInclusive !== false
                    ? `All prices inclusive of ${salonInfo.taxRatePercent}% GST. `
                    : `Applicable ${salonInfo.taxRatePercent}% GST extra at invoice checkout. `
                  : ''}
                Rates vary with hair length, chemical volume, and customized hair treatments.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 2: HAIR LENGTH & THICKNESS TIERED RATE CARD ================= */}
      {viewMode === 'lengthRates' && (
        <div
          className={`text-neutral-100 rounded-3xl p-5 sm:p-8 md:p-12 border-2 border-stone-800/90 shadow-2xl max-w-4xl mx-auto font-['Playfair_Display',serif] relative overflow-hidden print-menu-card-container ${
            printTheme === 'light' ? 'bg-white text-stone-900 border-stone-300' : 'bg-[#05070e]'
          }`}
        >
          {/* Subtle Textured Background Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.03)_0%,rgba(0,0,0,0.85)_100%)] pointer-events-none print:hidden" />

          {/* Header matching Shiv Unisex Salon */}
          <div className="text-center pb-6 border-b-2 border-amber-500/30 space-y-2 relative z-10 print:pb-3">
            <div className="mx-auto flex justify-center mb-1">
              <SalonLogo size={56} />
            </div>

            <div className="space-y-0.5">
              <h1
                className={`text-2xl sm:text-4xl font-black tracking-widest uppercase font-['Cinzel',serif] ${
                  printTheme === 'light' ? 'text-stone-950' : 'text-white'
                }`}
              >
                {salonInfo.name || 'SHIV UNISEX SALON'}
              </h1>
              <div className="text-sm sm:text-base font-extrabold tracking-widest text-amber-500 uppercase font-sans">
                Official Hair Length & Thickness Tiered Rate Card
              </div>
            </div>

            <p className="text-xs italic text-stone-400 font-sans">
              Precision Chemical Pricing Based on Hair Length & Density Profile
            </p>
          </div>

          {/* Length & Density Table */}
          <div className="mt-6 relative z-10 space-y-4">
            <div className="overflow-x-auto touch-scroll rounded-2xl border border-stone-800/80">
              <table className="w-full text-left text-xs min-w-[620px]">
                <thead
                  className={`text-[11px] uppercase font-sans font-bold border-b ${
                    printTheme === 'light'
                      ? 'bg-stone-100 text-stone-700 border-stone-300'
                      : 'bg-stone-950 text-stone-400 border-stone-800'
                  }`}
                >
                  <tr>
                    <th className="py-3 px-3.5">Service / Treatment</th>
                    <th className="py-3 px-3 text-center">Short (Bob)</th>
                    <th className="py-3 px-3 text-center text-amber-400">Medium (Base)</th>
                    <th className="py-3 px-3 text-center">Long (Mid-Back)</th>
                    <th className="py-3 px-3 text-center">Extra Long (Waist)</th>
                    <th className="py-3 px-3.5 text-right text-rose-400">Thick Hair (+30%)</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y font-mono ${
                    printTheme === 'light'
                      ? 'divide-stone-200 text-stone-800'
                      : 'divide-stone-900 text-stone-300'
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
                        className={printTheme === 'light' ? 'hover:bg-stone-50' : 'hover:bg-stone-900/40'}
                      >
                        <td className="py-3 px-3.5 font-sans font-bold whitespace-nowrap">
                          <div className={printTheme === 'light' ? 'text-stone-900' : 'text-white'}>
                            {s.name}
                          </div>
                          <div className="text-[10px] text-stone-500 font-normal">
                            Base: {s.durationMinutes}m • {s.category}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {curr}{shortPrice}/-
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap font-black text-amber-500 text-sm">
                          {curr}{medPrice}/-
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap font-bold">
                          {curr}{longPrice}/-
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap font-bold">
                          {curr}{xlPrice}/-
                        </td>
                        <td className="py-3 px-3.5 text-right whitespace-nowrap font-bold text-rose-400">
                          {curr}{thickPrice}/-
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Note & Paresh Sharma Signature */}
            <div
              className={`p-4 rounded-xl border text-xs font-sans space-y-2 ${
                printTheme === 'light'
                  ? 'bg-stone-50 border-stone-200 text-stone-600'
                  : 'bg-stone-950/80 border-stone-800 text-stone-400'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <span className="font-bold text-amber-500 uppercase tracking-wider">
                  Stylist Consultation & Hair Diagnosis Note:
                </span>
                <span className="font-semibold text-stone-300">
                  {salonInfo.stylistName || 'Paresh Sharma'} • Lead Hair Stylist
                </span>
              </div>
              <p className="leading-relaxed">
                Chemical treatment prices are calibrated using exact chemical volume (grams/ml) and required stylist processing time. Hair length is measured from crown to tips. Extra product bowls required for very coarse, high-density, or heavily textured hair are charged at calibrated rates.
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
                    ? 'bg-rose-600 text-white shadow-sm'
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
                    ? 'bg-rose-600 text-white shadow-sm'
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
                      className={`p-4 rounded-2xl border transition shadow-md flex flex-col justify-between ${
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
