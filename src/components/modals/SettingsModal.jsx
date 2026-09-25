import React, { useState, useEffect } from 'react';
import { X, Settings, Sliders, Armchair, Percent } from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  salonData,
  onSaveSettings,
}) {
  const { salonInfo = {}, capacity = {} } = salonData || {};

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const [name, setName] = useState(salonInfo.name || 'SHIV UNISEX SALON');
  const [tagline, setTagline] = useState(salonInfo.tagline || 'Styled with Passion, Crafted with Care');
  const [stylistName, setStylistName] = useState(salonInfo.stylistName || 'Paresh Sharma');
  const [phone, setPhone] = useState(salonInfo.phone || '');
  const [address, setAddress] = useState(salonInfo.address || '');
  const [gstin, setGstin] = useState(salonInfo.gstin || '');
  const [currency, setCurrency] = useState(salonInfo.currency || '₹');
  const [defaultTargetMargin, setDefaultTargetMargin] = useState(salonInfo.defaultTargetMargin || 35);
  const [maxManualDiscount, setMaxManualDiscount] = useState(salonInfo.maxManualDiscount ?? 40);
  const [pricingModel, setPricingModel] = useState(salonInfo.pricingModel || 'margin');
  const [roundingMethod, setRoundingMethod] = useState(salonInfo.roundingMethod || 'nearest-10');
  const [defaultCostingStaffId, setDefaultCostingStaffId] = useState(salonInfo.defaultCostingStaffId || 'blended');
  const [applyStaffToAllServices, setApplyStaffToAllServices] = useState(false);
  const [gstEnabled, setGstEnabled] = useState(
    salonInfo.gstEnabled === true || (salonInfo.gstEnabled === undefined && Number(salonInfo.taxRatePercent) > 0)
  );
  const [taxRatePercent, setTaxRatePercent] = useState(
    salonInfo.taxRatePercent !== undefined && Number(salonInfo.taxRatePercent) > 0 ? salonInfo.taxRatePercent : 18
  );
  const [taxInclusive, setTaxInclusive] = useState(salonInfo.taxInclusive !== false);

  const [hairStations, setHairStations] = useState(capacity?.hairStations !== undefined ? capacity.hairStations : 4);
  const [washStations, setWashStations] = useState(capacity?.washStations !== undefined ? capacity.washStations : 2);
  const [treatmentRooms, setTreatmentRooms] = useState(capacity?.treatmentRooms !== undefined ? capacity.treatmentRooms : 1);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState(capacity?.workingDaysPerMonth || 26);
  const [operatingHoursPerDay, setOperatingHoursPerDay] = useState(capacity?.operatingHoursPerDay || 10);
  const [chairUtilizationPercent, setChairUtilizationPercent] = useState(capacity?.chairUtilizationPercent || 65);

  // Smart Occupancy Calculator Wizard state
  const [showOccWizard, setShowOccWizard] = useState(false);
  const [wizardDailyClients, setWizardDailyClients] = useState(18);
  const [wizardAvgMins, setWizardAvgMins] = useState(45);

  const [formError, setFormError] = useState('');
  // Re-sync all fields when reopened (modal stays mounted across opens).
  useEffect(() => {
    if (!isOpen) return;
    setName(salonInfo.name || 'SHIV UNISEX SALON');
    setTagline(salonInfo.tagline || 'Styled with Passion, Crafted with Care');
    setStylistName(salonInfo.stylistName || 'Paresh Sharma');
    setPhone(salonInfo.phone || '');
    setAddress(salonInfo.address || '');
    setGstin(salonInfo.gstin || '');
    setCurrency(salonInfo.currency || '₹');
    setDefaultTargetMargin(salonInfo.defaultTargetMargin || 35);
    setMaxManualDiscount(salonInfo.maxManualDiscount ?? 40);
    setPricingModel(salonInfo.pricingModel || 'margin');
    setRoundingMethod(salonInfo.roundingMethod || 'nearest-10');
    setDefaultCostingStaffId(salonInfo.defaultCostingStaffId || 'blended');
    setApplyStaffToAllServices(false);
    setGstEnabled(salonInfo.gstEnabled === true || (salonInfo.gstEnabled === undefined && Number(salonInfo.taxRatePercent) > 0));
    setTaxRatePercent(salonInfo.taxRatePercent !== undefined && Number(salonInfo.taxRatePercent) > 0 ? salonInfo.taxRatePercent : 18);
    setTaxInclusive(salonInfo.taxInclusive !== false);
    setHairStations(capacity?.hairStations !== undefined ? capacity.hairStations : 4);
    setWashStations(capacity?.washStations !== undefined ? capacity.washStations : 2);
    setTreatmentRooms(capacity?.treatmentRooms !== undefined ? capacity.treatmentRooms : 1);
    setWorkingDaysPerMonth(capacity?.workingDaysPerMonth || 26);
    setOperatingHoursPerDay(capacity?.operatingHoursPerDay || 10);
    setChairUtilizationPercent(capacity?.chairUtilizationPercent || 65);
    setShowOccWizard(false);
    setFormError('');
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanGstin = gstin.trim().toUpperCase();
    if (gstEnabled && cleanGstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(cleanGstin)) {
      setFormError('GSTIN looks invalid — it must be 15 characters (e.g. 27ABCDE1234F1Z5). Fix it or clear the field.');
      return;
    }
    const marginNum = Number(defaultTargetMargin);
    if (!Number.isFinite(marginNum) || marginNum < 5 || marginNum > 80) {
      setFormError('Target profit must be between 5% and 80%.');
      return;
    }
    const cleanPhone = phone.trim();
    if (cleanPhone && String(cleanPhone).replace(/\D/g, '').length < 10) {
      setFormError('Salon phone must have at least 10 digits (it prints on bills).');
      return;
    }
    if (gstEnabled && !(Number(taxRatePercent) > 0)) {
      setFormError('GST is enabled but the rate is 0% — set 5%, 12% or 18%, or turn GST off.');
      return;
    }
    const days = Number(workingDaysPerMonth);
    if (!Number.isFinite(days) || days < 1 || days > 31) {
      setFormError('Working days must be between 1 and 31 per month.');
      return;
    }
    const hours = Number(operatingHoursPerDay);
    if (!Number.isFinite(hours) || hours < 1 || hours > 16) {
      setFormError('Hours open must be between 1 and 16 per day.');
      return;
    }
    const wash = Number(washStations);
    if (!Number.isFinite(wash) || wash < 0 || wash > 20) {
      setFormError('Wash basins must be between 0 and 20.');
      return;
    }
    const parsedHair = Number.isFinite(Number(hairStations)) ? Math.max(0, Number(hairStations)) : 0;
    const parsedRooms = Number.isFinite(Number(treatmentRooms)) ? Math.max(0, Number(treatmentRooms)) : 0;
    const safeHairStations = (parsedHair + parsedRooms >= 1) ? parsedHair : 1;

    onSaveSettings({
      salonInfo: {
        ...salonInfo,
        name: name.trim().slice(0, 100) || 'SHIV UNISEX SALON',
        tagline: tagline.trim().slice(0, 150),
        stylistName: stylistName.trim().slice(0, 100),
        phone: cleanPhone.slice(0, 30),
        address: address.trim().slice(0, 250),
        gstin: cleanGstin.slice(0, 15),
        currency,
        defaultTargetMargin: Math.round(marginNum),
        maxManualDiscount: Math.max(0, Math.min(90, Number(maxManualDiscount) ?? 40)),
        pricingModel: pricingModel === 'markup' ? 'markup' : 'margin',
        roundingMethod,
        defaultCostingStaffId,
        gstEnabled: Boolean(gstEnabled),
        taxRatePercent: gstEnabled ? Math.max(0, Math.min(50, Number(taxRatePercent) || 0)) : 0,
        taxInclusive: gstEnabled ? taxInclusive : true,
      },
      applyStaffToAllServices: applyStaffToAllServices ? defaultCostingStaffId : undefined,
      capacity: {
        ...capacity,
        hairStations: safeHairStations,
        washStations: Number(washStations) || 1,
        treatmentRooms: parsedRooms,
        workingDaysPerMonth: Number(workingDaysPerMonth) || 26,
        operatingHoursPerDay: Number(operatingHoursPerDay) || 10,
        chairUtilizationPercent: Number(chairUtilizationPercent) || 60,
      },
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Salon settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto no-print"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0e1017] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Salon Settings &amp; Operating Parameters
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Brand profile, target margins, GST configuration, and facility station capacity.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto touch-scroll">
          {formError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {formError}
            </div>
          )}
          {/* Salon Identity */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <span>Salon Brand Identity</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Salon Business Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Lead Stylist / Creative Director</label>
                <input
                  type="text"
                  value={stylistName}
                  onChange={(e) => setStylistName(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Primary Salon Phone (Prints on client receipts)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Salon Premises Address (Prints on client receipts)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Shop 4, MG Road"
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Brand Tagline &amp; Client Promise</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Active Currency Symbol</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white outline-none cursor-pointer"
                >
                  <option value="₹">₹ (Indian Rupee - INR)</option>
                  <option value="$">$ (US Dollar - USD)</option>
                  <option value="€">€ (Euro - EUR)</option>
                  <option value="£">£ (British Pound - GBP)</option>
                  <option value="AED">AED (UAE Dirham)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing Model & Margin Settings */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-gold-300" />
              <span>Pricing Methodology &amp; Rounding Architecture</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Costing Methodology</label>
                <select
                  value={pricingModel}
                  onChange={(e) => setPricingModel(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white outline-none cursor-pointer"
                >
                  <option value="margin">Target Net Margin % (TDABC Inversion — Recommended)</option>
                  <option value="markup">Cost-Plus Markup % (Retail Markup Model)</option>
                </select>
              </div>

              <div>
                <label htmlFor="settings-margin" className="text-xs font-medium text-slate-400 block mb-1.5">Default Target Net Margin % (5% to 80%)</label>
                <input
                  id="settings-margin"
                  type="number"
                  min="5"
                  max="80"
                  value={defaultTargetMargin}
                  onChange={(e) => setDefaultTargetMargin(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-bold text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Maximum Front-Desk Discount Cap %</label>
                <input
                  type="number"
                  min="0"
                  max="90"
                  value={maxManualDiscount}
                  onChange={(e) => setMaxManualDiscount(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-bold text-white font-mono outline-none"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Sets the hard ceiling for discretionary discounts at billing. Membership packages and owner coupons are exempt from this limit.
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Menu Price Rounding Rule</label>
                <select
                  value={roundingMethod}
                  onChange={(e) => setRoundingMethod(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white outline-none cursor-pointer"
                >
                  <option value="nearest-10">Nearest {currency}10 (Standard retail - e.g. 400)</option>
                  <option value="nearest-50">Nearest {currency}50 (e.g. 450)</option>
                  <option value="nearest-100">Nearest {currency}100 (e.g. 500)</option>
                  <option value="psychological-99">Charm Pricing (.99 ending - e.g. 499)</option>
                  <option value="none">No Rounding (Exact mathematical paise)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Baseline Stylist for Service Costing</label>
                <select
                  value={defaultCostingStaffId}
                  onChange={(e) => setDefaultCostingStaffId(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2.5 text-base sm:text-xs text-white font-medium outline-none cursor-pointer"
                >
                  <option value="blended">🌟 Salon Team Blended Average (Recommended default)</option>
                  {(salonData?.staff || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      ✂️ {s.name} ({s.role})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Used by default for all services created or calculated without a specific stylist assignment.
                </span>
                <label className="flex items-center gap-2 mt-2 pt-1.5 border-t border-white/[0.06] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyStaffToAllServices}
                    onChange={(e) => setApplyStaffToAllServices(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-[11px] text-amber-300 font-medium">
                    Re-calibrate all existing salon menu services with this default stylist on save
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Tax & GST Settings (Optional Feature) */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-gold-300" />
                <span>Goods &amp; Services Tax (GST / Sales Tax)</span>
              </h4>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                gstEnabled
                  ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/60'
                  : 'text-slate-400 border-slate-700 bg-slate-800/60'
              }`}>
                {gstEnabled ? 'Active' : 'Disabled'}
              </span>
            </div>

            {/* Feature Toggle Card */}
            <div className="p-4 rounded-2xl bg-[#0e1017] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Is Shiv Unisex Salon registered for GST?
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5 leading-relaxed">
                    Salons with annual turnover under the legal threshold (₹20 Lakhs in India) are exempt from registration. Keep disabled if operating on net retail pricing.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={gstEnabled}
                  aria-label="GST registration toggle"
                  onClick={() => setGstEnabled(!gstEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    gstEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                  title={gstEnabled ? 'Click to disable GST calculations' : 'Click to enable GST calculations'}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      gstEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {!gstEnabled ? (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-slate-300 flex items-start gap-2.5">
                  <span className="text-emerald-400 text-base leading-none">🌿</span>
                  <div className="leading-relaxed">
                    <strong className="text-emerald-300">Tax-Exempt Retail Mode:</strong> 100% of customer price is retained as gross salon revenue. Tax breakdowns will not print on client receipts.
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-3 border-t border-white/[0.06]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">
                        Statutory GST Rate (%)
                      </label>
                      <div className="flex gap-1.5 mb-2">
                        {[
                          { label: '18% Standard', val: 18 },
                          { label: '5% Composition', val: 5 },
                          { label: '12% Reduced', val: 12 },
                        ].map((preset) => (
                          <button
                            key={preset.val}
                            type="button"
                            onClick={() => setTaxRatePercent(preset.val)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                              Number(taxRatePercent) === preset.val
                                ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-950 font-black'
                                : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.1]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="0"
                        max="28"
                        value={taxRatePercent}
                        onChange={(e) => setTaxRatePercent(e.target.value)}
                        placeholder="e.g. 18"
                        className="w-full bg-[#11131c] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm font-bold text-white outline-none focus:border-gold-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-400 block mt-1">
                        18% is statutory GST for beauty salons under SAC 9997; 5% for composition scheme.
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">
                        Tax Presentation Mode
                      </label>
                      <div className="space-y-2 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="taxMode"
                            checked={taxInclusive}
                            onChange={() => setTaxInclusive(true)}
                            className="accent-gold-500 cursor-pointer"
                          />
                          <span className="text-xs text-slate-200">
                            <strong>Tax-Inclusive (MRP)</strong> (Menu price includes GST)
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="taxMode"
                            checked={!taxInclusive}
                            onChange={() => setTaxInclusive(false)}
                            className="accent-gold-500 cursor-pointer"
                          />
                          <span className="text-xs text-slate-200">
                            <strong>Tax-Exclusive</strong> (Tax added on top at bill checkout)
                          </span>
                        </label>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-2">
                        Retail beauty salons standardly use <strong>Tax-Inclusive</strong> so clients pay what is printed on the menu card.
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      GSTIN (15-character identifier — prints on client tax invoices)
                    </label>
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="e.g. 27ABCDE1234F1Z5"
                      maxLength={15}
                      className="w-full bg-[#11131c] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm font-bold text-white outline-none focus:border-gold-500 font-mono uppercase"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Salon Physical Capacity & Operating Hours */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Armchair className="w-4 h-4 text-gold-300" />
                <span>Facility Stations &amp; Chair Capacity</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Hair Styling Chairs</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={hairStations}
                  onChange={(e) => setHairStations(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2 text-base sm:text-sm text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Shampoo / Backwash Stations</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={washStations}
                  onChange={(e) => setWashStations(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2 text-base sm:text-sm text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Spa &amp; Treatment Rooms</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={treatmentRooms}
                  onChange={(e) => setTreatmentRooms(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2 text-base sm:text-sm text-white font-mono outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Monthly Operating Days (Days open/month)</label>
                <input
                  type="number"
                  min="15"
                  max="31"
                  value={workingDaysPerMonth}
                  onChange={(e) => setWorkingDaysPerMonth(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2 text-base sm:text-sm text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5">Daily Operating Shift (Hours open/day)</label>
                <input
                  type="number"
                  min="6"
                  max="16"
                  value={operatingHoursPerDay}
                  onChange={(e) => setOperatingHoursPerDay(e.target.value)}
                  className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 rounded-xl px-3 py-2 text-base sm:text-sm text-white font-mono outline-none"
                />
              </div>
            </div>

            {/* Dedicated Shop Chair Occupancy Card with Presets and Helper Wizard */}
            <div className="bg-[#0e1017]/90 p-4 rounded-2xl border border-gold-500/25 space-y-3 mt-2">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Estimated Practical Chair Utilization:</span>
                    <span className="text-amber-400 font-mono text-sm">{chairUtilizationPercent}%</span>
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Percentage of open hours styling chairs are occupied with paying clients. Fixed rent and electricity run continuously regardless of occupancy.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowOccWizard(!showOccWizard)}
                  className="text-[11px] font-bold text-gold-300 hover:text-gold-200 underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                >
                  <span>{showOccWizard ? 'Hide Occupancy Calculator' : 'Occupancy Calibration Wizard'}</span>
                </button>
              </div>

              {/* 1-Click Everyday Salon Presets */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setChairUtilizationPercent(25)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                    Number(chairUtilizationPercent) === 25
                      ? 'bg-slate-500/20 border-slate-400 text-white shadow-sm'
                      : 'bg-[#11131c] border-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-200">Off-Peak (25%)</span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">Low season or launch phase</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChairUtilizationPercent(45)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                    chairUtilizationPercent === 45
                      ? 'bg-gold-500/12 border-gold-400 text-white shadow-sm'
                      : 'bg-[#11131c] border-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-200">Moderate (45%)</span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">Developing salon or slow shifts</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChairUtilizationPercent(65)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                    chairUtilizationPercent === 65
                      ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-sm'
                      : 'bg-[#11131c] border-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-bold text-emerald-300">Steady (65% - Benchmark)</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">Healthy industry average</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChairUtilizationPercent(85)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                    chairUtilizationPercent === 85
                      ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                      : 'bg-[#11131c] border-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-bold text-amber-300">Peak / Festive (85%)</span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">High wedding &amp; holiday volume</span>
                </button>
              </div>

              {/* Interactive 2-Question Smart Wizard for Occupancy */}
              {showOccWizard && (
                <div className="bg-[#0e1017] p-3.5 rounded-xl border border-gold-500/30 space-y-3 animate-in fade-in duration-200">
                  <span className="text-xs font-bold text-gold-200 block">
                    Chair Occupancy Calibration Wizard:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Estimated daily client appointments across all stations:</label>
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={wizardDailyClients}
                        onChange={(e) => setWizardDailyClients(Number(e.target.value))}
                        className="w-full bg-[#0e1017] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Average service duration per client (minutes):</label>
                      <input
                        type="number"
                        min="10"
                        max="240"
                        value={wizardAvgMins}
                        onChange={(e) => setWizardAvgMins(Number(e.target.value))}
                        className="w-full bg-[#0e1017] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white font-bold outline-none"
                      />
                    </div>
                  </div>

                  {(() => {
                    const totalStations = Math.max(1, (Number(hairStations) || 0) + (Number(treatmentRooms) || 0));
                    const dailyAvailMinutes = totalStations * (Number(operatingHoursPerDay) || 10) * 60;
                    const dailyClientMinutes = wizardDailyClients * wizardAvgMins;
                    const computedOcc = Math.min(95, Math.max(15, Math.round((dailyClientMinutes / Math.max(1, dailyAvailMinutes)) * 100)));

                    return (
                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                        <span className="text-slate-300">
                          Result: <strong>{wizardDailyClients} clients</strong> × {wizardAvgMins}m across {totalStations} stations = <strong className="text-amber-300">{computedOcc}% Occupancy</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setChairUtilizationPercent(computedOcc);
                            setShowOccWizard(false);
                          }}
                          className="px-3 py-1 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold rounded-lg text-xs cursor-pointer"
                        >
                          Apply {computedOcc}%
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-black/50 min-h-[44px] flex items-center justify-center transition cursor-pointer"
            >
              Save Salon Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
