import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Trash2,
  Edit3,
  DollarSign,
  PieChart,
  Zap,
  ShieldAlert,
  Flame,
  Coffee,
  Sparkles,
  Search,
} from 'lucide-react';
import { calculateTotalOverheads, calculateHourlyOverheadRate, normalizeExpenseAmount } from '../utils/pricingCalculations';

export default function ExpensesTab({
  salonData,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) {
  const { salonInfo, capacity, expenses } = salonData;
  const curr = salonInfo.currency || '₹';

  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const overheadRates = useMemo(() => calculateHourlyOverheadRate(expenses, capacity), [expenses, capacity]);
  const totalMonthly = overheadRates.monthlyTotal;
  const dailyCost = totalMonthly / (Number(capacity.workingDaysPerMonth) || 26);
  const minuteCost = overheadRates.minuteRate;

  // Group by category with normalized monthly amounts
  const categorySummary = useMemo(() => {
    const map = {};
    for (const exp of expenses) {
      const cat = exp.category || 'Other';
      const normalizedAmt = normalizeExpenseAmount(exp.amount, exp.frequency);
      map[cat] = (map[cat] || 0) + normalizedAmt;
    }
    return Object.entries(map).map(([name, amount]) => ({
      name,
      amount,
      percentage: totalMonthly > 0 ? (amount / totalMonthly) * 100 : 0,
    })).sort((a, b) => b.amount - a.amount);
  }, [expenses, totalMonthly]);

  const categories = ['all', ...categorySummary.map((c) => c.name)];

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (filterCategory !== 'all' && e.category !== filterCategory) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          e.name.toLowerCase().includes(query) ||
          (e.category || '').toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [expenses, filterCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-sky-400" />
              <span>Salon Overheads & Operating Expenses</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Fixed & operational costs that run your salon. These determine your hourly station overhead rate.
            </p>
          </div>
          <button
            onClick={onAddExpense}
            className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-sky-950/40 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense Item</span>
          </button>
        </div>

        {/* Quick KPI Tickers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Monthly Overheads</span>
            <div className="text-2xl font-black text-white mt-1">
              {curr}{totalMonthly.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500">Includes rent, power, hygiene, support staff</span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Daily Overhead Burn</span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {curr}{Math.round(dailyCost).toLocaleString('en-IN')}
              <span className="text-xs font-normal text-slate-400 ml-1">/ day</span>
            </div>
            <span className="text-[11px] text-slate-500">Based on {capacity.workingDaysPerMonth} working days</span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Cost Per Station-Minute</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {curr}{minuteCost.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-1">/ min</span>
            </div>
            <span className="text-[11px] text-slate-500">Added to every service duration</span>
          </div>
        </div>

        {/* Visual Category Breakdown Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
            <span className="font-semibold text-slate-200">Expense Allocation by Category</span>
            <span>{expenses.length} Expense Items</span>
          </div>
          <div className="h-3 w-full bg-slate-950 rounded-full flex overflow-hidden border border-slate-800">
            {categorySummary.map((cat, i) => {
              const colors = [
                'bg-sky-500',
                'bg-amber-500',
                'bg-rose-500',
                'bg-emerald-500',
                'bg-purple-500',
                'bg-indigo-500',
                'bg-pink-500',
                'bg-teal-500',
              ];
              return (
                <div
                  key={cat.name}
                  style={{ width: `${cat.percentage}%` }}
                  className={`${colors[i % colors.length]} hover:opacity-80 transition cursor-pointer`}
                  title={`${cat.name}: ${curr}${cat.amount.toLocaleString('en-IN')} (${cat.percentage.toFixed(1)}%)`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
            {categorySummary.slice(0, 6).map((cat, i) => {
              const dots = [
                'text-sky-400',
                'text-amber-400',
                'text-rose-400',
                'text-emerald-400',
                'text-purple-400',
                'text-indigo-400',
              ];
              return (
                <div key={cat.name} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className={`text-xs ${dots[i % dots.length]}`}>●</span>
                  <span className="text-slate-400">{cat.name}:</span>
                  <span className="font-bold">{curr}{cat.amount.toLocaleString('en-IN')}</span>
                  <span className="text-slate-500">({cat.percentage.toFixed(0)}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search expense, e.g. Rent, AC..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 min-h-[42px]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto touch-scroll scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition min-h-[32px] ${
                filterCategory === cat
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expense Items Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto touch-scroll">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4 sticky left-0 bg-slate-950 z-20 shadow-[2px_0_6px_rgba(0,0,0,0.6)] min-w-[160px]">
                  Expense Name
                </th>
                <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Frequency</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Monthly Cost</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Daily Cost</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredExpenses.map((expense) => {
                const monthly = normalizeExpenseAmount(expense.amount, expense.frequency);
                const daily = monthly / (capacity.workingDaysPerMonth || 26);
                const rawAmount = Number(expense.amount) || 0;
                const isNonMonthly = expense.frequency && expense.frequency !== 'monthly';

                return (
                  <tr key={expense.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3.5 px-4 font-semibold text-slate-100 sticky left-0 bg-slate-900/95 group-hover:bg-slate-850 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)] min-w-[160px]">
                      {expense.name}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                        {expense.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 capitalize whitespace-nowrap">
                      <span>{expense.frequency || 'monthly'}</span>
                      {isNonMonthly && (
                        <span className="text-[10px] text-slate-500 block font-mono">
                          ({curr}{rawAmount.toLocaleString('en-IN')})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-white font-mono whitespace-nowrap">
                      {curr}{monthly.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400 font-mono whitespace-nowrap">
                      {curr}{daily.toFixed(0)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditExpense(expense)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition min-h-[34px] min-w-[34px] flex items-center justify-center"
                          title="Edit expense"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteExpense(expense.id)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition min-h-[34px] min-w-[34px] flex items-center justify-center"
                          title="Delete expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
