import React, { useState } from 'react';
import { X, Plus, Trash2, FlaskConical, Scissors, Clock, Sparkles } from 'lucide-react';

export default function AddEditServiceModal({
  isOpen,
  onClose,
  onSave,
  serviceToEdit,
  salonData,
}) {
  if (!isOpen) return null;

  const { products, staff, salonInfo } = salonData;
  const curr = salonInfo.currency || '₹';

  const [name, setName] = useState(serviceToEdit?.name || '');
  const [category, setCategory] = useState(serviceToEdit?.category || 'Hair');
  const [description, setDescription] = useState(serviceToEdit?.description || '');
  const [durationMinutes, setDurationMinutes] = useState(serviceToEdit?.durationMinutes || 30);
  const [handsOnMinutes, setHandsOnMinutes] = useState(
    serviceToEdit?.handsOnMinutes !== undefined ? serviceToEdit.handsOnMinutes : (serviceToEdit?.durationMinutes || 30)
  );
  const [currentMenuPrice, setCurrentMenuPrice] = useState(serviceToEdit?.currentMenuPrice || 300);
  const [targetMarginPercent, setTargetMarginPercent] = useState(
    serviceToEdit?.targetMarginPercent || salonInfo.defaultTargetMargin || 35
  );
  const [preferredStaffId, setPreferredStaffId] = useState(
    serviceToEdit?.preferredStaffId || salonInfo.defaultCostingStaffId || staff[0]?.id || 'blended'
  );
  const [materials, setMaterials] = useState(serviceToEdit?.materials || []);

  const handleAddMaterial = () => {
    if (products.length === 0) return;
    setMaterials([...materials, { productId: products[0].id, quantity: 20 }]);
  };

  const handleRemoveMaterial = (index) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const handleMaterialChange = (index, field, value) => {
    const updated = [...materials];
    updated[index] = { ...updated[index], [field]: value };
    setMaterials(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const totalMins = Number(durationMinutes) || 30;
    const handsOn = Math.min(totalMins, Math.max(1, Number(handsOnMinutes) || totalMins));

    onSave({
      id: serviceToEdit?.id || `srv-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'General',
      description: description.trim(),
      durationMinutes: totalMins,
      handsOnMinutes: handsOn,
      currentMenuPrice: Number(currentMenuPrice) || 0,
      targetMarginPercent: Number(targetMarginPercent) || 35,
      preferredStaffId,
      materials: materials.map((m) => ({
        productId: m.productId,
        quantity: Number(m.quantity) || 0,
      })),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0B101D] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {serviceToEdit ? 'Edit Salon Service' : 'Add New Salon Service'}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Configure chair timing, consumables recipe, and pricing margins
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto touch-scroll">
          {/* Identity Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Service Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Keratin Smooth, Bridal Makeup"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Category *</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setCategory(e.target.value);
                  }}
                  className="text-[11px] bg-slate-800 text-amber-300 font-bold px-2 py-0.5 rounded-lg border border-slate-700 focus:outline-none cursor-pointer"
                  title="Pick existing category"
                >
                  <option value="" disabled>
                    ▼ Pick Category
                  </option>
                  {Array.from(new Set(['Hair', 'Hair Color', 'Hair Treatment', 'Facial & Skin', 'Waxing & Threading', 'Nails & Spa', ...(salonData?.services || []).map(s => s.category).filter(Boolean)])).sort().map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900 text-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                list="service-category-list"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Hair, Hair Color, Facial, Waxing"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
              />
              <datalist id="service-category-list">
                {Array.from(new Set(['Hair', 'Hair Color', 'Hair Treatment', 'Facial & Skin', 'Waxing & Threading', 'Nails & Spa', ...(salonData?.services || []).map(s => s.category).filter(Boolean)])).sort().map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short client notes, technique summary or steps"
              className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
            />
          </div>

          {/* Timing & Financials Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Chair Time (m)</label>
              <input
                type="number"
                min="5"
                max="480"
                value={durationMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDurationMinutes(val);
                  if (handsOnMinutes > val) setHandsOnMinutes(val);
                }}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>

            <div>
              <label
                className="text-xs font-medium text-slate-400 block mb-1.5"
                title="Stylist hands-on time (e.g. cutting/application). Leave equal to chair time for standard cuts."
              >
                Hands-On (m)
              </label>
              <input
                type="number"
                min="1"
                max={durationMinutes}
                value={handsOnMinutes}
                onChange={(e) => setHandsOnMinutes(Math.min(Number(durationMinutes) || 30, Number(e.target.value)))}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Price ({curr})</label>
              <input
                type="number"
                min="0"
                value={currentMenuPrice}
                onChange={(e) => setCurrentMenuPrice(e.target.value)}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Margin %</label>
              <input
                type="number"
                min="10"
                max="80"
                value={targetMarginPercent}
                onChange={(e) => setTargetMarginPercent(e.target.value)}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-1">
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Assigned Stylist</label>
              <select
                value={preferredStaffId}
                onChange={(e) => setPreferredStaffId(e.target.value)}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-2 py-2 text-base sm:text-xs outline-none"
              >
                <option value="blended">🌟 Team Avg</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Consumables Recipe Builder */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4 text-rose-400" />
                <span>Chemical & Consumable Recipe</span>
              </span>
              <button
                type="button"
                onClick={handleAddMaterial}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold rounded-xl transition min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredient</span>
              </button>
            </div>

            {materials.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#060911]/60 border border-white/[0.04] text-center text-xs text-slate-500">
                No product ingredients added. Pure labor / haircut service.
              </div>
            ) : (
              <div className="space-y-2">
                {materials.map((mat, idx) => {
                  const selectedProd = products.find((p) => p.id === mat.productId);
                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-[#060911] p-2.5 rounded-2xl border border-white/[0.06]"
                    >
                      <select
                        value={mat.productId}
                        onChange={(e) => handleMaterialChange(idx, 'productId', e.target.value)}
                        className="flex-1 min-w-[160px] bg-[#0D1424] border border-white/[0.08] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none focus:border-rose-500"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.unit} @ {curr}{p.costPerUnit.toFixed(2)})
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 w-auto shrink-0">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={mat.quantity}
                          onChange={(e) => handleMaterialChange(idx, 'quantity', e.target.value)}
                          className="w-20 bg-[#0D1424] border border-white/[0.08] rounded-xl px-2.5 py-2 text-base sm:text-xs text-right text-white font-mono font-bold outline-none focus:border-rose-500"
                        />
                        <span className="text-[11px] text-slate-400 min-w-[32px] font-mono">{selectedProd?.unit || 'qty'}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveMaterial(idx)}
                        className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                        aria-label="Remove ingredient"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-rose-950/60 min-h-[44px] flex items-center justify-center transition"
            >
              Save Service
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
