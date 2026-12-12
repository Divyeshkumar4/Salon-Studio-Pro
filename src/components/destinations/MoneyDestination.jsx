import React, { useEffect, useMemo, useState } from 'react';
import {
  FileBarChart2,
  Building2,
  FlaskConical,
  Plus,
  Minus,
  Search,
  Download,
  Printer,
  Target,
} from 'lucide-react';
import {
  normalizeExpenseAmount,
  calculateHourlyOverheadRate,
  calculateMonthlyTargetPlan,
  getEffectiveTaxRate,
  recognizedProfitForSale,
} from '../../utils/pricingCalculations';
import { clampStockQty, MAX_STOCK_QTY } from '../../services/dataAccess';
import { todayKey, saleDateKey, sumSales, summarizeSalesPeriod } from '../../utils/salesAnalytics';
import {
  monthPurchases,
  gstEstimateFor,
  purchasesTotal,
  toCSV,
  downloadCSV,
  escapeHtml,
  toNum,
  makeUniqueId,
} from '../../utils/opsExtended';
import { openPrintDocument } from '../../utils/printTemplate';
import {
  Button,
  MoneyText,
  StatusBadge,
  TextInput,
  SelectInput,
  EmptyState,
} from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'pnl', label: 'Monthly P&L', Icon: FileBarChart2 },
  { id: 'planner', label: 'Profit Planner', Icon: Target },
  { id: 'expenses', label: 'Expenses', Icon: Building2 },
  { id: 'stock', label: 'Products & Stock', Icon: FlaskConical },
];

export default function MoneyDestination({
  salonData,
  analytics,
  initialSubTab = 'pnl',
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onUpdateProductStock,
  onSavePurchase,
  onDeletePurchase,
}) {
  const { error: toastError, success: toastSuccess } = useToast();
  const salonInfo = salonData?.salonInfo || {};
  const curr = salonInfo.currency || '₹';
  const expenses = useMemo(
    () => (Array.isArray(salonData?.expenses) ? salonData.expenses : []),
    [salonData?.expenses]
  );
  const products = useMemo(
    () => (Array.isArray(salonData?.products) ? salonData.products : []),
    [salonData?.products]
  );
  const purchases = useMemo(
    () => (Array.isArray(salonData?.purchases) ? salonData.purchases : []),
    [salonData?.purchases]
  );

  const [sub, setSub] = useState(initialSubTab || 'pnl');
  useEffect(() => {
    if (initialSubTab) setSub(initialSubTab);
  }, [initialSubTab]);
  // Local calendar month key (never UTC sliced!)
  const [plMonth, setPlMonth] = useState(() => todayKey().slice(0, 7));

  // Monthly profit goal planner state (moved from Menu -> Money where financial planning belongs)
  const [targetProfit, setTargetProfit] = useState('100000');
  const [customAvgTicket, setCustomAvgTicket] = useState('');
  const serviceTickets = useMemo(() => sumSales(salonData?.sales), [salonData?.sales]);
  const menu = analytics?.serviceEconomics;
  const menuTicket = menu?.length ? menu.reduce((sum, service) => sum + service.currentNetRevenue, 0) / menu.length : 650;
  const liveAvgTicket = Math.max(1, Math.round(serviceTickets.serviceBills > 0
    ? serviceTickets.serviceNetRevenue / serviceTickets.serviceBills
    : menuTicket));
  const effAvgTicket = Number(customAvgTicket) > 0 ? Number(customAvgTicket) : liveAvgTicket;
  const targetPlan = useMemo(
    () => calculateMonthlyTargetPlan(salonData, Math.max(0, Number(targetProfit) || 0), effAvgTicket, menu),
    [salonData, targetProfit, effAvgTicket, menu]
  );

  // Products & Stock state
  const [prodSearch, setProdSearch] = useState('');
  const [poProductId, setPoProductId] = useState(() => products[0]?.id || '');
  const [poQty, setPoQty] = useState(5);
  const [poCost, setPoCost] = useState(1200);
  const [poSupplier, setPoSupplier] = useState('');
  const [poPayMode, setPoPayMode] = useState('Cash');

  useEffect(() => {
    if (!products.some((p) => p.id === poProductId)) {
      setPoProductId(products[0]?.id || '');
    }
  }, [products, poProductId]);

  // P&L computations (T-108/T-109: separate earned service revenue/profit from prepaid liability inflows)
  const plAccounting = useMemo(
    () => summarizeSalesPeriod(salonData?.sales, plMonth, salonData),
    [salonData, plMonth]
  );
  const plSales = plAccounting.billedSales;
  const receiptLabel = `${plAccounting.receiptCount} ${plAccounting.receiptCount === 1 ? 'payment' : 'payments'}`;
  const plPurchases = useMemo(
    () => monthPurchases(purchases, plMonth),
    [purchases, plMonth]
  );
  const plPurchTotal = useMemo(() => purchasesTotal(plPurchases), [plPurchases]);
  const plOverheads = Math.round(toNum(analytics?.monthlyOverheads, 0));
  const plPayroll = Math.round(toNum(analytics?.totalStaffSalaries, 0));
  const plCommissions = useMemo(
    () =>
      Math.round(
        plSales
          .filter((s) => s?.voided !== true && s?.kind !== 'void')
          .reduce((sum, s) => {
            if (Array.isArray(s?.staffSplits) && s.staffSplits.length > 0) {
              return sum + s.staffSplits.reduce((a, sp) => a + toNum(sp?.commissionAmount, 0), 0);
            }
            return sum + toNum(s?.commissionAmount, 0);
          }, 0)
      ),
    [plSales]
  );
  const plCashNet = Math.round(plAccounting.receiptsCollected - plPurchTotal - plOverheads - plPayroll - plCommissions);
  const plGst = useMemo(() => {
    try {
      return gstEstimateFor(plSales, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive);
    } catch {
      return 0;
    }
  }, [plSales, salonInfo]);

  const handleExportPlCsv = () => {
    const rows = plAccounting.entries.map(({ sale: s, billed, receiptDay, received }) => [
      saleDateKey(s),
      s?.clientName || '',
      billed ? s.total : 0,
      billed ? recognizedProfitForSale(s) : 0,
      s?.paymentMode || '',
      s?.staffName || '',
      received > 0 ? receiptDay : '',
      received,
    ]);
    const ok = downloadCSV(
      `monthly_pnl_${plMonth}.csv`,
      toCSV(rows, ['Bill date', 'Client', 'Billed in period', 'Profit', 'Payment', 'Stylist', 'Receipt date', 'Amount received'])
    );
    if (!ok) {
      toastError('Download blocked — allow downloads in browser settings.');
    } else {
      toastSuccess(`Exported P&L CSV for ${plMonth}.`);
    }
  };

  const handlePrintPl = () => {
    const bodyHtml =
      `<h2>${escapeHtml(salonInfo.name || 'Salon')} — Monthly P&amp;L (${escapeHtml(plMonth)})</h2>` +
      `<table>` +
      `<tr><td>Service revenue (${plAccounting.serviceBills} bills)</td><td class="r">${escapeHtml(curr)}${Math.round(plAccounting.serviceNetRevenue)}</td></tr>` +
      `<tr><td>Prepaid sold (unearned deposit)</td><td class="r">${escapeHtml(curr)}${Math.round(plAccounting.prepaidSold)}</td></tr>` +
      `<tr><td>Total cash collected (${receiptLabel})</td><td class="r">${escapeHtml(curr)}${Math.round(plAccounting.receiptsCollected)}</td></tr>` +
      `<tr><td>Recognized service profit</td><td class="r">${escapeHtml(curr)}${Math.round(plAccounting.recognizedProfit)}</td></tr>` +
      `<tr><td>Stock orders</td><td class="r">${escapeHtml(curr)}${Math.round(plPurchTotal)}</td></tr>` +
      `<tr><td>Fixed facility overheads</td><td class="r">${escapeHtml(curr)}${plOverheads}</td></tr>` +
      `<tr><td>Base staff salaries</td><td class="r">${escapeHtml(curr)}${plPayroll}</td></tr>` +
      `<tr><td>Staff commissions</td><td class="r">${escapeHtml(curr)}${plCommissions}</td></tr>` +
      `<tr><td><strong>Estimated cash after commitments</strong></td><td class="r"><strong>${escapeHtml(curr)}${plCashNet}</strong></td></tr>` +
      `<tr><td>Outstanding prepaid &amp; gift liability</td><td class="r">${escapeHtml(curr)}${Math.round(plAccounting.outstandingPrepaidLiability)}</td></tr>` +
      `<tr><td>GST component</td><td class="r">${escapeHtml(curr)}${plGst}</td></tr>` +
      `</table>`;
    openPrintDocument({
      title: `Monthly P&L — ${plMonth}`,
      bodyHtml,
      width: 460,
      height: 640,
      onBlocked: 'print-fallback',
    });
  };

  // Expense category totals
  const overheadRates = useMemo(
    () => calculateHourlyOverheadRate(expenses, salonData?.capacity),
    [expenses, salonData?.capacity]
  );

  const expenseCategories = useMemo(() => {
    const map = new Map();
    for (const ex of expenses) {
      const mAmt = normalizeExpenseAmount(ex.amount, ex.frequency);
      const cat = ex.category || 'Other';
      map.set(cat, (map.get(cat) || 0) + mAmt);
    }
    return Array.from(map.entries())
      .map(([category, monthly]) => ({ category, monthly: Math.round(monthly) }))
      .sort((a, b) => b.monthly - a.monthly);
  }, [expenses]);

  const totalMonthlyExpenses = useMemo(
    () => expenseCategories.reduce((sum, c) => sum + c.monthly, 0),
    [expenseCategories]
  );

  // Unified Products + Stock filter
  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const lowStockCount = useMemo(
    () =>
      products.filter((p) => {
        const qty = p.stockQty;
        const reorder = Number(p.reorderLevel ?? 1);
        return qty !== undefined && Number(qty) <= reorder;
      }).length,
    [products]
  );

  const selectedPoProduct = useMemo(
    () => products.find((p) => p.id === poProductId) || products[0] || null,
    [products, poProductId]
  );

  const handleLogPurchase = (e) => {
    e.preventDefault();
    const prod = selectedPoProduct;
    if (!prod) {
      toastError('Add a backbar product first before logging restock orders.');
      return;
    }
    if (!onSavePurchase) return;
    const rawQty = Number(poQty);
    const qty = Math.max(1, clampStockQty(Number.isFinite(rawQty) ? rawQty : 1));
    const totalCost = Math.max(0, Number(poCost) || 0);
    const now = new Date();
    onSavePurchase({
      id: makeUniqueId('po'),
      dateISO: now.toISOString(),
      localDate: todayKey(now),
      productId: prod.id,
      productName: prod.name,
      supplier: poSupplier.trim() || 'Supplier',
      qty,
      unitCost: Number((totalCost / qty).toFixed(2)),
      totalCost,
      paymentMode: poPayMode || 'Cash',
    });
    setPoSupplier('');
    toastSuccess(`Added +${qty} ${prod.unit || 'units'} of ${prod.name} to shelf stock.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="pro-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
              Money &amp; Stock
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Fixed overheads: <MoneyText value={totalMonthlyExpenses} currency={curr} className="font-semibold" />/month ·{' '}
              Hourly chair rate: <MoneyText value={overheadRates.hourlyRate} currency={curr} className="font-semibold" />/hr ·{' '}
              Low stock alerts: <strong className="text-[var(--text-primary)] nums-tabular">{lowStockCount}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="md" onClick={onAddExpense}>
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </Button>
            <Button variant="primary" size="md" onClick={onAddProduct}>
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </Button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Money and inventory sections"
          className="flex items-center gap-1.5 overflow-x-auto touch-scroll sm:flex-wrap sm:overflow-visible pt-2 border-t border-[var(--border-subtle)]"
        >
          {SUBTABS.map(({ id, label, Icon }) => {
            const active = sub === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSub(id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-primary)]'
                    : 'bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. MONTHLY P&L */}
      {sub === 'pnl' && (
        <div className="pro-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Monthly profit &amp; loss
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Compares collected sales against monthly stock purchases, overheads, and base pay.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="month"
                aria-label="Select accounting month"
                value={plMonth}
                onChange={(e) => setPlMonth(e.target.value)}
                className="min-h-[40px] px-3 rounded-lg text-sm"
              />
              <Button variant="secondary" size="sm" onClick={handleExportPlCsv}>
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={handlePrintPl}>
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </Button>
            </div>
          </div>

          {plAccounting.bills === 0 && plAccounting.receiptCount === 0 && (
            <div className="p-3.5 rounded-xl bg-[var(--info-soft)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">No bills recorded in {plMonth}. </strong>
              Rent and base salaries below still reflect your ongoing monthly commitments. Record sales in Today to see live cash flow.
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="pro-panel p-4">
              <div className="text-xs text-[var(--text-muted)]">Service revenue (earned)</div>
              <MoneyText value={plAccounting.serviceNetRevenue} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {plAccounting.serviceBills} {plAccounting.serviceBills === 1 ? 'bill' : 'bills'}
                {plAccounting.prepaidSold > 0 && (
                  <>
                    {' '}· +{curr}{Math.round(plAccounting.prepaidSold).toLocaleString('en-IN')} prepaid
                  </>
                )}
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="text-xs text-[var(--text-muted)]">Service profit (recognized)</div>
              <MoneyText value={plAccounting.recognizedProfit} currency={curr} className="kpi-hero-sm mt-1 block" />
              {plAccounting.prepaidSold > 0 && (
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  Excludes unearned deposits
                </div>
              )}
            </div>
            <div className="pro-panel p-4">
              <div className="text-xs text-[var(--text-muted)]">Fixed + pay + comm + stock</div>
              <MoneyText
                value={plOverheads + plPayroll + plCommissions + plPurchTotal}
                currency={curr}
                className="kpi-hero-sm mt-1 block"
              />
              {plCommissions > 0 && (
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  Incl. {curr}{plCommissions.toLocaleString('en-IN')} staff comm.
                </div>
              )}
            </div>
            <div className="pro-panel p-4">
              <div className="text-xs text-[var(--text-muted)]">Estimated cash after commitments</div>
              <MoneyText
                value={plCashNet}
                currency={curr}
                tone={plCashNet < 0 ? 'danger' : 'ink'}
                className="kpi-hero-sm mt-1 block"
              />
              {plGst > 0 && (
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  Incl. {curr}
                  {plGst} GST
                </div>
              )}
            </div>
          </div>

          {(plAccounting.prepaidSold > 0 || plAccounting.outstandingPrepaidLiability > 0 || plAccounting.receiptCount > 0) && (
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-3">
              <span>
                <strong className="text-[var(--text-primary)]">Prepaid &amp; Gift Card Liability:</strong>{' '}
                New prepaid sold this month:{' '}
                <MoneyText value={plAccounting.prepaidSold} currency={curr} className="font-semibold" /> · Total unredeemed wallet balance owed:{' '}
                <MoneyText value={plAccounting.outstandingPrepaidLiability} currency={curr} className="font-semibold" />
              </span>
              <span className="text-[var(--text-muted)]">
                Total cash collected ({receiptLabel}):{' '}
                <MoneyText value={plAccounting.receiptsCollected} currency={curr} className="font-semibold" />
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2. MONTHLY PROFIT GOAL PLANNER (financial planning home inside Money & Stock) */}
      {sub === 'planner' && (
        <div className="pro-card p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Monthly profit goal planner
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Set your desired monthly take-home profit after rent, salaries, products, and commissions
              </p>
            </div>
            {plAccounting.serviceNetRevenue > 0 && targetPlan.requiredRevenue > 0 && (
              <StatusBadge
                tone={plAccounting.serviceNetRevenue >= targetPlan.requiredRevenue ? 'healthy' : 'info'}
                label={`${Math.min(100, Math.round((plAccounting.serviceNetRevenue / targetPlan.requiredRevenue) * 100))}% of ${plMonth} sales goal`}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput
              label="Monthly profit goal after all costs"
              prefix={curr}
              type="number"
              min="0"
              step="5000"
              value={targetProfit}
              onChange={(e) => setTargetProfit(e.target.value)}
            />
            <TextInput
              label="Average service bill before tax"
              hint={
                serviceTickets.serviceBills > 0
                  ? `Defaults to your live bill average (${curr}${liveAvgTicket})`
                  : `Defaults to your menu average (${curr}${liveAvgTicket})`
              }
              prefix={curr}
              type="number"
              min="1"
              value={customAvgTicket}
              placeholder={String(liveAvgTicket)}
              onChange={(e) => setCustomAvgTicket(e.target.value)}
            />
          </div>

          {!targetPlan.isAchievable ? (
            <p role="status" className="pro-panel p-4 text-sm text-[var(--text-primary)]">
              This goal is unreachable at your current prices. Products and commissions use all service revenue. Review prices or delivery costs in Menu.
            </p>
          ) : <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="pro-panel p-4">
              <div className="text-[var(--text-muted)]">Required monthly sales</div>
              <MoneyText value={targetPlan.requiredRevenue} currency={curr} className="text-base font-semibold mt-1 block" />
              <div className="text-[var(--text-muted)] mt-1 nums-tabular">
                Covers {curr}{Math.round(targetPlan.monthlyFixedCommitment).toLocaleString('en-IN')} fixed bills
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="text-[var(--text-muted)]">Daily sales goal</div>
              <MoneyText value={targetPlan.dailyRevenue} currency={curr} className="text-base font-semibold mt-1 block" />
              <div className="text-[var(--text-muted)] mt-1 nums-tabular">
                {Math.round(targetPlan.contributionMarginRatio * 100)}% kept before fixed costs
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="text-[var(--text-muted)]">Clients needed per day</div>
              <div className="text-base font-semibold text-[var(--text-primary)] nums-tabular mt-1">
                {targetPlan.dailyClients} clients
              </div>
              <div className="text-[var(--text-muted)] mt-1 nums-tabular">
                {targetPlan.totalClientsMonth} clients per month
              </div>
            </div>
            <div className="pro-panel p-4">
              <div className="text-[var(--text-muted)]">Clients per chair per day</div>
              <div className="text-base font-semibold text-[var(--text-primary)] nums-tabular mt-1">
                {targetPlan.clientsPerChairDay}
              </div>
              <div className="text-[var(--text-muted)] mt-1 nums-tabular">
                Across {targetPlan.totalStations} active stations
              </div>
            </div>
          </div>}
        </div>
      )}

      {/* 2. EXPENSES */}
      {sub === 'expenses' && (
        <div className="space-y-5">
          {expenseCategories.length > 0 && (
            <div className="pro-card p-5 space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Where fixed monthly money goes
              </h2>
              <div className="space-y-2.5">
                {expenseCategories.slice(0, 6).map((c) => {
                  const pct =
                    totalMonthlyExpenses > 0
                      ? Math.round((c.monthly / totalMonthlyExpenses) * 100)
                      : 0;
                  return (
                    <div key={c.category} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[var(--text-secondary)]">{c.category}</span>
                        <span className="font-semibold text-[var(--text-primary)] nums-tabular">
                          <MoneyText value={c.monthly} currency={curr} /> ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--bg-surface-3)] overflow-hidden">
                        <div className="h-full rounded-full bg-[var(--brand)]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {expenses.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No facility overheads added yet"
              description="Add monthly rent, electricity, internet, or software subscriptions to distribute chair overhead accurately."
              actionLabel="Add Expense"
              onAction={onAddExpense}
            />
          ) : (
            <div className="pro-card overflow-hidden">
              <div className="mobile-table-scroll">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      <th scope="col" className="px-3 py-3 font-medium">Expense</th>
                      <th scope="col" className="px-3 py-3 font-medium">Category</th>
                      <th scope="col" className="px-3 py-3 font-medium">Entered</th>
                      <th scope="col" className="px-3 py-3 font-medium">Monthly equivalent</th>
                      <th scope="col" className="px-3 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {expenses.map((exp) => {
                      const monthly = normalizeExpenseAmount(exp.amount, exp.frequency);
                      return (
                        <tr key={exp.id} className="hover:bg-[var(--bg-surface-2)]">
                          <td className="px-3 py-3 font-medium text-[var(--text-primary)] text-sm max-w-[220px]">
                            {exp.name}
                          </td>
                          <td className="px-3 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {exp.category || 'Other'}
                          </td>
                          <td className="px-3 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                            <MoneyText value={exp.amount} currency={curr} /> / {exp.frequency || 'monthly'}
                          </td>
                          <td className="px-3 py-3 font-semibold whitespace-nowrap">
                            <MoneyText value={monthly} currency={curr} />
                          </td>
                          <td className="px-3 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <Button variant="ghost" size="sm" onClick={() => onEditExpense?.(exp)}>
                                Edit
                              </Button>
                              <ConfirmDeleteButton
                                onConfirm={() => onDeleteExpense?.(exp.id, exp.name)}
                                label="Delete"
                              />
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
        </div>
      )}

      {/* 3. UNIFIED PRODUCTS & STOCK */}
      {sub === 'stock' && (
        <div className="space-y-5">
          {/* Quick stock order logger */}
          <form onSubmit={handleLogPurchase} className="pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Log stock restock order
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div className="lg:col-span-2">
                <SelectInput
                  label="Product"
                  value={poProductId}
                  onChange={(e) => setPoProductId(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.unit || 'units'})
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div className="space-y-1">
                <TextInput
                  label={`Qty added (${selectedPoProduct?.unit || 'units'})`}
                  type="number"
                  min="1"
                  max={MAX_STOCK_QTY}
                  value={poQty}
                  onChange={(e) => setPoQty(e.target.value)}
                />
                {selectedPoProduct?.packSize > 1 && (
                  <button
                    type="button"
                    onClick={() => setPoQty(Number(selectedPoProduct.packSize))}
                    className="text-[11px] font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                  >
                    + Set 1 pack ({selectedPoProduct.packSize}{selectedPoProduct.unit})
                  </button>
                )}
              </div>
              <TextInput
                label="Total invoice cost"
                prefix={curr}
                type="number"
                min="0"
                value={poCost}
                onChange={(e) => setPoCost(e.target.value)}
              />
              <SelectInput
                label="Paid via"
                value={poPayMode}
                onChange={(e) => setPoPayMode(e.target.value)}
              >
                <option value="Cash">Cash (drawer)</option>
                <option value="UPI / Bank">UPI / Bank</option>
                <option value="Credit">Supplier Credit</option>
              </SelectInput>
              <div className="flex gap-2 items-end">
                <TextInput
                  label="Supplier"
                  value={poSupplier}
                  onChange={(e) => setPoSupplier(e.target.value)}
                  placeholder="Distributor"
                  className="flex-1"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={products.length === 0}
                  title={products.length === 0 ? 'Add a product first before logging a stock order' : undefined}
                >
                  Save Order
                </Button>
              </div>
            </div>
            {products.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Add at least one backbar product above before logging a restock order.
              </p>
            )}
          </form>

          {/* Product & Shelf Stock table */}
          <div className="pro-card overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search backbar products..."
                  aria-label="Search products"
                  className="w-full min-h-[44px] pl-9 pr-3 text-sm rounded-lg"
                />
              </div>
              <span className="text-xs text-[var(--text-secondary)]">
                {filteredProducts.length} products
              </span>
            </div>
            <div className="mobile-table-scroll">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Product</th>
                    <th scope="col" className="px-4 py-3 font-medium">Pack cost</th>
                    <th scope="col" className="px-4 py-3 font-medium">Rate / unit</th>
                    <th scope="col" className="px-4 py-3 font-medium">Shelf stock</th>
                    <th scope="col" className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredProducts.map((p) => {
                    const qty = p.stockQty !== undefined ? clampStockQty(p.stockQty) : 0;
                    const reorder = Number(p.reorderLevel ?? 1);
                    const isLow = p.stockQty !== undefined && qty <= reorder;
                    return (
                      <tr key={p.id} className="hover:bg-[var(--bg-surface-2)]">
                        <td className="px-4 py-3 min-w-[200px]">
                          <div className="text-sm font-medium text-[var(--text-primary)]">{p.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {p.brand || 'Generic'} · {p.category || 'General'}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <MoneyText value={p.packCost} currency={curr} className="font-semibold" />
                          <span className="text-[var(--text-muted)] ml-1">
                            / {p.packSize}
                            {p.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <MoneyText value={p.costPerUnit} currency={curr} showDecimals />
                          <span className="text-[var(--text-muted)]">/{p.unit}</span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Decrease shelf stock"
                              onClick={() =>
                                onUpdateProductStock?.(p.id, { stockQty: clampStockQty(qty - 1) })
                              }
                              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] cursor-pointer focus-ring"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="0"
                              max={MAX_STOCK_QTY}
                              step="any"
                              aria-label={`Shelf stock for ${p.name} (${p.unit || 'units'})`}
                              value={qty}
                              onChange={(e) => {
                                const raw = Number(e.target.value);
                                if (Number.isFinite(raw) && raw > MAX_STOCK_QTY) {
                                  toastError(`Shelf stock capped at ${MAX_STOCK_QTY.toLocaleString('en-IN')} ${p.unit || 'units'}.`);
                                }
                                onUpdateProductStock?.(p.id, { stockQty: clampStockQty(e.target.value) });
                              }}
                              className="w-20 min-h-[32px] px-1.5 font-mono font-semibold text-xs text-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-primary)]"
                            />
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {p.stockQty === undefined ? 'Untracked' : p.unit}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase shelf stock"
                              onClick={() =>
                                onUpdateProductStock?.(p.id, { stockQty: clampStockQty(qty + 1) })
                              }
                              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] cursor-pointer focus-ring"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            {isLow && <StatusBadge tone="warning" label="Low" />}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button variant="ghost" size="sm" onClick={() => onEditProduct?.(p)}>
                              Edit
                            </Button>
                            <ConfirmDeleteButton
                              onConfirm={() => onDeleteProduct?.(p.id, p.name)}
                              label="Delete"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {purchases.length > 0 && (
            <div className="pro-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent stock orders ({purchases.length})
              </h3>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {[...purchases]
                  .reverse()
                  .slice(0, 12)
                  .map((po) => (
                    <div
                      key={po.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">
                          {po.productName} × {po.qty}
                        </span>
                        <span className="text-[var(--text-muted)] ml-2">
                          {po.localDate || saleDateKey(po)} · {po.supplier}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MoneyText value={po.totalCost} currency={curr} className="font-semibold" />
                        <ConfirmDeleteButton
                          onConfirm={() => onDeletePurchase?.(po.id)}
                          label="Delete"
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
