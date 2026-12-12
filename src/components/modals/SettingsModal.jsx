import React, { useState, useEffect, useMemo } from 'react';
import { defaultSalonData } from '../../data/defaultSalonData';
import { Settings, AlertTriangle } from 'lucide-react';
import { getOutboxSummary, clearDeadLetterOps, retryDeadLetterOps } from '../../services/dataAccess';
import { ModalDialog, Button, TextInput, SelectInput, StatusBadge } from '../kit';

export default function SettingsModal({
  isOpen,
  onClose,
  salonData,
  onSaveSettings,
  currentUser,
  onRetryOutbox,
}) {
  const { salonInfo = {}, capacity = {} } = salonData || {};
  const [outboxRev, setOutboxRev] = useState(0);
  const outboxSummary = useMemo(
    () => (isOpen ? getOutboxSummary(null, currentUser?.id) : { total: 0, pending: 0, deadLetter: 0, lastError: '' }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, outboxRev, currentUser?.id]
  );

  const [section, setSection] = useState('identity'); // 'identity' | 'pricing' | 'capacity'
  const [name, setName] = useState(salonInfo.name || defaultSalonData.salonInfo.name);
  const [tagline, setTagline] = useState(salonInfo.tagline ?? defaultSalonData.salonInfo.tagline);
  const [stylistName, setStylistName] = useState(salonInfo.stylistName ?? defaultSalonData.salonInfo.stylistName);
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
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(salonInfo.loyaltyEnabled !== false);
  const [loyaltyPointsPerRs, setLoyaltyPointsPerRs] = useState(salonInfo.loyaltyPointsPerRs ?? 100);
  const [loyaltyRupeePerPoint, setLoyaltyRupeePerPoint] = useState(salonInfo.loyaltyRupeePerPoint ?? 1);
  const [loyaltyMaxRedeemPercent, setLoyaltyMaxRedeemPercent] = useState(salonInfo.loyaltyMaxRedeemPercent ?? 20);
  const [loyaltyMinPoints, setLoyaltyMinPoints] = useState(salonInfo.loyaltyMinPoints ?? 0);

  const [hairStations, setHairStations] = useState(capacity?.hairStations !== undefined ? capacity.hairStations : 4);
  const [washStations, setWashStations] = useState(capacity?.washStations !== undefined ? capacity.washStations : 2);
  const [treatmentRooms, setTreatmentRooms] = useState(capacity?.treatmentRooms !== undefined ? capacity.treatmentRooms : 1);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState(capacity?.workingDaysPerMonth || 26);
  const [operatingHoursPerDay, setOperatingHoursPerDay] = useState(capacity?.operatingHoursPerDay || 10);
  const [chairUtilizationPercent, setChairUtilizationPercent] = useState(capacity?.chairUtilizationPercent || 65);

  const [showOccWizard, setShowOccWizard] = useState(false);
  const [wizardDailyClients, setWizardDailyClients] = useState(18);
  const [wizardAvgMins, setWizardAvgMins] = useState(45);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(salonInfo.name || defaultSalonData.salonInfo.name);
    setTagline(salonInfo.tagline ?? defaultSalonData.salonInfo.tagline);
    setStylistName(salonInfo.stylistName ?? defaultSalonData.salonInfo.stylistName);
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
    setGstEnabled(
      salonInfo.gstEnabled === true ||
        (salonInfo.gstEnabled === undefined && Number(salonInfo.taxRatePercent) > 0)
    );
    setTaxRatePercent(
      salonInfo.taxRatePercent !== undefined && Number(salonInfo.taxRatePercent) > 0
        ? salonInfo.taxRatePercent
        : 18
    );
    setTaxInclusive(salonInfo.taxInclusive !== false);
    setLoyaltyEnabled(salonInfo.loyaltyEnabled !== false);
    setLoyaltyPointsPerRs(salonInfo.loyaltyPointsPerRs ?? 100);
    setLoyaltyRupeePerPoint(salonInfo.loyaltyRupeePerPoint ?? 1);
    setLoyaltyMaxRedeemPercent(salonInfo.loyaltyMaxRedeemPercent ?? 20);
    setLoyaltyMinPoints(salonInfo.loyaltyMinPoints ?? 0);
    setHairStations(capacity?.hairStations !== undefined ? capacity.hairStations : 4);
    setWashStations(capacity?.washStations !== undefined ? capacity.washStations : 2);
    setTreatmentRooms(capacity?.treatmentRooms !== undefined ? capacity.treatmentRooms : 1);
    setWorkingDaysPerMonth(capacity?.workingDaysPerMonth || 26);
    setOperatingHoursPerDay(capacity?.operatingHoursPerDay || 10);
    setChairUtilizationPercent(capacity?.chairUtilizationPercent || 65);
    setShowOccWizard(false);
    setFormError('');
    setOutboxRev((v) => v + 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanGstin = gstin.trim().toUpperCase();
    if (
      gstEnabled &&
      cleanGstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(cleanGstin)
    ) {
      setFormError(
        'GSTIN must be 15 characters (e.g. 27ABCDE1234F1Z5). Correct it or clear the field.'
      );
      setSection('pricing');
      return;
    }
    const marginNum = Number(defaultTargetMargin);
    if (!Number.isFinite(marginNum) || marginNum < 5 || marginNum > 80) {
      setFormError('Target profit margin must be between 5% and 80%.');
      setSection('pricing');
      return;
    }
    const cleanPhone = phone.trim();
    if (cleanPhone && String(cleanPhone).replace(/\D/g, '').length < 10) {
      setFormError('Salon phone must have at least 10 digits (it prints on bills).');
      setSection('identity');
      return;
    }
    if (gstEnabled && !(Number(taxRatePercent) > 0)) {
      setFormError('GST is active, so enter a rate like 5%, 12%, or 18% — or switch GST off.');
      setSection('pricing');
      return;
    }
    if (loyaltyEnabled) {
      const lp = Number(loyaltyPointsPerRs);
      const rv = Number(loyaltyRupeePerPoint);
      const mr = Number(loyaltyMaxRedeemPercent);
      const mp = Number(loyaltyMinPoints);
      if (!Number.isFinite(lp) || lp < 1 || lp > 10000) {
        setFormError('Loyalty spend per point must be between 1 and 10,000.');
        setSection('loyalty');
        return;
      }
      if (!Number.isFinite(rv) || rv < 0.1 || rv > 1000) {
        setFormError('Loyalty point value must be between 0.1 and 1,000.');
        setSection('loyalty');
        return;
      }
      if (!Number.isFinite(mr) || mr < 1 || mr > 100) {
        setFormError('Max bill % redeemable via loyalty must be between 1% and 100%.');
        setSection('loyalty');
        return;
      }
      if (!Number.isFinite(mp) || mp < 0 || mp > 100000) {
        setFormError('Minimum points to redeem must be 0 or higher.');
        setSection('loyalty');
        return;
      }
    }
    const days = Number(workingDaysPerMonth);
    if (!Number.isFinite(days) || days < 1 || days > 31) {
      setFormError('Working days must be between 1 and 31 per month.');
      setSection('capacity');
      return;
    }
    const hours = Number(operatingHoursPerDay);
    if (!Number.isFinite(hours) || hours < 1 || hours > 16) {
      setFormError('Daily open hours must be between 1 and 16.');
      setSection('capacity');
      return;
    }
    const wash = Number(washStations);
    if (!Number.isFinite(wash) || wash < 0 || wash > 20) {
      setFormError('Wash stations must be between 0 and 20.');
      setSection('capacity');
      return;
    }
    const parsedHair = Number.isFinite(Number(hairStations)) ? Math.max(0, Number(hairStations)) : 0;
    const parsedRooms = Number.isFinite(Number(treatmentRooms)) ? Math.max(0, Number(treatmentRooms)) : 0;
    const safeHairStations = parsedHair + parsedRooms >= 1 ? parsedHair : 1;

    onSaveSettings({
      salonInfo: {
        ...salonInfo,
        name: name.trim().slice(0, 100) || defaultSalonData.salonInfo.name,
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
        loyaltyEnabled: Boolean(loyaltyEnabled),
        loyaltyPointsPerRs: Math.max(1, Math.min(10000, Number(loyaltyPointsPerRs) || 100)),
        loyaltyRupeePerPoint: Math.max(0.1, Math.min(1000, Number(loyaltyRupeePerPoint) || 1)),
        loyaltyMaxRedeemPercent: Math.max(1, Math.min(100, Number(loyaltyMaxRedeemPercent) || 20)),
        loyaltyMinPoints: Math.max(0, Math.min(100000, Math.floor(Number(loyaltyMinPoints) || 0))),
      },
      applyStaffToAllServices: applyStaffToAllServices ? defaultCostingStaffId : undefined,
      capacity: {
        ...capacity,
        hairStations: safeHairStations,
        washStations: wash,
        treatmentRooms: parsedRooms,
        workingDaysPerMonth: Number(workingDaysPerMonth) || 26,
        operatingHoursPerDay: Number(operatingHoursPerDay) || 10,
        chairUtilizationPercent: Number(chairUtilizationPercent) || 60,
      },
    });
    onClose?.();
  };

  const formId = 'salon-settings-form';

  const totalStations = Math.max(1, (Number(hairStations) || 0) + (Number(treatmentRooms) || 0));
  const dailyAvailMinutes = totalStations * (Number(operatingHoursPerDay) || 10) * 60;
  const computedOcc = Math.min(
    95,
    Math.max(15, Math.round(((wizardDailyClients * wizardAvgMins) / Math.max(1, dailyAvailMinutes)) * 100))
  );

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Salon settings"
      subtitle="Brand details, target profit rules, GST configuration, and chair capacity"
      icon={Settings}
      size="lg"
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary">
            Save Settings
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Clean single-purpose section switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]" role="group" aria-label="Salon settings sections">
          {[
            { id: 'identity', label: 'Salon Identity' },
            { id: 'pricing', label: 'Pricing & Tax' },
            { id: 'loyalty', label: 'Loyalty' },
            { id: 'capacity', label: 'Chairs & Hours' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={section === tab.id}
              onClick={() => setSection(tab.id)}
              className={`min-h-[40px] px-2 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                section === tab.id
                  ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {outboxSummary.deadLetter > 0 && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-line)] text-xs text-[var(--text-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-semibold">
                  {outboxSummary.deadLetter} offline sync {outboxSummary.deadLetter === 1 ? 'change' : 'changes'} parked after max retries
                </div>
                <p className="text-[var(--text-secondary)]">
                  Local data on this device is safe. {outboxSummary.lastError ? `Last error: ${outboxSummary.lastError}` : 'Retry when connected.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onRetryOutbox && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    retryDeadLetterOps(null, currentUser?.id);
                    await onRetryOutbox();
                    setOutboxRev((v) => v + 1);
                  }}
                >
                  Retry sync
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearDeadLetterOps(null, currentUser?.id);
                  setOutboxRev((v) => v + 1);
                }}
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-line)] text-xs text-[var(--text-primary)]"
          >
            {formError}
          </div>
        )}

        <form id={formId} onSubmit={handleSubmit} className="space-y-5">
          {section === 'identity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextInput
                  label="Salon name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <TextInput
                  label="Owner or lead stylist"
                  value={stylistName}
                  onChange={(e) => setStylistName(e.target.value)}
                />
                <TextInput
                  label="Phone number"
                  type="tel"
                  hint="Prints on client receipts and WhatsApp bills."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                />
                <TextInput
                  label="Address"
                  hint="Prints on client receipts and printed rate card."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Shop 4, MG Road"
                />
                <TextInput
                  label="Tagline"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
                <SelectInput
                  label="Currency symbol"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="₹">₹ (Indian Rupee)</option>
                  <option value="$">$ (US Dollar)</option>
                  <option value="€">€ (Euro)</option>
                  <option value="£">£ (British Pound)</option>
                  <option value="AED">AED (UAE Dirham)</option>
                </SelectInput>
              </div>
            </div>
          )}

          {section === 'pricing' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <SelectInput
                  label="Profit calculation mode"
                  value={pricingModel}
                  onChange={(e) => setPricingModel(e.target.value)}
                >
                  <option value="margin">Target Net Margin % (Recommended)</option>
                  <option value="markup">Cost-Plus Markup %</option>
                </SelectInput>

                <TextInput
                  label="Default target profit (%)"
                  type="number"
                  min="5"
                  max="80"
                  suffix="%"
                  value={defaultTargetMargin}
                  onChange={(e) => setDefaultTargetMargin(e.target.value)}
                />

                <TextInput
                  label="Front-desk discount cap (%)"
                  hint="Hard limit for manual POS discounts. Owner coupons bypass this cap."
                  type="number"
                  min="0"
                  max="90"
                  suffix="%"
                  value={maxManualDiscount}
                  onChange={(e) => setMaxManualDiscount(e.target.value)}
                />

                <SelectInput
                  label="Menu price rounding"
                  value={roundingMethod}
                  onChange={(e) => setRoundingMethod(e.target.value)}
                >
                  <option value="nearest-10">Nearest {currency}10 (e.g. 400)</option>
                  <option value="nearest-50">Nearest {currency}50 (e.g. 450)</option>
                  <option value="nearest-100">Nearest {currency}100 (e.g. 500)</option>
                  <option value="psychological-99">Charm ending .99 (e.g. 499)</option>
                  <option value="none">Whole rupees (no paise)</option>
                </SelectInput>
              </div>

              <div className="pro-panel p-4 space-y-2.5">
                <SelectInput
                  label="Default stylist used to price new services"
                  hint="Applies whenever a service does not pick a specific stylist."
                  value={defaultCostingStaffId}
                  onChange={(e) => setDefaultCostingStaffId(e.target.value)}
                >
                  <option value="blended">Team average rate (Recommended)</option>
                  {(salonData?.staff || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </SelectInput>
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={applyStaffToAllServices}
                    onChange={(e) => setApplyStaffToAllServices(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded"
                  />
                  <span>Apply this default stylist across all existing menu services when saving</span>
                </label>
              </div>

              {/* GST card */}
              <div className="pro-panel p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        GST registration
                      </span>
                      <StatusBadge
                        tone={gstEnabled ? 'healthy' : 'info'}
                        label={gstEnabled ? 'Enabled' : 'Disabled'}
                      />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Enable if registered for GST (typically above the annual statutory threshold). Keep off for net retail pricing.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={gstEnabled}
                    aria-label="Toggle GST"
                    onClick={() => setGstEnabled((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-ring ${
                      gstEnabled ? 'bg-[var(--brand)]' : 'bg-[var(--bg-surface-3)]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                        gstEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {gstEnabled && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: '18% Standard', val: 18 },
                          { label: '5% Comp.', val: 5 },
                          { label: '12% Reduced', val: 12 },
                        ].map((p) => (
                          <button
                            key={p.val}
                            type="button"
                            onClick={() => setTaxRatePercent(p.val)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                              Number(taxRatePercent) === p.val
                                ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                                : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                      <TextInput
                        label="GST rate (%)"
                        type="number"
                        min="0"
                        max="28"
                        suffix="%"
                        value={taxRatePercent}
                        onChange={(e) => setTaxRatePercent(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-medium text-[var(--text-secondary)]">
                        Tax presentation
                      </div>
                      <label className="flex items-start gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                        <input
                          type="radio"
                          name="taxMode"
                          checked={taxInclusive}
                          onChange={() => setTaxInclusive(true)}
                          className="mt-0.5"
                        />
                        <span>
                          <strong>Tax-inclusive</strong> — menu price already includes GST
                        </span>
                      </label>
                      <label className="flex items-start gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                        <input
                          type="radio"
                          name="taxMode"
                          checked={!taxInclusive}
                          onChange={() => setTaxInclusive(false)}
                          className="mt-0.5"
                        />
                        <span>
                          <strong>Tax-exclusive</strong> — GST added at checkout
                        </span>
                      </label>
                    </div>

                    <div className="sm:col-span-2">
                      <TextInput
                        label="GSTIN (prints on invoices)"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="e.g. 27ABCDE1234F1Z5"
                        maxLength={15}
                        inputClassName="font-mono uppercase"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'loyalty' && (
            <div className="pro-panel p-4 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Loyalty points program
                    </span>
                    <StatusBadge
                      tone={loyaltyEnabled ? 'healthy' : 'neutral'}
                      label={loyaltyEnabled ? 'On' : 'Off'}
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Reward repeat clients with points on paid bills. Switch off anytime to pause earning and redemption.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={loyaltyEnabled}
                  aria-label="Toggle Loyalty points"
                  onClick={() => setLoyaltyEnabled((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-ring ${
                    loyaltyEnabled ? 'bg-[var(--brand)]' : 'bg-[var(--bg-surface-3)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-[var(--text-on-brand)] transition-transform ${
                      loyaltyEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {loyaltyEnabled && (
                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label={`Spend ${currency} per 1 point earned`}
                      prefix={currency}
                      type="number"
                      min="1"
                      max="10000"
                      value={loyaltyPointsPerRs}
                      onChange={(e) => setLoyaltyPointsPerRs(e.target.value)}
                      hint="Example: 100 gives 1 pt per 100 spent"
                    />
                    <TextInput
                      label={`Value per 1 point (${currency})`}
                      prefix={currency}
                      type="number"
                      min="0.1"
                      max="1000"
                      step="any"
                      value={loyaltyRupeePerPoint}
                      onChange={(e) => setLoyaltyRupeePerPoint(e.target.value)}
                      hint="Discount credit for each point redeemed"
                    />
                    <TextInput
                      label="Max % of bill payable by points"
                      suffix="%"
                      type="number"
                      min="1"
                      max="100"
                      value={loyaltyMaxRedeemPercent}
                      onChange={(e) => setLoyaltyMaxRedeemPercent(e.target.value)}
                    />
                    <TextInput
                      label="Min points needed to redeem"
                      type="number"
                      min="0"
                      max="100000"
                      value={loyaltyMinPoints}
                      onChange={(e) => setLoyaltyMinPoints(e.target.value)}
                      hint="0 lets clients redeem anytime"
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Preview: On a {currency}1,000 paid bill, client earns{' '}
                    <span className="font-semibold text-[var(--text-primary)] nums-tabular">
                      {Math.floor(1000 / Math.max(1, Number(loyaltyPointsPerRs) || 100))} pts
                    </span>{' '}
                    (worth{' '}
                    <span className="font-semibold text-[var(--text-primary)] nums-tabular">
                      {currency}
                      {Math.round(
                        Math.floor(1000 / Math.max(1, Number(loyaltyPointsPerRs) || 100)) *
                          (Number(loyaltyRupeePerPoint) || 1)
                      )}
                    </span>{' '}
                    off next visit, capped at {loyaltyMaxRedeemPercent}% per bill)
                  </p>
                </div>
              )}
            </div>
          )}

          {section === 'capacity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextInput
                  label="Hair chairs"
                  type="number"
                  min="0"
                  max="50"
                  value={hairStations}
                  onChange={(e) => setHairStations(e.target.value)}
                />
                <TextInput
                  label="Wash stations"
                  type="number"
                  min="0"
                  max="20"
                  value={washStations}
                  onChange={(e) => setWashStations(e.target.value)}
                />
                <TextInput
                  label="Treatment rooms"
                  type="number"
                  min="0"
                  max="20"
                  value={treatmentRooms}
                  onChange={(e) => setTreatmentRooms(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Open days per month"
                  type="number"
                  min="1"
                  max="31"
                  value={workingDaysPerMonth}
                  onChange={(e) => setWorkingDaysPerMonth(e.target.value)}
                />
                <TextInput
                  label="Open hours per day"
                  type="number"
                  min="1"
                  max="16"
                  value={operatingHoursPerDay}
                  onChange={(e) => setOperatingHoursPerDay(e.target.value)}
                />
              </div>

              <div className="pro-panel p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      Average chair occupancy:{' '}
                      <span className="nums-tabular">{chairUtilizationPercent}%</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Share of open hours when chairs serve paying clients. Rent splits across these productive minutes.
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowOccWizard((v) => !v)}
                  >
                    {showOccWizard ? 'Hide calculator' : 'Estimate from clients'}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: 25, label: 'Slow / Launch (25%)' },
                    { val: 45, label: 'Quiet shifts (45%)' },
                    { val: 65, label: 'Steady benchmark (65%)' },
                    { val: 85, label: 'Peak / Festive (85%)' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setChairUtilizationPercent(opt.val)}
                      className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-xs font-medium border cursor-pointer ${
                        Number(chairUtilizationPercent) === opt.val
                          ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {showOccWizard && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Avg daily clients across salon"
                        type="number"
                        min="1"
                        max="200"
                        value={wizardDailyClients}
                        onChange={(e) => setWizardDailyClients(Number(e.target.value))}
                      />
                      <TextInput
                        label="Avg appointment length (min)"
                        type="number"
                        min="10"
                        max="240"
                        value={wizardAvgMins}
                        onChange={(e) => setWizardAvgMins(Number(e.target.value))}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[var(--text-secondary)]">
                        Estimated utilization across {totalStations} stations:{' '}
                        <strong className="text-[var(--text-primary)] nums-tabular">{computedOcc}%</strong>
                      </span>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setChairUtilizationPercent(computedOcc);
                          setShowOccWizard(false);
                        }}
                      >
                        Apply {computedOcc}%
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      </div>
    </ModalDialog>
  );
}
