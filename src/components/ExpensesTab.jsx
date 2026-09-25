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
  X,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import { calculateTotalOverheads, calculateHourlyOverheadRate, normalizeExpenseAmount } from '../utils/pricingCalculations';

function ExpenseMobileCard({
  expense,
  curr,
  monthly,
  daily,
  rawAmount,
  isNonMonthly,
  onEditExpense,
  onDeleteExpense,
}) {
  return (
    <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-white text-sm sm:text-base leading-snug break-words">
            {expense.name}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/50">
              {expense.category}
            </span>
            <span className="text-xs text-slate-400 capitalize font-medium">
              {expense.frequency || 'monthly'}
              {isNonMonthly && (
                <span className="text-[10px] text-slate-400 ml-1 font-mono">
                  ({curr}{rawAmount.toLocaleString('en-IN')})
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onEditExpense(expense)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition min-h-[36px] min-w-[36px] flex items-center justify-center border border-slate-700/50 hover:border-slate-500/60 active:scale-95 focus-visible:outline-2 focus-visible:outline-gold-400"
            title="Edit expense details and billing cycle"
            aria-label={`Edit ${expense.name}`}
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteExpense(expense.id, expense.name)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-rose-950 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition min-h-[36px] min-w-[36px] flex items-center justify-center border border-slate-700/50 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-400"
            title="Remove expense from overhead calculation"
            aria-label={`Delete ${expense.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-white/[0.08] bg-[#0e1017] rounded-xl p-2.5">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Monthly Overhead</span>
          <span className="text-base font-black text-white font-mono">{curr}{monthly.toLocaleString('en-IN')}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Daily Share</span>
          <span className="text-base font-black text-white font-mono tabular-nums">{curr}{daily.toFixed(0)}</span>
        </div>
      </div>
    </div>
  );
}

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
  const [viewMode, setViewMode] = useState('auto'); // 'auto' (cards on mobile, table on desktop), 'cards', 'table'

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
    return (expenses || []).filter((e) => {
      if (filterCategory !== 'all' && (e.category || 'Other') !== filterCategory) return false;
      if (searchQuery) {
        const query = searchQuery.trim().toLowerCase();
        if (query) {
          return (
            String(e.name || '').toLowerCase().includes(query) ||
            (e.category || '').toLowerCase().includes(query)
          );
        }
      }
      return true;
    });
  }, [expenses, filterCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI */}
      <div className="surface-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <p className="h-kicker"><span className="h-kicker__index">01</span> Fixed facility commitments</p>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                Operating Overheads & Facility Expenses
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Fixed commitments required to keep salon doors open. These costs are normalized across operating days to establish your chair-minute overhead rate.
            </p>
          </div>
          <button
            onClick={onAddExpense}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] border border-gold-500 font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-black/40 shrink-0 active:scale-95 min-h-[40px]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Expense Item</span>
          </button>
        </div>

        {/* Quick KPI Tickers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-5">
          <div className="rounded-xl p-3.5 sm:p-4" style={{ backgroundColor: 'var(--surface-canvas-hex)', border: '1px solid var(--border-subtle)' }}>
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">Total Monthly Overheads</span>
            <div className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums mt-1">
              {curr}{Math.round(totalMonthly).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 block mt-0.5">Premises rent, electricity, disposables & maintenance</span>
          </div>

          <div className="rounded-xl p-3.5 sm:p-4" style={{ backgroundColor: 'var(--surface-canvas-hex)', border: '1px solid var(--border-subtle)' }}>
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">Daily Operating Overhead</span>
            <div className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums mt-1">
              {curr}{Math.round(dailyCost).toLocaleString('en-IN')}
              <span className="text-xs font-medium text-slate-400 ml-1">/ day</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 block mt-0.5">Based on {capacity.workingDaysPerMonth} operating days</span>
          </div>

          <div className="rounded-xl p-3.5 sm:p-4" style={{ backgroundColor: 'var(--surface-canvas-hex)', border: '1px solid var(--border-subtle)' }}>
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">Chair Overhead Rate / Minute</span>
            <div className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums mt-1">
              {curr}{minuteCost.toFixed(2)}
              <span className="text-xs font-medium text-slate-400 ml-1">/ min</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 block mt-0.5">Factored into every client chair-minute across all services</span>
          </div>
        </div>

        {/* Visual Category Breakdown Bar */}
        <div className="mt-6 pt-5 border-t border-white/[0.08]">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-2.5">
            <span className="font-bold text-slate-200">Overhead Distribution by Expense Category</span>
            <span className="font-mono text-slate-400 font-medium">{expenses.length} Tracked Expense Items</span>
          </div>
          <div className="h-3.5 w-full bg-[#0e1017] rounded-full flex overflow-hidden border border-white/[0.08] shadow-inner p-0.5 gap-0.5">
            {categorySummary.map((cat, i) => {
              const colors = [
                'bg-gold-500',
                'bg-amber-500',
                'bg-rose-500',
                'bg-emerald-500',
                'bg-stone-500',
                'bg-gold-500',
                'bg-stone-400',
                'bg-cream-300',
              ];
              return (
                <div
                  key={cat.name}
                  style={{ width: `${cat.percentage}%` }}
                  className={`${colors[i % colors.length]} rounded-sm hover:opacity-90 transition cursor-pointer`}
                  title={`${cat.name}: ${curr}${cat.amount.toLocaleString('en-IN')} (${cat.percentage.toFixed(1)}%)`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3.5">
            {categorySummary.slice(0, 6).map((cat, i) => {
              const dots = [
                'text-gold-300',
                'text-amber-400',
                'text-rose-400',
                'text-emerald-400',
                'text-cream-300',
                'text-gold-300',
              ];
              return (
                <div key={cat.name} className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-300">
                  <span className={`text-xs ${dots[i % dots.length]}`}>●</span>
                  <span className="text-slate-400 font-medium">{cat.name}:</span>
                  <span className="font-bold font-mono text-white">{curr}{cat.amount.toLocaleString('en-IN')}</span>
                  <span className="text-slate-400 text-[10px] sm:text-[11px]">({cat.percentage.toFixed(0)}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Bar & View Mode Toggle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search overhead expenses, e.g. Rent, Electricity, Air Conditioning..."
              aria-label="Search overhead expenses by name or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0e1017] border border-white/[0.08] rounded-xl pl-10 pr-10 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition shadow-inner min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                title="Clear search"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View Mode Toggle: Cards vs Table vs Auto */}
          <div className="flex items-center bg-[#0e1017] border border-white/[0.08] rounded-xl p-0.5 shrink-0" role="group" aria-label="Expense view mode">
            <button
              type="button"
              onClick={() => setViewMode('auto')}
              aria-pressed={viewMode === 'auto'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'auto'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Auto View (cards on mobile, table on desktop)"
            >
              <span className="hidden sm:inline">Auto</span>
              <span className="sm:hidden">Auto</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'cards'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'table'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 touch-scroll scrollbar-none -mx-1 px-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all min-h-[36px] inline-flex items-center ${
                filterCategory === cat
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-md shadow-black/40'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-white/[0.08]'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expense Items Display */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-12 text-center text-slate-400">
          <p className="font-semibold text-sm">{(expenses || []).length === 0 ? 'No overhead expenses recorded yet — add premises rent, electricity, disposables, and upkeep to establish your chair-minute rate.' : `No overhead expenses found${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`}</p>
          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterCategory('all');
              }}
              className="text-xs text-gold-300 hover:underline font-bold cursor-pointer"
            >
              Reset All Filters
            </button>
            {(expenses || []).length === 0 && (
              <button
                type="button"
                onClick={onAddExpense}
                className="text-xs px-3 py-1.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold rounded-lg"
              >
                + Add First Expense
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Cards View (Rendered on mobile when auto, or always if cards mode) */}
          {(viewMode === 'cards' || viewMode === 'auto') && (
            <div className={`grid grid-cols-1 gap-3 ${viewMode === 'auto' ? 'sm:hidden' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
              {filteredExpenses.map((expense) => {
                const monthly = normalizeExpenseAmount(expense.amount, expense.frequency);
                const daily = monthly / (capacity.workingDaysPerMonth || 26);
                const rawAmount = Number(expense.amount) || 0;
                const isNonMonthly = expense.frequency && expense.frequency !== 'monthly';

                return (
                  <ExpenseMobileCard
                    key={expense.id}
                    expense={expense}
                    curr={curr}
                    monthly={monthly}
                    daily={daily}
                    rawAmount={rawAmount}
                    isNonMonthly={isNonMonthly}
                    onEditExpense={onEditExpense}
                    onDeleteExpense={onDeleteExpense}
                  />
                );
              })}
            </div>
          )}

          {/* Table View (Rendered on desktop when auto, or always if table mode) */}
          {(viewMode === 'table' || viewMode === 'auto') && (
            <div className={`surface-card rounded-xl overflow-hidden ${viewMode === 'auto' ? 'hidden sm:block' : 'block'}`}>
              {/* Horizontal Scroll Hint Banner for Mobile if in explicit table view */}
              <div className="sm:hidden px-3.5 py-2 bg-[#0e1017] text-slate-400 text-xs flex items-center justify-between border-b border-white/[0.08]">
                <span>Scroll horizontally to view normalized monthly amounts, billing cycles, and daily allocations</span>
                <span className="text-gold-300 font-bold font-mono">6 Columns</span>
              </div>

              <div className="overflow-x-auto touch-scroll">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-white/[0.02] border-b text-[11px] font-medium uppercase tracking-wider text-neutral-400" style={{ borderColor: 'var(--border-subtle)' }}>
                    <tr>
                      <th className="px-4 py-3.5 sm:sticky sm:left-0 z-20 min-w-[130px] sm:min-w-[180px] font-medium" style={{ backgroundColor: 'var(--surface-card-hex)' }}>
                        Expense Item
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap font-medium">Category</th>
                      <th className="px-4 py-3.5 whitespace-nowrap font-medium">Billing Cycle</th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium tabular-nums">Monthly Allocation</th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium tabular-nums">Daily Cost</th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredExpenses.map((expense) => {
                      const monthly = normalizeExpenseAmount(expense.amount, expense.frequency);
                      const daily = monthly / (capacity.workingDaysPerMonth || 26);
                      const rawAmount = Number(expense.amount) || 0;
                      const isNonMonthly = expense.frequency && expense.frequency !== 'monthly';

                      return (
                        <tr key={expense.id} className="hover:bg-white/[0.03] transition-colors duration-150 group">
                          <td className="px-4 py-3.5 font-bold text-white sm:sticky sm:left-0 z-10 min-w-[130px] sm:min-w-[180px]" style={{ backgroundColor: 'var(--surface-card-hex)' }}>
                            {expense.name}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/[0.04] text-neutral-400 border border-white/[0.08]">
                              {expense.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-neutral-400 capitalize whitespace-nowrap font-medium text-xs sm:text-sm">
                            <span>{expense.frequency || 'monthly'}</span>
                            {isNonMonthly && (
                              <span className="text-[10px] text-neutral-500 block font-mono tabular-nums font-normal">
                                ({curr}{Math.round(rawAmount).toLocaleString('en-IN')})
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right font-black text-white font-mono tabular-nums whitespace-nowrap text-xs sm:text-sm">
                            {curr}{Math.round(monthly).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3.5 text-right text-neutral-400 font-mono tabular-nums whitespace-nowrap text-xs sm:text-sm">
                            {curr}{daily.toFixed(0)}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => onEditExpense(expense)}
                                className="p-2 rounded-lg bg-transparent text-neutral-500 hover:text-white hover:bg-white/5 transition-colors duration-150 min-h-[34px] min-w-[34px] flex items-center justify-center border border-transparent hover:border-white/[0.08] md:opacity-60 md:group-hover:opacity-100 focus:opacity-100"
                                title="Edit expense details and billing cycle"
                                aria-label={`Edit ${expense.name}`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteExpense(expense.id, expense.name)}
                                className="p-2 rounded-lg bg-transparent text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors duration-150 min-h-[34px] min-w-[34px] flex items-center justify-center border border-transparent hover:border-rose-500/20 cursor-pointer md:opacity-60 md:group-hover:opacity-100 focus:opacity-100"
                                title="Remove expense from overhead calculation"
                                aria-label={`Delete ${expense.name}`}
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
          )}
        </>
      )}
    </div>
  );
}
