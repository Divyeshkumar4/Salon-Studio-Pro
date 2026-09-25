import React, { useState, useEffect } from 'react';
import { X, Building2 } from 'lucide-react';

export default function AddEditExpenseModal({
  isOpen,
  onClose,
  onSave,
  expenseToEdit,
  currency = '₹',
}) {
  const [name, setName] = useState(expenseToEdit?.name || '');
  const [category, setCategory] = useState(expenseToEdit?.category || 'Premises');
  const [amount, setAmount] = useState(expenseToEdit?.amount ?? 5000);
  const [frequency, setFrequency] = useState(expenseToEdit?.frequency || 'monthly');
  const [formError, setFormError] = useState('');

  // Sync when a different expense is opened for editing (modal stays mounted across opens)
  useEffect(() => {
    if (isOpen) {
      setName(expenseToEdit?.name || '');
      setCategory(expenseToEdit?.category || 'Premises');
      setAmount(expenseToEdit?.amount ?? 5000);
      setFrequency(expenseToEdit?.frequency || 'monthly');
      setFormError('');
    }
  }, [isOpen, expenseToEdit?.id]);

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

  if (!isOpen) return null;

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
    if (!name.trim()) {
      setFormError('Please enter an expense name (e.g. Shop Rent).');
      return;
    }
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFormError('Amount must be a positive number greater than zero.');
      return;
    }
    if (parsed > 10000000) {
      setFormError('Amount looks unusually large — please double-check (max ₹1,00,00,000).');
      return;
    }
    // Quarterly is supported by the costing engine — preserve it instead of forcing monthly.
    const safeFreq = ['monthly', 'annual', 'quarterly', 'weekly', 'daily'].includes(frequency) ? frequency : 'monthly';

    onSave({
      id: expenseToEdit?.id || `exp-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      name: name.trim().slice(0, 100),
      category: (category || 'Other').trim().slice(0, 60) || 'Other',
      amount: parsed,
      frequency: safeFreq,
      isEssential: true,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={expenseToEdit ? 'Edit overhead expense' : 'Add salon overhead expense'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900/95 backdrop-blur-2xl border border-white/[0.08] rounded-3xl w-full max-w-md shadow-2xl shadow-black/60 overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gold-500/10 border border-gold-500/20 text-gold-300">
              <Building2 className="w-5 h-5" />
            </div>
            <span>{expenseToEdit ? 'Edit Overhead Expense' : 'Add Salon Overhead Expense'}</span>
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
          {formError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="expense-name" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Overhead Expense Name *</label>
            <input
              id="expense-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Salon Premises Rent, Electricity & AC, High-Speed Wi-Fi"
              aria-invalid={formError ? 'true' : undefined}
              className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition shadow-inner"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="expense-category" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Expense Category</label>
              <select
                id="expense-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="expense-frequency" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Billing Cycle / Frequency</label>
              <select
                id="expense-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 shadow-inner cursor-pointer"
              >
                <option value="monthly">Monthly</option>
                <option value="annual">Annual (divided by 12 months)</option>
                <option value="quarterly">Quarterly (divided by 3 months)</option>
                <option value="weekly">Weekly (52 weeks ÷ 12)</option>
                <option value="daily">Daily (multiplied by working days)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="expense-amount" className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Expense Amount ({currency}) *</label>
            <input
              id="expense-amount"
              type="number"
              required
              min="1"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-950/90 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-base font-black font-mono text-white focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition shadow-inner"
            />
            <p className="text-[11px] text-slate-500 mt-1">Monthly equivalent is allocated across all operational chair-minutes to compute your salon overhead rate.</p>
          </div>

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
              Save Overhead Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
