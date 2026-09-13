import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Scissors,
  Clock,
  FlaskConical,
  Building2,
  Sparkles,
  Check,
  Plus,
  ArrowRight,
  Info,
  ShieldCheck,
  Copy,
  Layers,
} from 'lucide-react';
import {
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  calculateLengthAdjustedPricing,
  calculateFullHairMatrix,
  isHairVariableService,
} from '../../utils/pricingCalculations';

export default function HairLengthMatrixModal({
  isOpen,
  onClose,
  service,
  salonData,
  onAddLengthVariantsToMenu,
  onUpdateServicePrice,
}) {
  if (!isOpen) return null;

  const { salonInfo, services } = salonData;
  const curr = salonInfo.currency || '₹';

  // Filter variable services for selector
  const variableServices = useMemo(() => {
    const list = Array.isArray(services) ? services : [];
    const filtered = list.filter(isHairVariableService);
    return filtered.length > 0 ? filtered : list;
  }, [services]);

  const [selectedServiceId, setSelectedServiceId] = useState(
    service?.id || variableServices[0]?.id || services?.[0]?.id || ''
  );

  useEffect(() => {
    if (service?.id) {
      setSelectedServiceId(service.id);
    }
  }, [service]);

  const activeService = useMemo(() => {
    return (services || []).find((s) => s.id === selectedServiceId) || service || services?.[0];
  }, [services, selectedServiceId, service]);

  const [activeLength, setActiveLength] = useState('medium');
  const [activeDensity, setActiveDensity] = useState('normal');
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [createdNotice, setCreatedNotice] = useState(false);

  // Full 8-combination matrix calculation
  const fullMatrixData = useMemo(() => {
    if (!activeService) return null;
    return calculateFullHairMatrix(activeService, salonData);
  }, [activeService, salonData]);

  // Specific single selection evaluation
  const activeQuoteEco = useMemo(() => {
    if (!activeService) return null;
    return calculateLengthAdjustedPricing(activeService, activeLength, salonData, activeDensity);
  }, [activeService, activeLength, activeDensity, salonData]);

  const handleCopyQuote = () => {
    if (!activeQuoteEco) return;
    const text = `💇 ${activeService.name}\n• Length: ${HAIR_LENGTH_TIERS[activeLength]?.label}\n• Density: ${HAIR_DENSITY_TIERS[activeDensity]?.label}\n• Estimated Duration: ${activeQuoteEco.durationMinutes} mins\n• Recommended Rate: ${curr}${activeQuoteEco.recommendedPrice}/-`;
    navigator.clipboard?.writeText(text);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  const handleCreateMenuVariants = () => {
    if (!activeService || !onAddLengthVariantsToMenu) return;
    const lengthKeys = ['short', 'medium', 'long', 'extraLong'];
    const newVariants = lengthKeys.map((lKey) => {
      const tierEco = calculateLengthAdjustedPricing(activeService, lKey, salonData, 'normal');
      const tierInfo = HAIR_LENGTH_TIERS[lKey];
      return {
        ...activeService,
        id: `srv-${Date.now()}-${lKey}`,
        name: `${activeService.name} (${tierInfo.shortLabel})`,
        durationMinutes: tierEco.durationMinutes,
        handsOnMinutes: tierEco.handsOnMinutes,
        currentMenuPrice: tierEco.recommendedPrice,
        materials: (activeService.materials || []).map((m) => ({
          ...m,
          quantity: Math.round((Number(m.quantity) || 0) * tierInfo.productMultiplier * 10) / 10,
        })),
        description: `${activeService.description || activeService.name} for ${tierInfo.label}`,
        isVariableLength: false,
      };
    });

    onAddLengthVariantsToMenu(newVariants);
    setCreatedNotice(true);
    setTimeout(() => setCreatedNotice(false), 3000);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#0B101D] border-b border-white/[0.06] flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5" />
                <span>Hair Length & Thickness Pricing Engine</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                4 Lengths × 2 Thickness Tiers
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white mt-1">
              Precision Hair Length & Density Multiplier
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Never guess rates for chemical treatments, spas, or styling. Account for extra chemical bowls and stylist time for longer or thicker hair.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 touch-scroll">
          {/* Service Selector & Base Info Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950/80 p-3.5 sm:p-4 rounded-2xl border border-white/[0.06]">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Select Service
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full bg-[#0D1424] border border-white/[0.08] focus:border-indigo-500/80 rounded-xl px-3 py-2 text-white font-bold text-sm outline-none cursor-pointer"
              >
                {variableServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category} • Base Menu: {curr}{s.currentMenuPrice})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 shrink-0 pt-1 sm:pt-0">
              <div className="bg-[#0D1424] px-3.5 py-2 rounded-xl border border-white/[0.08] text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base Menu Price
                </span>
                <span className="font-mono font-black text-amber-400 text-base">
                  {curr}{activeService?.currentMenuPrice || 0}
                </span>
              </div>
              <div className="bg-[#0D1424] px-3.5 py-2 rounded-xl border border-white/[0.08] text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base Chair Time
                </span>
                <span className="font-mono font-black text-white text-base">
                  {activeService?.durationMinutes || 0}m
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Live Quote Card for Reception / Consultation */}
          <div className="bg-gradient-to-br from-slate-900 via-[#0B101D] to-slate-950 p-5 rounded-2xl border border-amber-500/30 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  Quick Client Quote Estimator
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">
                  Consultation Quote for {activeService?.name}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
                >
                  {copiedQuote ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedQuote ? 'Copied!' : 'Copy Quote'}</span>
                </button>
              </div>
            </div>

            {/* Length & Density Toggle Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Length Selector */}
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-2">
                  1. Select Hair Length Tier
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveLength(key)}
                      className={`p-2.5 rounded-xl text-left transition border cursor-pointer ${
                        activeLength === key
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 font-bold shadow-md'
                          : 'bg-slate-950/70 text-slate-400 border-white/[0.06] hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{tier.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Chem: {tier.productMultiplier}x • Time: {tier.timeMultiplier}x
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Density Selector */}
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-2">
                  2. Select Hair Thickness / Density
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(HAIR_DENSITY_TIERS).map(([key, tier]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveDensity(key)}
                      className={`p-2.5 rounded-xl text-left transition border cursor-pointer ${
                        activeDensity === key
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 font-bold shadow-md'
                          : 'bg-slate-950/70 text-slate-400 border-white/[0.06] hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{tier.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{tier.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Calculated Quote Output Box */}
            {activeQuoteEco && (
              <div className="bg-[#060911] p-4 rounded-xl border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-xs text-slate-400">
                    Recommended Quote for{' '}
                    <strong className="text-white">{HAIR_LENGTH_TIERS[activeLength]?.label}</strong> with{' '}
                    <strong className="text-rose-300">{HAIR_DENSITY_TIERS[activeDensity]?.label}</strong>:
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 justify-center sm:justify-start">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {activeQuoteEco.durationMinutes} mins chair time
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <FlaskConical className="w-3.5 h-3.5 text-rose-400" />
                      Chem Cost: {curr}{activeQuoteEco.productCost.toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="text-center sm:text-right">
                  <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold block">
                    Recommended Rate
                  </span>
                  <span className="text-3xl font-black font-mono text-white tabular-nums">
                    {curr}{activeQuoteEco.recommendedPrice}/-
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">
                    +{curr}{activeQuoteEco.recommendedNetProfit.toFixed(0)} Profit ({activeQuoteEco.recommendedNetMarginPercent.toFixed(0)}%)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Full 8-Variant Complete Rate Matrix Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Complete 8-Tier Length & Density Matrix for Menu Card</span>
              </h4>
              <span className="text-[11px] text-slate-400">All prices TDABC verified</span>
            </div>

            <div className="bg-slate-950/90 rounded-2xl border border-white/[0.08] overflow-x-auto touch-scroll">
              <table className="w-full text-left text-xs min-w-[620px]">
                <thead className="bg-[#0B101D] text-slate-400 text-[10px] uppercase border-b border-white/[0.06]">
                  <tr>
                    <th className="py-3 px-3.5">Hair Length Tier</th>
                    <th className="py-3 px-3">Density Type</th>
                    <th className="py-3 px-3">Chair Time</th>
                    <th className="py-3 px-3">Chemical Cost</th>
                    <th className="py-3 px-3">Total Base Cost</th>
                    <th className="py-3 px-3 text-center text-amber-400 font-bold">Suggested Rate</th>
                    <th className="py-3 px-3.5 text-right text-emerald-400 font-bold">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono text-slate-300">
                  {fullMatrixData?.matrix.map((row) => {
                    const isSelected = row.lengthKey === activeLength && row.densityKey === activeDensity;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          setActiveLength(row.lengthKey);
                          setActiveDensity(row.densityKey);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-amber-500/10 text-white' : 'hover:bg-slate-900/60'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-sans font-bold text-slate-200">
                          {row.lengthLabel}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          {row.densityKey === 'thick' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              Thick / Coarse (+30%)
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Normal</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-300">
                          {row.durationMinutes} mins
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-rose-300">
                          {curr}{row.productCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap font-bold text-slate-300">
                          {curr}{row.baseCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap font-black text-amber-400 text-sm">
                          {curr}{row.recommendedPrice}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-emerald-400">
                          +{curr}{row.recommendedNetProfit.toFixed(0)} ({row.recommendedNetMarginPercent.toFixed(0)}%)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Callout: 1-Click Menu Variant Generator */}
          <div className="bg-[#0B101D] p-4 sm:p-5 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Want Separate Length Items on Your Price Menu?</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Automatically generates 4 separate catalog services (Short, Medium, Long, Extra Long) for{' '}
                <strong className="text-white">{activeService?.name}</strong> with calibrated chemical recipes and durations.
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2">
              {createdNotice && (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Added to Menu!
                </span>
              )}
              {onAddLengthVariantsToMenu && (
                <button
                  type="button"
                  onClick={handleCreateMenuVariants}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-950/40 cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add 4 Length Variants to Menu</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0B101D] border-t border-white/[0.06] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Safely covers chemicals, chair overhead & Paresh Sharma labor</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
