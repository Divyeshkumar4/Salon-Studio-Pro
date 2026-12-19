import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Scissors, Copy, Check, Plus } from 'lucide-react';
import {
  calculateFullHairMatrix,
  getServiceLengthTiers,
  calculateLengthAdjustedPricing,
  HAIR_LENGTH_TIERS,
  HAIR_DENSITY_TIERS,
  isHairVariableService,
} from '../../utils/pricingCalculations';
import { ModalDialog, Button, MoneyText, formatMoney, SelectInput, StatusBadge } from '../kit';
import { makeUniqueId, copyTextToClipboard } from '../../utils/opsExtended';
import { useToast } from '../Toast';

export default function HairLengthMatrixModal({
  isOpen,
  onClose,
  service,
  salonData,
  onAddLengthVariantsToMenu,
  onUpdateServicePrice,
  onUpdateServiceLengthTiers,
}) {
  const { success: toastSuccess, error: toastError } = useToast();
  const { services = [], salonInfo = {} } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const variableServices = useMemo(
    () => services.filter((s) => isHairVariableService(s)),
    [services]
  );

  const [selection, setSelection] = useState('');
  const activeService = variableServices.find(s => s.id === selection)
    ?? variableServices.find(s => s.id === service?.id) ?? variableServices[0];

  const [activeLength, setActiveLength] = useState('medium');
  const [activeDensity, setActiveDensity] = useState('normal');
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [appliedNotice, setAppliedNotice] = useState(false);
  const [createdNotice, setCreatedNotice] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const noticeTimeoutRef = useRef(null);
  const copiedTimeoutRef = useRef(null);
  const appliedTimeoutRef = useRef(null);

  useEffect(() => {
    setSelection('');
  }, [service?.id, isOpen]);

  useEffect(() => {
    setAppliedNotice(false);
    setCreatedNotice(false);
    setCopiedQuote(false);
  }, [activeService?.id]);

  useEffect(() => {
    const n = noticeTimeoutRef;
    const c = copiedTimeoutRef;
    const a = appliedTimeoutRef;
    return () => {
      if (n.current) clearTimeout(n.current);
      if (c.current) clearTimeout(c.current);
      if (a.current) clearTimeout(a.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsCreating(false);
      setCopiedQuote(false);
      setAppliedNotice(false);
      setCreatedNotice(false);
    }
  }, [isOpen]);

  const hasMenuPrice = Number(activeService?.currentMenuPrice) > 0;
  const quotedService = useMemo(() => hasMenuPrice ? {
    ...activeService,
    lengthTiers: getServiceLengthTiers(activeService, activeService.currentMenuPrice, salonData),
  } : activeService, [hasMenuPrice, activeService, salonData]);

  const fullMatrixData = useMemo(() => {
    if (!isOpen || !activeService) return null;
    try {
      return calculateFullHairMatrix(quotedService, salonData);
    } catch {
      return null;
    }
  }, [isOpen, activeService, quotedService, salonData]);

  const activeQuoteEco = useMemo(() => {
    if (!isOpen || !activeService) return null;
    try {
      return calculateLengthAdjustedPricing(quotedService, activeLength, salonData, activeDensity);
    } catch {
      return null;
    }
  }, [isOpen, activeService, quotedService, activeLength, activeDensity, salonData]);

  const handleCopyQuote = async () => {
    if (!activeQuoteEco || !activeService) return;
    const text = `${activeService.name} — ${HAIR_LENGTH_TIERS[activeLength]?.label} / ${HAIR_DENSITY_TIERS[activeDensity]?.label}: ${formatMoney(activeQuoteEco.tierMenuPrice, curr)} (${activeQuoteEco.durationMinutes} min)`;
    const copied = await copyTextToClipboard(text);
    if (copied) {
      setCopiedQuote(true);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      copiedTimeoutRef.current = setTimeout(() => setCopiedQuote(false), 2000);
      toastSuccess('Length quote copied to clipboard.');
    } else {
      toastError('Copy blocked by browser permissions.');
    }
  };

  const handleApplyCalculatedRates = () => {
    if (!activeService) return;
    const newTiers = {};
    ['short', 'medium', 'long', 'extraLong'].forEach((lKey) => {
      const tierEco = calculateLengthAdjustedPricing(activeService, lKey, salonData, 'normal');
      newTiers[lKey] = tierEco.recommendedPrice;
    });
    onUpdateServiceLengthTiers?.(activeService.id, newTiers);
    if (newTiers.medium) {
      onUpdateServicePrice?.(activeService.id, newTiers.medium);
    }
    setAppliedNotice(true);
    toastSuccess(`Applied length pricing tiers to ${activeService.name}.`);
    if (appliedTimeoutRef.current) clearTimeout(appliedTimeoutRef.current);
    appliedTimeoutRef.current = setTimeout(() => setAppliedNotice(false), 2500);
  };

  const handleCreateMenuVariants = () => {
    if (!activeService || !onAddLengthVariantsToMenu || isCreating) return;
    if (
      activeService.isVariableLength === false ||
      /\s\((short|medium|long|extra long)\)\s*$/i.test(String(activeService.name || ''))
    ) {
      setCreatedNotice(true);
      toastSuccess('Length variants are already configured for this service.');
      return;
    }
    setIsCreating(true);
    const baseName =
      String(activeService.name || '')
        .replace(/\s*\((Short|Medium|Long|Extra Long)\)\s*$/i, '')
        .trim() || activeService.name;
    const existingNames = new Set(
      services.map((s) => String(s?.name || '').toLowerCase())
    );
    const newVariants = ['short', 'medium', 'long', 'extraLong']
      .map((lKey) => {
        const tierEco = calculateLengthAdjustedPricing(activeService, lKey, salonData, 'normal');
        const tierInfo = HAIR_LENGTH_TIERS[lKey];
        const variantName = `${baseName} (${tierInfo.shortLabel})`;
        if (existingNames.has(variantName.toLowerCase())) return null;
        return {
          ...activeService,
          id: makeUniqueId('srv'),
          name: variantName,
          durationMinutes: tierEco.durationMinutes,
          handsOnMinutes: tierEco.handsOnMinutes,
          currentMenuPrice: tierEco.recommendedPrice,
          materials: (activeService.materials || []).map((m) => ({
            ...m,
            quantity:
              Math.round((Number(m.quantity) || 0) * tierInfo.productMultiplier * 10) / 10,
          })),
          description: `${activeService.description || activeService.name} — ${tierInfo.label}`,
          isVariableLength: false,
        };
      })
      .filter(Boolean);

    if (newVariants.length > 0) {
      onAddLengthVariantsToMenu(newVariants);
      toastSuccess(`Added ${newVariants.length} hair-length variants to your menu.`);
    } else {
      toastSuccess('All 4 length variants already exist on your menu.');
    }
    setCreatedNotice(true);
    if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    noticeTimeoutRef.current = setTimeout(() => {
      setCreatedNotice(false);
      setIsCreating(false);
    }, 3000);
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Hair length & density pricing"
      subtitle="Compare prices by hair length and product use."
      icon={Scissors}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onAddLengthVariantsToMenu && activeService ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCreateMenuVariants}
              disabled={isCreating}
            >
              {createdNotice ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                  <span>Variants ready on menu</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add 4 lengths at target prices</span>
                </>
              )}
            </Button>
          ) : (
            <span />
          )}
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {variableServices.length === 0 ? (
          <div className="pro-panel p-6 text-center text-sm text-[var(--text-secondary)]">
            No length-variable hair services found. Add a haircut, color, keratin, or smoothening service to calculate length tiers.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="md:col-span-2">
                <SelectInput
                  label="Select hair service"
                  value={activeService.id}
                  onChange={(e) => setSelection(e.target.value)}
                >
                  {variableServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · {formatMoney(s.currentMenuPrice, curr)}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div className="pro-panel p-3 flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Base duration</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {activeService?.durationMinutes || 0} min
                </span>
              </div>
            </div>

            {activeQuoteEco && (
              <div className="pro-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">{hasMenuPrice ? 'Current menu quote' : 'On consultation · no menu price'}</div>
                    <div className="flex items-baseline gap-3 mt-1">
                      {hasMenuPrice && <MoneyText value={activeQuoteEco.tierMenuPrice} currency={curr} className="kpi-hero-sm" />}
                      <StatusBadge tone="info" label={`${activeQuoteEco.durationMinutes} min`} />
                    </div>
                  </div>
                  <p className="text-xs">Target price by cost: <MoneyText value={activeQuoteEco.recommendedPrice} currency={curr} /></p>
                  <div className="flex flex-wrap gap-2">
                    {onUpdateServiceLengthTiers && (
                      <Button variant="primary" size="sm" onClick={handleApplyCalculatedRates}>
                        {appliedNotice ? 'Tiers Applied' : 'Apply target prices to service'}
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" disabled={!hasMenuPrice} onClick={handleCopyQuote}>
                      {copiedQuote ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedQuote ? 'Copied' : 'Copy Quote'}</span>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Hair length</div>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(HAIR_LENGTH_TIERS).map(([k, tier]) => (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={activeLength === k}
                          onClick={() => setActiveLength(k)}
                          className={`min-h-[44px] px-3 py-2 rounded-lg text-left text-xs font-medium border cursor-pointer ${
                            activeLength === k
                              ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                              : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Hair density</div>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(HAIR_DENSITY_TIERS).map(([k, tier]) => (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={activeDensity === k}
                          onClick={() => setActiveDensity(k)}
                          className={`min-h-[44px] px-3 py-2 rounded-lg text-left text-xs font-medium border cursor-pointer ${
                            activeDensity === k
                              ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                              : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {fullMatrixData && Array.isArray(fullMatrixData.matrix) && (() => {
              const lengths = [
                { key: 'short', label: fullMatrixData.lengthLabels?.short || 'Short (Above shoulder)' },
                { key: 'medium', label: fullMatrixData.lengthLabels?.medium || 'Medium (Shoulder)' },
                { key: 'long', label: fullMatrixData.lengthLabels?.long || 'Long (Mid-back)' },
                { key: 'extraLong', label: fullMatrixData.lengthLabels?.extraLong || 'Extra Long (Waist+)' },
              ];
              return (
                <div className="pro-card overflow-hidden">
                  <p className="p-3 text-sm">{hasMenuPrice ? 'Current menu prices' : 'Target prices by cost · consultation required'}</p>
                  <div className="mobile-table-scroll">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-medium">Hair length</th>
                          <th scope="col" className="px-4 py-3 font-medium">Normal density</th>
                          <th scope="col" className="px-4 py-3 font-medium">Thick / Heavy density</th>
                          <th scope="col" className="px-4 py-3 font-medium">Base cost (normal)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {lengths.map((len) => {
                          const normal = fullMatrixData.matrix.find((m) => m.lengthKey === len.key && m.densityKey === 'normal');
                          const thick = fullMatrixData.matrix.find((m) => m.lengthKey === len.key && m.densityKey === 'thick');
                          return (
                            <tr key={len.key} className="hover:bg-[var(--bg-surface-2)]">
                              <td className="px-4 py-3 font-medium text-[var(--text-primary)]">{len.label}</td>
                              <td className="px-4 py-3">
                                <MoneyText value={hasMenuPrice ? normal?.tierMenuPrice : normal?.recommendedPrice} currency={curr} className="font-semibold" />
                                <span className="text-[var(--text-muted)] ml-1.5">({normal?.durationMinutes}m)</span>
                              </td>
                              <td className="px-4 py-3">
                                <MoneyText value={hasMenuPrice ? thick?.tierMenuPrice : thick?.recommendedPrice} currency={curr} className="font-semibold" />
                                <span className="text-[var(--text-muted)] ml-1.5">({thick?.durationMinutes}m)</span>
                              </td>
                              <td className="px-4 py-3">
                                <MoneyText value={normal?.baseCost} currency={curr} className="text-[var(--text-secondary)]" />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </>
        )}
      </div>
    </ModalDialog>
  );
}
