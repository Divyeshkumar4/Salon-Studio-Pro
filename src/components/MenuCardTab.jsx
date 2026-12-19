import React, { useState, useMemo } from 'react';
import {
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  Moon,
  Sun,
  LayoutGrid,
  Table as TableIcon,
  Search,
  X,
  AlertOctagon,
  AlertCircle,
  ArrowUpDown,
  Wrench,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Check,
  Phone,
  MapPin,
  Tag,
  Ruler,
  Info,
  Sparkles,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  calculateLengthAdjustedPricing,
  getServiceLengthTiers,
  isHairVariableService,
  inferServiceGender,
} from '../utils/pricingCalculations';
import { formatMoney } from '../utils/formatMoney';
import { sanitizeCsvCell } from '../utils/security';
import useListLayout from './kit/useListLayout';
import StatusBadge from './kit/StatusBadge';
import SectionTabs from './kit/SectionTabs';
import SmartPriceApply from './SmartPriceApply';

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const fmtINR = (v, curr) => `${curr}${num(v).toLocaleString(curr === '₹' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 })}`;

const RATE_LABELS = {
  short: 'Short', medium: 'Medium', long: 'Long', extraLong: 'Extra long', thick: 'Thick · medium',
};

const CARD_VIEWS = [
  { id: 'customer', label: 'Client menu' },
  { id: 'lengthRates', label: 'Hair Length Matrix', short: 'Lengths' },
  { id: 'audit', label: 'Margin audit', short: 'Audit' },
];

/* Canonical luxury menu flow — Hair first, chemical artistry next,
   skin rituals after, hair-removal foundations later, combos close.
   Unknown categories slot alphabetically before General/Combos. */
const LUXE_CATEGORY_ORDER = [
  'Hair',
  'Color',
  'Treatments',
  'Hair Spa',
  'Facial',
  'Cleanup',
  'D-Tan',
  'Skin',
  'Bleach',
  'Brazilian Wax',
  'Lipo Wax',
  'Cream Wax',
  'Waxing',
  'Threading',
  'Nails',
  'Manicure',
  'Pedicure',
  'Makeup',
  'Mehendi',
  'Combos',
  'Packages',
  'General',
];

function sortCategoryNames(names) {
  const order = new Map(LUXE_CATEGORY_ORDER.map((c, i) => [c.toLowerCase(), i]));
  return [...names].sort((a, b) => {
    const ai = order.has(String(a).toLowerCase()) ? order.get(String(a).toLowerCase()) : 900;
    const bi = order.has(String(b).toLowerCase()) ? order.get(String(b).toLowerCase()) : 900;
    if (ai !== bi) return ai - bi;
    return String(a).localeCompare(String(b));
  });
}

/* Real client savings only — reg must exceed current with ≥₹1 and ≥1%.
   Combos resolve via eco.comboDetails.individualSum first (exact), then
   regularPrice, then summed component prices. Never show SAVE on ₹0. */
function getDiscount(service, allServices) {
  const cur = num(service?.currentMenuPrice, 0);
  if (!(cur > 0)) return null;
  let reg = 0;
  const comboSum = num(service?.eco?.comboDetails?.individualSum, 0);
  if (comboSum > 0) reg = comboSum;
  else if (num(service?.regularPrice, 0) > 0) reg = num(service.regularPrice, 0);
  else if (service?.isCombo && Array.isArray(service?.comboServiceIds) && service.comboServiceIds.length > 0) {
    reg = service.comboServiceIds.reduce((sum, cid) => {
      const s = (allServices || []).find((x) => x?.id === cid);
      return sum + num(s?.currentMenuPrice, 0);
    }, 0);
  }
  if (!(reg > cur)) return null;
  const amt = reg - cur;
  const pct = reg > 0 ? Math.round((amt / reg) * 100) : 0;
  if (amt < 1 || pct < 1) return null;
  return { reg, cur, amt, pct };
}

// Show the same owner prices and length choices as New Bill. A missing
// client price must never be replaced by an internal recommendation.
function clientRates(service, salonData) {
  if (!(num(service.currentMenuPrice) > 0)) return null;
  try {
    const tiers = getServiceLengthTiers(service, service.currentMenuPrice, salonData);
    if (!tiers) return null;
    const thick = calculateLengthAdjustedPricing({ ...service, lengthTiers: tiers }, 'medium', salonData, 'thick');
    return { ...tiers, thick: thick.tierMenuPrice };
  } catch {
    return null;
  }
}

function MenuCover({ salonName, title, tagline, stylist, gstLine }) {
  return (
    <header className="ratecard-cover print-category-header">
      <svg className="ratecard-emblem" viewBox="0 0 96 36" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M0 32H96 M12 28H32 M64 28H84 M19 28a29 29 0 0 1 58 0" />
        <path d="M48 32Q33 18 48 4Q63 18 48 32Z M48 32Q29 32 26 13Q45 15 48 32Z M48 32Q67 32 70 13Q51 15 48 32Z M48 32V12" />
      </svg>
      <h1 className="ratecard-brand">{salonName}</h1>
      {(tagline || stylist) && <p className="ratecard-tagline">{[tagline, stylist].filter(Boolean).join(' · ')}</p>}
      <p className="ratecard-eyebrow">{title}</p>
      {gstLine && <p className="ratecard-tax">{gstLine}</p>}
    </header>
  );
}

function MenuItem({ service, services, curr, rates }) {
  const discount = getDiscount(service, services);
  const price = num(service.currentMenuPrice);
  return (
    <li className="ratecard-item print-service-item">
      <div className="ratecard-item-row">
        <p className="ratecard-item-name">{service.name || 'Service'}</p>
        <span className="ratecard-leader" aria-hidden="true" />
        <div className="ratecard-item-price nums-tabular">
          {discount && <s>{fmtINR(discount.reg, curr)}</s>}
          {rates && <small>Medium</small>}
          {price > 0 ? <strong>{fmtINR(price, curr)}</strong> : <span>On Consultation</span>}
        </div>
      </div>
      {service.description && <p className="ratecard-item-desc">{service.description}</p>}
      <div className="ratecard-details nums-tabular">
        {num(service.durationMinutes) > 0 && <span>{service.durationMinutes} min</span>}
        {service.isCombo && <span>Combo</span>}
        {discount && <span className="ratecard-saving"><Tag size={12} aria-hidden="true" /> Save {fmtINR(discount.amt, curr)} ({discount.pct}%)</span>}
      </div>
      {rates && (
        <dl className="ratecard-tiers nums-tabular">
          {['short', 'long', 'extraLong'].map(key => (
            <div key={key}><dt>{key === 'extraLong' ? 'XL' : RATE_LABELS[key]}</dt>
              <dd>{rates[key] > 0 ? fmtINR(rates[key], curr) : 'Ask'}</dd></div>
          ))}
        </dl>
      )}
    </li>
  );
}

export default function MenuCardTab({
  salonData,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onApplyThinRecommendedPrices,
}) {
  const salonInfo = salonData?.salonInfo || {};
  const services = useMemo(() => Array.isArray(salonData?.services)
    ? salonData.services.filter(service => service && typeof service === 'object')
    : [], [salonData?.services]);
  const curr = salonInfo.currency || '₹';

  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'lengthRates' | 'audit'
  const [menuGender, setMenuGender] = useState('all'); // 'all' | 'women' | 'men'
  // Paper stays independent of the operator theme.
  const [printTheme, setPrintTheme] = useState('light'); // 'dark' | 'light'
  const [auditViewType, setAuditViewType] = useListLayout(); // 'auto' | 'cards' | 'table'

  const [auditSearch, setAuditSearch] = useState('');
  const [auditHealth, setAuditHealth] = useState('all');
  const [auditCategory, setAuditCategory] = useState('all');
  const [auditSort, setAuditSort] = useState('loss-first');
  const [showAuditHelp, setShowAuditHelp] = useState(false);

  // Pre-calculate economics — one corrupt service must never blank the card.
  const evaluatedServices = useMemo(() => {
    return (services || []).map((s) => {
      try {
        const eco = calculateServiceEconomics(s, salonData);
        let sug = null;
        try {
          sug = calculatePriceSuggestion(s, salonData, eco);
        } catch {
          sug = null;
        }
        return { ...s, eco, sug };
      } catch {
        return {
          ...s,
          eco: {
            healthStatus: 'unknown',
            currentNetProfit: 0,
            currentNetMarginPercent: 0,
            recommendedPrice: num(s?.currentMenuPrice, 0),
            priceDifference: 0,
            baseCost: 0,
            productCost: 0,
            laborCost: 0,
            overheadCost: 0,
            comboDetails: null,
          },
          sug: null,
        };
      }
    });
  }, [services, salonData]);

  const lengthVariableServices = useMemo(() => evaluatedServices.filter(service =>
    service.hasHairLengthMatrix || service.isVariableLength || isHairVariableService(service)
  ), [evaluatedServices]);
  const ratesByService = useMemo(() => new Map(lengthVariableServices.map(service =>
    [service, clientRates(service, salonData)]
  )), [lengthVariableServices, salonData]);

  // Use the same membership for counts and filtering, including imported labels.
  const menus = useMemo(() => {
    const groups = { all: evaluatedServices, women: [], men: [] };
    for (const service of evaluatedServices) {
      const label = String(service.gender || '').trim().toLowerCase();
      if (label === 'all' || label === 'unisex') {
        groups.women.push(service);
        groups.men.push(service);
      } else {
        const gender = label === 'women' || label === 'men' ? label : inferServiceGender(service);
        groups[gender].push(service);
      }
    }
    return groups;
  }, [evaluatedServices]);
  const customerServices = menus[menuGender];

  const groupedCategories = useMemo(() => {
    const groups = Object.create(null);
    for (const item of customerServices) {
      const cat = item.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    const ordered = Object.create(null);
    for (const name of sortCategoryNames(Object.keys(groups))) ordered[name] = groups[name];
    return ordered;
  }, [customerServices]);

  const categoryNames = useMemo(() => Object.keys(groupedCategories), [groupedCategories]);

  const hasLength = customerServices.some(service => ratesByService.get(service));

  const auditCategories = useMemo(() => {
    const cats = new Set(evaluatedServices.map((s) => s.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [evaluatedServices]);

  const auditSummary = useMemo(() => {
    const loss = evaluatedServices.filter((s) => s.eco?.healthStatus === 'loss');
    const thin = evaluatedServices.filter((s) => s.eco?.healthStatus === 'low-margin');
    const healthy = evaluatedServices.filter((s) => s.eco?.healthStatus === 'healthy');
    const totalLossPerBooking = loss.reduce((sum, s) => sum + Math.abs(Math.min(0, num(s.eco?.currentNetProfit, 0))), 0);
    const recoverablePerBooking = [...loss, ...thin].reduce(
      (sum, s) => sum + Math.max(0, num(s.eco?.recommendedNetProfit, 0) - num(s.eco?.currentNetProfit, 0)),
      0
    );
    return {
      lossCount: loss.length,
      thinCount: thin.length,
      healthyCount: healthy.length,
      totalLossPerBooking,
      recoverablePerBooking,
    };
  }, [evaluatedServices]);

  const filteredAuditServices = useMemo(() => {
    const term = (auditSearch || '').trim().toLowerCase();
    const list = evaluatedServices.filter((s) => {
      if (term) {
        const hay = `${s.name || ''} ${(s.category || '')} ${s.description || ''}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (auditCategory !== 'all' && (s.category || 'General') !== auditCategory) return false;
      if (auditHealth !== 'all' && s.eco?.healthStatus !== auditHealth) return false;
      return true;
    });
    const sorted = [...list];
    switch (auditSort) {
      case 'loss-first':
        sorted.sort((a, b) => num(a.eco?.currentNetProfit, 0) - num(b.eco?.currentNetProfit, 0));
        break;
      case 'gap-desc':
        sorted.sort((a, b) => num(b.eco?.priceDifference, 0) - num(a.eco?.priceDifference, 0));
        break;
      case 'margin-asc':
        sorted.sort((a, b) => num(a.eco?.currentNetMarginPercent, 0) - num(b.eco?.currentNetMarginPercent, 0));
        break;
      case 'profit-desc':
        sorted.sort((a, b) => num(b.eco?.currentNetProfit, 0) - num(a.eco?.currentNetProfit, 0));
        break;
      case 'name-asc':
        sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      default:
        break;
    }
    return sorted;
  }, [evaluatedServices, auditSearch, auditCategory, auditHealth, auditSort]);

  const resetAuditFilters = () => {
    setAuditSearch('');
    setAuditHealth('all');
    setAuditCategory('all');
    setAuditSort('loss-first');
  };

  const handlePrint = () => {
    const applyTheme = () => {
      if (printTheme === 'light') document.body.classList.add('print-light-theme');
      else document.body.classList.remove('print-light-theme');
    };
    applyTheme();
    const cleanup = () => {
      document.body.classList.remove('print-light-theme');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 3000);
  };

  const handleExportCSV = () => {
    const headers = [
      'Category',
      'Service Name',
      'Chair Time (mins)',
      'Products & Chemical Formulas Cost',
      'Stylist Direct Labor Cost',
      'Facility & Chair Overhead Share',
      'Base Cost (Zero-Margin Floor)',
      'Current Menu Price',
      'Target Safe Price (TDABC Benchmark)',
      'Retained Net Margin',
      'Net Margin %',
      'Portfolio Margin Status',
    ];
    const exportList = filteredAuditServices;
    const statusLabel = (h) => (h === 'loss' ? 'Below Cost' : h === 'low-margin' ? 'Narrow Margin' : h === 'healthy' ? 'Healthy Target' : 'Audit Required');
    const rows = exportList.map((s) => [
      sanitizeCsvCell(s.category || ''),
      sanitizeCsvCell(s.name || ''),
      sanitizeCsvCell(s.durationMinutes),
      sanitizeCsvCell(num(s.eco?.productCost, 0).toFixed(2)),
      sanitizeCsvCell(num(s.eco?.laborCost, 0).toFixed(2)),
      sanitizeCsvCell(num(s.eco?.overheadCost, 0).toFixed(2)),
      sanitizeCsvCell(num(s.eco?.baseCost, 0).toFixed(2)),
      sanitizeCsvCell(s.currentMenuPrice),
      sanitizeCsvCell(s.eco?.recommendedPrice),
      sanitizeCsvCell(num(s.eco?.currentNetProfit, 0).toFixed(2)),
      sanitizeCsvCell(`${num(s.eco?.currentNetMarginPercent, 0).toFixed(1)}%`),
      sanitizeCsvCell(statusLabel(s.eco?.healthStatus)),
    ]);
    const csvContent = '﻿' + [headers.map(sanitizeCsvCell).join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const safeName = String(salonInfo?.name || 'salon').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '').replace(/_+/g, '_').slice(0, 40).replace(/^_|_$/g, '') || 'salon';
    const now = new Date();
    const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const filterTag = `${auditHealth !== 'all' ? auditHealth : 'all'}-${auditCategory !== 'all' ? String(auditCategory).toLowerCase().replace(/[^a-z0-9]+/g, '') : 'all'}`.slice(0, 40);
    link.setAttribute('download', `${safeName}_audit_${dateTag}_${filterTag}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resultCount = viewMode === 'audit' ? filteredAuditServices.length
    : viewMode === 'customer' ? customerServices.length : lengthVariableServices.length;
  const isLight = printTheme === 'light';
  const salonName = salonInfo.name || 'Salon Studio Pro';
  const tagline = String(salonInfo.tagline || '').trim();
  const stylist = String(salonInfo.stylistName || '').trim();
  const phone = String(salonInfo.phone || '').trim();
  const address = String(salonInfo.address || '').trim();
  const gstLine =
    salonInfo.gstEnabled && num(salonInfo.taxRatePercent, 0) > 0
      ? salonInfo.taxInclusive !== false
        ? `Inclusive of ${salonInfo.taxRatePercent}% GST`
        : `+ ${salonInfo.taxRatePercent}% GST at checkout`
      : null;

  return (
    <div className="rate-workspace space-y-5">
      <div className="rate-tools no-print">
        <SectionTabs label="Rate card views" items={CARD_VIEWS} value={viewMode} onChange={setViewMode} />
        {viewMode === 'customer' && (
          <div className="segments" role="group" aria-label="Filter menu by clientele">
            {['all', 'women', 'men'].map(group => (
              <button type="button" key={group} className="focus-ring capitalize"
                aria-pressed={menuGender === group} onClick={() => setMenuGender(group)}>
                {group} · {menus[group].length}
              </button>
            ))}
          </div>
        )}
        {viewMode === 'audit' ? (
          <button type="button" disabled={!resultCount} onClick={handleExportCSV} className="action-secondary focus-ring">
            <FileSpreadsheet size={16} /> Export CSV
          </button>
        ) : (
          <div className="segments paper-choice" role="group" aria-label="Print paper">
            <button type="button" aria-pressed={printTheme === 'light'} className="focus-ring" onClick={() => setPrintTheme('light')}>
              <Sun size={15} /> Ivory
            </button>
            <button type="button" aria-pressed={printTheme === 'dark'} className="focus-ring" onClick={() => setPrintTheme('dark')}>
              <Moon size={15} /> Dark
            </button>
          </div>
        )}
        <button type="button" disabled={!resultCount} onClick={handlePrint} className="action-primary focus-ring">
          <Printer size={16} /> {viewMode === 'audit' ? 'Print audit' : 'Print / PDF'}
        </button>
        {viewMode !== 'audit' && printTheme === 'dark' && (
          <p className="text-xs text-[var(--text-secondary)]">Enable background graphics in the print dialog to keep the dark paper.</p>
        )}
      </div>

      {viewMode === 'customer' && (
        <div className="ratecard-stage">
          <div
            data-theme={printTheme}
            style={{ colorScheme: isLight ? 'light' : 'dark' }}
            className={`ratecard-paper print-menu-card-container ${isLight ? 'ratecard-paper--light' : 'ratecard-paper--dark'}`}
          >
            <MenuCover salonName={salonName} tagline={tagline} stylist={stylist} gstLine={gstLine}
              title={menuGender === 'women' ? "Women's services" : menuGender === 'men' ? "Men's services" : 'Service menu'} />
            {categoryNames.length > 1 && (
              <nav className="ratecard-jump no-print" aria-label="Jump to menu section">
                <span>{customerServices.length} services</span>
                <select aria-label="Jump to category" className="focus-ring" value=""
                  onChange={event => {
                    const target = document.getElementById(event.target.value);
                    target?.focus({ preventScroll: true });
                    target?.scrollIntoView?.({ block: 'start' });
                  }}>
                  <option value="" disabled>Jump to category</option>
                  {categoryNames.map((name, index) => (
                    <option key={name} value={'rc-cat-' + index}>{name}</option>
                  ))}
                </select>
              </nav>
            )}

            {/* Gender empty state — e.g. no men's services on file yet */}
            {evaluatedServices.length === 0 ? (
              <p className="ratecard-empty" role="status">Add a service in Menu to create your client price list.</p>
            ) : customerServices.length === 0 && (
              <div className="ratecard-empty print-service-item" role="status">
                <Sparkles className="w-6 h-6 ratecard-empty-icon" aria-hidden="true" />
                <p className="ratecard-empty-title">
                  {menuGender === 'men' && menus.men.length === 0
                    ? "No men’s services yet"
                    : 'No services in this view'}
                </p>
                <p className="ratecard-empty-sub">
                  {menuGender === 'men' && menus.men.length === 0
                    ? 'View the full menu or add a service for men.'
                    : 'Try a different clientele filter to view the complete salon catalogue.'}
                </p>
                <button type="button" onClick={() => setMenuGender('all')} className="ratecard-empty-btn focus-ring no-print">
                  View full menu · {menus.all.length} services
                </button>
              </div>
            )}

            {customerServices.length > 0 && (
              <div className="ratecard-columns print-menu-columns">
                {Object.entries(groupedCategories).map(([category, items], ci) => (
                  <section key={category} id={`rc-cat-${ci}`} tabIndex={-1} className="ratecard-section focus-ring" aria-label={category}>
                    <div className="ratecard-cat-head print-category-header">
                      <span className="ratecard-cat-index nums-tabular" aria-hidden="true">{String(ci + 1).padStart(2, '0')}</span>
                      <h2 className="ratecard-cat-name">{category}</h2>
                    </div>
                    <ul>
                      {items.map(service => <MenuItem key={service.id} service={service} services={services}
                        rates={ratesByService.get(service)} curr={curr} />)}
                    </ul>
                  </section>
                ))}
              </div>
            )}
            {hasLength && (
              <aside className="ratecard-legend print-service-item" aria-label="Hair length pricing guide">
                <p className="ratecard-legend-title"><Ruler size={16} aria-hidden="true" /> Hair length guide</p>
                <p>Short · chin, Medium · shoulders, Long · mid-back, XL · waist. Thick hair may cost about 15% more. Your stylist will confirm the price before you begin.</p>
              </aside>
            )}
            <footer className="ratecard-footer print-service-item">
              <p>{salonName} · Terms &amp; conditions apply</p>
              {(phone || address) && (
                <p className="ratecard-footer-contact">
                  {phone && <span><Phone className="w-3 h-3" aria-hidden="true" /> {phone}</span>}
                  {address && <span><MapPin className="w-3 h-3" aria-hidden="true" /> {address}</span>}
                </p>
              )}
            </footer>
          </div>
        </div>
      )}

      {/* ================= MODE 2: HAIR LENGTH MATRIX ================= */}
      {viewMode === 'lengthRates' && (
        <div className="ratecard-stage">
          <div
            data-theme={printTheme}
            style={{ colorScheme: isLight ? 'light' : 'dark' }}
            className={`ratecard-paper print-menu-card-container ${isLight ? 'ratecard-paper--light' : 'ratecard-paper--dark'}`}
          >
            <MenuCover salonName={salonName} title="Hair length rates" tagline={tagline} stylist={stylist} gstLine={gstLine} />

            {lengthVariableServices.length === 0 ? (
              <div className="ratecard-empty print-service-item" role="status">
                <Ruler className="w-6 h-6 ratecard-empty-icon" aria-hidden="true" />
                <p className="ratecard-empty-title">No length-based services yet</p>
                <p className="ratecard-empty-sub">Mark treatments, colour, spa or straightening services as “varies by hair length” and they will appear here with Short / Medium / Long / Extra-long pricing.</p>
              </div>
            ) : (
              <div className="ratecard-matrix-wrap">
                <div className="ratecard-matrix-scroll">
                  <table className="ratecard-matrix nums-tabular">
                    <thead>
                      <tr>
                        <th scope="col" className="ratecard-matrix-service">Service</th>
                        {Object.entries(RATE_LABELS).map(([key, label]) => (
                          <th key={key} scope="col" className={key === 'medium' ? 'ratecard-matrix-base' : undefined}>
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {lengthVariableServices.map((s) => {
                        const rates = ratesByService.get(s);
                        return (
                          <tr key={s.id}>
                            <th scope="row" className="ratecard-matrix-service">
                              <div className="ratecard-matrix-name">{s.name}</div>
                              <div className="ratecard-matrix-sub">{s.category || 'General'}</div>
                            </th>
                            {rates ? Object.entries(RATE_LABELS).map(([key, label]) => (
                              <td key={key} data-label={label}
                                className={key === 'medium' ? 'ratecard-matrix-base' : undefined}>
                                {rates[key] > 0 ? fmtINR(rates[key], curr) : 'Ask'}
                              </td>
                            )) : <td colSpan={5}>On Consultation</td>}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <aside className="ratecard-legend print-service-item">
                  <p className="ratecard-legend-title"><Info className="w-3.5 h-3.5" aria-hidden="true" /> Please consult your stylist before billing</p>
                  <p className="ratecard-legend-body">Final price depends on measured length, density and extra product used. Medium length is the base rate.</p>
                </aside>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODE 3: OWNER AUDIT — theme-aware, actionable ================= */}
      {viewMode === 'audit' && (
        <div className="audit-sheet pro-card overflow-hidden">
          <div className="audit-heading p-4 sm:p-5 border-b flex flex-wrap justify-between items-start gap-3 border-[var(--border-subtle)]">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <div className="min-w-0">
                <div className="font-semibold tracking-tight flex items-center gap-1.5 flex-wrap text-[var(--text-primary)]">
                  <span>Margins and costs</span>
                  <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-[var(--bg-surface-2)] text-[var(--text-secondary)]">
                    Owner only
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">
                  Review costs and profit across {evaluatedServices.length} services before changing prices.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAuditHelp((v) => !v)}
                  className="focus-ring no-print inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-text)] hover:underline transition min-h-[28px]"
                  aria-expanded={showAuditHelp}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showAuditHelp ? 'Hide guide' : 'How to read these figures'}
                </button>
              </div>
            </div>

            <div className="segments no-print" role="group" aria-label="Audit layout">
              <button
                type="button"
                aria-pressed={auditViewType === 'cards'}
                onClick={() => setAuditViewType('cards')}
                className="focus-ring"
                title="Visual card grid layout"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                aria-pressed={auditViewType === 'table'}
                onClick={() => setAuditViewType('table')}
                className="focus-ring"
                title="High-density matrix table view"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>
          </div>

          {showAuditHelp && (
            <div className="px-4 sm:px-5 py-3.5 border-b text-xs leading-relaxed no-print bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--text-secondary)]">
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 max-w-4xl">
                <p><strong>Base cost</strong> includes products, hands-on time and chair overhead.</p>
                <p><strong>Menu price</strong> is what the client pays before any discount.</p>
                <p><strong>Suggested price</strong> covers base cost, commission and your target margin.</p>
                <p><strong>Margin</strong> is the share of revenue left after costs and commission.</p>
                <p><strong>Below cost</strong> means you lose money on each booking.</p>
                <p><strong>Narrow margin</strong> means a discount could wipe out the profit.</p>
              </div>
            </div>
          )}

          <dl className="audit-summary nums-tabular">
            <div>
              <dt><TrendingDown className="text-[var(--danger)]" /> Below cost</dt>
              <dd>{auditSummary.lossCount}</dd>
              <dd>{auditSummary.lossCount > 0
                ? `Loss of ${formatMoney(Math.round(auditSummary.totalLossPerBooking), curr)} if each is booked once`
                : 'All services cover costs'}</dd>
            </div>
            <div>
              <dt><AlertCircle className="text-[var(--warning)]" /> Narrow margin</dt>
              <dd>{auditSummary.thinCount}</dd>
              <dd>Little room for discounts</dd>
            </div>
            <div>
              <dt><CheckCircle2 className="text-[var(--success)]" /> Healthy</dt>
              <dd>{auditSummary.healthyCount}</dd>
              <dd>At or above target</dd>
            </div>
            <div>
              <dt><TrendingUp /> Potential gain</dt>
              <dd>{formatMoney(Math.round(auditSummary.recoverablePerBooking), curr)}</dd>
              <dd>Extra profit if each affected service sells once at its suggested price</dd>
            </div>
          </dl>

          {(auditSummary.lossCount > 0 || auditSummary.thinCount > 0) && (
            <div className="px-3.5 sm:px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] no-print">
              <p className="text-xs flex-1 min-w-[240px] leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Review prices</strong> Apply suggested prices to services below cost or below target. Healthy prices stay the same.
              </p>
              <div className="flex flex-wrap gap-2 shrink-0">
                {auditSummary.lossCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onApplyAllRecommendedPrices && onApplyAllRecommendedPrices()}
                    disabled={!onApplyAllRecommendedPrices}
                    className="px-3.5 py-2 bg-[var(--danger-fill)] hover:opacity-90 disabled:opacity-50 text-[var(--text-on-brand)] font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 min-h-[44px] active:scale-95 focus-ring"
                    title="Raise all below-cost services to their recommended safe prices"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Realign {auditSummary.lossCount} Below-Cost Services
                  </button>
                )}
                {auditSummary.thinCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onApplyThinRecommendedPrices && onApplyThinRecommendedPrices()}
                    disabled={!onApplyThinRecommendedPrices}
                    className="px-3.5 py-2 disabled:opacity-50 font-semibold text-xs rounded-xl border transition flex items-center gap-1.5 min-h-[44px] active:scale-95 bg-[var(--bg-surface-2)] text-[var(--warning)] border-[var(--warning-line)] hover:bg-[var(--bg-surface-3)] focus-ring"
                    title="Raise narrow-margin services to target safe prices"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Protect {auditSummary.thinCount} Narrow-Margin Services
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="p-3.5 sm:p-4 space-y-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)] no-print">
            <div className="flex flex-col lg:flex-row gap-2.5 lg:items-center">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Find a service"
                  enterKeyHint="search"
                  inputMode="search"
                  autoComplete="off"
                  aria-label="Search audit services"
                  className="pro-input w-full pl-9 pr-12 py-2.5 text-sm placeholder:text-[var(--text-muted)] min-h-[48px] sm:min-h-[44px]"
                />
                {auditSearch && (
                  <button
                    type="button"
                    onClick={() => setAuditSearch('')}
                    className="focus-ring absolute right-0 top-1/2 -translate-y-1/2 grid place-items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg"
                    title="Clear search query"
                    aria-label="Clear audit search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="audit-selects flex items-center gap-2 flex-wrap">
                <select
                  value={auditCategory}
                  onChange={(e) => setAuditCategory(e.target.value)}
                  className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px] max-w-[180px]"
                  aria-label="Filter by salon category"
                  title="Filter by salon category"
                >
                  {auditCategories.map((c) => (
                    <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <select
                    value={auditSort}
                    onChange={(e) => setAuditSort(e.target.value)}
                    className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px]"
                    aria-label="Sort audit services"
                    title="Prioritize by highest cash deficit to protect business margin"
                  >
                    <option value="loss-first">Largest shortfall</option>
                    <option value="gap-desc">Largest price gap</option>
                    <option value="margin-asc">Lowest margin</option>
                    <option value="profit-desc">Highest profit</option>
                    <option value="name-asc">Alphabetical (A to Z)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="audit-filters flex flex-wrap gap-1.5">
              {[
                { key: 'all', label: `All (${evaluatedServices.length})` },
                { key: 'loss', label: `Loss (${auditSummary.lossCount})` },
                { key: 'low-margin', label: `Tight (${auditSummary.thinCount})` },
                { key: 'healthy', label: `Healthy (${auditSummary.healthyCount})` },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setAuditHealth(f.key)}
                  aria-pressed={auditHealth === f.key}
                  className="focus-ring"
                >
                  {f.key === 'loss' && <AlertOctagon className="w-3.5 h-3.5" />}
                  {f.key === 'low-margin' && <AlertCircle className="w-3.5 h-3.5" />}
                  {f.key === 'healthy' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {f.label}
                </button>
              ))}
              {(auditSearch || auditHealth !== 'all' || auditCategory !== 'all') && (
                <button
                  type="button"
                  onClick={resetAuditFilters}
                  className="px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap min-h-[44px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Clear Filters
                </button>
              )}
              <span role="status" className="ml-auto text-xs text-[var(--text-muted)]">
                Displaying {filteredAuditServices.length} of {evaluatedServices.length} services
              </span>
            </div>
          </div>

          {evaluatedServices.length === 0 ? (
            <p className="p-6 text-center">Add a service in Menu to review its margin and costs.</p>
          ) : filteredAuditServices.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No services match your filters</p>
              <p className="text-xs mt-1 text-[var(--text-secondary)]">Refine your search term or clear filters to view the complete salon service catalog.</p>
              <button
                type="button"
                onClick={resetAuditFilters}
                className="mt-3 px-4 py-2.5 pro-btn-secondary text-xs font-semibold min-h-[44px]"
              >
                Display all {evaluatedServices.length} services
              </button>
            </div>
          ) : (
            <>
              {auditViewType === 'cards' && (
                <div className="audit-cards">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredAuditServices.map((service) => {
                      const isLoss = service.eco.healthStatus === 'loss';
                      const isLow = service.eco.healthStatus === 'low-margin';
                      const gap = num(service.eco?.priceDifference, 0);
                      const needsFix = isLoss || isLow;
                      const marginPct = num(service.eco?.currentNetMarginPercent, 0);
                      const barWidth = Math.max(0, Math.min(100, marginPct));
                      const barColor = isLoss ? 'bg-[var(--danger)]' : isLow ? 'bg-[var(--warning)]' : 'bg-[var(--success)]';
                      return (
                        <div
                          key={service.id}
                          className="audit-item nums-tabular"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div className="min-w-0">
                                <h4>{service.name}</h4>
                                <p>{service.category} · {service.durationMinutes} min</p>
                              </div>
                              <StatusBadge tone={isLoss ? 'loss' : isLow ? 'warning' : 'healthy'}
                                label={isLoss ? 'Below cost' : isLow ? 'Narrow margin' : 'Healthy'} />
                            </div>
                            <div className="audit-costs">
                              {[
                                { label: 'Products', value: num(service.eco?.productCost, 0), tip: 'Direct chemical recipes and disposable consumables' },
                                { label: 'Labor', value: num(service.eco?.laborCost, 0), tip: 'Stylist labor compensation for hands-on styling duration' },
                                { label: 'Overhead', value: num(service.eco?.overheadCost, 0), tip: 'Facility rent, electricity, air conditioning & upkeep allocation' },
                              ].map((c) => (
                                <div key={c.label} title={c.tip}>
                                  <p>{c.label}</p>
                                  <span className="font-semibold font-mono text-[var(--text-primary)]">{formatMoney(c.value, curr)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="pt-2.5 border-t space-y-1.5 text-[13px] border-[var(--border-subtle)]">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-[var(--text-secondary)]" title="Minimum base cost to salon — pricing below this level causes immediate losses">Base cost</span>
                              <span className="font-semibold nums-tabular text-[var(--text-primary)]">{formatMoney(num(service.eco?.baseCost, 0), curr)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-[var(--text-secondary)]">Menu price</span>
                              <span className="font-semibold nums-tabular text-[var(--text-primary)]">{formatMoney(num(service.currentMenuPrice, 0), curr)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-[var(--text-secondary)]" title="Covers costs, commission and target profit">Target price</span>
                              <span className="font-semibold text-[var(--text-primary)] nums-tabular">{formatMoney(num(service.eco?.recommendedPrice, 0), curr)}</span>
                            </div>
                            {needsFix && gap > 0 && (
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                Raise the menu price by <strong className="font-mono text-[var(--text-primary)]">+{formatMoney(Math.round(gap), curr)}</strong> to meet the target.
                              </p>
                            )}
                            <div className="flex flex-wrap gap-1 justify-between items-center pt-2 border-t border-[var(--border-subtle)] font-semibold">
                              <span className="text-xs">{num(service.eco?.currentNetProfit, 0) >= 0 ? 'Net profit' : 'Net loss'}</span>
                              <span className="nums-tabular text-sm">
                                {num(service.eco?.currentNetProfit, 0) >= 0 ? `+${formatMoney(num(service.eco?.currentNetProfit, 0), curr)}` : `-${formatMoney(Math.abs(num(service.eco?.currentNetProfit, 0)), curr)}`}
                                {' '}({num(service.eco?.currentNetMarginPercent, 0).toFixed(1)}%)
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full overflow-hidden bg-[var(--bg-canvas)]" title={`Retained Net Margin: ${marginPct.toFixed(1)}%`}>
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${barWidth}%` }} />
                            </div>
                            {needsFix && onUpdateServicePrice && service.sug && service.sug.shouldShowApply && (
                              <div className="no-print mt-1">
                                <SmartPriceApply suggestion={service.sug} curr={curr} onApply={(price) => onUpdateServicePrice(service.id, price)} layout="full" showPrice={false} />
                              </div>
                            )}
                            {needsFix && onUpdateServicePrice && (!service.sug || (!service.sug.shouldShowApply && service.sug.action !== 'keep' && service.sug.priceWarning !== 'margin-commission-degenerate')) && (
                              <button
                                type="button"
                                onClick={() => onUpdateServicePrice(service.id, service.eco.recommendedPrice)}
                                className="no-print w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[var(--brand)] hover:opacity-90 text-[var(--text-on-brand)] transition min-h-[48px] active:scale-[0.98] focus-ring"
                                title={`Set ${service.name} to its Target Safe Price of ${formatMoney(service.eco.recommendedPrice, curr)}`}
                              >
                                Set to Safe Price {formatMoney(num(service.eco?.recommendedPrice, 0), curr)}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {auditViewType === 'table' && (
                <div className="audit-table">
                  <div className="overflow-x-auto touch-scroll mobile-table-scroll">
                    <table className="w-full text-left text-[13px]">
                      <thead className="border-b bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] text-[11px] font-semibold">
                        <tr>
                          <th className="py-3 px-4 font-semibold min-w-[170px] sm:sticky sm:left-0 bg-[var(--bg-canvas)] z-20">
                            Service
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right" title="Base Cost: Direct chemical formulas + stylist labor + facility overhead share">
                            Base cost
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right" title="Published price currently billed to clients">Menu price</th>
                          <th className="py-3 px-3 whitespace-nowrap text-right text-[var(--brand-text)]" title="Covers costs, commission and target profit">
                            Target price
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right min-w-[130px]" title="Net profit remaining per client booking after all expenses">
                            Net profit
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap" title="Below Cost = immediate loss. Narrow Margin = thin buffer. Healthy = on target.">Health</th>
                          <th className="py-3 px-3 whitespace-nowrap text-right no-print">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {filteredAuditServices.map((service) => {
                          const isLoss = service.eco.healthStatus === 'loss';
                          const isLow = service.eco.healthStatus === 'low-margin';
                          const needsFix = isLoss || isLow;
                          const marginPct = num(service.eco?.currentNetMarginPercent, 0);
                          const barWidth = Math.max(0, Math.min(100, marginPct));
                          const barColor = isLoss ? 'bg-[var(--danger)]' : isLow ? 'bg-[var(--warning)]' : 'bg-[var(--success)]';
                          return (
                            <tr key={service.id} className={`transition hover:bg-[var(--bg-surface-2)] ${isLoss ? 'row-alert' : ''}`}>
                              <td className="py-3 px-4 sm:sticky sm:left-0 bg-[var(--bg-surface-1)] z-10 min-w-[170px]">
                                <div className="font-semibold text-[13px] leading-snug break-words text-[var(--text-primary)]">{service.name}</div>
                                <div className="text-[11px] mt-0.5 text-[var(--text-muted)]">{service.category} • {service.durationMinutes}m chair duration</div>
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="font-semibold font-mono text-[var(--text-primary)]">{formatMoney(num(service.eco?.baseCost, 0), curr)}</div>
                                <div className="text-[10px] font-mono text-[var(--text-muted)]" title={`Chemicals ${formatMoney(num(service.eco?.productCost, 0), curr)} + Stylist labor ${formatMoney(num(service.eco?.laborCost, 0), curr)} + Facility overhead ${formatMoney(num(service.eco?.overheadCost, 0), curr)}`}>
                                  {formatMoney(num(service.eco?.productCost, 0), curr)} + {formatMoney(num(service.eco?.laborCost, 0), curr)} + {formatMoney(num(service.eco?.overheadCost, 0), curr)}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap font-semibold font-mono text-[var(--text-primary)]">{formatMoney(num(service.currentMenuPrice, 0), curr)}</td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="font-semibold text-[var(--text-primary)] nums-tabular">{formatMoney(num(service.eco?.recommendedPrice, 0), curr)}</div>
                                {num(service.eco?.priceDifference, 0) > 0 ? (
                                  <div className="text-[10px] font-mono text-[var(--text-secondary)]">+{formatMoney(Math.round(num(service.eco?.priceDifference, 0)), curr)} needed</div>
                                ) : (
                                  <div className="text-[10px] text-[var(--success)]">On Target ✓</div>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap min-w-[130px]">
                                <div className="font-semibold nums-tabular text-[var(--text-primary)]">
                                  {num(service.eco?.currentNetProfit, 0) >= 0 ? `+${formatMoney(num(service.eco?.currentNetProfit, 0), curr)}` : `-${formatMoney(Math.abs(num(service.eco?.currentNetProfit, 0)), curr)}`}
                                  <span className="text-[11px] font-semibold"> ({marginPct.toFixed(1)}%)</span>
                                </div>
                                <div className="h-1.5 rounded-full overflow-hidden mt-1.5 ml-auto max-w-[120px] bg-[var(--bg-canvas)]" title={`Retained Margin: ${marginPct.toFixed(1)}%`}>
                                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${barWidth}%` }} />
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                {isLoss ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold pro-badge-danger"><AlertOctagon className="w-3.5 h-3.5" />Below Cost</span>
                                ) : isLow ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold pro-badge-warning"><AlertCircle className="w-3.5 h-3.5" />Narrow Margin</span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold pro-badge-success"><CheckCircle2 className="w-3.5 h-3.5" />Healthy Margin</span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap no-print">
                                {needsFix && onUpdateServicePrice && service.sug ? (
                                  <SmartPriceApply suggestion={service.sug} curr={curr} onApply={(price) => onUpdateServicePrice(service.id, price)} layout="inline" />
                                ) : needsFix && onUpdateServicePrice ? (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateServicePrice(service.id, service.eco.recommendedPrice)}
                                    className="px-3 py-2 rounded-lg text-[11px] font-semibold bg-[var(--brand)] hover:opacity-90 text-[var(--text-on-brand)] transition min-h-[40px] active:scale-95 focus-ring"
                                    title={`Set to Target Safe Price ${formatMoney(service.eco.recommendedPrice, curr)}`}
                                  >
                                    Use {formatMoney(num(service.eco?.recommendedPrice, 0), curr)}
                                  </button>
                                ) : (
                                  <span className="text-[11px] text-[var(--text-muted)]">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="px-4 py-2.5 text-[11px] border-t border-[var(--border-subtle)] text-[var(--text-muted)]">
                    Export CSV includes the {filteredAuditServices.length} services shown, in this order.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
