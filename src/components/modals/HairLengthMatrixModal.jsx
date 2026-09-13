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
        className="bg-[#0d1528] border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header — unified indigo brand, 3-step guidance */}
        <div className="p-4 sm:p-6 bg-slate-950/60 border-b border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5" />
                <span>Hair Length & Thickness Pricing Engine</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                4 Lengths × 2 Thickness Tiers
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white mt-1.5">
              Exact Price for Every Hair Length
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              3 quick steps — pick service, length, thickness — and quote a rate that covers extra bowls + stylist time. No guessing.
            </p>
            <div className="flex items-center gap-1.5 mt-2.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-500/30">1 Service</span>
              <ArrowRight className="w-3 h-3 text-slate-600" />
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-500/30">2 Length</span>
              <ArrowRight className="w-3 h-3 text-slate-600" />
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-500/30">3 Thickness</span>
            </div>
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
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 touch-scroll">
          {/* Step 1 — Service Selector & Base Info Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950/70 p-3.5 sm:p-4 rounded-2xl border border-slate-800/80">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center">1</span>
                Choose service (medium hair = base rate)
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-white font-bold text-sm outline-none cursor-pointer min-h-[48px]"
              >
                {variableServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category} • Base Menu: {curr}{s.currentMenuPrice})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 pt-1 sm:pt-5">
              <div className="bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800 text-right min-w-[104px]">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base price
                </span>
                <span className="font-mono font-black text-white text-base tabular-nums">
                  {curr}{activeService?.currentMenuPrice || 0}
                </span>
              </div>
              <div className="bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800 text-right min-w-[96px]">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Base time
                </span>
                <span className="font-mono font-black text-white text-base tabular-nums">
                  {activeService?.durationMinutes || 0}m
                </span>
              </div>
            </div>
          </div>

          {/* Steps 2+3 — Live Quote Card for Reception / Consultation */}
          <div className="bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-indigo-500/30 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider block">
                  Instant chair-side quote — tap length, tap thickness, read the rate
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">
                  Quote for {activeService?.name}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border border-slate-700 min-h-[44px]"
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
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center">2</span>
                  How long is the hair?
                </label>
                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2">
                  {Object.entries(HAIR_LENGTH_TIERS).map(([key, tier]) => {
                    const selected = activeLength === key;
                    const barW = key === 'short' ? '25%' : key === 'medium' ? '50%' : key === 'long' ? '75%' : '100%';
                    const helper =
                      key === 'short' ? 'Less bowl, quicker chair' :
                      key === 'medium' ? 'Standard recipe (base)' :
                      key === 'long' ? 'Extra bowl • more time' : 'Double bowl • longest chair';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveLength(key)}
                        aria-pressed={selected}
                        className={`p-3 rounded-xl text-left transition border cursor-pointer min-h-[64px] ${
                          selected
                            ? 'bg-indigo-500/15 border-indigo-500/50 shadow-md'
                            : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="text-[13px] font-bold text-white leading-tight">{tier.label}</div>
                          {selected && <Check className="w-4 h-4 text-indigo-300 shrink-0" />}
                        </div>
                        <div className="h-1 rounded-full bg-slate-800 mt-2 overflow-hidden">
                          <div className={`h-1 rounded-full ${selected ? 'bg-indigo-400' : 'bg-slate-600'}`} style={{ width: barW }} />
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1.5 font-medium">{helper}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          Cream {tier.productMultiplier}x • Time {tier.timeMultiplier}x
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Density Selector */}
              <div>
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center">3</span>
                  How thick is the hair?
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(HAIR_DENSITY_TIERS).map(([key, tier]) => {
                    const selected = activeDensity === key;
                    const isThick = key === 'thick';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveDensity(key)}
                        aria-pressed={selected}
                        className={`p-3 rounded-xl text-left transition border cursor-pointer ${
                          selected
                            ? 'bg-indigo-500/15 border-indigo-500/50 shadow-md'
                            : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[13px] font-bold text-white">
                            {isThick ? 'Thick / heavy hair' : 'Normal hair'}
                            <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-slate-700 bg-slate-800 text-slate-300">
                              {isThick ? '+30% cream • +20% time' : 'Standard bowl'}
                            </span>
                          </div>
                          {selected && <Check className="w-4 h-4 text-indigo-300 shrink-0" />}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">{tier.description}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                  <span>Unsure? Choose <strong className="text-slate-300">Normal</strong> at consultation, upgrade to <strong className="text-slate-300">Thick</strong> if you open a second bowl.</span>
                </p>
              </div>
            </div>

            {/* Calculated Quote Output Box */}
            {activeQuoteEco && (
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="text-xs text-slate-300">
                    Charge for{' '}
                    <strong className="text-white">{HAIR_LENGTH_TIERS[activeLength]?.label}</strong>
                    {' '}•{' '}
                    <strong className="text-white">{HAIR_DENSITY_TIERS[activeDensity]?.label}</strong>
                  </div>
                  <div className="flex items-center gap-2 text-xs justify-center sm:justify-start flex-wrap">
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-indigo-300" />
                      {activeQuoteEco.durationMinutes} mins chair
                    </span>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-semibold">
                      <FlaskConical className="w-3.5 h-3.5 text-indigo-300" />
                      Cream {curr}{activeQuoteEco.productCost.toFixed(0)}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold">
                      Keeps {curr}{activeQuoteEco.recommendedNetProfit.toFixed(0)} ({activeQuoteEco.recommendedNetMarginPercent.toFixed(0)}%)
                    </span>
                  </div>
                </div>

                <div className="text-center sm:text-right shrink-0">
                  <span className="text-[10px] uppercase tracking-wider text-indigo-300 font-bold block">
                    Tell the client
                  </span>
                  <span className="text-3xl font-black font-mono text-white tabular-nums">
                    {curr}{activeQuoteEco.recommendedPrice}/-
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Full 8-Variant Complete Rate Matrix Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-300" />
                <span>All 8 rates at a glance — tap any row to quote it</span>
              </h4>
              <span className="text-[11px] text-slate-500">Tap a row ↑ to load it in the quote box</span>
            </div>

            <div className="bg-slate-950/70 rounded-2xl border border-slate-800 overflow-x-auto touch-scroll mobile-table-scroll">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-slate-900/80 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3.5">Hair length</th>
                    <th className="py-3 px-3">Thickness</th>
                    <th className="py-3 px-3">Chair time</th>
                    <th className="py-3 px-3">Cream cost</th>
                    <th className="py-3 px-3">Salon cost</th>
                    <th className="py-3 px-3 text-center text-indigo-200 font-bold">Charge client</th>
                    <th className="py-3 px-3.5 text-right text-emerald-300 font-bold">You keep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono text-slate-300">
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
                          isSelected ? 'bg-indigo-500/12 text-white' : 'hover:bg-slate-900/60'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-sans font-bold text-slate-100">
                          {row.lengthLabel}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          {row.densityKey === 'thick' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 whitespace-nowrap">
                              Thick (+30%)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">Normal</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-300 tabular-nums">
                          {row.durationMinutes} mins
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-200 tabular-nums">
                          {curr}{row.productCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap font-bold text-slate-300 tabular-nums">
                          {curr}{row.baseCost.toFixed(0)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap font-black text-white text-sm tabular-nums">
                          {curr}{row.recommendedPrice}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-emerald-400 tabular-nums">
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
          <div className="bg-slate-900/60 p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-300" />
                <span>Put length-wise rates on your menu card?</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Adds 4 ready items for{' '}
                <strong className="text-white">{activeService?.name}</strong> — Short / Medium / Long / Extra Long — with correct cream quantity and chair time.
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
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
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
