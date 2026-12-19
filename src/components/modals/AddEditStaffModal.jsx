import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { ModalDialog, Button, TextInput, MoneyText } from '../kit';
import { calculateStaffLaborRate } from '../../utils/pricingCalculations';
import { makeUniqueId } from '../../utils/opsExtended';

export default function AddEditStaffModal({
  isOpen,
  onClose,
  onSave,
  staffToEdit,
  staff = [],
  initialName = '',
  capacity,
  currency = '₹',
}) {
  const [name, setName] = useState(staffToEdit?.name || initialName);
  const [role, setRole] = useState(staffToEdit?.role || 'Senior Stylist');
  const [monthlyBaseSalary, setMonthlyBaseSalary] = useState(
    staffToEdit?.monthlyBaseSalary ?? 25000
  );
  const [commissionPercent, setCommissionPercent] = useState(
    staffToEdit?.commissionPercent ?? 8
  );
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState(
    staffToEdit?.workingDaysPerMonth ?? capacity?.workingDaysPerMonth ?? 26
  );
  const [workingHoursPerDay, setWorkingHoursPerDay] = useState(
    staffToEdit?.workingHoursPerDay ?? capacity?.operatingHoursPerDay ?? 10
  );
  const [billableEfficiencyPercent, setBillableEfficiencyPercent] = useState(
    staffToEdit?.billableEfficiencyPercent ?? 65
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(staffToEdit?.name || initialName);
      setRole(staffToEdit?.role || 'Senior Stylist');
      setMonthlyBaseSalary(staffToEdit?.monthlyBaseSalary ?? 25000);
      setCommissionPercent(staffToEdit?.commissionPercent ?? 8);
      setWorkingDaysPerMonth(
        staffToEdit?.workingDaysPerMonth ?? capacity?.workingDaysPerMonth ?? 26
      );
      setWorkingHoursPerDay(
        staffToEdit?.workingHoursPerDay ?? capacity?.operatingHoursPerDay ?? 10
      );
      setBillableEfficiencyPercent(staffToEdit?.billableEfficiencyPercent ?? 65);
      setFormError('');
    }
  }, [isOpen, initialName, staffToEdit?.id, staffToEdit, capacity?.workingDaysPerMonth, capacity?.operatingHoursPerDay]);

  const previewRate = calculateStaffLaborRate(
    {
      monthlyBaseSalary: Number(monthlyBaseSalary) || 0,
      workingDaysPerMonth: Number(workingDaysPerMonth) || 26,
      workingHoursPerDay: Number(workingHoursPerDay) || 10,
      billableEfficiencyPercent: Number(billableEfficiencyPercent) || 65,
    },
    capacity
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (staff.some(s => s.id !== staffToEdit?.id && s.name?.trim().toLowerCase() === name.trim().slice(0, 100).toLowerCase())) {
      setFormError('A stylist with this name already exists. Add a surname or initial.');
      return;
    }
    if (!name.trim()) {
      setFormError('Enter the stylist name.');
      return;
    }
    const salary = Number(monthlyBaseSalary);
    if (!Number.isFinite(salary) || salary < 0) {
      setFormError('Monthly base salary cannot be negative.');
      return;
    }
    if (salary > 500000) {
      setFormError('Monthly salary looks unusually high — please double-check.');
      return;
    }
    const comm = Number(commissionPercent);
    if (!Number.isFinite(comm) || comm < 0 || comm > 75) {
      setFormError('Commission must stay between 0% and 75%.');
      return;
    }
    if (salary === 0 && comm === 0) {
      setFormError('Enter a monthly base salary or a commission % so pay rate is non-zero.');
      return;
    }
    const days = Number(workingDaysPerMonth);
    if (!Number.isFinite(days) || days < 1 || days > 31) {
      setFormError('Working days must be between 1 and 31.');
      return;
    }
    const hrs = Number(workingHoursPerDay);
    if (!Number.isFinite(hrs) || hrs < 1 || hrs > 16) {
      setFormError('Shift hours must be between 1 and 16.');
      return;
    }
    const eff = Number(billableEfficiencyPercent);
    if (!Number.isFinite(eff) || eff < 10 || eff > 95) {
      setFormError('Hands-on time must be between 10% and 95%.');
      return;
    }

    onSave({
      id: staffToEdit?.id || makeUniqueId('staff'),
      name: name.trim().slice(0, 100),
      role: (role || 'Stylist').trim().slice(0, 60) || 'Stylist',
      monthlyBaseSalary: salary,
      commissionPercent: comm,
      workingDaysPerMonth: Math.round(days),
      workingHoursPerDay: hrs,
      billableEfficiencyPercent: eff,
      avatarColor: staffToEdit?.avatarColor || 'brand',
    });
    onClose?.();
  };

  const formId = 'staff-editor-form';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={staffToEdit ? 'Edit stylist & pay' : 'Add team stylist'}
      subtitle="Use salary and hands-on time to estimate service costs."
      icon={Users}
      size="md"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary">
            {staffToEdit ? 'Save Stylist' : 'Add Stylist'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextInput
            label="Full name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Lead Stylist"
          />
          <TextInput
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Master Stylist, Colorist"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextInput
            label="Monthly base salary"
            prefix={currency}
            type="number"
            min="0"
            step="any"
            required
            value={monthlyBaseSalary}
            onChange={(e) => setMonthlyBaseSalary(e.target.value)}
          />
          <TextInput
            label="Service commission (%)"
            suffix="%"
            type="number"
            min="0"
            max="75"
            step="0.5"
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <TextInput
            label="Work days / month"
            type="number"
            min="1"
            max="31"
            value={workingDaysPerMonth}
            onChange={(e) => setWorkingDaysPerMonth(e.target.value)}
          />
          <TextInput
            label="Hours / shift"
            type="number"
            min="1"
            max="16"
            step="0.5"
            value={workingHoursPerDay}
            onChange={(e) => setWorkingHoursPerDay(e.target.value)}
          />
          <TextInput
            label="Hands-on time (%)"
            hint="Share of shift spent directly on clients."
            type="number"
            min="10"
            max="95"
            suffix="%"
            value={billableEfficiencyPercent}
            onChange={(e) => setBillableEfficiencyPercent(e.target.value)}
          />
        </div>

        <div className="pro-panel p-3.5 grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-[var(--text-muted)]">Effective labor / hour</div>
            <MoneyText
              value={previewRate.hourlyRate}
              currency={currency}
              className="text-sm font-semibold"
            />
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Effective labor / minute</div>
            <MoneyText
              value={previewRate.minuteRate}
              currency={currency}
              showDecimals
              className="text-sm font-semibold"
            />
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
