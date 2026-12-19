import React, { useState, useMemo, useEffect } from 'react';
import { FlaskConical } from 'lucide-react';
import { ModalDialog, Button, TextInput, SelectInput, MoneyText } from '../kit';
import { makeUniqueId } from '../../utils/opsExtended';

const UNIT_OPTIONS = [
  { value: 'ml', label: 'ml (liquids)' },
  { value: 'g', label: 'g (powders, wax)' },
  { value: 'units', label: 'units (pieces)' },
  { value: 'bottle', label: 'bottle / jar' },
  { value: 'tube', label: 'tube (color, treatment)' },
  { value: 'sachet', label: 'sachet (single-use kit)' },
  { value: 'kg', label: 'kg (bulk wax, bleach)' },
];

const WASTAGE_PRESETS = [
  { label: '0% Exact', value: 0 },
  { label: '5% Standard', value: 5 },
  { label: '8% Color', value: 8 },
  { label: '10% Powder', value: 10 },
  { label: '15% Cream', value: 15 },
];

export default function AddEditProductModal({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  currency = '₹',
  existingProducts = [],
}) {
  const [name, setName] = useState(productToEdit?.name || '');
  const [brand, setBrand] = useState(productToEdit?.brand || '');
  const [category, setCategory] = useState(productToEdit?.category || 'Hair Care');
  const [packSize, setPackSize] = useState(productToEdit?.packSize ?? 1000);
  const [unit, setUnit] = useState(productToEdit?.unit || 'ml');
  const [packCost, setPackCost] = useState(productToEdit?.packCost ?? 1200);
  const [wastagePercent, setWastagePercent] = useState(productToEdit?.wastagePercent ?? 5);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(productToEdit?.name || '');
      setBrand(productToEdit?.brand || '');
      setCategory(productToEdit?.category || 'Hair Care');
      setPackSize(productToEdit?.packSize ?? 1000);
      setUnit(productToEdit?.unit || 'ml');
      setPackCost(productToEdit?.packCost ?? 1200);
      setWastagePercent(productToEdit?.wastagePercent ?? 5);
      setFormError('');
    }
  }, [isOpen, productToEdit?.id, productToEdit]);

  const existingCategories = useMemo(() => {
    const cats = new Set([
      'Hair Care',
      'Hair Color',
      'Hair Treatment & Straightening',
      'Skin & Facial',
      'Waxing & Hair Removal',
      'Manicure & Pedicure',
      'Spas & Massage',
      'Hygiene & Disposables',
      'Styling',
      'Makeup',
      'General',
    ]);
    const aliases = new Map([
      ['Chemical Treatment', 'Hair Treatment & Straightening'],
      ['Spa & Treatment', 'Spas & Massage'],
      ['Disposables', 'Hygiene & Disposables'],
      ['Waxing', 'Waxing & Hair Removal'],
    ]);
    // Keep the original value when editing a legacy product.
    const original = productToEdit?.category?.trim();
    if (original) {
      cats.delete(aliases.get(original));
      cats.add(original);
    }
    (existingProducts || []).forEach((p) => {
      const name = p?.category?.trim();
      if (name && name !== aliases.get(original) && !aliases.has(name)) cats.add(name);
    });
    return Array.from(cats).sort();
  }, [existingProducts, productToEdit]);

  const parsedPackSize = Number(packSize);
  const parsedPackCost = Number(packCost);
  const safePackSize = Number.isFinite(parsedPackSize) && parsedPackSize > 0 ? parsedPackSize : 0;
  const safePackCost = Number.isFinite(parsedPackCost) && parsedPackCost >= 0 ? parsedPackCost : 0;
  const safeWastage = Math.max(0, Math.min(60, Number(wastagePercent) || 0));
  const unitCost = safePackSize > 0 ? safePackCost / safePackSize : 0;
  const effectiveUnitCost = unitCost * (1 + safeWastage / 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPackSize) || parsedPackSize <= 0) {
      setFormError('Pack size must be greater than zero.');
      return;
    }
    if (parsedPackSize > 1000000) {
      setFormError('Pack size looks unusually large — check ml/g vs kg.');
      return;
    }
    if (!Number.isFinite(parsedPackCost) || parsedPackCost < 0) {
      setFormError('Purchase price cannot be negative.');
      return;
    }
    const w = Number(wastagePercent);
    if (!Number.isFinite(w) || w < 0 || w > 60) {
      setFormError('Wastage allowance must stay between 0% and 60%.');
      return;
    }
    if (
      ['bottle', 'tube', 'sachet', 'units'].includes(unit) &&
      parsedPackSize > 1000
    ) {
      setFormError(`Pack size ${parsedPackSize} ${unit} looks too high for discrete items.`);
      return;
    }

    onSave({
      ...(productToEdit || {}),
      id: productToEdit?.id || makeUniqueId('prod'),
      name: name.trim().slice(0, 120),
      brand: (brand || '').trim().slice(0, 80) || 'Generic',
      category: (category || '').trim().slice(0, 80) || 'General',
      packSize: parsedPackSize,
      unit,
      packCost: parsedPackCost,
      costPerUnit: Number(unitCost.toFixed(4)),
      wastagePercent: w,
    });
    onClose?.();
  };

  const formId = 'product-editor-form';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? 'Edit salon product' : 'Add product'}
      subtitle="Set pack size, cost and wastage to calculate the cost per unit."
      icon={FlaskConical}
      size="md"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary">
            {productToEdit ? 'Save Product' : 'Add Product'}
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-line)] text-xs text-[var(--text-primary)]"
          >
            {formError}
          </div>
        )}

        <TextInput
          label="Product name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Colour cream"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextInput
            label="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Product brand"
          />
          <SelectInput
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {existingCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectInput>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <TextInput
            label="Pack size"
            type="number"
            min="0.01"
            step="any"
            required
            value={packSize}
            onChange={(e) => setPackSize(e.target.value)}
          />
          <SelectInput
            label="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </SelectInput>
          <TextInput
            label="Wholesale cost"
            prefix={currency}
            type="number"
            min="0"
            step="any"
            required
            value={packCost}
            onChange={(e) => setPackCost(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {WASTAGE_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setWastagePercent(p.value)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                  Number(wastagePercent) === p.value
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                    : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <TextInput
            label="Bowl / residue wastage (%)"
            type="number"
            min="0"
            max="60"
            suffix="%"
            value={wastagePercent}
            onChange={(e) => setWastagePercent(e.target.value)}
          />
        </div>

        <div className="pro-panel p-3.5 grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-[var(--text-muted)]">Base rate per {unit === 'units' ? 'unit' : unit}</div>
            <MoneyText value={unitCost} currency={currency} showDecimals className="text-sm font-semibold" />
          </div>
          <div>
            <div className="text-[var(--text-muted)]">With {safeWastage}% wastage</div>
            <MoneyText value={effectiveUnitCost} currency={currency} showDecimals className="text-sm font-semibold" />
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
