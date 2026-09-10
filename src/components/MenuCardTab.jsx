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
} from 'lucide-react';
import { calculateServiceEconomics } from '../utils/pricingCalculations';
import SalonLogo from './SalonLogo';

export default function MenuCardTab({ salonData }) {
  const { salonInfo, services } = salonData;
  const curr = salonInfo.currency || '₹';

  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'audit'

  // Pre-calculate economics for audit view
  const evaluatedServices = useMemo(() => {
    return services.map((s) => ({
      ...s,
      eco: calculateServiceEconomics(s, salonData),
    }));
  }, [services, salonData]);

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
    window.print();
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
      `"${s.category}"`,
      `"${s.name}"`,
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

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${salonInfo.name.toLowerCase().replace(/\s+/g, '_')}_cost_audit.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] ${
                viewMode === 'customer'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Client Menu Card
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center min-h-[34px] ${
                viewMode === 'audit'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Owner Cost Audit
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {/* Export / Print Buttons */}
            {viewMode === 'audit' && (
              <button
                onClick={handleExportCSV}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700/80 transition min-h-[38px] active:scale-95 shadow-sm"
                title="Download as CSV spreadsheet"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export CSV</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400 hover:from-amber-300 hover:to-rose-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-rose-950/40 transition active:scale-95 min-h-[38px]"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODE 1: CLIENT MENU CARD (SHIV UNISEX SALON EDITION) ================= */}
      {viewMode === 'customer' && (
        <div className="bg-[#05070e] text-neutral-100 rounded-3xl p-5 sm:p-8 md:p-12 border-2 border-stone-800/90 shadow-2xl max-w-4xl mx-auto font-['Playfair_Display',serif] relative overflow-hidden">
          {/* Subtle Textured Background Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.03)_0%,rgba(0,0,0,0.85)_100%)] pointer-events-none" />

          {/* Elegant Salon Cover Header matching Shiv Unisex Salon Page 1 */}
          <div className="text-center pb-10 border-b-2 border-amber-500/30 space-y-3 relative z-10">
            <div className="mx-auto flex justify-center mb-2">
              <SalonLogo size={80} />
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl sm:text-5xl font-black tracking-widest text-white uppercase font-['Cinzel',serif]">
                SHIV UNISEX
              </h1>
              <div className="text-2xl sm:text-4xl font-extrabold tracking-wider text-rose-500 uppercase italic">
                SALON
              </div>
            </div>

            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto my-3" />

            <p className="text-xs sm:text-sm italic text-amber-300 font-sans tracking-wide">
              "{salonInfo.tagline || 'Styled with Passion, Crafted with Care.'}"
            </p>
            <p className="text-xs text-stone-400 uppercase tracking-widest font-sans font-semibold">
              Master Hair Dresser: <span className="text-white font-bold">{salonInfo.stylistName || 'Paresh Sharma'}</span>
            </p>
          </div>

          {/* Grouped Services Menu Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 mt-10 relative z-10">
            {Object.entries(groupedCategories).map(([category, items]) => (
              <div key={category} className="space-y-3.5 print-page-break-avoid">
                {/* Category Header */}
                <div className="flex items-center gap-3 border-b-2 border-rose-500/40 pb-2">
                  <h3 className="text-xl font-black text-amber-300 uppercase tracking-widest font-['Cinzel',serif]">
                    {category}
                  </h3>
                  <div className="h-0.5 flex-1 bg-gradient-to-r from-rose-500/40 to-transparent" />
                </div>

                {/* Items in this Category */}
                <div className="space-y-2.5 font-sans">
                  {items.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-baseline justify-between text-xs sm:text-sm group border-b border-stone-800/60 pb-1.5"
                    >
                      <div className="pr-3">
                        <span className="font-bold text-stone-200 group-hover:text-amber-300 transition">
                          {service.name}
                        </span>
                        {service.description && (
                          <p className="text-[11px] text-stone-400 italic line-clamp-1 font-['Playfair_Display',serif]">
                            {service.description}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 font-black text-white font-mono text-sm tracking-wider">
                        {curr}{service.currentMenuPrice}/-*
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Master Stylist Tribute Page Footer (Matching Page 11 of PDF) */}
          <div className="mt-14 pt-8 border-t-2 border-stone-800 text-center relative z-10 space-y-3">
            <p className="text-xs sm:text-sm text-stone-300 italic max-w-lg mx-auto font-sans leading-relaxed">
              “Meet the hands behind your perfect look. Styled with passion, crafted with care.”
            </p>
            <div className="text-sm font-bold text-amber-400 font-sans tracking-wide">
              {salonInfo.stylistName || 'Paresh Sharma'} • Master Hair Dresser
            </div>

            <div className="pt-4 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-stone-400 text-xs font-sans">
              <span className="font-bold tracking-widest text-amber-400/90">
                ( * ) TERMS AND CONDITIONS APPLIED
              </span>
              <span className="text-[11px] text-stone-400">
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

      {/* ================= MODE 2: INTERNAL COST & MARGIN AUDIT LEDGER ================= */}
      {viewMode === 'audit' && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
          <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex justify-between items-center text-xs">
            <span className="font-bold text-white tracking-wide flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>PRIVATE & CONFIDENTIAL: Master Salon Cost & Margin Audit Sheet</span>
            </span>
            <span className="text-slate-400 font-mono font-medium">
              {evaluatedServices.length} Total Services
            </span>
          </div>

          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/90 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3.5 px-3 sticky left-0 bg-slate-950 z-20 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[180px]">Service Name</th>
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
                    <td className="py-3 px-3 font-sans font-bold text-slate-100 whitespace-nowrap sticky left-0 bg-slate-900/95 z-10 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[180px]">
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
  );
}
