import RangeInput from '../kit/RangeInput';
import React, { useMemo, useState, useEffect } from 'react';
import { Scissors, Trash2, Check, Layers } from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  isHairVariableService,
} from '../../utils/pricingCalculations';
import { ModalDialog, Button, MoneyText, StatusBadge } from '../kit';

export default function ServiceDetailModal({
  service,
  salonData,
  isOpen,
  onClose,
  onSaveService,
  onEditService,
  onDeleteService,
}) {
  const currency = salonData?.salonInfo?.currency || '₹';
  const [tempDuration, setTempDuration] = useState(service?.durationMinutes || 30);
  const [tempMargin, setTempMargin] = useState(
    service?.targetMarginPercent ?? salonData?.salonInfo?.defaultTargetMargin ?? 35
  );
  const [tempStaffId, setTempStaffId] = useState(
    service?.preferredStaffId || salonData?.salonInfo?.defaultCostingStaffId || 'blended'
  );
  const [tempCurrentPrice, setTempCurrentPrice] = useState(service?.currentMenuPrice || 0);
  const [lengthKey, setLengthKey] = useState('medium');
  const [densityKey, setDensityKey] = useState('normal');

  useEffect(() => {
    if (service) {
      setTempDuration(service.durationMinutes || 30);
      setTempMargin(
        service.targetMarginPercent ?? salonData?.salonInfo?.defaultTargetMargin ?? 35
      );
      setTempStaffId(
        service.preferredStaffId || salonData?.salonInfo?.defaultCostingStaffId || 'blended'
      );
      setTempCurrentPrice(service.currentMenuPrice || 0);
      setLengthKey('medium');
      setDensityKey('normal');
    }
  }, [service, salonData]);

  const isVariable = service ? isHairVariableService(service) : false;

  const simulatedService = useMemo(
    () => ({
      ...(service || {}),
      durationMinutes: tempDuration,
      handsOnMinutes:
        service?.handsOnMinutes !== undefined
          ? Math.min(tempDuration, service.handsOnMinutes)
          : tempDuration,
      targetMarginPercent: tempMargin,
      preferredStaffId: tempStaffId,
      currentMenuPrice: tempCurrentPrice,
    }),
    [service, tempDuration, tempMargin, tempStaffId, tempCurrentPrice]
  );

  const eco = useMemo(() => {
    if (!isOpen || !service) return null;
    try {
      return calculateServiceEconomics(simulatedService, salonData);
    } catch {
      return null;
    }
  }, [isOpen, service, simulatedService, salonData]);

  const lengthEco = useMemo(() => {
    if (!isOpen || !isVariable || !service) return null;
    try {
      return calculateLengthAdjustedPricing(simulatedService, lengthKey, salonData, densityKey);
    } catch {
      return null;
    }
  }, [isOpen, isVariable, service, simulatedService, lengthKey, salonData, densityKey]);

  const suggestion = useMemo(() => {
    if (!isOpen || !service || !eco) return null;
    try {
      return calculatePriceSuggestion(simulatedService, salonData, eco);
    } catch {
      return null;
    }
  }, [isOpen, service, simulatedService, salonData, eco]);

  const handleSaveAllChanges = () => {
    if (!service) return;
    const clampedHandsOn =
      service.handsOnMinutes !== undefined
        ? Math.min(tempDuration, service.handsOnMinutes)
        : tempDuration;
    const nextPrice = Number(tempCurrentPrice) || 0;
    const updatedTiers = service.lengthTiers
      ? {
          ...service.lengthTiers,
          medium: nextPrice,
        }
      : undefined;
    onSaveService?.({
      ...service,
      durationMinutes: tempDuration,
      handsOnMinutes: clampedHandsOn,
      targetMarginPercent: tempMargin,
      preferredStaffId: tempStaffId,
      currentMenuPrice: nextPrice,
      ...(updatedTiers ? { lengthTiers: updatedTiers } : {}),
    });
    onClose?.();
  };

  const healthTone = !eco
    ? 'info'
    : eco.healthStatus === 'loss'
    ? 'loss'
    : eco.healthStatus === 'low-margin'
    ? 'warning'
    : 'healthy';

  const healthLabel = !eco
    ? 'Pending'
    : eco.healthStatus === 'loss'
    ? 'Losing money'
    : eco.healthStatus === 'low-margin'
    ? 'Tight margin'
    : 'Healthy';

  const totalDenominator = Math.max(1, Number(eco?.baseCost || 0) + Number(eco?.currentCommissionAmt || 0));

  return (
    <ModalDialog
      isOpen={Boolean(isOpen && service)}
      onClose={onClose}
      title={service?.name || 'Service economics'}
      subtitle={service?.description || service?.category}
      icon={Scissors}
      size="lg"
      headerExtra={
        service && (
          <div className="flex items-center gap-1.5">
            {onEditService && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose?.();
                  onEditService(service);
                }}
              >
                Edit Recipe
              </Button>
            )}
            {onDeleteService && (
              <Button
                variant="danger-soft"
                size="sm"
                aria-label="Delete service"
                onClick={() => onDeleteService(service.id, service.name)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        )
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSaveAllChanges}>
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </Button>
        </div>
      }
    >
      {eco && service && (
        <div className="space-y-5">
          {/* Top summary strip */}
          <div className="service-summary grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Menu price</div>
              <MoneyText value={tempCurrentPrice} currency={currency} className="text-lg font-semibold mt-0.5 block" />
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Total delivery cost</div>
              <MoneyText value={eco.totalCurrentCost} currency={currency} className="text-lg font-semibold mt-0.5 block" />
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Net profit kept</div>
              <MoneyText
                value={eco.currentNetProfit}
                currency={currency}
                tone={eco.currentNetProfit < 0 ? 'danger' : 'ink'}
                className="text-lg font-semibold mt-0.5 block"
              />
            </div>
            <div className="pro-panel p-3.5 flex flex-col justify-between">
              <div className="text-xs text-[var(--text-muted)]">Health</div>
              <div className="pt-1">
                <StatusBadge
                  tone={healthTone}
                  label={`${healthLabel} (${Math.round(eco.currentNetMarginPercent || 0)}%)`}
                />
              </div>
            </div>
          </div>

          {/* Cost breakdown bars */}
          <div className="pro-panel p-4 space-y-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Cost per appointment
            </div>
            {[
              { label: 'Products & bowls', val: eco.productCost, color: 'bg-[var(--brand)]' },
              { label: 'Stylist hands-on pay', val: eco.laborCost, color: 'bg-[var(--chart-2)]' },
              { label: 'Rent & bills overhead', val: eco.overheadCost, color: 'bg-[var(--chart-5)]' },
              { label: 'Commission payout', val: eco.currentCommissionAmt, color: 'bg-[var(--warning)]' },
            ].map((row) => {
              const pct = Math.min(100, Math.round((Number(row.val || 0) / totalDenominator) * 100));
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">{row.label}</span>
                    <span className="nums-tabular text-[var(--text-primary)] font-medium">
                      <MoneyText value={row.val} currency={currency} /> ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-3)] overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick tuning controls */}
          <div className="pro-panel p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                What-if controls
              </span>
              {suggestion?.shouldShowApply && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setTempCurrentPrice(suggestion.targetPrice)}
                >
                  Apply safe price (<MoneyText value={suggestion.targetPrice} currency={currency} />)
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[var(--text-secondary)] block">
                  Menu price ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={tempCurrentPrice}
                  onChange={(e) => setTempCurrentPrice(Number(e.target.value) || 0)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm nums-tabular rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[var(--text-secondary)] block">
                  Assigned stylist
                </label>
                <select
                  value={tempStaffId}
                  onChange={(e) => setTempStaffId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg"
                >
                  <option value="blended">Team average</option>
                  {(salonData?.staff || []).map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.commissionPercent || 0}% comm.)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Chair duration</span>
                  <span className="font-mono text-[var(--text-primary)]">{tempDuration} min</span>
                </div>
                <RangeInput
                  aria-label="Chair duration in minutes"
                  min="10"
                  max="240"
                  step="5"
                  value={tempDuration}
                  onChange={(e) => setTempDuration(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Target net margin</span>
                  <span className="font-mono text-[var(--text-primary)]">{tempMargin}%</span>
                </div>
                <RangeInput
                  aria-label="Target net margin percentage"
                  min="5"
                  max="80"
                  step="1"
                  value={tempMargin}
                  onChange={(e) => setTempMargin(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Hair-length simulation for variable services */}
          {isVariable && lengthEco && (
            <div className="pro-panel p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Layers className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <span>Hair length &amp; density quote</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(HAIR_LENGTH_TIERS).map(([k, tier]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setLengthKey(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      lengthKey === k
                        ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                        : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tier.shortLabel}
                  </button>
                ))}
                {Object.entries(HAIR_DENSITY_TIERS).map(([k, tier]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDensityKey(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      densityKey === k
                        ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                        : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[var(--text-secondary)]">
                  Estimated duration: {lengthEco.durationMinutes} min
                </span>
                <span className="text-[var(--text-primary)] font-semibold">
                  Suggested quote: <MoneyText value={lengthEco.recommendedPrice} currency={currency} />
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
}
