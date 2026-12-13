import React, { useState, useMemo } from 'react';
import {
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  Award,
  Moon,
  Sun,
  LayoutGrid,
  Table as TableIcon,
  Clock,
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
import { sanitizeCsvCell } from '../utils/security';
import SectionTabs from './kit/SectionTabs';
import SmartPriceApply from './SmartPriceApply';

/* ─────────────────────────────────────────────────────────────
   Rate Cards & Audit — world-class premium menu edition
   Expert team contract:
   • Software Engineer: isolated WYSIWYG preview (identical in app
     light/dark), WYSIWYG print (dark prints dark, light prints
     light) with perfect pagination, defensive math, zero blank
     screens, fixed CSV + tier fallbacks + ₹0 handling + gender
     empty states.
   • UI/UX: one hero strip, numbered categories, dotted price
     leaders, icon+word badges, tabular prices, 44px targets.
     Screen richness is flattened to solid print-safe inks so the
     PDF looks exactly like the preview, minus shadows/gradients.
   • Salon Business: canonical category flow, combos live INLINE
     only (no top showcase — menu opens directly on rituals),
     SAVE badges only on real savings, *-legend, GST only when
     enabled, phone/address footer when present, "On Consultation"
     never ₹0.
   ───────────────────────────────────────────────────────────── */

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const fmtINR = (v, curr) => `${curr}${Math.round(num(v, 0)).toLocaleString(curr === '₹' ? 'en-IN' : 'en-US')}`;

const priceOrConsult = (v, curr, isLight) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) {
    return { text: 'On Consultation', isConsult: true };
  }
  return { text: fmtINR(n, curr), isConsult: false };
};

const CARD_VIEWS = [
  { id: 'customer', label: 'Client menu' },
  { id: 'lengthRates', label: 'Hair Length Matrix' },
  { id: 'audit', label: 'Margin audit' },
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

function safeTiers(service, salonData, currentPrice) {
  try {
    const t = getServiceLengthTiers(service, null, salonData);
    if (t && num(t.short, 0) > 0 && num(t.medium, 0) > 0) {
      return {
        short: num(t.short, currentPrice),
        medium: num(t.medium, currentPrice),
        long: num(t.long, currentPrice) > 0 ? num(t.long, currentPrice) : currentPrice,
        extraLong: num(t.extraLong, 0) > 0 ? num(t.extraLong, 0) : num(t.long, currentPrice),
      };
    }
  } catch {
    /* fall through to proportional fallback */
  }
  const base = num(currentPrice, 0);
  if (!(base > 0)) return { short: 0, medium: 0, long: 0, extraLong: 0 };
  return {
    short: Math.max(10, Math.round((base * 0.82) / 10) * 10),
    medium: base,
    long: Math.round((base * 1.22) / 10) * 10,
    extraLong: Math.round((base * 1.5) / 10) * 10,
  };
}

export default function MenuCardTab({
  salonData,
  onUpdateServicePrice,
  onApplyAllRecommendedPrices,
  onApplyThinRecommendedPrices,
}) {
  const { salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'lengthRates' | 'audit'
  const [menuGender, setMenuGender] = useState('all'); // 'all' | 'women' | 'men'
  // Print theme is the ONLY driver of the paper preview — app light/dark
  // never leaks inside .ratecard-paper (isolated WYSIWYG).
  const [printTheme, setPrintTheme] = useState('light'); // 'dark' | 'light'
  const [auditViewType, setAuditViewType] = useState('auto'); // 'auto' | 'cards' | 'table'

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

  const lengthVariableServices = useMemo(() => {
    return evaluatedServices.filter((s) => {
      try {
        return isHairVariableService(s);
      } catch {
        return Boolean(s?.hasHairLengthMatrix);
      }
    });
  }, [evaluatedServices]);

  // Gender counts drive filter labels; unisex/all belong to both menus.
  const genderCounts = useMemo(() => {
    let women = 0;
    let men = 0;
    for (const s of evaluatedServices) {
      const g = String(s.gender || '').toLowerCase() || (() => { try { return inferServiceGender(s); } catch { return 'women'; } })();
      if (g === 'all' || g === 'unisex') { women += 1; men += 1; }
      else if (g === 'men') men += 1;
      else women += 1;
    }
    return { all: evaluatedServices.length, women, men };
  }, [evaluatedServices]);

  const customerServices = useMemo(() => {
    if (menuGender === 'all') return evaluatedServices;
    return evaluatedServices.filter((s) => {
      let g = String(s.gender || '').toLowerCase();
      if (!g) {
        try { g = inferServiceGender(s); } catch { g = 'women'; }
      }
      if (g === 'all' || g === 'unisex') return true;
      return g === menuGender;
    });
  }, [evaluatedServices, menuGender]);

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

  const menuStats = useMemo(() => {
    const priced = customerServices.map((s) => num(s.currentMenuPrice, 0)).filter((p) => p > 0);
    return {
      total: customerServices.length,
      categories: categoryNames.length,
      from: priced.length ? Math.min(...priced) : 0,
      hasLength: customerServices.some((s) => {
        try { return Boolean(s?.eco?.hasHairLengthMatrix ?? s?.hasHairLengthMatrix); } catch { return false; }
      }),
    };
  }, [customerServices, categoryNames]);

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
    const safeName = String(salonInfo?.name || 'salon').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 40) || 'salon';
    const now = new Date();
    const dateTag = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const filterTag = `${auditHealth !== 'all' ? auditHealth : 'all'}-${auditCategory !== 'all' ? String(auditCategory).toLowerCase().replace(/[^a-z0-9]+/g, '') : 'all'}`.slice(0, 40);
    link.setAttribute('download', `${safeName}_audit_${dateTag}_${filterTag}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isLight = printTheme === 'light';
  const salonName = salonInfo.name || 'Salon Studio Pro';
  const tagline = salonInfo.tagline?.trim();
  const stylist = salonInfo.stylistName?.trim();
  const phone = String(salonInfo.phone || '').trim();
  const address = String(salonInfo.address || '').trim();
  const todayTag = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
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
                {group} · {genderCounts[group]}
              </button>
            ))}
          </div>
        )}
        {viewMode === 'audit' ? (
          <button type="button" onClick={handleExportCSV} className="action-secondary focus-ring">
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
        <button type="button" onClick={handlePrint} className="action-primary focus-ring">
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
            {/* Cover header */}
            <header className="ratecard-cover print-category-header">
              <p className="ratecard-eyebrow">
                {menuGender === 'women' ? "Women's services" : menuGender === 'men' ? "Men's services" : 'Service menu'}
              </p>
              <h1 className="ratecard-brand">{salonName}</h1>
              <div className="ratecard-rule" aria-hidden="true"><span className="ratecard-diamond" /></div>
              {tagline && <p className="ratecard-tagline">“{tagline}”</p>}
              {stylist && <p className="ratecard-stylist">{stylist}</p>}
              {(phone || address) && (
                <p className="ratecard-contact">
                  {phone && <span className="ratecard-contact-item"><Phone className="w-3 h-3" aria-hidden="true" />{phone}</span>}
                  {address && <span className="ratecard-contact-item"><MapPin className="w-3 h-3" aria-hidden="true" />{address}</span>}
                </p>
              )}
              {/* Hero strip — the one answer: what is this menu, at a glance */}
              <div className="ratecard-hero">
                <span><strong>{menuStats.total}</strong> services</span>
                <span className="ratecard-dot" aria-hidden="true">•</span>
                <span><strong>{menuStats.categories}</strong> categories</span>
                <span className="ratecard-dot" aria-hidden="true">•</span>
                <span>{menuStats.from > 0 ? (<>from <strong>{fmtINR(menuStats.from, curr)}</strong></>) : 'Priced on consultation'}</span>
                <span className="ratecard-dot" aria-hidden="true">•</span>
                <span>Updated {todayTag}</span>
              </div>
            </header>

            {/* Category jump nav — screen only */}
            {categoryNames.length > 1 && (
              <nav className="ratecard-jump no-print" aria-label="Jump to menu section">
                {categoryNames.map((c, index) => (
                  <a key={c} href={`#rc-cat-${index}`} className="ratecard-jump-link">
                    {c}
                  </a>
                ))}
              </nav>
            )}

            {/* Gender empty state — e.g. no men's services on file yet */}
            {customerServices.length === 0 && (
              <div className="ratecard-empty print-service-item" role="status">
                <Sparkles className="w-6 h-6 ratecard-empty-icon" aria-hidden="true" />
                <p className="ratecard-empty-title">
                  {menuGender === 'men' && genderCounts.men === 0
                    ? "No men’s services yet"
                    : 'No services in this view'}
                </p>
                <p className="ratecard-empty-sub">
                  {menuGender === 'men' && genderCounts.men === 0
                    ? 'View the full menu or add a service for men.'
                    : 'Try a different clientele filter to view the complete salon catalogue.'}
                </p>
                <button type="button" onClick={() => setMenuGender('all')} className="ratecard-empty-btn no-print">
                  View full menu · {genderCounts.all} services
                </button>
              </div>
            )}

            {/* Grouped menu — numbered sections, dotted leaders, tabular prices.
                Combos live inline inside their categories with SAVE badges;
                no top showcase, so the menu opens directly on rituals. */}
            {customerServices.length > 0 && (
              <div className="ratecard-columns print-menu-columns">
                {Object.entries(groupedCategories).map(([category, items], ci) => (
                  <section key={category} id={`rc-cat-${ci}`} className="ratecard-section" aria-label={category}>
                    <div className="ratecard-cat-head print-category-header">
                      <span className="ratecard-cat-index">{String(ci + 1).padStart(2, '0')}</span>
                      <h3 className="ratecard-cat-name">{category}</h3>
                      <span className="ratecard-cat-count">{items.length}</span>
                      <span className="ratecard-cat-rule" aria-hidden="true" />
                    </div>
                    <ul className="ratecard-items">
                      {items.map((service) => {
                        const d = getDiscount(service, services);
                        const cur = num(service.currentMenuPrice, 0);
                        const price = priceOrConsult(cur, curr);
                        const tiers = service?.eco?.hasHairLengthMatrix || service?.hasHairLengthMatrix
                          ? safeTiers(service, salonData, cur)
                          : null;
                        const showTiers = tiers && cur > 0 && tiers.medium > 0;
                        return (
                          <li key={service.id} className="ratecard-item print-service-item print-border-light">
                            <div className="ratecard-item-row">
                              <div className="ratecard-item-main">
                                <p className="ratecard-item-name">
                                  {service.name}
                                  {(service?.eco?.hasHairLengthMatrix || service?.hasHairLengthMatrix) && cur > 0 && (
                                    <sup className="ratecard-star" title="Price varies with hair length — see guide below">*</sup>
                                  )}
                                  {service.isCombo && (
                                    <span className="ratecard-badge ratecard-badge--combo">Combo</span>
                                  )}
                                  {d && (
                                    <span className="ratecard-badge ratecard-badge--save">
                                      <Tag className="w-2.5 h-2.5" aria-hidden="true" /> SAVE {fmtINR(d.amt, curr)} · {d.pct}% OFF
                                    </span>
                                  )}
                                </p>
                                {service.description && <p className="ratecard-item-desc">{service.description}</p>}
                                {showTiers && (
                                  <p className="ratecard-item-tiers">
                                    <Ruler className="w-3 h-3" aria-hidden="true" />
                                    Short {fmtINR(tiers.short, curr)} · Medium {fmtINR(tiers.medium, curr)} · Long {fmtINR(tiers.long, curr)} · XL {fmtINR(tiers.extraLong, curr)}
                                  </p>
                                )}
                              </div>
                              <span className="ratecard-leader" aria-hidden="true" />
                              <div className="ratecard-item-price">
                                {price.isConsult ? (
                                  <span className="ratecard-consult">On Consultation</span>
                                ) : d ? (
                                  <>
                                    <s className="ratecard-was">{fmtINR(d.reg, curr)}</s>
                                    <strong className="ratecard-now">{fmtINR(cur, curr)}{(service?.eco?.hasHairLengthMatrix || service?.hasHairLengthMatrix) ? '*' : ''}</strong>
                                  </>
                                ) : (
                                  <strong className="ratecard-now">{fmtINR(cur, curr)}{(service?.eco?.hasHairLengthMatrix || service?.hasHairLengthMatrix) ? '*' : ''}</strong>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}

            {/* Length legend — plain English, always when *-pricing exists */}
            {menuStats.hasLength && customerServices.length > 0 && (
              <aside className="ratecard-legend print-service-item" aria-label="Hair length pricing guide">
                <p className="ratecard-legend-title"><Ruler className="w-3.5 h-3.5" aria-hidden="true" /> * Hair-length pricing — simple guide</p>
                <p className="ratecard-legend-body">
                  Short (chin / bob) · <strong>Medium (shoulder — base rate)</strong> · Long (mid-back) · Extra-long (waist).
                  Very thick or dense hair adds ~15% for extra product. Your stylist confirms the exact quote before billing — no surprises.
                </p>
              </aside>
            )}

            {/* Footer — contact, GST, terms */}
            <footer className="ratecard-footer print-service-item print-border-light">
              {tagline && <p className="ratecard-footer-line">{tagline}</p>}
              <div className="ratecard-footer-meta">
                <span className="ratecard-footer-terms">Terms &amp; conditions apply</span>
                <span className="ratecard-footer-note">
                  {gstLine ? `${gstLine} • ` : ''}Rates vary with hair length &amp; volume.
                </span>
              </div>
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
            <header className="ratecard-cover print-category-header">
              <p className="ratecard-eyebrow">Hair Length Rate Card</p>
              <h1 className="ratecard-brand ratecard-brand--sm">{salonName}</h1>
              <div className="ratecard-rule" aria-hidden="true"><span className="ratecard-diamond" /></div>
              <p className="ratecard-tagline">Prices adjust with hair length &amp; density • Consult your stylist for the exact quote</p>
            </header>

            {lengthVariableServices.length === 0 ? (
              <div className="ratecard-empty print-service-item" role="status">
                <Ruler className="w-6 h-6 ratecard-empty-icon" aria-hidden="true" />
                <p className="ratecard-empty-title">No length-based services yet</p>
                <p className="ratecard-empty-sub">Mark treatments, colour, spa or straightening services as “varies by hair length” and they will appear here with Short / Medium / Long / Extra-long pricing.</p>
              </div>
            ) : (
              <div className="ratecard-matrix-wrap">
                <div className="ratecard-matrix-scroll">
                  <table className="ratecard-matrix">
                    <thead>
                      <tr>
                        <th scope="col" className="ratecard-matrix-service">Service</th>
                        <th scope="col">Short</th>
                        <th scope="col" className="ratecard-matrix-base">Medium · base</th>
                        <th scope="col">Long</th>
                        <th scope="col">Extra Long</th>
                        <th scope="col" className="ratecard-matrix-right">Thick Hair</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lengthVariableServices.map((s) => {
                        let shortPrice = 0; let medPrice = 0; let longPrice = 0; let xlPrice = 0; let thickPrice = 0;
                        try {
                          const shortEco = calculateLengthAdjustedPricing(s, 'short', salonData, 'normal');
                          const medEco = calculateLengthAdjustedPricing(s, 'medium', salonData, 'normal');
                          const longEco = calculateLengthAdjustedPricing(s, 'long', salonData, 'normal');
                          const xlEco = calculateLengthAdjustedPricing(s, 'extraLong', salonData, 'normal');
                          const thickEco = calculateLengthAdjustedPricing(s, 'medium', salonData, 'thick');
                          shortPrice = num(shortEco?.tierMenuPrice, 0) || num(shortEco?.recommendedPrice, 0);
                          medPrice = num(medEco?.tierMenuPrice, 0) || num(medEco?.recommendedPrice, 0);
                          longPrice = num(longEco?.tierMenuPrice, 0) || num(longEco?.recommendedPrice, 0);
                          xlPrice = num(xlEco?.tierMenuPrice, 0) || num(xlEco?.recommendedPrice, 0);
                          thickPrice = num(thickEco?.tierMenuPrice, 0) || num(thickEco?.recommendedPrice, 0);
                        } catch {
                          const fb = safeTiers(s, salonData, num(s.currentMenuPrice, 0));
                          shortPrice = fb.short; medPrice = fb.medium; longPrice = fb.long; xlPrice = fb.extraLong;
                          thickPrice = medPrice > 0 ? Math.round((medPrice * 1.15) / 10) * 10 : 0;
                        }
                        if (!(medPrice > 0)) {
                          const fb = safeTiers(s, salonData, num(s.currentMenuPrice, 0));
                          shortPrice = shortPrice || fb.short; medPrice = medPrice || fb.medium;
                          longPrice = longPrice || fb.long; xlPrice = xlPrice || fb.extraLong;
                          thickPrice = thickPrice || (medPrice > 0 ? Math.round((medPrice * 1.15) / 10) * 10 : 0);
                        }
                        const cell = (v) => (v > 0 ? fmtINR(v, curr) : '—');
                        return (
                          <tr key={s.id}>
                            <td className="ratecard-matrix-service">
                              <div className="ratecard-matrix-name">{s.name}</div>
                              <div className="ratecard-matrix-sub">{num(s.durationMinutes, 0)} min • {s.category || 'General'}</div>
                            </td>
                            <td>{cell(shortPrice)}</td>
                            <td className="ratecard-matrix-base">{cell(medPrice)}</td>
                            <td>{cell(longPrice)}</td>
                            <td>{cell(xlPrice)}</td>
                            <td className="ratecard-matrix-right">{cell(thickPrice)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <aside className="ratecard-legend print-service-item">
                  <p className="ratecard-legend-title"><Info className="w-3.5 h-3.5" aria-hidden="true" /> Please consult your stylist before billing</p>
                  <p className="ratecard-legend-body">Final price depends on measured length, density and extra product used. Medium length is the base rate{stylist ? ` · ${stylist}` : ''}.</p>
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
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-widest bg-[var(--brand-soft)] text-[var(--brand-text)] border border-[var(--brand-line)]">
                    Owner only
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">
                  Review costs and profit across {evaluatedServices.length} services before changing prices.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAuditHelp((v) => !v)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-text)] hover:underline transition min-h-[28px]"
                  aria-expanded={showAuditHelp}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showAuditHelp ? 'Hide guide' : 'How to read these figures'}
                </button>
              </div>
            </div>

            <div className="segments no-print">
              <button
                type="button"
                aria-pressed={auditViewType !== 'table'}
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
                ? `Loss of ${curr}${Math.round(auditSummary.totalLossPerBooking).toLocaleString('en-IN')} if each is booked once`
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
              <dd>{curr}{Math.round(auditSummary.recoverablePerBooking).toLocaleString('en-IN')}</dd>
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
                  className="pro-input w-full pl-9 pr-9 py-2.5 text-sm placeholder:text-[var(--text-muted)] min-h-[48px] sm:min-h-[44px]"
                />
                {auditSearch && (
                  <button
                    type="button"
                    onClick={() => setAuditSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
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
                  className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition min-h-[44px] inline-flex items-center gap-1.5 ${
                    auditHealth === f.key
                      ? f.key === 'loss'
                        ? 'pro-badge-danger'
                        : f.key === 'low-margin'
                        ? 'pro-badge-warning'
                        : f.key === 'healthy'
                        ? 'pro-badge-success'
                        : 'bg-[var(--brand)] text-[var(--text-on-brand)] border-[var(--brand)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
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
              <span className="ml-auto text-[11px] whitespace-nowrap pl-2 text-[var(--text-muted)]">
                Displaying {filteredAuditServices.length} of {evaluatedServices.length} services
              </span>
            </div>
          </div>

          {filteredAuditServices.length === 0 ? (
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
              {(auditViewType === 'cards' || auditViewType === 'auto') && (
                <div className={`${auditViewType === 'auto' ? 'md:hidden' : ''} p-3.5 sm:p-4 space-y-3`}>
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
                          className={`optimize-card-render p-4 rounded-2xl border transition shadow-md flex flex-col justify-between ${
                            isLoss ? 'pro-accent-danger bg-[var(--bg-surface-2)]' : isLow ? 'pro-accent-warning bg-[var(--bg-surface-2)]' : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider border bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]">
                                  {service.category}
                                </span>
                                <h4 className="font-semibold text-[15px] leading-snug mt-1.5 break-words text-[var(--text-primary)]" title={service.name}>
                                  {service.name}
                                </h4>
                                <div className="flex items-center gap-1.5 text-[11px] mt-1 text-[var(--text-secondary)]">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{service.durationMinutes} mins chair duration</span>
                                </div>
                              </div>
                              <div className="shrink-0 pt-0.5">
                                {isLoss ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black flex items-center gap-1 pro-badge-danger"><AlertOctagon className="w-3.5 h-3.5" /> Below Cost</span>
                                ) : isLow ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black flex items-center gap-1 pro-badge-warning"><AlertCircle className="w-3.5 h-3.5" /> Narrow Margin</span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black flex items-center gap-1 pro-badge-success"><CheckCircle2 className="w-3.5 h-3.5" /> Healthy Margin</span>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5 my-3 p-2 rounded-xl border text-[11px] bg-[var(--bg-canvas)] border-[var(--border-subtle)]">
                              {[
                                { label: 'Chemicals', value: num(service.eco?.productCost, 0), tip: 'Direct chemical recipes and disposable consumables' },
                                { label: 'Stylist Labor', value: num(service.eco?.laborCost, 0), tip: 'Stylist labor compensation for hands-on styling duration' },
                                { label: 'Chair Overhead', value: num(service.eco?.overheadCost, 0), tip: 'Facility rent, electricity, air conditioning & upkeep allocation' },
                              ].map((c) => (
                                <div key={c.label} className="text-center p-1.5 rounded-lg bg-[var(--bg-surface-2)]" title={c.tip}>
                                  <span className="text-[10px] block font-semibold text-[var(--text-secondary)]">{c.label}</span>
                                  <span className="font-semibold font-mono text-[var(--text-primary)]">{curr}{c.value.toFixed(0)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="pt-2.5 border-t space-y-1.5 text-[13px] border-[var(--border-subtle)]">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-[var(--text-secondary)]" title="Minimum base cost to salon — pricing below this level causes immediate losses">Base Cost Floor</span>
                              <span className="font-black font-mono text-[var(--text-primary)]">{curr}{num(service.eco?.baseCost, 0).toFixed(0)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-[var(--text-secondary)]">Current Menu Price</span>
                              <span className="font-black font-mono text-[var(--text-primary)]">{curr}{num(service.currentMenuPrice, 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-semibold text-[var(--brand-text)]" title="Mathematically verified TDABC price covering costs, commissions and target profit">Target Safe Price</span>
                              <span className="font-black text-[var(--brand-text)] font-mono">{curr}{num(service.eco?.recommendedPrice, 0).toLocaleString('en-IN')}</span>
                            </div>
                            {needsFix && gap > 0 && (
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                Realign by <strong className="font-mono text-[var(--text-primary)]">+{curr}{Math.round(gap).toLocaleString('en-IN')}</strong> to eliminate operational deficit.
                              </p>
                            )}
                            <div className={`flex justify-between items-center pt-2 border-t border-[var(--border-subtle)] font-semibold ${num(service.eco?.currentNetProfit, 0) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                              <span className="text-xs">{num(service.eco?.currentNetProfit, 0) >= 0 ? 'Retained Net Margin' : 'Net Out-of-Pocket Loss'}</span>
                              <span className="font-mono text-sm">
                                {num(service.eco?.currentNetProfit, 0) >= 0 ? `+${curr}${num(service.eco?.currentNetProfit, 0).toFixed(0)}` : `-${curr}${Math.abs(num(service.eco?.currentNetProfit, 0)).toFixed(0)}`}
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
                                title={`Set ${service.name} to its Target Safe Price of ${curr}${service.eco.recommendedPrice}`}
                              >
                                Set to Safe Price {curr}{num(service.eco?.recommendedPrice, 0).toLocaleString('en-IN')}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {(auditViewType === 'table' || auditViewType === 'auto') && (
                <div className={`${auditViewType === 'auto' ? 'hidden md:block' : ''}`}>
                  <div className="overflow-x-auto touch-scroll mobile-table-scroll">
                    <table className="w-full text-left text-[13px]">
                      <thead className="border-b bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] text-[11px] font-semibold">
                        <tr>
                          <th className="py-3 px-4 font-semibold min-w-[220px] sm:sticky sm:left-0 bg-[var(--bg-canvas)] z-20">
                            Service Details
                            <span className="block text-[10px] font-normal text-[var(--text-muted)]">Name • category • chair duration</span>
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right" title="Base Cost: Direct chemical formulas + stylist labor + facility overhead share">
                            Base Cost Floor
                            <span className="block text-[10px] font-normal text-[var(--text-muted)]">creams + labor + facility</span>
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right" title="Published price currently billed to clients">Current Menu Price</th>
                          <th className="py-3 px-3 whitespace-nowrap text-right text-[var(--brand-text)]" title="Mathematically verified price covering full costs and profit targets">
                            Target Safe Price
                            <span className="block text-[10px] font-normal text-[var(--text-muted)]">covers cost + target margin</span>
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap text-right min-w-[150px]" title="Net profit remaining per client booking after all expenses">
                            Retained Net Profit
                            <span className="block text-[10px] font-normal text-[var(--text-muted)]">amount + margin %</span>
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap" title="Below Cost = immediate loss. Narrow Margin = thin buffer. Healthy = on target.">Margin Status</th>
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
                              <td className="py-3 px-4 sm:sticky sm:left-0 bg-[var(--bg-surface-1)] z-10 min-w-[220px]">
                                <div className="font-semibold text-[13px] leading-snug break-words text-[var(--text-primary)]">{service.name}</div>
                                <div className="text-[11px] mt-0.5 text-[var(--text-muted)]">{service.category} • {service.durationMinutes}m chair duration</div>
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="font-semibold font-mono text-[var(--text-primary)]">{curr}{num(service.eco?.baseCost, 0).toFixed(0)}</div>
                                <div className="text-[10px] font-mono text-[var(--text-muted)]" title={`Chemicals ${curr}${num(service.eco?.productCost, 0).toFixed(0)} + Stylist labor ${curr}${num(service.eco?.laborCost, 0).toFixed(0)} + Facility overhead ${curr}${num(service.eco?.overheadCost, 0).toFixed(0)}`}>
                                  {curr}{num(service.eco?.productCost, 0).toFixed(0)} + {curr}{num(service.eco?.laborCost, 0).toFixed(0)} + {curr}{num(service.eco?.overheadCost, 0).toFixed(0)}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap font-semibold font-mono text-[var(--text-primary)]">{curr}{num(service.currentMenuPrice, 0).toLocaleString('en-IN')}</td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="font-semibold text-[var(--brand-text)] font-mono">{curr}{num(service.eco?.recommendedPrice, 0).toLocaleString('en-IN')}</div>
                                {num(service.eco?.priceDifference, 0) > 0 ? (
                                  <div className="text-[10px] font-mono text-[var(--text-secondary)]">+{curr}{Math.round(num(service.eco?.priceDifference, 0)).toLocaleString('en-IN')} needed</div>
                                ) : (
                                  <div className="text-[10px] text-[var(--success)]">On Target ✓</div>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap min-w-[150px]">
                                <div className={`font-semibold font-mono ${num(service.eco?.currentNetProfit, 0) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                                  {num(service.eco?.currentNetProfit, 0) >= 0 ? `+${curr}${num(service.eco?.currentNetProfit, 0).toFixed(0)}` : `-${curr}${Math.abs(num(service.eco?.currentNetProfit, 0)).toFixed(0)}`}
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
                                    title={`Set to Target Safe Price ${curr}${service.eco.recommendedPrice}`}
                                  >
                                    Use {curr}{num(service.eco?.recommendedPrice, 0).toLocaleString('en-IN')}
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
                    Displaying {filteredAuditServices.length} of {evaluatedServices.length} services • Sorted by highest cash deficit first • Export Audit CSV produces a complete unrounded financial spreadsheet.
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
