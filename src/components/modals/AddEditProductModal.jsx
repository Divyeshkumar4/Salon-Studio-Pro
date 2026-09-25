import React, { useState, useMemo, useEffect } from 'react';
import { X, FlaskConical, Check, ChevronDown, Sparkles } from 'lucide-react';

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
  }, [isOpen, productToEdit?.id]);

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

  // Extract unique categories from existing inventory (hooks above early return)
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
    (existingProducts || []).forEach((p) => {
      if (p.category && p.category.trim()) cats.add(p.category.trim());
    });
    return Array.from(cats).sort();
  }, [existingProducts]);

  // Extract unique brands from existing inventory
  const existingBrands = useMemo(() => {
    const b = new Set([
      "L'Oréal",
      'Matrix',
      'Schwarzkopf',
      'Streax',
      'Rica',
      'O3+',
      "Cheryl's",
      'Lotus Herbals',
      'VLCC',
      'Raaga Professional',
      'Casmara',
      'Sara',
      'Godrej Professional',
      'Generic Salon Brand',
    ]);
    (existingProducts || []).forEach((p) => {
      if (p.brand && p.brand.trim()) b.add(p.brand.trim());
    });
    return Array.from(b).sort();
  }, [existingProducts]);

  // Unit options
  const unitOptions = [
    { value: 'ml', label: 'ml (liquid, cream, shampoo, lotion)' },
    { value: 'g', label: 'g (powder, bleach, wax, tube color)' },
    { value: 'units', label: 'units / pcs (strips, blades, gloves, capes)' },
    { value: 'bottle', label: 'bottle / jar' },
    { value: 'tube', label: 'tube (color, treatment)' },
    { value: 'sachet', label: 'sachet (single-use facial/spa)' },
    { value: 'kg', label: 'kg (bulk wax, bleach)' },
  ];

  // Wastage presets
  const wastagePresets = [
    { label: '0% None', value: 0, desc: 'Disposables, towels, blades' },
    { label: '5% Standard', value: 5, desc: 'Shampoo, conditioner, serum' },
    { label: '8% Tube Color', value: 8, desc: 'Hair color tubes, developer' },
    { label: '10% Powder', value: 10, desc: 'Bleach, developer, powder' },
    { label: '15% Thick Cream', value: 15, desc: 'Heavy wax, spa masks' },
  ];

  const parsedPackSize = Number(packSize);
  const parsedPackCost = Number(packCost);
  const safePackSize = Number.isFinite(parsedPackSize) && parsedPackSize > 0 ? parsedPackSize : 0;
  const safePackCost = Number.isFinite(parsedPackCost) && parsedPackCost >= 0 ? parsedPackCost : 0;
  const safeWastage = Math.max(0, Math.min(60, Number(wastagePercent) || 0));
  const calculatedUnitCost = safePackSize > 0 ? safePackCost / safePackSize : 0;
  const effectiveUnitCostWithWastage = calculatedUnitCost * (1 + safeWastage / 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPackSize) || parsedPackSize <= 0) {
      setFormError('Pack size must be a positive number greater than zero.');
      return;
    }
    if (parsedPackSize > 1000000) {
      setFormError('Pack size looks unusually large — please check the unit (ml/g vs kg).');
      return;
    }
    if (!Number.isFinite(parsedPackCost) || parsedPackCost < 0) {
      setFormError('Purchase cost cannot be negative.');
      return;
    }
    const w = Number(wastagePercent);
    if (!Number.isFinite(w) || w < 0 || w > 60) {
      setFormError('Wastage must be between 0% and 60%.');
      return;
    }
    // Guard discrete units: pack size of 1000 bottles is almost always a unit mistake.
    if ((unit === 'bottle' || unit === 'tube' || unit === 'sachet' || unit === 'units') && parsedPackSize > 1000) {
      setFormError(`Pack size ${parsedPackSize} ${unit} looks wrong — discrete packs are usually under 1000.`);
      return;
    }

    onSave({
      id: productToEdit?.id || `prod-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      name: name.trim().slice(0, 120),
      brand: (brand || '').trim().slice(0, 80) || 'Generic',
      category: (category || '').trim().slice(0, 80) || 'General',
      packSize: parsedPackSize,
      unit,
      packCost: parsedPackCost,
      costPerUnit: Number(calculatedUnitCost.toFixed(4)),
      wastagePercent: w,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={productToEdit ? 'Edit product in salon inventory' : 'Add new product to salon inventory'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900/95 backdrop-blur-2xl border border-white/[0.08] rounded-3xl w-full max-w-lg shadow-2xl shadow-black/60 overflow-hidden my-auto max-h-[92dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <FlaskConical className="w-5 h-5" />
            </div>
            <span>{productToEdit ? 'Edit Chemical Product' : 'Add Chemical or Consumable'}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition min-w-[36px] min-h-[36px] flex items-center justify-center border border-slate-700/50"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto touch-scroll">
          {formError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {formError}
            </div>
          )}
          {/* 0. Product Type Selector (Chemical vs Consumable) */}
          <div className="bg-slate-950/80 p-1 rounded-2xl border border-white/[0.08] flex items-center shadow-inner">
            <button
              type="button"
              onClick={() => {
                if (unit === 'units') setUnit('ml');
                if (Number(wastagePercent) === 0) setWastagePercent(5);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition min-h-[36px] ${
                unit !== 'units' && Number(wastagePercent) > 0
                  ? 'bg-gold-500 text-[#08090c] shadow-md shadow-black/40 font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🧪</span>
              <span>Chemical / Cream / Liquid</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setUnit('units');
                setWastagePercent(0);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition min-h-[36px] ${
                unit === 'units' || Number(wastagePercent) === 0
                  ? 'bg-gradient-to-r from-gold-600 to-gold-500 text-white shadow-md shadow-black/40 font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>📦</span>
              <span>Consumable / Disposable</span>
            </button>
          </div>

          {/* 1. Product Name */}
          <div>
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
              Product or Consumable Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Majirel Hair Color Shade 5.3, Clarifying Shampoo, Foil Strips"
              className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition shadow-inner"
            />
          </div>

          {/* 2. Brand / Supplier with Dropdown & Custom Option */}
          <div>
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
              Brand / Manufacturer
            </label>
            <select
              value={existingBrands.includes(brand) ? brand : '__custom__'}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setBrand('');
                } else {
                  setBrand(e.target.value);
                }
              }}
              className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-300 focus:outline-none focus:border-gold-500 cursor-pointer shadow-inner"
            >
              <option value="" disabled>-- Select Existing Brand ({existingBrands.length}) --</option>
              {existingBrands.map((b) => (
                <option key={b} value={b} className="bg-slate-900 text-white">
                  {b}
                </option>
              ))}
              <option value="__custom__" className="bg-slate-900 text-amber-300 font-bold">
                ➕ Add New Brand / Manufacturer...
              </option>
            </select>

            {/* Custom Brand input when not in existing list */}
            {(!existingBrands.includes(brand) || brand === '') && (
              <div className="mt-2 animate-in fade-in duration-150">
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Type brand name (e.g. Olaplex, Wella)..."
                  className="w-full bg-slate-950 border border-rose-500/50 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 shadow-inner"
                />
              </div>
            )}

            {/* Quick-tap Brand chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['L\'Oréal', 'Matrix', 'Schwarzkopf', 'Streax', 'Rica', 'O3+'].map((popularBrand) => (
                <button
                  key={popularBrand}
                  type="button"
                  onClick={() => setBrand(popularBrand)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-medium border transition ${
                    brand === popularBrand
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-bold'
                      : 'bg-slate-950/60 text-slate-400 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {popularBrand}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Category with Dropdown & Custom Option */}
          <div>
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
              Product Category
            </label>
            <select
              value={existingCategories.includes(category) ? category : '__custom__'}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setCategory('');
                } else {
                  setCategory(e.target.value);
                }
              }}
              className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-amber-300 focus:outline-none focus:border-gold-500 cursor-pointer shadow-inner"
            >
              <option value="" disabled>-- Select Existing Category ({existingCategories.length}) --</option>
              {existingCategories.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-white">
                  {cat}
                </option>
              ))}
              <option value="__custom__" className="bg-slate-900 text-amber-300 font-bold">
                ➕ Add New Category...
              </option>
            </select>

            {/* Custom Category input when not in existing list */}
            {(!existingCategories.includes(category) || category === '') && (
              <div className="mt-2 animate-in fade-in duration-150">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Type category (e.g. Beard Care, Scalp Treatment)..."
                  className="w-full bg-slate-950 border border-amber-500/50 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 shadow-inner"
                />
              </div>
            )}

            {/* Quick-tap Category chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['Hair Care', 'Hair Color', 'Skin & Facial', 'Waxing & Hair Removal', 'Spas & Massage', 'Hygiene & Disposables'].map((popCat) => (
                <button
                  key={popCat}
                  type="button"
                  onClick={() => setCategory(popCat)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-medium border transition ${
                    category === popCat
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                      : 'bg-slate-950/60 text-slate-400 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {popCat}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Pack Size, Unit, Purchase Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                Pack Size / Volume *
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={packSize}
                onChange={(e) => setPackSize(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 font-mono shadow-inner"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                Measurement Unit *
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner cursor-pointer"
              >
                {unitOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                Purchase Cost ({currency}) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={packCost}
                onChange={(e) => setPackCost(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm font-black text-white focus:outline-none focus:border-gold-500 font-mono shadow-inner"
              />
            </div>
          </div>

          {/* 5. Wastage Factor (%) with Presets */}
          <div className="pt-2 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                Wastage &amp; Spillage Allowance (%)
              </label>
              <span className="text-xs font-mono font-bold text-amber-400">
                {wastagePercent}% buffer allowance
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {wastagePresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setWastagePercent(preset.value)}
                  className={`p-2 rounded-xl text-[11px] font-bold border transition text-left ${
                    Number(wastagePercent) === preset.value
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 shadow-sm'
                      : 'bg-slate-950/70 text-slate-400 border-white/[0.08] hover:text-white hover:border-slate-700'
                  }`}
                  title={preset.desc}
                >
                  <div className="truncate">{preset.label}</div>
                  <div className="text-[9px] text-slate-500 font-normal truncate mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>

            {/* Custom wastage number input if needed (0–60% allowed, matches validator) */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-500">Custom Buffer:</span>
              <input
                type="number"
                min="0"
                max="60"
                value={wastagePercent}
                onChange={(e) => setWastagePercent(e.target.value)}
                className="w-20 bg-slate-950 border border-white/[0.08] rounded-lg px-2 py-1 text-xs text-white font-mono focus:border-gold-500 focus:outline-none"
              />
              <span className="text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* 6. Calculated Cost Preview */}
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-white/[0.08] grid grid-cols-2 gap-4 shadow-inner">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Pure Unit Cost (without buffer):
              </span>
              <span className="text-sm sm:text-base font-black text-white font-mono mt-0.5 block">
                {currency}{calculatedUnitCost.toFixed(3)} / {unit}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                Effective Cost (+{wastagePercent}% buffer):
              </span>
              <span className="text-sm sm:text-base font-black text-amber-400 font-mono mt-0.5 block">
                {currency}{effectiveUnitCostWithWastage.toFixed(3)} / {unit}
              </span>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-bold rounded-xl min-h-[42px] flex items-center justify-center border border-slate-700/50 transition active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-black/40 min-h-[42px] flex items-center justify-center transition active:scale-95"
            >
              {productToEdit ? 'Save Product Changes' : 'Add Product to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
