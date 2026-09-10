import React, { useState } from 'react';
import { X, FlaskConical } from 'lucide-react';

export default function AddEditProductModal({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  currency = '₹',
}) {
  if (!isOpen) return null;

  const [name, setName] = useState(productToEdit?.name || '');
  const [brand, setBrand] = useState(productToEdit?.brand || '');
  const [category, setCategory] = useState(productToEdit?.category || 'Hair Care');
  const [packSize, setPackSize] = useState(productToEdit?.packSize || 1000);
  const [unit, setUnit] = useState(productToEdit?.unit || 'ml');
  const [packCost, setPackCost] = useState(productToEdit?.packCost || 1200);
  const [wastagePercent, setWastagePercent] = useState(productToEdit?.wastagePercent || 5);

  const calculatedUnitCost = packSize > 0 ? packCost / packSize : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: productToEdit?.id || `prod-${Date.now()}`,
      name: name.trim(),
      brand: brand.trim(),
      category: category.trim() || 'General',
      packSize: Number(packSize) || 1,
      unit,
      packCost: Number(packCost) || 0,
      costPerUnit: calculatedUnitCost,
      wastagePercent: Number(wastagePercent) || 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800/90 rounded-3xl w-full max-w-lg shadow-2xl shadow-black/60 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <FlaskConical className="w-5 h-5" />
            </div>
            <span>{productToEdit ? 'Edit Product Item' : 'Add Chemical or Consumable'}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition min-w-[36px] min-h-[36px] flex items-center justify-center border border-slate-700/50"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto touch-scroll">
          <div>
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Product Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Majirel Hair Color Tube"
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 transition shadow-inner"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Brand / Supplier</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. L'Oréal, Matrix, Rica"
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 transition shadow-inner"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Hair Care, Color, Waxing, Facial"
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 transition shadow-inner"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Pack Size</label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={packSize}
                onChange={(e) => setPackSize(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 font-mono shadow-inner"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 shadow-inner cursor-pointer"
              >
                <option value="ml">ml (liquid/cream)</option>
                <option value="g">g (grams/powder)</option>
                <option value="units">units / pcs</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Purchase Cost ({currency})</label>
              <input
                type="number"
                min="0"
                value={packCost}
                onChange={(e) => setPackCost(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-black text-white focus:outline-none focus:border-rose-500 font-mono shadow-inner"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Wastage Factor (%)</label>
              <input
                type="number"
                min="0"
                max="25"
                value={wastagePercent}
                onChange={(e) => setWastagePercent(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 font-mono shadow-inner"
              />
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-center shadow-inner">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Calculated Unit Cost:</span>
              <span className="text-base font-black text-amber-400 font-mono mt-0.5">
                {currency}{calculatedUnitCost.toFixed(3)} / {unit}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-bold rounded-xl min-h-[42px] flex items-center justify-center border border-slate-700/50 transition active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-rose-950/40 min-h-[42px] flex items-center justify-center transition active:scale-95"
            >
              Save Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
