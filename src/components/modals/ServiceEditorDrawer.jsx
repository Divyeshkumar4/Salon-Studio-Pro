import RangeInput from '../kit/RangeInput';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Scissors,
  Clock,
  FlaskConical,
  IndianRupee,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  estimateServiceProductCost,
  getServiceLengthTiers,
  calculateServiceLengthMatrix,
  INDIAN_SALON_BENCHMARKS,
} from '../../utils/pricingCalculations';
import { makeUniqueId } from '../../utils/opsExtended';
import {
  ModalDialog,
  Button,
  TextInput,
  SelectInput,
  MoneyText,
  StatusBadge,
} from '../kit';

const STEPS = [
  { id: 'identity', label: '1. Identity', Icon: Scissors },
  { id: 'timing', label: '2. Time & Stylist', Icon: Clock },
  { id: 'products', label: '3. Products', Icon: FlaskConical },
  { id: 'pricing', label: '4. Pricing', Icon: IndianRupee },
];

const CATEGORIES = [
  'Hair',
  'Hair Color',
  'Hair Treatment',
  'Skin & Facial',
  'Waxing & Threading',
  'Hands, Feet & Nails',
  'Spa & Massage',
  'Bridal & Makeup',
  'General',
];

const QUICK_DURATIONS = [15, 30, 45, 60, 90, 120];
const QUICK_MARGINS = [25, 35, 45, 55];

export default function ServiceEditorDrawer({
  isOpen,
  onClose,
  onSave,
  onSaveProduct,
  serviceToEdit,
  salonData,
}) {
  const { products = [], staff = [], salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const [step, setStep] = useState('identity');
  const stepper = useRef(null);
  useEffect(() => {
    const body = stepper.current?.closest('.dialog-body');
    if (body) {
      body.scrollTop = 0;
      body.parentElement.scrollTop = 0;
    }
  }, [step]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Hair');
  const [description, setDescription] = useState('');
  const [gender, setGender] = useState('women');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [handsOnMinutes, setHandsOnMinutes] = useState(30);
  const [preferredStaffId, setPreferredStaffId] = useState('blended');
  const [materials, setMaterials] = useState([]);
  const [currentMenuPrice, setCurrentMenuPrice] = useState(serviceToEdit ? (serviceToEdit.currentMenuPrice ?? 0) : 300);
  const [targetMarginPercent, setTargetMarginPercent] = useState(35);
  const [autoSyncPrice, setAutoSyncPrice] = useState(!serviceToEdit);

  const [hasHairLengthMatrix, setHasHairLengthMatrix] = useState(false);
  const [lengthTiers, setLengthTiers] = useState({ short: 300, medium: 390, long: 480, extraLong: 570 });
  const [isCombo, setIsCombo] = useState(false);
  const [comboServiceIds, setComboServiceIds] = useState([]);
  const [comboDiscountPercent, setComboDiscountPercent] = useState(15);
  const [drawerComboSearch, setDrawerComboSearch] = useState('');

  const [localAddedProducts, setLocalAddedProducts] = useState([]);
  const [invProductId, setInvProductId] = useState('');
  const [invQuantity, setInvQuantity] = useState('10');
  const [showCustomProductForm, setShowCustomProductForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [customPackSize, setCustomPackSize] = useState('500');
  const [customUnit, setCustomUnit] = useState('ml');
  const [customPackCost, setCustomPackCost] = useState('600');
  const [customQuantity, setCustomQuantity] = useState('20');
  const [formError, setFormError] = useState('');

  useLayoutEffect(() => {
    if (!isOpen) return;
    setStep('identity');
    setName(serviceToEdit?.name || '');
    setCategory(serviceToEdit?.category || 'Hair');
    setDescription(serviceToEdit?.description || '');
    setGender(serviceToEdit?.gender === 'men' ? 'men' : 'women');
    const dur = serviceToEdit?.durationMinutes ?? 30;
    setDurationMinutes(dur);
    setHandsOnMinutes(
      serviceToEdit?.handsOnMinutes !== undefined ? serviceToEdit.handsOnMinutes : dur
    );
    setPreferredStaffId(
      serviceToEdit?.preferredStaffId || salonInfo.defaultCostingStaffId || 'blended'
    );
    setMaterials(Array.isArray(serviceToEdit?.materials) ? serviceToEdit.materials.filter(Boolean) : []);
    const baseP = serviceToEdit ? (serviceToEdit.currentMenuPrice ?? 0) : 300;
    setCurrentMenuPrice(baseP);
    setTargetMarginPercent(
      serviceToEdit?.targetMarginPercent ?? salonInfo.defaultTargetMargin ?? 35
    );
    setAutoSyncPrice(!serviceToEdit);
    const isVar = Boolean(
      serviceToEdit?.hasHairLengthMatrix ?? serviceToEdit?.isVariableLength ?? false
    );
    setHasHairLengthMatrix(isVar);
    setLengthTiers(
      serviceToEdit?.lengthTiers ||
        getServiceLengthTiers(
          serviceToEdit || { currentMenuPrice: baseP || 300 },
          baseP || 300,
          salonData
        )
    );
    setIsCombo(
      Boolean(
        serviceToEdit?.isCombo ||
          (Array.isArray(serviceToEdit?.comboServiceIds) &&
            serviceToEdit.comboServiceIds.length > 0)
      )
    );
    setComboServiceIds(serviceToEdit?.comboServiceIds || []);
    setComboDiscountPercent(serviceToEdit?.comboDiscountPercent ?? 15);
    setLocalAddedProducts([]);
    setInvProductId('');
    setInvQuantity('10');
    setShowCustomProductForm(false);
    setCustomName('');
    setFormError('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, serviceToEdit?.id]);

  const allProducts = useMemo(() => {
    const map = new Map();
    (products || []).forEach((p) => p && map.set(p.id, p));
    localAddedProducts.forEach((p) => p && map.set(p.id, p));
    return Array.from(map.values());
  }, [products, localAddedProducts]);

  const productMap = useMemo(
    () => new Map(allProducts.map((p) => [p.id, p])),
    [allProducts]
  );

  const totalMins = Math.max(1, Number(durationMinutes) || 30);
  const handsOnMins = Math.min(
    totalMins,
    Math.max(0, handsOnMinutes === '' ? totalMins : Number(handsOnMinutes) || 0)
  );
  const cleanPrice = Math.max(0, Number(currentMenuPrice) || 0);
  const cleanMargin = Math.max(0, Math.min(90, Number(targetMarginPercent) || 0));

  const simulatedService = useMemo(
    () => ({
      id: serviceToEdit?.id || 'draft-service',
      name: name || 'New Service',
      category: category || 'General',
      description,
      durationMinutes: totalMins,
      handsOnMinutes: handsOnMins,
      currentMenuPrice: cleanPrice,
      targetMarginPercent: cleanMargin,
      preferredStaffId,
      gender,
      hasHairLengthMatrix,
      lengthTiers,
      isCombo,
      comboServiceIds,
      comboDiscountPercent,
      materials: materials.map((m) => ({
        productId: m.productId,
        quantity: Math.max(0, Number(m.quantity) || 0),
      })),
    }),
    [
      serviceToEdit?.id,
      name,
      category,
      description,
      totalMins,
      handsOnMins,
      cleanPrice,
      cleanMargin,
      preferredStaffId,
      gender,
      hasHairLengthMatrix,
      lengthTiers,
      isCombo,
      comboServiceIds,
      comboDiscountPercent,
      materials,
    ]
  );

  const eco = useMemo(
    () => calculateServiceEconomics(simulatedService, { ...salonData, products: allProducts }),
    [simulatedService, salonData, allProducts]
  );

  const suggestion = useMemo(() => {
    try {
      return calculatePriceSuggestion(
        simulatedService,
        { ...salonData, products: allProducts },
        eco
      );
    } catch {
      return null;
    }
  }, [simulatedService, salonData, allProducts, eco]);

  const benchmark = useMemo(
    () => estimateServiceProductCost({ name, category }),
    [name, category]
  );

  useEffect(() => {
    if (autoSyncPrice && eco?.recommendedPrice !== undefined && eco.recommendedPrice !== cleanPrice) {
      setCurrentMenuPrice(eco.recommendedPrice);
    }
  }, [autoSyncPrice, eco?.recommendedPrice, cleanPrice]);

  const handleApplyBenchmarkRecipe = () => {
    const key = benchmark?.key || 'haircut';
    const findProd = (pred) => allProducts.find(pred);
    const next = [];
    if (key === 'rootTouchUp' || key === 'globalColor' || key === 'highlightStreak') {
      const qty = key === 'globalColor' ? 60 : key === 'highlightStreak' ? 20 : 30;
      const col =
        findProd((p) => /color|blond|majirel|inoa/i.test(`${p.category} ${p.name}`)) ||
        allProducts[0];
      const dev = findProd((p) => /developer|oxidant/i.test(p.name || ''));
      if (col) next.push({ productId: col.id, quantity: qty });
      if (dev) next.push({ productId: dev.id, quantity: qty });
    } else if (
      key === 'hairSpa' ||
      key === 'keratinKerasmooth' ||
      key === 'rebondingStraightening' ||
      key === 'botoxNanoplastia'
    ) {
      const qty = key === 'rebondingStraightening' ? 100 : key === 'hairSpa' ? 40 : 50;
      const tr =
        findProd((p) => /keratin|botox|spa|straight|rebond|mask|cream/i.test(`${p.name} ${p.category}`)) ||
        allProducts[0];
      if (tr) next.push({ productId: tr.id, quantity: qty });
    } else if (key === 'hairWash' || key === 'blowDryStyling') {
      const shampoo = findProd((p) => /shampoo|serum|spray/i.test(`${p.name} ${p.category}`)) || allProducts[0];
      if (shampoo) next.push({ productId: shampoo.id, quantity: key === 'hairWash' ? 15 : 5 });
    } else if (key === 'facial' || key === 'cleanup' || key === 'dtanFace' || key === 'dtanBody') {
      const skin = findProd((p) => /facial|detan|d-tan|clean|pack|scrub/i.test(`${p.name} ${p.category}`)) || allProducts[0];
      if (skin) next.push({ productId: skin.id, quantity: key === 'dtanBody' ? 60 : 25 });
    } else if (key === 'waxingFace' || key === 'waxingLipo' || key === 'waxingCream') {
      const wax = findProd((p) => /wax|strip/i.test(`${p.name} ${p.category}`)) || allProducts[0];
      if (wax) next.push({ productId: wax.id, quantity: key === 'waxingFace' ? 30 : 80 });
    } else {
      const first =
        findProd((p) => /disposable|strip|shampoo|serum/i.test(p.name || '')) ||
        allProducts[0];
      if (first) next.push({ productId: first.id, quantity: 1 });
    }
    if (next.length > 0) {
      setMaterials(next);
      setFormError('');
    } else {
      setFormError('Add at least one backbar product in Money -> Products & Stock first to auto-fill recipes.');
    }
  };

  const handleAddInventoryIngredient = () => {
    const qty = Number(invQuantity);
    if (!invProductId) {
      setFormError('Select a product before clicking Add.');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setFormError('Ingredient quantity must be greater than zero.');
      return;
    }
    setFormError('');
    setMaterials((prev) => {
      const idx = prev.findIndex((m) => m.productId === invProductId);
      if (idx >= 0) {
        return prev.map((m, i) =>
          i === idx ? { ...m, quantity: Number(m.quantity || 0) + qty } : m
        );
      }
      return [...prev, { productId: invProductId, quantity: qty }];
    });
    setInvProductId('');
    setInvQuantity('10');
  };

  const handleCreateCustomProduct = () => {
    const pSize = Number(customPackSize);
    const pCost = Number(customPackCost);
    const qty = Number(customQuantity);
    if (!customName.trim()) {
      setFormError('Enter a name for the new backbar product.');
      return;
    }
    if (!Number.isFinite(pSize) || pSize <= 0 || pSize > 100000 || !Number.isFinite(qty) || qty <= 0 || qty > 10000) {
      setFormError('Pack size (1–1,00,000) and quantity used (1–10,000) must be positive.');
      return;
    }
    if (!Number.isFinite(pCost) || pCost < 0 || pCost > 500000) {
      setFormError('Pack cost must stay between 0 and 5,00,000.');
      return;
    }
    setFormError('');
    const newProd = {
      id: makeUniqueId('prod'),
      name: customName.trim().slice(0, 120),
      brand: customBrand.trim().slice(0, 80) || 'Generic',
      category: 'General',
      packSize: pSize,
      unit: customUnit || 'ml',
      packCost: Math.max(0, pCost || 0),
      costPerUnit: Number((Math.max(0, pCost || 0) / pSize).toFixed(4)),
      wastagePercent: 5,
    };
    onSaveProduct?.(newProd);
    setLocalAddedProducts((prev) => [...prev, newProd]);
    setMaterials((prev) => [...prev, { productId: newProd.id, quantity: qty }]);
    setCustomName('');
    setCustomBrand('');
    setShowCustomProductForm(false);
  };

  const handleAutoCalcLengthTiers = () => {
    const base = eco?.recommendedPrice || cleanPrice || 300;
    const matrix = calculateServiceLengthMatrix(
      { ...simulatedService, currentMenuPrice: base },
      { ...salonData, products: allProducts }
    );
    const fallbackTiers = getServiceLengthTiers(
      { ...simulatedService, currentMenuPrice: base },
      base,
      { ...salonData, products: allProducts }
    );
    const tiers = matrix?.tiers || fallbackTiers;
    if (tiers) {
      setLengthTiers({
        short: Number(tiers.short) || fallbackTiers?.short || Math.round(base * 0.82),
        medium: Number(tiers.medium) || base,
        long: Number(tiers.long) || fallbackTiers?.long || Math.round(base * 1.22),
        extraLong: Number(tiers.extraLong) || fallbackTiers?.extraLong || Math.round(base * 1.5),
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Enter a service name on Step 1.');
      setStep('identity');
      return;
    }
    const durNum = Number(durationMinutes);
    if (!Number.isFinite(durNum) || durNum < 1 || durNum > 480) {
      setFormError('Chair duration must stay between 1 and 480 minutes.');
      setStep('timing');
      return;
    }
    const priceNum = Number(currentMenuPrice);
    if (currentMenuPrice === '' || !Number.isFinite(priceNum) || priceNum < 0 || priceNum > 100000) {
      setFormError('Enter a menu price between 0 and 1,00,000. Use 0 for consultation.');
      setStep('pricing');
      return;
    }

    const fallbackSubmittedTiers = getServiceLengthTiers(
      { ...simulatedService, currentMenuPrice: Math.round(priceNum) },
      Math.round(priceNum),
      { ...salonData, products: allProducts }
    );
    onSave({
      id: serviceToEdit?.id || makeUniqueId('srv'),
      name: name.trim().slice(0, 120),
      category: (category || 'General').trim().slice(0, 80) || 'General',
      description: (description || '').trim().slice(0, 500),
      durationMinutes: totalMins,
      handsOnMinutes: handsOnMins,
      currentMenuPrice: Math.round(priceNum),
      targetMarginPercent: cleanMargin,
      preferredStaffId,
      gender,
      hasHairLengthMatrix,
      ...(hasHairLengthMatrix
        ? {
            lengthTiers: {
              short: Math.max(0, Number(lengthTiers?.short) || fallbackSubmittedTiers?.short || Math.round(priceNum * 0.82)),
              medium: Math.max(
                0,
                serviceToEdit?.currentMenuPrice !== Math.round(priceNum)
                  ? Math.round(priceNum)
                  : Number(lengthTiers?.medium) || fallbackSubmittedTiers?.medium || Math.round(priceNum)
              ),
              long: Math.max(0, Number(lengthTiers?.long) || fallbackSubmittedTiers?.long || Math.round(priceNum * 1.22)),
              extraLong: Math.max(0, Number(lengthTiers?.extraLong) || fallbackSubmittedTiers?.extraLong || Math.round(priceNum * 1.5)),
            },
          }
        : {}),
      isCombo: Boolean(isCombo),
      ...(isCombo
        ? {
            comboServiceIds,
            comboDiscountPercent: Number(comboDiscountPercent),
            ...(serviceToEdit?.regularPrice != null ? { regularPrice: serviceToEdit.regularPrice } : {}),
          }
        : {}),
      materials: materials
        .filter((m) => m.productId && Number(m.quantity) > 0)
        .map((m) => ({
          productId: m.productId,
          quantity: Number(m.quantity),
        })),
    });
    onClose?.();
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const deductionTotal = cleanMargin + Number(eco?.commissionPercent || 0);
  const divisorGuardHit = deductionTotal >= 90;
  const healthTone =
    eco?.currentNetProfit < 0 || eco?.healthStatus === 'loss'
      ? 'loss'
      : Math.round(eco?.currentNetMarginPercent || 0) <= 0 || eco?.healthStatus === 'low-margin'
      ? 'warning'
      : 'healthy';

  const formId = 'staged-service-form';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={serviceToEdit ? `Edit service: ${serviceToEdit.name}` : 'Add salon service'}
      subtitle="See how time and products affect your profit."
      icon={Scissors}
      size="xl"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Sticky live unit economics */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <div>
              <span className="text-[var(--text-muted)]">Cost: </span>
              <MoneyText value={eco?.totalCurrentCost || 0} currency={curr} className="font-semibold" />
            </div>
            <div>
              <span className="text-[var(--text-muted)]">Net profit: </span>
              <MoneyText
                value={eco?.currentNetProfit || 0}
                currency={curr}
                tone={eco?.currentNetProfit < 0 ? 'danger' : 'ink'}
                className="font-semibold"
              />
            </div>
            <StatusBadge
              tone={healthTone}
              label={`${Math.round(eco?.currentNetMarginPercent || 0)}% margin`}
            />
          </div>

          <div className="editor-actions flex items-center justify-end gap-2">
            {stepIndex > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStep(STEPS[stepIndex - 1].id)}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
            )}

            {stepIndex < STEPS.length - 1 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStep(STEPS[stepIndex + 1].id)}
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}

            <Button type="submit" form={formId} variant="primary" size="md">
              <Check className="w-4 h-4" />
              <span>Save Service</span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Free-navigation 4-stage stepper */}
        <div ref={stepper} className="editor-steps grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
          {STEPS.map((st) => {
            const active = st.id === step;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStep(st.id)}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <st.Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-line)] text-xs text-[var(--text-primary)]"
          >
            {formError}
          </div>
        )}

        <form id={formId} onSubmit={handleSubmit} className="space-y-4">
          {step === 'identity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextInput
                  label="Service name"
                  maxLength={120}
                  hint={`${name.length}/120 characters`}
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Signature haircut"
                />
                <SelectInput
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </SelectInput>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Client segment
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'women', label: 'Women / Unisex' },
                    { id: 'men', label: 'Men / Grooming' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id)}
                      className={`min-h-[44px] px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                        gender === g.id
                          ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <TextInput
                label="Short client description (optional)"
                hint="Shown on your printable client rate card."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What’s included?"
              />

              {/* Combo package optional toggle */}
              <div className="pro-panel p-4 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      This is a combo package
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Bundle existing menu items and verify profit after package discount
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isCombo}
                    onChange={(e) => setIsCombo(e.target.checked)}
                    className="w-4 h-4"
                  />
                </label>

                {isCombo && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
                    <TextInput
                      label="Combo discount (%)"
                      type="number"
                      min="0"
                      max="60"
                      suffix="%"
                      value={comboDiscountPercent}
                      onChange={(e) => setComboDiscountPercent(Number(e.target.value) || 0)}
                    />
                    <TextInput
                      label="Filter services for bundle"
                      value={drawerComboSearch}
                      onChange={(e) => setDrawerComboSearch(e.target.value)}
                      placeholder="Search services"
                    />
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {(services || [])
                        .filter((s) => s.id !== serviceToEdit?.id && (!drawerComboSearch.trim() || `${s.name} ${s.category}`.toLowerCase().includes(drawerComboSearch.trim().toLowerCase())))
                        .map((s) => {
                          const checked = comboServiceIds.includes(s.id);
                          return (
                            <label
                              key={s.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-surface-1)] text-xs cursor-pointer"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setComboServiceIds((prev) =>
                                      checked ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                                    )
                                  }
                                />
                                <span className="truncate text-[var(--text-primary)]">{s.name}</span>
                              </span>
                              <MoneyText value={s.currentMenuPrice} currency={curr} className="shrink-0" />
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 'timing' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Quick chair time presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_DURATIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setDurationMinutes(m);
                        setHandsOnMinutes(m);
                      }}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-medium border cursor-pointer nums-tabular ${
                        Number(durationMinutes) === m
                          ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextInput
                  label="Total chair time (minutes)"
                  hint="Rent and power allocate across the full chair stay."
                  type="number"
                  min="1"
                  max="480"
                  suffix="min"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
                <TextInput
                  label="Stylist hands-on time (minutes)"
                  hint="Set lower than chair time if color processes while stylist assists another client."
                  type="number"
                  min="0"
                  max={totalMins}
                  suffix="min"
                  value={handsOnMinutes}
                  onChange={(e) => setHandsOnMinutes(e.target.value)}
                />
              </div>

              <SelectInput
                label="Default stylist for cost & commission"
                value={preferredStaffId}
                onChange={(e) => setPreferredStaffId(e.target.value)}
              >
                <option value="blended">Team average pay rate</option>
                {(staff || []).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.role} — {st.commissionPercent || 0}% comm.)
                  </option>
                ))}
              </SelectInput>

              <div className="pro-panel p-3.5 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[var(--text-muted)]">Stylist labor cost</div>
                  <MoneyText value={eco?.laborCost || 0} currency={curr} className="text-sm font-semibold" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Chair rent &amp; overhead</div>
                  <MoneyText value={eco?.overheadCost || 0} currency={curr} className="text-sm font-semibold" />
                </div>
              </div>
            </div>
          )}

          {step === 'products' && (
            <div className="space-y-4">
              {INDIAN_SALON_BENCHMARKS[benchmark?.key] && (
                <div className="pro-panel p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[var(--text-primary)]">
                      Typical Indian salon usage: {INDIAN_SALON_BENCHMARKS[benchmark.key].label}
                    </div>
                    <div className="text-[var(--text-muted)]">
                      {INDIAN_SALON_BENCHMARKS[benchmark.key].items}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleApplyBenchmarkRecipe}>
                    Auto-fill starter recipe
                  </Button>
                </div>
              )}

              {/* Current recipe lines */}
              <div className="space-y-2">
                {materials.length === 0 ? (
                  <div className="pro-panel p-4 text-xs text-[var(--text-secondary)]">
                    No chemical or disposable products added yet. Add from stock below if this service consumes backbar inventory.
                  </div>
                ) : (
                  materials.map((mat, idx) => {
                    const prod = productMap.get(mat.productId);
                    const unitCost = prod
                      ? (Number(prod.costPerUnit) || 0) *
                        (1 + (Number(prod.wastagePercent) || 0) / 100)
                      : 0;
                    const lineCost = unitCost * (Number(mat.quantity) || 0);

                    return (
                      <div
                        key={`${mat.productId}-${idx}`}
                        className="pro-panel p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                      >
                        <div className="sm:col-span-6">
                          <select
                            aria-label="Product"
                            value={mat.productId}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setMaterials((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, productId: nextVal } : m
                                )
                              );
                            }}
                            className="w-full min-h-[40px] px-2.5 rounded-lg text-xs"
                          >
                            {allProducts.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.unit})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-3 flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0.1"
                            step="any"
                            aria-label="Quantity used"
                            value={mat.quantity}
                            onChange={(e) => {
                              const v = e.target.value;
                              setMaterials((prev) =>
                                prev.map((m, i) => (i === idx ? { ...m, quantity: v } : m))
                              );
                            }}
                            className="w-full min-h-[40px] px-2.5 rounded-lg text-xs nums-tabular"
                          />
                          <span className="text-[var(--text-muted)] shrink-0">
                            {prod?.unit || 'ml'}
                          </span>
                        </div>
                        <div className="sm:col-span-2 text-right">
                          <MoneyText value={lineCost} currency={curr} className="font-semibold" />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Remove product line"
                            onClick={() =>
                              setMaterials((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5 text-[var(--danger)]" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add from existing stock inline */}
              <div className="pro-panel p-3.5 space-y-3">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Add ingredient from stock
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-7">
                    <SelectInput
                      label="Product"
                      value={invProductId}
                      onChange={(e) => setInvProductId(e.target.value)}
                    >
                      <option value="">Choose a product...</option>
                      {allProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {curr}
                          {p.packCost} / {p.packSize}
                          {p.unit}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                  <div className="sm:col-span-3">
                    <TextInput
                      label="Quantity used"
                      type="number"
                      min="0.1"
                      step="any"
                      value={invQuantity}
                      onChange={(e) => setInvQuantity(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={handleAddInventoryIngredient}
                      disabled={!invProductId}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </Button>
                  </div>
                </div>

                <div className="pt-1 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowCustomProductForm((v) => !v)}
                    className="text-xs font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                  >
                    {showCustomProductForm
                      ? 'Hide new product form'
                      : '+ Product not listed? Create one inline'}
                  </button>
                  <span className="text-xs text-[var(--text-secondary)]">
                    Total recipe cost:{' '}
                    <MoneyText value={eco?.productCost || 0} currency={curr} className="font-semibold" />
                  </span>
                </div>

                {showCustomProductForm && (
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <TextInput
                        label="New product name"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g. Bond repair serum"
                      />
                      <TextInput
                        label="Brand"
                        value={customBrand}
                        onChange={(e) => setCustomBrand(e.target.value)}
                        placeholder="Brand"
                      />
                      <TextInput
                        label="Bottle / Pack size"
                        type="number"
                        min="1"
                        value={customPackSize}
                        onChange={(e) => setCustomPackSize(e.target.value)}
                      />
                      <SelectInput
                        label="Unit"
                        value={customUnit}
                        onChange={(e) => setCustomUnit(e.target.value)}
                      >
                        <option value="ml">ml</option>
                        <option value="g">g</option>
                        <option value="units">units</option>
                      </SelectInput>
                      <TextInput
                        label="Bottle cost"
                        prefix={curr}
                        type="number"
                        min="0"
                        value={customPackCost}
                        onChange={(e) => setCustomPackCost(e.target.value)}
                      />
                      <TextInput
                        label="Amount used in this service"
                        type="number"
                        min="0.1"
                        step="any"
                        value={customQuantity}
                        onChange={(e) => setCustomQuantity(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button variant="primary" size="sm" onClick={handleCreateCustomProduct}>
                        Create &amp; Add to Recipe
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 'pricing' && (
            <div className="space-y-4">
              {divisorGuardHit && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-line)] text-xs text-[var(--text-primary)] flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--warning)] mt-0.5" />
                  <span>
                    Target margin ({cleanMargin}%) + stylist commission ({eco?.commissionPercent || 0}%) approaches 95%. Lower target margin slightly to avoid extreme price spikes.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="pro-panel p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">
                      Target profit margin
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {cleanMargin}%
                    </span>
                  </div>
                  <RangeInput
                    aria-label="Target profit margin percentage"
                    min={Math.min(5, cleanMargin)}
                    max={Math.max(80, cleanMargin)}
                    step="1"
                    value={cleanMargin}
                    onChange={(e) => setTargetMarginPercent(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_MARGINS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTargetMarginPercent(m)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                          cleanMargin === m
                            ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                            : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {m}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pro-panel p-4 space-y-3">
                  <TextInput
                    label="Your menu price"
                    prefix={curr}
                    type="number"
                    min="0"
                    step="1"
                    value={currentMenuPrice}
                    onChange={(e) => {
                      setCurrentMenuPrice(e.target.value);
                      setAutoSyncPrice(false);
                    }}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-secondary)]">
                      Safe target:{' '}
                      <MoneyText
                        value={suggestion?.targetPrice ?? eco?.recommendedPrice ?? 0}
                        currency={curr}
                        className="font-semibold"
                      />
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setCurrentMenuPrice(suggestion?.targetPrice ?? eco?.recommendedPrice ?? 0);
                        setAutoSyncPrice(false);
                      }}
                    >
                      Use Safe Price
                    </Button>
                  </div>
                </div>
              </div>

              {/* Inline Hair Length Pricing Tiers */}
              <div className="pro-panel p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={hasHairLengthMatrix}
                      onChange={(e) => setHasHairLengthMatrix(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span>Vary price by hair length (Short / Medium / Long / Extra Long)</span>
                  </label>
                  {hasHairLengthMatrix && (
                    <Button variant="secondary" size="sm" onClick={handleAutoCalcLengthTiers}>
                      Auto-calculate tiers
                    </Button>
                  )}
                </div>

                {hasHairLengthMatrix && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                    {[
                      { k: 'short', label: 'Short' },
                      { k: 'medium', label: 'Medium' },
                      { k: 'long', label: 'Long' },
                      { k: 'extraLong', label: 'Extra Long' },
                    ].map((tier) => (
                      <TextInput
                        key={tier.k}
                        label={tier.label}
                        prefix={curr}
                        type="number"
                        min="0"
                        value={lengthTiers?.[tier.k] ?? ''}
                        onChange={(e) =>
                          setLengthTiers((prev) => ({
                            ...(prev || {}),
                            [tier.k]: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    ))}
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
