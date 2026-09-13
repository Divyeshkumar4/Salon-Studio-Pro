import React, { useState, useEffect } from 'react';
import { X, Building2 } from 'lucide-react';

export default function AddEditExpenseModal({
  isOpen,
  onClose,
  onSave,
  expenseToEdit,
  currency = '₹',
}) {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const [name, setName] = useState(expenseToEdit?.name || '');
  const [category, setCategory] = useState(expenseToEdit?.category || 'Premises');
  const [amount, setAmount] = useState(expenseToEdit?.amount || 5000);
  const [frequency, setFrequency] = useState(expenseToEdit?.frequency || 'monthly');

  const categories = [
    'Premises',
    'Utilities',
    'Hygiene',
    'Software & Admin',
    'Marketing',
    'Hospitality',
    'Maintenance',
    'Support Staff',
    'Financial',
    'Other',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: expenseToEdit?.id || `exp-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      amount: Number(amount) || 0,
      frequency,
      isEssential: true,
    });
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800/90 rounded-3xl w-full max-w-md shadow-2xl shadow-black/60 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <Building2 className="w-5 h-5" />
            </div>
            <span>{expenseToEdit ? 'Edit Overhead Expense' : 'Add Overhead Expense'}</span>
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
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Expense Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shop Rent, Power Bill, Wi-Fi"
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition shadow-inner"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-inner cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-inner cursor-pointer"
              >
                <option value="monthly">Monthly</option>
                <option value="annual">Annual (divided by 12)</option>
                <option value="weekly">Weekly</option>
                <option value="daily">Daily (working days)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Amount ({currency}) *</label>
            <input
              type="number"
              required
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-base font-black font-mono text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition shadow-inner"
            />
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
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-sky-950/40 min-h-[42px] flex items-center justify-center transition active:scale-95"
            >
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
