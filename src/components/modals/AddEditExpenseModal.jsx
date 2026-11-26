import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { ModalDialog, Button, TextInput, SelectInput, MoneyText } from '../kit';
import { normalizeExpenseAmount } from '../../utils/pricingCalculations';
import { makeUniqueId } from '../../utils/opsExtended';

const EXPENSE_CATEGORIES = [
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

const FREQUENCIES = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly (every 3 months)' },
  { value: 'annual', label: 'Annual (yearly)' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'daily', label: 'Daily' },
];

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

  useEffect(() => {
    if (isOpen) {
      setName(expenseToEdit?.name || '');
      setCategory(expenseToEdit?.category || 'Premises');
      setAmount(expenseToEdit?.amount ?? 5000);
      setFrequency(expenseToEdit?.frequency || 'monthly');
      setFormError('');
    }
  }, [isOpen, expenseToEdit?.id, expenseToEdit]);

  const parsed = Number(amount);
  const monthlyEquivalent = Number.isFinite(parsed) && parsed > 0
    ? normalizeExpenseAmount(parsed, frequency)
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Enter an overhead name such as Shop Rent or Electricity.');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFormError('Amount must be greater than zero.');
      return;
    }
    if (parsed > 10000000) {
      setFormError('Amount exceeds the single-bill cap. Please double-check the digits.');
      return;
    }
    const safeFreq = ['monthly', 'annual', 'quarterly', 'weekly', 'daily'].includes(frequency)
      ? frequency
      : 'monthly';

    onSave({
      id: expenseToEdit?.id || makeUniqueId('exp'),
      name: name.trim().slice(0, 100),
      category: (category || 'Other').trim().slice(0, 60) || 'Other',
      amount: parsed,
      frequency: safeFreq,
      isEssential: true,
    });
    onClose?.();
  };

  const formId = 'expense-editor-form';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={expenseToEdit ? 'Edit overhead bill' : 'Add salon overhead'}
      subtitle="Fixed costs automatically allocate across every chair minute"
      icon={Building2}
      size="sm"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary">
            {expenseToEdit ? 'Save Overhead' : 'Add Overhead'}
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
          label="Expense name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Shop Rent, Electricity, Booking App"
        />

        <SelectInput
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </SelectInput>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextInput
            label="Amount"
            prefix={currency}
            type="number"
            min="1"
            step="any"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <SelectInput
            label="Billing frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            {FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </SelectInput>
        </div>

        <div className="pro-panel p-3.5 flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Monthly cost impact</span>
          <MoneyText value={monthlyEquivalent} currency={currency} className="text-sm font-semibold" />
        </div>
      </form>
    </ModalDialog>
  );
}
