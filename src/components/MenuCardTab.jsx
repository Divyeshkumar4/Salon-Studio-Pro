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
      <div className="bg-[#0D1424] border border-white/[0.08] rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Printer className="w-5 h-5 text-amber-400" />
            <span>Luxury Client Menu & Private Cost Audit</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Replicates the official Shiv Unisex Salon rate card styling with high-contrast luxury aesthetics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {/* View Mode Toggle */}
          <div className="bg-[#060911] p-1.5 rounded-2xl border border-white/[0.08] flex items-center w-full sm:w-auto">
            <button
              onClick={() => setViewMode('customer')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-bold transition text-center min-h-[40px] ${
                viewMode === 'customer'
                  ? 'bg-rose-600 text-white shadow-md font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Client Menu Card
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-bold transition text-center min-h-[40px] ${
                viewMode === 'audit'
                  ? 'bg-rose-600 text-white shadow-md font-extrabold'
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
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-white/[0.08] transition min-h-[40px]"
                title="Download as CSV spreadsheet"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export CSV</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 bg-gradient-to-r from-amber-400 via-rose-600 to-amber-400 hover:from-amber-300 hover:to-rose-500 text-slate-950 text-xs sm:text-sm font-black rounded-xl shadow-xl shadow-rose-950/50 transition hover:scale-105 min-h-[40px]"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODE 1: CLIENT MENU CARD (SHIV UNISEX SALON EDITION) ================= */}
      {viewMode === 'customer' && (
        <div className="bg-neutral-950 text-neutral-100 rounded-3xl p-4 sm:p-8 md:p-12 border-2 border-stone-800 shadow-2xl max-w-4xl mx-auto font-['Playfair_Display',serif] relative overflow-hidden">
          {/* Subtle Textured Background Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03)_0%,rgba(0,0,0,0.8)_100%)] pointer-events-none" />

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
              Master Hair Dresser: <span className="text-white">{salonInfo.stylistName || 'Paresh Sharma'}</span>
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
                        <span className="font-semibold text-stone-200 group-hover:text-amber-300 transition">
                          {service.name}
                        </span>
                        {service.description && (
                          <p className="text-[11px] text-stone-400 italic line-clamp-1 font-['Playfair_Display',serif]">
                            {service.description}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 font-extrabold text-white font-mono text-sm tracking-wider">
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
              <span className="font-semibold tracking-widest text-amber-400/90">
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
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-5 bg-slate-950 border-b border-slate-800 flex justify-between items-center text-xs">
            <span className="font-bold text-white tracking-wide flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>PRIVATE & CONFIDENTIAL: Master Salon Cost & Margin Audit Sheet</span>
            </span>
            <span className="text-slate-400 font-mono">
              Total Menu Items: {evaluatedServices.length}
            </span>
          </div>

          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-3 sticky left-0 bg-slate-950/95 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)]">Service Name</th>
                  <th className="py-3.5 px-2">Time</th>
                  <th className="py-3.5 px-2">Product</th>
                  <th className="py-3.5 px-2">Labor</th>
                  <th className="py-3.5 px-2">Overhead</th>
                  <th className="py-3.5 px-2">Base Cost</th>
                  <th className="py-3.5 px-2">Menu Price</th>
                  <th className="py-3.5 px-2 text-amber-400 font-bold">Rec. Quote</th>
                  <th className="py-3.5 px-2">Net Profit</th>
                  <th className="py-3.5 px-2">Margin %</th>
                  <th className="py-3.5 px-3">Health Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {evaluatedServices.map((service) => (
                  <tr key={service.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3 font-sans font-semibold text-slate-100 whitespace-nowrap sticky left-0 bg-slate-900/95 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)]">
                      {service.name}
                    </td>
                    <td className="py-3 px-2">{service.durationMinutes}m</td>
                    <td className="py-3 px-2">{curr}{service.eco.productCost.toFixed(0)}</td>
                    <td className="py-3 px-2">{curr}{service.eco.laborCost.toFixed(0)}</td>
                    <td className="py-3 px-2">{curr}{service.eco.overheadCost.toFixed(0)}</td>
                    <td className="py-3 px-2 font-bold text-white">{curr}{service.eco.baseCost.toFixed(0)}</td>
                    <td className="py-3 px-2 font-bold">{curr}{service.currentMenuPrice}</td>
                    <td className="py-3 px-2 text-amber-400 font-bold">{curr}{service.eco.recommendedPrice}</td>
                    <td
                      className={`py-3 px-2 font-bold ${
                        service.eco.currentNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {curr}{service.eco.currentNetProfit.toFixed(0)}
                    </td>
                    <td
                      className={`py-3 px-2 font-bold ${
                        service.eco.currentNetMarginPercent >= 30
                          ? 'text-emerald-400'
                          : service.eco.currentNetMarginPercent >= 15
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {service.eco.currentNetMarginPercent.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 font-sans uppercase text-[10px] font-bold">
                      {service.eco.healthStatus === 'loss' ? (
                        <span className="text-rose-400">🔴 LOSS</span>
                      ) : service.eco.healthStatus === 'low-margin' ? (
                        <span className="text-amber-400">🟡 LOW</span>
                      ) : (
                        <span className="text-emerald-400">🟢 SAFE</span>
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
