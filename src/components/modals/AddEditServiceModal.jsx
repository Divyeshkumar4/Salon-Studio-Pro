import React, { useState } from 'react';
import { X, Plus, Trash2, FlaskConical, Scissors, Clock } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col">
        <div className="p-4 sm:p-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-rose-500" />
            <span>{serviceToEdit ? 'Edit Salon Service' : 'Add New Salon Service'}</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg min-w-[36px] min-h-[36px] flex items-center justify-center" aria-label="Close dialog">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto touch-scroll">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Service Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Keratin Smooth, Bridal Makeup"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Category *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Hair, Color, Treatments, Facial, Waxing"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short client notes or technique summary"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Chair Time (mins)</label>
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
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1" title="Stylist hands-on time (e.g. cutting/application). Leave equal to chair time for standard cuts.">
                Hands-On (mins)
              </label>
              <input
                type="number"
                min="1"
                max={durationMinutes}
                value={handsOnMinutes}
                onChange={(e) => setHandsOnMinutes(Math.min(Number(durationMinutes) || 30, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Price ({curr})</label>
              <input
                type="number"
                min="0"
                value={currentMenuPrice}
                onChange={(e) => setCurrentMenuPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Margin %</label>
              <input
                type="number"
                min="10"
                max="80"
                value={targetMarginPercent}
                onChange={(e) => setTargetMarginPercent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base sm:text-sm text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-1">
              <label className="text-xs text-slate-400 block mb-1">Assigned Stylist</label>
              <select
                value={preferredStaffId}
                onChange={(e) => setPreferredStaffId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-base sm:text-xs text-white focus:outline-none focus:border-rose-500"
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
          <div className="pt-2 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4 text-rose-400" />
                <span>Chemical & Product Recipe</span>
              </span>
              <button
                type="button"
                onClick={handleAddMaterial}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg transition min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div className="space-y-2">
              {materials.map((mat, idx) => {
                const selectedProd = products.find((p) => p.id === mat.productId);
                return (
                  <div
                    key={idx}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800"
                  >
                    <select
                      value={mat.productId}
                      onChange={(e) => handleMaterialChange(idx, 'productId', e.target.value)}
                      className="flex-1 min-w-[160px] bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-base sm:text-xs text-white focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.unit} @ {curr}{p.costPerUnit.toFixed(2)})
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1 w-auto shrink-0">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={mat.quantity}
                        onChange={(e) => handleMaterialChange(idx, 'quantity', e.target.value)}
                        className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-base sm:text-xs text-right text-white font-mono"
                      />
                      <span className="text-[11px] text-slate-400 min-w-[30px]">{selectedProd?.unit || 'qty'}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveMaterial(idx)}
                      className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-rose-400 transition"
                      aria-label="Remove ingredient"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-rose-950/50 min-h-[44px] flex items-center justify-center"
            >
              Save Service
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
