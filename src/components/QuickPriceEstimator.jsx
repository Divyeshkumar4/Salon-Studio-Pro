import RangeInput from './kit/RangeInput';
import React, { useState, useEffect } from 'react';
import { Calculator, Clock, FlaskConical, Users, Check, Copy, ArrowRight, X } from 'lucide-react';
import {
  calculateHourlyOverheadRate,
  calculateStaffLaborRate,
  calculateBlendedSalonLaborRate,
  applyRounding,
  getEffectiveTaxRate,
} from '../utils/pricingCalculations';
import { Button, MoneyText, StatusBadge, SelectInput } from './kit';
import { copyTextToClipboard } from '../utils/opsExtended';
import { useToast } from './Toast';

const QUICK_PRESETS = [
  { label: 'Classic Haircut', mins: 35, prod: 30 },
  { label: 'Beard Trim', mins: 15, prod: 15 },
  { label: 'Deep Glow Facial', mins: 60, prod: 300 },
  { label: 'Hair Spa', mins: 45, prod: 200 },
  { label: 'Root Color', mins: 90, prod: 500 },
];

export default function QuickPriceEstimator({ salonData, onClose, onConvertToBill }) {
  const { success: toastSuccess, error: toastError } = useToast();
  const safeData = salonData || {};
  const salonInfo = safeData.salonInfo || {};
  const capacity = safeData.capacity || {};
  const expenses = Array.isArray(safeData.expenses) ? safeData.expenses : [];
  const staff = Array.isArray(safeData.staff) ? safeData.staff : [];
  const curr = salonInfo.currency || '₹';

  const [estLabel, setEstLabel] = useState('Custom Quote');
  const [estMinutes, setEstMinutes] = useState(45);
  const [estProductCost, setEstProductCost] = useState(80);
  const [estStaffId, setEstStaffId] = useState(salonInfo.defaultCostingStaffId || 'blended');
  const [estProfitLevel, setEstProfitLevel] = useState(salonInfo.defaultTargetMargin ?? 35);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (estStaffId !== 'blended' && !staff.some((s) => s.id === estStaffId)) {
      setEstStaffId('blended');
    }
  }, [staff, estStaffId]);

  const overheadRates = calculateHourlyOverheadRate(expenses, capacity);
  const staffRates =
    estStaffId === 'blended'
      ? calculateBlendedSalonLaborRate(staff, capacity)
      : calculateStaffLaborRate(staff.find((s) => s.id === estStaffId) || null, capacity);

  const safeMinutes = Number.isFinite(Number(estMinutes))
    ? Math.max(1, Math.min(480, Number(estMinutes)))
    : 45;
  const safeProductCost = Number.isFinite(Number(estProductCost))
    ? Math.max(0, Number(estProductCost))
    : 0;
  const overheadCost = Number.isFinite(overheadRates.minuteRate)
    ? overheadRates.minuteRate * safeMinutes
    : 0;
  const laborCost = Number.isFinite(staffRates.minuteRate)
    ? staffRates.minuteRate * safeMinutes
    : 0;
  const baseCost = safeProductCost + laborCost + overheadCost;

  const commissionPercent = Number.isFinite(staffRates.commissionPercent)
    ? staffRates.commissionPercent
    : 0;
  const totalDeduction = estProfitLevel + commissionPercent;
  const isUnachievable = totalDeduction >= 95;

  let rawPrice = 0;
  if (salonInfo.pricingModel === 'markup') {
    rawPrice = baseCost * (1 + totalDeduction / 100);
  } else {
    const divisor = Math.max(0.05, 1 - totalDeduction / 100);
    rawPrice = baseCost / divisor;
  }
  if (!Number.isFinite(rawPrice) || rawPrice < 0) rawPrice = 0;

  const taxRate = getEffectiveTaxRate(salonInfo);
  const isTaxInclusive = salonInfo.taxInclusive !== false;

  let recommendedPrice = 0;
  let clientDisplayPrice = 0;
  let netRevenue = 0;
  let taxAmount = 0;

  if (taxRate > 0) {
    if (isTaxInclusive) {
      recommendedPrice = applyRounding(
        rawPrice * (1 + taxRate / 100),
        salonInfo.roundingMethod || 'nearest-10'
      );
      clientDisplayPrice = recommendedPrice;
      netRevenue = recommendedPrice / (1 + taxRate / 100);
      taxAmount = recommendedPrice - netRevenue;
    } else {
      recommendedPrice = applyRounding(rawPrice, salonInfo.roundingMethod || 'nearest-10');
      taxAmount = recommendedPrice * (taxRate / 100);
      clientDisplayPrice = recommendedPrice + taxAmount;
      netRevenue = recommendedPrice;
    }
  } else {
    recommendedPrice = applyRounding(rawPrice, salonInfo.roundingMethod || 'nearest-10');
    clientDisplayPrice = recommendedPrice;
    taxAmount = 0;
    netRevenue = recommendedPrice;
  }

  const commissionAmt = netRevenue * (commissionPercent / 100);
  const netProfit = netRevenue - (baseCost + commissionAmt);
  const displayMargin = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;
  const isLossQuote = netProfit < 0;

  const handleCopyQuote = async () => {
    const text = `${estLabel} (${safeMinutes} min): ${curr}${Math.round(clientDisplayPrice)}`;
    const copied = await copyTextToClipboard(text);
    if (copied) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toastSuccess('Quick quote copied to clipboard.');
    } else {
      toastError('Copy blocked by browser permissions.');
    }
  };

  return (
    <section
      aria-label="Chair-side Quick Quote"
      className="pro-card anchor-card p-4 sm:p-5 space-y-4 no-print"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--brand-text)] shrink-0">
            <Calculator className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Quick chair-side quote
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Quote custom requests in seconds without adding permanent menu items
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Quote"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] focus-ring cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Wrapped templates (never clipped) */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PRESETS.map((p) => {
          const active = estMinutes === p.mins && estProductCost === p.prod;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setEstLabel(p.label);
                setEstMinutes(p.mins);
                setEstProductCost(p.prod);
              }}
              aria-pressed={active}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.label} ({p.mins}m)
            </button>
          );
        })}
      </div>

      {/* Four inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="pro-panel p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Chair time</span>
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {safeMinutes} min
            </span>
          </div>
          <RangeInput
            aria-label="Chair time in minutes"
            min="10"
            max="240"
            step="5"
            value={safeMinutes}
            onChange={(e) => setEstMinutes(Number(e.target.value))}
            className="w-full"
          />
          <div className="grid grid-cols-3 gap-1.5">
            {[15, 30, 45, 60, 90, 120].map((m) => (
              <button
                key={m}
                aria-pressed={safeMinutes === m}
                type="button"
                onClick={() => setEstMinutes(m)}
                className={`min-h-[36px] rounded-md text-xs font-medium border cursor-pointer ${
                  safeMinutes === m
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                    : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="pro-panel p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Products used</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-muted)]">{curr}</span>
              <input
                aria-label="Products cost direct"
                type="number"
                min="0"
                max="50000"
                value={safeProductCost}
                onChange={(e) => setEstProductCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-20 min-h-[28px] px-1.5 text-right text-xs font-semibold rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-primary)] nums-tabular"
              />
            </div>
          </div>
          <RangeInput
            aria-label="Products cost"
            min="0"
            max="800"
            step="10"
            value={Math.min(800, safeProductCost)}
            onChange={(e) => setEstProductCost(Number(e.target.value))}
            className="w-full"
          />
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 80, 200, 350, 500, 800].map((val) => (
              <button
                key={val}
                aria-pressed={safeProductCost === val}
                type="button"
                onClick={() => setEstProductCost(val)}
                className={`min-h-[36px] rounded-md text-xs font-medium border cursor-pointer nums-tabular ${
                  safeProductCost === val
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                    : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {curr}
                {val}
              </button>
            ))}
          </div>
        </div>

        <div className="pro-panel p-3.5 space-y-2.5">
          <SelectInput
            label="Stylist"
            value={estStaffId}
            onChange={(e) => setEstStaffId(e.target.value)}
            hint={`${curr}${Number.isFinite(staffRates.minuteRate) ? staffRates.minuteRate.toFixed(2) : '0.00'}/min${
              staffRates.commissionPercent > 0 ? ` + ${staffRates.commissionPercent}% comm.` : ''
            }`}
          >
            <option value="blended">Team average</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role})
              </option>
            ))}
          </SelectInput>
        </div>

        <div className="pro-panel p-3.5 space-y-2.5">
          <div className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Target profit margin</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[25, 35, 50].map((lvl) => (
              <button
                key={lvl}
                aria-pressed={estProfitLevel === lvl}
                type="button"
                onClick={() => setEstProfitLevel(lvl)}
                className={`min-h-[44px] rounded-lg text-xs font-medium border cursor-pointer ${
                  estProfitLevel === lvl
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                    : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {lvl}%
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Covers products, labor, chair overhead &amp; commission.
          </p>
        </div>
      </div>

      {(isUnachievable || isLossQuote) && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-line)] text-xs text-[var(--text-primary)]"
        >
          {isUnachievable
            ? `Target margin + commission (${totalDeduction}%) exceeds 95%. Lower target margin slightly.`
            : `Net loss of ${curr}${Math.abs(Math.round(netProfit))} at this quote. Increase price before quoting.`}
        </div>
      )}

      {/* Result strip */}
      <div className="pro-panel p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs text-[var(--text-secondary)]">Safe quote</span>
            <MoneyText value={clientDisplayPrice} currency={curr} className="kpi-hero-sm" />
            <StatusBadge
              tone={isLossQuote ? 'loss' : 'healthy'}
              label={`Keep ${curr}${Math.round(netProfit)} (${Math.round(displayMargin)}%)`}
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Base cost {curr}
            {Math.round(baseCost)} · Commission {curr}
            {Math.round(commissionAmt)}
            {taxRate > 0 ? ` · GST ${taxRate}%` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {onConvertToBill && (
            <Button
              variant="secondary"
              size="md"
              onClick={() =>
                onConvertToBill({
                  name: estLabel || `Custom Quote (${safeMinutes}m)`,
                  unitPrice: Math.round(recommendedPrice),
                  gstAddedExtra: taxRate > 0 && !isTaxInclusive,
                  staffId: estStaffId,
                  durationMinutes: safeMinutes,
                  productCost: safeProductCost,
                })
              }
            >
              <span>Convert to Bill</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
          <Button variant="primary" size="md" onClick={handleCopyQuote}>
            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? 'Copied' : 'Copy Quote'}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
