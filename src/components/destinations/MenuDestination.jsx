import React, { useEffect, useMemo, useState } from 'react';
import {
  Scissors,
  Plus,
  Search,
  Wrench,
  FileText,
  BookOpen,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Table as TableIcon,
  LayoutGrid,
  Ruler,
  Percent,
  Package,
  Target,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculatePortfolioPricePlan,
  calculateDiscountImpact,
  calculateComboEconomics,
  calculateMonthlyTargetPlan,
  getEffectiveTaxRate,
} from '../../utils/pricingCalculations';
import { sumSales } from '../../utils/salesAnalytics';
import { makeUniqueId } from '../../utils/opsExtended';
import {
  Button,
  MoneyText,
  StatusBadge,
  TextInput,
  SelectInput,
  ConfirmDialog,
  EmptyState,
} from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const MenuCardTab = React.lazy(() => import('../MenuCardTab'));

const SUBTABS = [
  { id: 'services', label: 'Services', Icon: TableIcon },
  { id: 'tools', label: 'Pricing Tools', Icon: Wrench },
  { id: 'ratecard', label: 'Rate Card', Icon: FileText },
  { id: 'how', label: 'How Pricing Works', Icon: BookOpen },
];

const PAGE_SIZE = 25;

export default function MenuDestination({
  salonData,
  analytics,
  initialSubTab = 'services',
  initialHealthFilter = 'all',
  onUpdateServicePrice,
  onApplyPortfolioPlan,
  onApplyAllRecommendedPrices,
  onApplyThinRecommendedPrices,
  onSelectServiceDetail,
  onOpenHairLengthModal,
  onAddNewService,
  onEditService,
  onDeleteService,
  onOpenMenuPresetsModal,
  onApplyComboAsService,
  onRestoreSnapshot,
  onRestoreServicesSnapshot,
}) {
  const { success: toastSuccess, warning: toastWarning } = useToast();
  const salonInfo = salonData?.salonInfo || {};
  const curr = salonInfo.currency || '₹';
  const services = useMemo(
    () => (Array.isArray(salonData?.services) ? salonData.services : []),
    [salonData?.services]
  );

  const [sub, setSub] = useState(initialSubTab || 'services');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [healthFilter, setHealthFilter] = useState(initialHealthFilter || 'all');

  useEffect(() => {
    if (initialSubTab) setSub(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialHealthFilter) setHealthFilter(initialHealthFilter);
  }, [initialHealthFilter]);
  const [viewMode, setViewMode] = useState('table'); // Default: clean sortable table
  const [sortCol, setSortCol] = useState(() =>
    (analytics?.lossCount || 0) > 0 ? 'margin' : 'name'
  );
  const [sortDir, setSortDir] = useState(() =>
    (analytics?.lossCount || 0) > 0 ? 'asc' : 'asc'
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [fixAllModalOpen, setFixAllModalOpen] = useState(false);

  // Pricing tools state (starts cleanly — neutral 0% discount!)
  const [discServiceId, setDiscServiceId] = useState(() => services[0]?.id || '');
  const [discPercent, setDiscPercent] = useState(0);
  const [comboIds, setComboIds] = useState(() => services.slice(0, 2).map((s) => s.id));
  const [comboDiscount, setComboDiscount] = useState(15);
  const [targetProfit, setTargetProfit] = useState(100000);

  // Seed target average ticket dynamically from live recent bills if available
  const liveAvgTicket = useMemo(() => {
    const s = sumSales(salonData?.sales || []);
    if (s.bills > 0 && s.revenue > 0) return Math.max(100, Math.round(s.revenue / s.bills));
    return Math.max(250, Math.round(analytics?.avgCurrentPrice || 650));
  }, [salonData?.sales, analytics?.avgCurrentPrice]);
  const [customAvgTicket, setCustomAvgTicket] = useState('');

  // Evaluate portfolio & suggestions
  const portfolioPlan = useMemo(() => calculatePortfolioPricePlan(salonData), [salonData]);

  const evaluatedServices = useMemo(() => {
    return services.map((s) => {
      const eco = calculateServiceEconomics(s, salonData);
      const sug = calculatePriceSuggestion(s, salonData, eco);
      return { service: s, eco, sug };
    });
  }, [services, salonData]);

  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category).filter(Boolean))).sort(),
    [services]
  );

  const filteredSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = evaluatedServices.filter(({ service, eco }) => {
      if (catFilter !== 'all' && service.category !== catFilter) return false;
      if (healthFilter === 'loss' && eco.healthStatus !== 'loss') return false;
      if (healthFilter === 'thin' && eco.healthStatus !== 'low-margin') return false;
      if (healthFilter === 'healthy' && eco.healthStatus !== 'healthy') return false;
      if (!q) return true;
      return `${service.name} ${service.category}`.toLowerCase().includes(q);
    });

    const dir = sortDir === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      switch (sortCol) {
        case 'cost':
          return (a.eco.totalCurrentCost - b.eco.totalCurrentCost) * dir;
        case 'price':
          return (a.eco.currentMenuPrice - b.eco.currentMenuPrice) * dir;
        case 'profit':
          return (a.eco.currentNetProfit - b.eco.currentNetProfit) * dir;
        case 'margin':
          return (a.eco.currentNetMarginPercent - b.eco.currentNetMarginPercent) * dir;
        case 'time':
          return ((a.service.durationMinutes || 0) - (b.service.durationMinutes || 0)) * dir;
        case 'name':
        default:
          return String(a.service.name || '').localeCompare(String(b.service.name || '')) * dir;
      }
    });
    return list;
  }, [evaluatedServices, search, catFilter, healthFilter, sortCol, sortDir]);

  const shownRows = useMemo(
    () => filteredSorted.slice(0, visibleCount),
    [filteredSorted, visibleCount]
  );

  const toggleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'name' ? 'asc' : 'asc');
    }
  };

  const renderSortIcon = (col) => {
    if (sortCol !== col) return <ArrowUpDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[var(--brand-text)]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[var(--brand-text)]" />
    );
  };

  // Single-row Safe Price fix with 10s Undo Toast
  const handleFixSinglePrice = (service, targetPrice) => {
    const prevPrice = service.currentMenuPrice;
    onUpdateServicePrice?.(service.id, targetPrice);
    toastSuccess(`Updated ${service.name} to ${curr}${targetPrice}.`, {
      duration: 10000,
      action: {
        label: 'Undo',
        onClick: () => onUpdateServicePrice?.(service.id, prevPrice),
      },
    });
  };

  // Portfolio Fix All with preview-diff confirm + 10s Undo
  const handleConfirmFixAll = () => {
    const snapshot = services.map((s) => ({ ...s }));
    let appliedCount = 0;
    let skippedCount = portfolioPlan.skippedDegenerateCount || 0;

    if (onApplyPortfolioPlan) {
      const res = onApplyPortfolioPlan({ silentToast: true });
      appliedCount = res?.appliedCount ?? portfolioPlan.fixableCount;
      skippedCount = res?.skippedCount ?? skippedCount;
    } else if (onApplyAllRecommendedPrices) {
      onApplyAllRecommendedPrices();
      appliedCount = portfolioPlan.fixableCount;
    }

    setFixAllModalOpen(false);

    if (appliedCount > 0) {
      toastSuccess(
        `Updated ${appliedCount} service ${appliedCount === 1 ? 'price' : 'prices'}.`,
        {
          duration: 10000,
          action:
            onRestoreServicesSnapshot || onRestoreSnapshot
              ? {
                  label: 'Undo all',
                  onClick: () => {
                    if (onRestoreServicesSnapshot) onRestoreServicesSnapshot(snapshot);
                    else onRestoreSnapshot({ ...salonData, services: snapshot });
                  },
                }
              : undefined,
        }
      );
      if (skippedCount > 0) {
        toastWarning?.(
          `Skipped ${skippedCount} ${skippedCount === 1 ? 'service' : 'services'} where target margin + commission reaches 95%+.`
        );
      }
    } else if (onApplyPortfolioPlan) {
      toastWarning?.(
        skippedCount > 0
          ? `Skipped ${skippedCount} ${skippedCount === 1 ? 'service' : 'services'} where target margin + commission reaches 95%+.`
          : 'No service prices changed — all eligible prices are already at target.'
      );
    }
  };

  // Discount impact computation
  const discTarget =
    evaluatedServices.find((e) => e.service.id === discServiceId) || evaluatedServices[0];
  const discountResult = useMemo(() => {
    if (!discTarget) return null;
    return calculateDiscountImpact(
      discTarget.eco.baseCost,
      discTarget.eco.currentMenuPrice,
      discPercent,
      discTarget.eco.commissionPercent,
      getEffectiveTaxRate(salonInfo),
      salonInfo.taxInclusive !== false
    );
  }, [discTarget, discPercent, salonInfo]);

  // Combo economics
  const comboEco = useMemo(
    () => calculateComboEconomics(comboIds, salonData, comboDiscount),
    [comboIds, salonData, comboDiscount]
  );

  // Target profit planner
  const effAvgTicket = Number(customAvgTicket) > 0 ? Number(customAvgTicket) : liveAvgTicket;
  const targetPlan = useMemo(
    () => calculateMonthlyTargetPlan(salonData, targetProfit, effAvgTicket),
    [salonData, targetProfit, effAvgTicket]
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="pro-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
              Menu &amp; Pricing
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)] nums-tabular">{services.length}</strong> services configured ·{' '}
              <strong className="text-[var(--text-primary)] nums-tabular">{analytics?.lossCount || 0}</strong> losing money ·{' '}
              <strong className="text-[var(--text-primary)] nums-tabular">{analytics?.healthyCount || 0}</strong> at target margin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenMenuPresetsModal && (
              <Button variant="secondary" size="md" onClick={onOpenMenuPresetsModal}>
                <Calendar className="w-4 h-4" />
                <span>Seasonal Presets</span>
              </Button>
            )}
            <Button variant="primary" size="md" onClick={onAddNewService}>
              <Plus className="w-4 h-4" />
              <span>Add Service</span>
            </Button>
          </div>
        </div>

        {/* Actionable Loss Recovery Banner (only when needed) */}
        {portfolioPlan.fixableCount > 0 && (
          <div className="p-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              <AlertTriangle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {portfolioPlan.lossCount > 0
                    ? `${portfolioPlan.lossCount} services are priced below delivery cost`
                    : `${portfolioPlan.fixableCount} services sit below your target margin`}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Adjusting them adds roughly <MoneyText value={portfolioPlan.totalGainPerBooking} currency={curr} className="font-semibold" /> per round of bookings.
                  {portfolioPlan.skippedDegenerateCount > 0 && (
                    <span className="ml-1.5 text-[var(--warning)]">
                      ({portfolioPlan.skippedDegenerateCount} skipped — target margin + commission reaches 95%+)
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setFixAllModalOpen(true)}
              className="shrink-0"
            >
              Review &amp; Fix All ({portfolioPlan.fixableCount})
            </Button>
          </div>
        )}

        {/* Sub-tabs */}
        <div
          role="tablist"
          aria-label="Menu & pricing views"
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

      {/* 1. SERVICES SORTABLE TABLE */}
      {sub === 'services' && (
        <div className="space-y-4">
          <div className="pro-card p-3.5 flex flex-wrap xl:flex-nowrap xl:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-2.5 w-full xl:w-auto xl:flex-1 xl:min-w-[390px]">
              <div className="relative flex-1 min-w-[200px] sm:max-w-sm">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search menu..."
                  aria-label="Search services"
                  className="w-full min-h-[44px] pl-9 pr-3 text-sm rounded-lg"
                />
              </div>
              <select
                aria-label="Filter by category"
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="h-[44px] px-3 py-2 text-sm leading-tight rounded-lg w-full sm:w-44 shrink-0"
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'loss', label: 'Loss' },
                  { id: 'thin', label: 'Tight' },
                  { id: 'healthy', label: 'Healthy' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHealthFilter(f.id)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      healthFilter === f.id
                        ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                        : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center border border-[var(--border-subtle)] rounded-lg p-0.5 bg-[var(--bg-surface-2)]">
                <button
                  type="button"
                  aria-label="Table view"
                  aria-pressed={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  className={`min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md cursor-pointer ${
                    viewMode === 'table' ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <TableIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Card view"
                  aria-pressed={viewMode === 'cards'}
                  onClick={() => setViewMode('cards')}
                  className={`min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md cursor-pointer ${
                    viewMode === 'cards' ? 'bg-[var(--bg-surface-1)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredSorted.length === 0 ? (
            <EmptyState
              icon={Scissors}
              title="No matching services"
              description="Try clearing your filter or add a new salon service to calculate its true cost."
              actionLabel="Add Service"
              onAction={onAddNewService}
            />
          ) : viewMode === 'table' ? (
            <div className="pro-card overflow-hidden">
              <div className="mobile-table-scroll">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      {[
                        { key: 'name', label: 'Service' },
                        { key: 'time', label: 'Time' },
                        { key: 'cost', label: 'Salon Cost' },
                        { key: 'price', label: 'Menu Price' },
                        { key: 'profit', label: 'Profit Kept' },
                        { key: 'margin', label: 'Health' },
                      ].map((col) => {
                        const isSorted = sortCol === col.key;
                        return (
                          <th
                            key={col.key}
                            scope="col"
                            aria-sort={
                              isSorted
                                ? sortDir === 'asc'
                                  ? 'ascending'
                                  : 'descending'
                                : 'none'
                            }
                            className="px-2.5 sm:px-3 py-3 font-medium whitespace-nowrap"
                          >
                            <button
                              type="button"
                              onClick={() => toggleSort(col.key)}
                              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer focus-ring rounded"
                            >
                              <span>{col.label}</span>
                              {renderSortIcon(col.key)}
                            </button>
                          </th>
                        );
                      })}
                      <th scope="col" className="px-2.5 sm:px-3 py-3 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {shownRows.map(({ service, eco, sug }) => {
                      const isLoss = eco.healthStatus === 'loss';
                      const tone = isLoss
                        ? 'loss'
                        : eco.healthStatus === 'low-margin'
                        ? 'warning'
                        : 'healthy';
                      const label = isLoss
                        ? 'Losing money'
                        : eco.healthStatus === 'low-margin'
                        ? `${Math.round(eco.currentNetMarginPercent)}% tight`
                        : `${Math.round(eco.currentNetMarginPercent)}% healthy`;

                      return (
                        <tr
                          key={service.id}
                          className={`hover:bg-[var(--bg-surface-2)] ${isLoss ? 'row-alert' : ''}`}
                        >
                          <td className="px-2.5 sm:px-3 py-3 min-w-[150px] max-w-[240px]">
                            <button
                              type="button"
                              onClick={() => onSelectServiceDetail?.(service)}
                              className="text-left hover:underline font-medium text-sm text-[var(--text-primary)] cursor-pointer block"
                            >
                              {service.name}
                            </button>
                            <span className="text-xs text-[var(--text-muted)]">
                              {service.category}
                            </span>
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 text-[var(--text-secondary)] font-mono whitespace-nowrap">
                            {service.durationMinutes || 30}m
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 whitespace-nowrap">
                            <MoneyText value={eco.totalCurrentCost} currency={curr} className="text-[var(--text-secondary)]" />
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 whitespace-nowrap">
                            <MoneyText value={eco.currentMenuPrice} currency={curr} className="text-sm font-semibold" />
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 whitespace-nowrap">
                            <MoneyText
                              value={eco.currentNetProfit}
                              currency={curr}
                              tone={isLoss ? 'danger' : 'ink'}
                              className="font-semibold"
                            />
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 whitespace-nowrap">
                            <StatusBadge tone={tone} label={label} />
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {sug?.shouldShowApply && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleFixSinglePrice(service, sug.targetPrice)}
                                >
                                  Set {curr}
                                  {sug.targetPrice}
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onEditService?.(service)}
                              >
                                Edit
                              </Button>
                              <ConfirmDeleteButton
                                onConfirm={() => onDeleteService?.(service.id, service.name)}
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
              <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>
                  Showing {shownRows.length} of {filteredSorted.length} services
                </span>
                {filteredSorted.length > visibleCount && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                  >
                    Show {Math.min(PAGE_SIZE, filteredSorted.length - visibleCount)} more
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {shownRows.map(({ service, eco, sug }) => {
                const isLoss = eco.healthStatus === 'loss';
                const tone = isLoss
                  ? 'loss'
                  : eco.healthStatus === 'low-margin'
                  ? 'warning'
                  : 'healthy';
                return (
                  <div key={service.id} className="pro-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectServiceDetail?.(service)}
                          className="text-sm font-semibold text-[var(--text-primary)] hover:underline text-left cursor-pointer"
                        >
                          {service.name}
                        </button>
                        <div className="text-xs text-[var(--text-muted)]">
                          {service.category} · {service.durationMinutes || 30} min
                        </div>
                      </div>
                      <StatusBadge tone={tone} label={`${Math.round(eco.currentNetMarginPercent)}%`} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs pro-panel p-2.5">
                      <div>
                        <div className="text-[var(--text-muted)]">Cost</div>
                        <MoneyText value={eco.totalCurrentCost} currency={curr} />
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Price</div>
                        <MoneyText value={eco.currentMenuPrice} currency={curr} className="font-semibold" />
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Profit</div>
                        <MoneyText
                          value={eco.currentNetProfit}
                          currency={curr}
                          tone={isLoss ? 'danger' : 'ink'}
                          className="font-semibold"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      {sug?.shouldShowApply && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleFixSinglePrice(service, sug.targetPrice)}
                        >
                          Set {curr}
                          {sug.targetPrice}
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => onEditService?.(service)}>
                        Edit
                      </Button>
                      <ConfirmDeleteButton
                        onConfirm={() => onDeleteService?.(service.id, service.name)}
                        label="Delete"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. PRICING TOOLS (Combo Builder, Discount Check, Profit Target Planner, Hair Length) */}
      {sub === 'tools' && (
        <div className="space-y-5">
          {/* Hair Length Matrix shortcut */}
          <div className="pro-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Ruler className="w-5 h-5 text-[var(--brand-text)]" strokeWidth={1.5} />
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Hair length &amp; density quote matrix
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Calculate tiered Short, Medium, Long &amp; Extra-Long rates for hair color, keratin &amp; treatments.
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => onOpenHairLengthModal?.(services[0] || null)}>
              Open Length Matrix
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Discount Impact Simulator (Starts neutral at 0%) */}
            <div className="pro-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-[var(--text-secondary)]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Discount safety check
                </h2>
              </div>
              <SelectInput
                label="Choose service"
                value={discTarget?.service?.id || ''}
                onChange={(e) => setDiscServiceId(e.target.value)}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({curr}
                    {s.currentMenuPrice})
                  </option>
                ))}
              </SelectInput>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Promo discount</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {discPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  value={discPercent}
                  onChange={(e) => setDiscPercent(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              {discountResult && (
                <div className="pro-panel p-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-[var(--text-muted)]">Promo price</div>
                    <MoneyText value={discountResult.discountedPrice} currency={curr} className="text-base font-semibold" />
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Net profit left</div>
                    <MoneyText
                      value={discountResult.discountedProfit}
                      currency={curr}
                      tone={discountResult.isLoss ? 'danger' : 'ink'}
                      className="text-base font-semibold"
                    />
                  </div>
                  <div className="col-span-2 text-[var(--text-secondary)]">
                    {discountResult.isLoss
                      ? 'Warning: this discount puts the appointment below salon cost.'
                      : discPercent > 0
                      ? `Needs ${Math.round(discountResult.requiredVolumeIncreasePercent)}% extra bookings to match regular profit.`
                      : 'Slide to test seasonal offers before announcing them.'}
                  </div>
                </div>
              )}
            </div>

            {/* Combo Package Builder (shows Salon Cost + Retained Profit!) */}
            <div className="pro-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[var(--text-secondary)]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Combo package builder
                </h2>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1 pro-panel p-2">
                {services.slice(0, 20).map((s) => {
                  const checked = comboIds.includes(s.id);
                  return (
                    <label
                      key={s.id}
                      className="flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-[var(--bg-surface-1)] text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setComboIds((prev) =>
                              checked ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                            )
                          }
                        />
                        <span className="truncate text-[var(--text-primary)]">{s.name}</span>
                      </span>
                      <MoneyText value={s.currentMenuPrice} currency={curr} />
                    </label>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Bundle discount</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">{comboDiscount}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={comboDiscount}
                  onChange={(e) => setComboDiscount(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="pro-panel p-3.5 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-[var(--text-muted)]">Combo price</div>
                  <MoneyText value={comboEco.discountedOfferPrice} currency={curr} className="font-semibold text-sm" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Salon cost</div>
                  <MoneyText value={comboEco.combinedBaseCost} currency={curr} className="font-semibold text-sm" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Profit kept</div>
                  <MoneyText
                    value={comboEco.comboNetProfit}
                    currency={curr}
                    tone={comboEco.comboNetProfit < 0 ? 'danger' : 'ink'}
                    className="font-semibold text-sm"
                  />
                </div>
              </div>

              {onApplyComboAsService && comboEco.chosen.length >= 2 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const totalRawDur = comboEco.chosen.reduce(
                      (sum, c) => sum + (Number(c.durationMinutes) || 0),
                      0
                    );
                    const totalRawHands = comboEco.chosen.reduce(
                      (sum, c) => sum + (Number(c.handsOnMinutes ?? c.durationMinutes) || 0),
                      0
                    );
                    const comboDur = comboEco.totalDuration || 60;
                    const scaledHandsOn =
                      totalRawDur > 0
                        ? Math.max(1, Math.min(comboDur, Math.round(totalRawHands * (comboDur / totalRawDur))))
                        : comboDur;
                    onApplyComboAsService({
                      id: makeUniqueId('combo'),
                      name:
                        comboEco.chosen
                          .map((c) => (c.serviceName || c.name || 'Service').split(' ')[0])
                          .join(' + ') + ' Combo',
                      category: 'Combos',
                      durationMinutes: comboDur,
                      handsOnMinutes: scaledHandsOn,
                      currentMenuPrice: comboEco.discountedOfferPrice,
                      targetMarginPercent: salonInfo.defaultTargetMargin || 35,
                      materials: comboEco.consolidatedMaterials || [],
                      isCombo: true,
                      comboServiceIds: comboIds,
                      comboDiscountPercent: comboDiscount,
                    });
                  }}
                >
                  Save Combo to Menu
                </Button>
              )}
            </div>
          </div>

          {/* Monthly Profit Target Planner (seeded from live average bill size) */}
          <div className="pro-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[var(--text-secondary)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Monthly profit goal planner
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput
                label="Monthly profit goal after all costs"
                prefix={curr}
                type="number"
                min="0"
                step="5000"
                value={targetProfit}
                onChange={(e) => setTargetProfit(Number(e.target.value) || 0)}
              />
              <TextInput
                label="Average bill value"
                hint={
                  (salonData?.sales || []).length > 0
                    ? `Defaults to your live bill average (${curr}${liveAvgTicket}).`
                    : `Defaults to your menu average (${curr}${liveAvgTicket}).`
                }
                prefix={curr}
                type="number"
                min="50"
                value={customAvgTicket}
                placeholder={String(liveAvgTicket)}
                onChange={(e) => setCustomAvgTicket(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="pro-panel p-3.5">
                <div className="text-[var(--text-muted)]">Required monthly sales</div>
                <MoneyText value={targetPlan.requiredRevenue} currency={curr} className="text-base font-semibold mt-0.5 block" />
              </div>
              <div className="pro-panel p-3.5">
                <div className="text-[var(--text-muted)]">Daily sales goal</div>
                <MoneyText value={targetPlan.dailyRevenue} currency={curr} className="text-base font-semibold mt-0.5 block" />
              </div>
              <div className="pro-panel p-3.5">
                <div className="text-[var(--text-muted)]">Clients needed / day</div>
                <div className="text-base font-semibold text-[var(--text-primary)] nums-tabular mt-0.5">
                  {targetPlan.dailyClients} clients
                </div>
              </div>
              <div className="pro-panel p-3.5">
                <div className="text-[var(--text-muted)]">Clients / chair / day</div>
                <div className="text-base font-semibold text-[var(--text-primary)] nums-tabular mt-0.5">
                  {targetPlan.clientsPerChairDay}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. PRINTABLE RATE CARD */}
      {sub === 'ratecard' && (
        <React.Suspense
          fallback={
            <div className="pro-card p-6 text-sm text-[var(--text-secondary)]">
              Loading client rate card...
            </div>
          }
        >
          <MenuCardTab
            salonData={salonData}
            onUpdateServicePrice={onUpdateServicePrice}
            onApplyAllRecommendedPrices={onApplyAllRecommendedPrices}
            onApplyThinRecommendedPrices={onApplyThinRecommendedPrices}
          />
        </React.Suspense>
      )}

      {/* 4. HOW PRICING WORKS (concise real-service breakdown) */}
      {sub === 'how' && (
        <div className="pro-card p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              How every service price is protected
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Three direct salon costs combine into your break-even floor. Your menu price sits safely above that floor plus commission.
            </p>
          </div>
          {evaluatedServices[0] && (
            <div className="pro-panel p-4 space-y-3 text-xs">
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                Live worked example: {evaluatedServices[0].service.name}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <div className="text-[var(--text-muted)]">Products</div>
                  <MoneyText value={evaluatedServices[0].eco.productCost} currency={curr} className="text-sm font-semibold" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Stylist labor</div>
                  <MoneyText value={evaluatedServices[0].eco.laborCost} currency={curr} className="text-sm font-semibold" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Chair overhead</div>
                  <MoneyText value={evaluatedServices[0].eco.overheadCost} currency={curr} className="text-sm font-semibold" />
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Recommended price</div>
                  <MoneyText value={evaluatedServices[0].eco.recommendedPrice} currency={curr} className="text-sm font-semibold" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview-Diff Confirm Dialog for Fix All */}
      <ConfirmDialog
        isOpen={fixAllModalOpen}
        onClose={() => setFixAllModalOpen(false)}
        onConfirm={handleConfirmFixAll}
        title={`Update ${portfolioPlan.fixableCount} service prices?`}
        description="Raises underpriced services to protect your target profit margin. You can undo right after saving."
        details={portfolioPlan.items.slice(0, 12).map((item) => {
          const svc = services.find((s) => s.id === item.serviceId);
          return {
            label: svc?.name || item.serviceId,
            value: `${curr}${item.currentPrice} -> ${curr}${item.targetPrice}`,
          };
        })}
        confirmLabel={`Apply ${portfolioPlan.fixableCount} Price Updates`}
        tone="brand"
      />
    </div>
  );
}
