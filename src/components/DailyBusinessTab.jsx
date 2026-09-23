import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Printer,
  Copy,
  Check,
  Users,
  CalendarDays,
  Package,
  TrendingUp,
  Wallet,
  Clock,
  Phone,
  MessageCircle,
  ChevronRight,
  X,
  UserPlus,
  CalendarCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  getEffectiveTaxRate,
} from '../utils/pricingCalculations';
import {
  toFinite,
  todayKey,
  saleDateKey,
  getSalesList,
  getTodaySales,
  sumSales,
  getLast7DaysSeries,
  getPaymentSplit,
  getStaffLeaderboard,
  getTopServices,
  getClientList,
  getLapsedClients,
  getAppointmentsForDate,
  buildBillText,
  buildWhatsAppLink,
  uniqueBillId,
} from '../utils/salesAnalytics';
import ConfirmDeleteButton from './ConfirmDeleteButton';
import {
  activeMembershipFor,
  findCoupon,
  validateCoupon,
  findGiftCard,
  giftBalance,
  loyaltyEarnedFor,
  maxLoyaltyRedeemRs,
  matchClient,
  activePackagesFor,
  giftExpiryStatus,
  computeBillTax,
  toCSV,
  downloadCSV,
  escapeHtml,
} from '../utils/opsExtended';

/**
 * ArchiveOldBills — downloads records older than 6 months as CSV backup
 * and frees local storage while keeping client directory, notes, and loyalty.
 */
function ArchiveOldBills({ count, sales, cutKey, curr, onArchive }) {
  const [armed, setArmed] = useState(false);
  void curr;
  const handleClick = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3000);
      return;
    }
    setArmed(false);
    const old = sales.filter((s) => saleDateKey(s) < cutKey);
    if (old.length === 0) return;
    const rows = old.map((s) => [saleDateKey(s), s?.timeLabel || '', s?.clientName || '', s?.clientPhone || '', (Array.isArray(s?.items) ? s.items : []).map((i) => `${i?.name} x${i?.qty}`).join(' | '), s?.subtotal ?? '', s?.discountPercent ?? '', s?.couponCode || '', s?.loyaltyRedeemed ?? '', s?.giftCardCode || '', s?.giftAmount ?? '', s?.packageRedeemed ?? '', s?.total ?? '', s?.taxAmount ?? '', s?.profit ?? '', s?.paymentMode || '', s?.staffName || '']);
    const ok = downloadCSV(`bills_archive_before_${cutKey}.csv`, toCSV(rows, ['Date', 'Time', 'Client', 'Phone', 'Items', 'Subtotal', 'Disc%', 'Coupon', 'LoyaltyRs', 'GiftCode', 'GiftRs', 'PackageRs', 'Total', 'Tax', 'Profit', 'Payment', 'Stylist']));
    // Safe sequential execution: archive records only after CSV export succeeds.
    if (ok && onArchive) onArchive(6);
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`px-3 py-2 rounded-lg text-[11px] font-bold min-h-[40px] transition ${armed ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
      title="Export CSV backup and archive sales records older than 6 months from local storage."
    >
      {armed ? `Tap Again to Confirm: Archive ${count} Bills` : `Archive ${count} Older Bills`}
    </button>
  );
}

/**
 * DuplicateMerger — groups clients by phone or exact name, lets staff
 * select the primary profile, and consolidates visits, spend, and points.
 */
function DuplicateMerger({ clients, curr, onMerge }) {
  const [keepSel, setKeepSel] = useState({});
  const groups = useMemo(() => {
    const map = new Map();
    for (const c of Array.isArray(clients) ? clients : []) {
      const raw = String(c?.phone || '').replace(/\D/g, '');
      const digits = raw.length > 10 ? raw.slice(-10) : raw;
      const name = String(c?.name || '').trim().toLowerCase();
      let key = '';
      if (digits.length >= 7) key = `ph:${digits}`;
      else if (name && name !== 'walk-in') key = `nm:${name}`;
      else continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    }
    return [...map.values()].filter((g) => g.length > 1).slice(0, 10);
  }, [clients]);
  if (!onMerge || groups.length === 0) return null;
  return (
    <div className="p-3.5 rounded-xl bg-gold-500/[0.07] border border-gold-500/25 text-xs space-y-2.5">
      <p className="font-bold text-gold-200">{groups.length} potential duplicate client {groups.length === 1 ? 'profile' : 'profiles'} identified. Consolidating records unifies lifetime visit history, loyalty points, and purchase records.</p>
      {groups.map((g) => {
        const key = g.map((c) => c.id).join('|');
        const keepId = keepSel[key] || g[0].id;
        const drops = g.filter((c) => c.id !== keepId);
        return (
          <div key={key} className="bg-[#100e0c] border border-slate-800 rounded-xl p-2.5 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {g.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setKeepSel((p) => ({ ...p, [key]: c.id }))}
                  aria-pressed={keepId === c.id}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border min-h-[36px] ${keepId === c.id ? 'bg-gold-500 text-slate-950 border-gold-400' : 'bg-slate-900 text-slate-300 border-slate-800'}`}
                  title={keepId === c.id ? 'Primary profile to retain' : 'Select as primary profile'}
                >
                  {keepId === c.id ? '✓ ' : ''}{c.name} ({c.visits || 0} visits{typeof curr === 'string' ? ` • ${curr}${Math.round(toFinite(c.totalSpend, 0)).toLocaleString('en-IN')}` : ''})
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onMerge(keepId, drops.map((c) => c.id))}
              className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-[11px] font-black min-h-[40px]"
            >
              Consolidate {drops.length} into Primary Profile
            </button>
          </div>
        );
      })}
    </div>
  );
}

/**
 * DailyBusinessTab — operations layer that pricing alone cannot provide.
 * Sub-tools: Billing (POS-lite) → Sales & Reports → Clients → Appointments → Stock.
 * All money math reuses calculateServiceEconomics baseCost; this file only aggregates bills.
 */
export default function DailyBusinessTab({
  salonData,
  analytics,
  onCreateSale,
  onDeleteSale,
  onSaveClient,
  onDeleteClient,
  onSaveAppointment,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onUpdateProductStock,
  onUpdateSalePayment,
  onArchiveOldSales,
  onMergeClients,
  onUpdateSaleStaff,
}) {
  const { salonInfo = {}, services = [], staff = [], products = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const [activeSub, setActiveSub] = useState('billing');

  // ── Shared derived data ──
  const sales = useMemo(() => getSalesList(salonData), [salonData]);
  const todaySales = useMemo(() => getTodaySales(salonData), [salonData]);
  const todayTotals = useMemo(() => sumSales(todaySales), [todaySales]);
  const weekSeries = useMemo(() => getLast7DaysSeries(salonData), [salonData]);
  const weekTotals = useMemo(() => sumSales(sales.filter((s) => {
    const k = saleDateKey(s);
    return weekSeries.some((w) => w.key === k);
  })), [sales, weekSeries]);
  const paySplit = useMemo(() => getPaymentSplit(todaySales.length > 0 ? todaySales : sales), [todaySales, sales]);
  const leaderboard = useMemo(() => getStaffLeaderboard(sales, staff), [sales, staff]);
  const topServices = useMemo(() => getTopServices(sales, 5), [sales]);
  // Festival-rush cashier: 100-bill days bury the list. Search + today filter.
  const [histSearch, setHistSearch] = useState('');
  const [histTodayOnly, setHistTodayOnly] = useState(false);
  // Accidental double billing: same client + same total within 10 minutes
  // (beyond the double-tap guard, e.g. bill re-created after a void).
  const dupeBillIds = useMemo(() => {
    // Bucketed by client+total first so 20k bills stay instant (no O(n²)).
    const ids = new Set();
    const arr = Array.isArray(sales) ? sales : [];
    const buckets = new Map();
    for (const s of arr) {
      if (!s) continue;
      const nm = String(s.clientName || '').trim().toLowerCase();
      if (!nm || /^walk-in$/i.test(nm)) continue;
      const key = `${nm}|${String(s.clientPhone || '').replace(/\D/g, '')}|${Math.round(toFinite(s.total, 0))}`;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(s);
    }
    for (const group of buckets.values()) {
      if (group.length < 2) continue;
      const times = group.map((s) => {
        try {
          const t = new Date(s.dateISO).getTime();
          return { s, t: Number.isFinite(t) ? t : -1 };
        } catch { return { s, t: -1 }; }
      }).filter((x) => x.t >= 0).sort((a, b) => a.t - b.t);
      for (let i = 1; i < times.length; i++) {
        if (times[i].t - times[i - 1].t <= 10 * 60 * 1000) {
          ids.add(times[i].s.id);
          ids.add(times[i - 1].s.id);
        }
      }
    }
    return ids;
  }, [sales]);
  const filteredHistory = useMemo(() => {
    const q = histSearch.trim().toLowerCase();
    let list = [...sales].reverse();
    if (histTodayOnly) {
      const tk = todayKey();
      list = list.filter((s) => saleDateKey(s) === tk);
    }
    if (q) {
      list = list.filter((s) => {
        const hay = `${s?.billNo || ''} ${s?.clientName || ''} ${s?.clientPhone || ''} ${s?.total ?? ''} ${s?.staffName || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return list.slice(0, 30);
  }, [sales, histSearch, histTodayOnly]);
  const clients = useMemo(() => getClientList(salonData), [salonData]);
  // Churn analyst: a haircut lapses in 30 days, keratin in 120. One fixed
  // window mislabels everyone — the threshold flexes per business reality.
  const [lapseDays, setLapseDays] = useState(30);
  const lapsed = useMemo(() => getLapsedClients(salonData, lapseDays), [salonData, lapseDays]);

  const breakEvenDay = Math.round(Number(analytics?.breakEvenRevenuePerDay) || 0);
  const todayPct = breakEvenDay > 0 ? Math.min(100, Math.round((todayTotals.revenue / breakEvenDay) * 100)) : 0;

  // ── BILLING STATE ──
  // Interrupted mid-bill (phone call, tab switch) used to wipe the cart. The
  // draft survives in localStorage and restores itself — staff never re-type.
  const DRAFT_KEY = 'salon_dailybill_draft_v1';
  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return null;
      return d;
    } catch { return null; }
  };
  const draft = useState(loadDraft)[0];
  const [cart, setCart] = useState(Array.isArray(draft?.cart) ? draft.cart.filter((c) => c && c.serviceId).slice(0, 20) : []);
  const [billSearch, setBillSearch] = useState('');
  const [billClient, setBillClient] = useState(typeof draft?.billClient === 'string' ? draft.billClient : '');
  const [billPhone, setBillPhone] = useState(typeof draft?.billPhone === 'string' ? draft.billPhone : '');
  const [billStaffId, setBillStaffId] = useState(draft?.billStaffId || salonInfo.defaultCostingStaffId || 'blended');
  const [billDiscount, setBillDiscount] = useState(Number(draft?.billDiscount) || 0);
  const [billPayMode, setBillPayMode] = useState(draft?.billPayMode || 'Cash');
  const [couponInput, setCouponInput] = useState(typeof draft?.couponInput === 'string' ? draft.couponInput : '');
  const [giftInput, setGiftInput] = useState(typeof draft?.giftInput === 'string' ? draft.giftInput : '');
  const [loyaltyRs, setLoyaltyRs] = useState(Math.max(0, Math.floor(Number(draft?.loyaltyRs) || 0)));
  const [packageRs, setPackageRs] = useState(Math.max(0, Math.floor(Number(draft?.packageRs) || 0)));
  const [lastBill, setLastBill] = useState(null);
  const [copied, setCopied] = useState(false);
  // Double-tap guard: two fast taps on Save must never create twin bills.
  const [saving, setSaving] = useState(false);
  const [draftRestored] = useState(() => Boolean(draft && Array.isArray(draft.cart) && draft.cart.length > 0));

  // Persist draft on every change; cleared on successful save.
  // Loyalty/package tender intent is persisted too so a refresh never undercharges.
  React.useEffect(() => {
    try {
      if (cart.length === 0 && !billClient && !billPhone) {
        localStorage.removeItem(DRAFT_KEY);
        return;
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ cart: cart.slice(0, 20), billClient, billPhone, billStaffId, billDiscount, billPayMode, couponInput, giftInput, loyaltyRs, packageRs }));
    } catch {}
  }, [cart, billClient, billPhone, billStaffId, billDiscount, billPayMode, couponInput, giftInput, loyaltyRs, packageRs]);

  const clearDraft = () => {
    setCart([]); setBillClient(''); setBillPhone(''); setBillDiscount(0);
    setCouponInput(''); setGiftInput(''); setLoyaltyRs(0); setPackageRs(0);
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
  };

  const cartDetailed = useMemo(() => {
    return cart.map((c) => {
      const svc = services.find((s) => s.id === c.serviceId);
      if (!svc) return null;
      return { ...c, svc, unitPrice: Number(svc.currentMenuPrice) || 0 };
    }).filter(Boolean);
  }, [cart, services]);

  const billSubtotal = useMemo(() => {
    return cartDetailed.reduce((s, c) => s + c.unitPrice * (toFinite(c.qty, 1) || 1), 0);
  }, [cartDetailed]);

  // Sprint 2: member + coupon discounts (best single one wins — protects margin),
  // then loyalty points off, then gift-card tender (tender, not discount).
  const memberDeal = useMemo(() => {
    try {
      return activeMembershipFor(salonData?.clientMemberships, { name: billClient, phone: billPhone });
    } catch { return null; }
  }, [salonData, billClient, billPhone]);

  const couponDeal = useMemo(() => {
    const c = findCoupon(salonData?.coupons, couponInput);
    if (!c) return { ok: couponInput.trim() ? false : null, percent: 0, reason: couponInput.trim() ? 'Promotional code not found.' : '' };
    const v = validateCoupon(c, billSubtotal);
    return { ...v, code: c.code };
  }, [salonData, couponInput, billSubtotal]);

  const matchedBillClient = useMemo(() => {
    try { return matchClient(salonData?.clients, billClient, billPhone); } catch { return null; }
  }, [salonData, billClient, billPhone]);
  const clientPoints = Math.floor(toFinite(matchedBillClient?.points, 0));

  // Membership/package FEE purchases must never be discounted — a 15% member
  // discount on a membership fee leaks prepaid cash. Promos apply to services only.
  const isFeeOnly = cartDetailed.length > 0 && cartDetailed.every((c) => /^(membership|package)-/.test(c.serviceId || ''));

  // Owner cap: staff can slide at most maxManualDiscount (default 40%).
  // Owner-created member/coupon plans bypass it — they were approved already.
  const discountCap = Math.max(0, Math.min(90, toFinite(salonInfo.maxManualDiscount ?? 40, 40)));

  const effDiscount = useMemo(() => {
    if (isFeeOnly) return 0;
    const manual = Math.max(0, Math.min(90, Math.min(Number(billDiscount) || 0, discountCap)));
    const mem = memberDeal ? Math.max(0, Math.min(50, toFinite(memberDeal.discountPercent, 0))) : 0;
    const cpn = couponDeal?.ok ? Math.max(0, Math.min(60, toFinite(couponDeal.percent, 0))) : 0;
    return Math.max(manual, mem, cpn);
  }, [isFeeOnly, billDiscount, discountCap, memberDeal, couponDeal]);

  const afterDisc = useMemo(() => Math.round(billSubtotal * (1 - effDiscount / 100)), [billSubtotal, effDiscount]);

  const maxLoyalty = useMemo(() => (isFeeOnly ? 0 : maxLoyaltyRedeemRs(afterDisc, clientPoints)), [isFeeOnly, afterDisc, clientPoints]);
  const loyaltyUse = isFeeOnly ? 0 : Math.max(0, Math.min(maxLoyalty, Math.floor(toFinite(loyaltyRs, 0))));

  const billTotal = useMemo(() => Math.max(0, afterDisc - loyaltyUse), [afterDisc, loyaltyUse]);

  const giftTender = useMemo(() => {
    const g = findGiftCard(salonData?.giftCards, giftInput);
    if (!g) return { ok: giftInput.trim() ? false : null, amount: 0, reason: giftInput.trim() ? 'No such gift card.' : '' };
    if (giftExpiryStatus(g).expired) return { ok: false, amount: 0, reason: `Card expired ${String(g.expiresISO || '').slice(0, 10)} — cannot be used.` };
    const bal = giftBalance(g);
    if (bal <= 0) return { ok: false, amount: 0, reason: 'Card is fully used.' };
    return { ok: true, amount: Math.min(bal, billTotal), code: g.code, balance: bal };
  }, [salonData, giftInput, billTotal]);

  // Sprint 3: prepaid package balance (client-locked). Top-balance pack first.
  const clientPacks = useMemo(() => {
    try { return activePackagesFor(salonData?.clientPackages, { name: billClient, phone: billPhone }); }
    catch { return []; }
  }, [salonData, billClient, billPhone]);
  const topPack = clientPacks[0] || null;
  // Double-tender guard: gift + package can never exceed the bill (both were capped
  // against the same billTotal). Package is capped by what remains after gift.
  const giftApplied = giftTender?.ok ? giftTender.amount : 0;
  // Bonus-loop guard: a package wallet must never buy another prepaid fee
  // (pay 5000 → 6000 → buy membership → infinite bonus). Services only.
  const maxPackage = topPack && !isFeeOnly ? Math.min(toFinite(topPack.balance, 0), Math.max(0, billTotal - giftApplied)) : 0;
  const packageUse = Math.max(0, Math.min(maxPackage, Math.floor(toFinite(packageRs, 0))));

  const billProfit = useMemo(() => {
    try {
      const d = Math.max(0, Math.min(90, Number(billDiscount) || 0));
      const taxRate = getEffectiveTaxRate(salonInfo);
      const inclusive = salonInfo.taxInclusive !== false;
      let net = billTotal;
      if (taxRate > 0 && inclusive && billTotal > 0) net = billTotal / (1 + taxRate / 100);
      let baseSum = 0;
      let commSum = 0;
      const staffRate = billStaffId === 'blended'
        ? null
        : (staff.find((x) => x.id === billStaffId) || null);
      const commPct = staffRate ? toFinite(staffRate.commissionPercent, 0) : 0;
      for (const c of cartDetailed) {
        const eco = calculateServiceEconomics(c.svc, salonData);
        const qty = toFinite(c.qty, 1) || 1;
        baseSum += toFinite(eco.baseCost, 0) * qty;
        // commission on discounted net, pro-rated by item share
        const share = billSubtotal > 0 ? (c.unitPrice * qty) / billSubtotal : 0;
        commSum += net * share * (toFinite(eco.commissionPercent ?? commPct, 0) / 100);
      }
      void d;
      return Math.round(net - baseSum - commSum);
    } catch {
      return 0;
    }
  }, [cartDetailed, billTotal, billSubtotal, billStaffId, staff, salonData, salonInfo, billDiscount]);

  const addToCart = (serviceId) => {
    setCart((prev) => {
      const found = prev.find((c) => c.serviceId === serviceId);
      if (found) return prev.map((c) => (c.serviceId === serviceId ? { ...c, qty: Math.min(9, (c.qty || 1) + 1) } : c));
      return [...prev, { serviceId, qty: 1 }];
    });
  };

  const billServiceResults = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    const list = q
      ? services.filter((s) => `${s.name} ${s.category}`.toLowerCase().includes(q))
      : services;
    return list.slice(0, 30);
  }, [services, billSearch]);

  // Two-tap arm for Rs.0 / loss bills: first tap warns, second tap confirms.
  const [saveArmed, setSaveArmed] = useState('');
  const handleSaveBill = () => {
    if (cartDetailed.length === 0 || !onCreateSale || saving) return;
    const needsArm = billTotal <= 0 || billProfit < 0;
    const armKey = `${billTotal}|${billProfit}|${cartDetailed.map((c) => `${c.serviceId}x${c.qty}`).join(',')}`;
    if (needsArm && saveArmed !== armKey) {
      setSaveArmed(armKey);
      setTimeout(() => setSaveArmed(''), 4000);
      return;
    }
    setSaveArmed('');
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
    const now = new Date();
    const staffName = billStaffId === 'blended'
      ? 'Team'
      : (staff.find((x) => x.id === billStaffId)?.name || 'Team');
    const sale = {
      id: uniqueBillId(),
      dateISO: now.toISOString(),
      localDate: todayKey(now),
      timeLabel: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      clientName: billClient.trim() || 'Walk-in',
      clientPhone: billPhone.trim(),
      items: cartDetailed.map((c) => ({
        serviceId: c.serviceId,
        name: c.svc.name,
        price: c.unitPrice,
        qty: toFinite(c.qty, 1) || 1,
      })),
      subtotal: Math.round(billSubtotal),
      discountPercent: effDiscount,
      manualDiscount: Math.max(0, Math.min(90, Number(billDiscount) || 0)),
      memberDiscountApplied: memberDeal ? toFinite(memberDeal.discountPercent, 0) : 0,
      couponCode: couponDeal?.ok ? couponDeal.code : '',
      loyaltyRedeemed: loyaltyUse,
      loyaltyEarned: loyaltyEarnedFor(billTotal),
      giftCardCode: giftTender?.ok ? giftTender.code : '',
      giftAmount: giftTender?.ok ? giftTender.amount : 0,
      packageId: topPack && packageUse > 0 ? topPack.id : '',
      packageRedeemed: packageUse,
      total: billTotal,
      taxAmount: computeBillTax(billTotal, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive),
      profit: billProfit,
      paymentMode: (giftTender?.ok && giftTender.amount >= billTotal) || (topPack && packageUse >= billTotal) ? (topPack && packageUse >= billTotal && !(giftTender?.ok && giftTender.amount >= billTotal) ? 'Package' : 'Gift Card') : billPayMode,
      staffId: billStaffId,
      staffName,
    };
    const billNo = onCreateSale(sale) || sale.billNo || '';
    setLastBill({ ...sale, billNo });
    setCart([]);
    setBillClient('');
    setBillPhone('');
    setBillDiscount(0);
    setCouponInput('');
    setGiftInput('');
    setLoyaltyRs(0);
    setPackageRs(0);
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
  };

  const handlePrintBill = (sale) => {
    const s = sale || lastBill;
    if (!s) return;
    try {
      const w = window.open('', '_blank', 'width=420,height=640');
      if (!w) { window.print(); return; }
      try { w.opener = null; } catch {}
      const rows = (Array.isArray(s.items) ? s.items : []).map((it) => {
        const qty = toFinite(it?.qty, 1) || 1;
        return `<tr><td>${escapeHtml(it?.name || 'Service')}</td><td style="text-align:center">${qty}</td><td style="text-align:right">Rs.${Math.round(toFinite(it?.price, 0) * qty)}</td></tr>`;
      }).join('');
      const contact = [salonInfo.phone || '', salonInfo.address || ''].filter(Boolean).join(' • ');
      const tenderRows =
        (toFinite(s.discountPercent, 0) > 0 ? `<div class="r">Discount: ${toFinite(s.discountPercent, 0)}%${s.couponCode ? ` (${escapeHtml(s.couponCode)})` : ''}</div>` : '') +
        (toFinite(s.loyaltyRedeemed, 0) > 0 ? `<div class="r">Loyalty points: −Rs.${Math.round(toFinite(s.loyaltyRedeemed, 0))}</div>` : '') +
        (toFinite(s.giftAmount, 0) > 0 ? `<div class="r">Gift ${escapeHtml(s.giftCardCode || '')}: Rs.${Math.round(toFinite(s.giftAmount, 0))}</div>` : '') +
        (toFinite(s.packageRedeemed, 0) > 0 ? `<div class="r">Package balance: Rs.${Math.round(toFinite(s.packageRedeemed, 0))}</div>` : '') +
        (toFinite(s.taxAmount, 0) > 0 ? `<div class="r">Incl. GST: Rs.${Math.round(toFinite(s.taxAmount, 0))}</div>` : '');
      w.document.write(`<html><head><title>Bill ${escapeHtml(s.billNo || s.id)}</title><style>body{font-family:Arial,sans-serif;padding:18px;color:#111}table{width:100%;border-collapse:collapse;margin:10px 0}td,th{padding:6px 4px;border-bottom:1px dashed #ccc;font-size:13px}.t{text-align:center}.r{text-align:right}.h{font-size:18px;font-weight:800}.s{font-size:12px;color:#555}</style></head><body><div class="t h">${escapeHtml(salonInfo.name || 'Salon')}</div>${contact ? `<div class="t s">${escapeHtml(contact)}</div>` : ''}${salonInfo.gstin ? `<div class="t s">GSTIN: ${escapeHtml(salonInfo.gstin)}</div>` : ''}<div class="t s">${escapeHtml(salonInfo.stylistName || '')} • ${escapeHtml(saleDateKey(s))} ${escapeHtml(s.timeLabel || '')}</div><div class="s">Bill: ${escapeHtml(s.billNo || s.id)}<br>Client: ${escapeHtml(s.clientName || 'Walk-in')}${s.clientPhone ? ` (${escapeHtml(s.clientPhone)})` : ''}<br>Stylist: ${escapeHtml(s.staffName || 'Team')} • ${escapeHtml(s.paymentMode || 'Cash')}</div><table><tr><th style="text-align:left">Item</th><th>Qty</th><th style="text-align:right">Amount</th></tr>${rows}</table><div class="r">Subtotal: Rs.${Math.round(toFinite(s.subtotal, s.total))}</div>${tenderRows}<div class="r" style="font-size:18px;font-weight:800">Total: Rs.${Math.round(toFinite(s.total, 0))}</div><div class="t s" style="margin-top:10px">Thank you! Visit again.</div><script>window.onload=function(){window.print();}</script></body></html>`);
      w.document.close();
    } catch { window.print(); }
  };

  const handleCopyBill = async (sale) => {
    const s = sale || lastBill;
    if (!s) return;
    let ok = false;
    try {
      const text = buildBillText({ salonName: salonInfo.name, sale: s, salonInfo });
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch { ok = false; }
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1400);
  };

  // ── CLIENTS STATE ──
  const [clientSearch, setClientSearch] = useState('');
  const [editingClient, setEditingClient] = useState(null);
  const [editNotes, setEditNotes] = useState('');

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    const sorted = [...clients].sort((a, b) => toFinite(b.totalSpend, 0) - toFinite(a.totalSpend, 0));
    if (!q) return sorted;
    return sorted.filter((c) => `${c.name || ''} ${c.phone || ''}`.toLowerCase().includes(q));
  }, [clients, clientSearch]);

  // ── APPOINTMENTS STATE ──
  const [apptDate, setApptDate] = useState(todayKey());
  const [apptTime, setApptTime] = useState('11:00');
  const [apptName, setApptName] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [apptServiceId, setApptServiceId] = useState(services[0]?.id || '');
  const [apptStaffId, setApptStaffId] = useState('blended');
  const dayAppointments = useMemo(() => getAppointmentsForDate(salonData, apptDate), [salonData, apptDate]);

  // Same stylist + same date + same time + still booked = clash. Salon may
  // overbook on purpose, so warn loudly but let staff confirm by tapping again.
  // The confirm is tied to the exact slot so changing time re-arms the warning.
  const [apptClashOk, setApptClashOk] = useState('');
  const toMins = (t) => {
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return (Number(m[1]) || 0) * 60 + (Number(m[2]) || 0);
  };
  const isPastTimeToday = (() => {
    try {
      if (apptDate !== todayKey() || !apptTime) return false;
      const now = new Date();
      const cur = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      return apptTime <= cur;
    } catch { return false; }
  })();
  const apptClash = useMemo(() => {
    // Overlap-aware: a 60-min facial at 10:00 blocks 10:30 too. Durations come
    // from the menu; unknown services assume 30 mins. "Any stylist" overlaps any
    // booking in the window (either side blended = potential double-book).
    if (!apptDate || !apptTime) return null;
    const start = toMins(apptTime);
    if (start === null) return null;
    const newSvc = services.find((s) => s.id === apptServiceId);
    const end = start + Math.max(5, toFinite(newSvc?.durationMinutes, 30));
    const all = Array.isArray(salonData?.appointments) ? salonData.appointments : [];
    const want = apptStaffId || 'blended';
    return all.find((a) => {
      if (String(a?.dateISO || '').slice(0, 10) !== apptDate) return false;
      const have = a?.staffId || 'blended';
      // Specific vs specific must match; any blended side overlaps (warn, still allow overbook).
      if (want !== 'blended' && have !== 'blended' && want !== have) return false;
      if (a?.status !== 'booked') return false;
      const aStart = toMins(a?.time);
      if (aStart === null) return false;
      const aSvc = services.find((s) => s.id === a?.serviceId);
      const aEnd = aStart + Math.max(5, toFinite(aSvc?.durationMinutes, 30));
      return start < aEnd && aStart < end;
    }) || null;
  }, [salonData, apptDate, apptTime, apptStaffId, apptServiceId, services]);

  const handleAddAppointment = () => {
    if (!apptName.trim() || !onSaveAppointment) return;
    // Past dates and past times today are never valid bookings.
    if (!apptDate || apptDate < todayKey() || isPastTimeToday) return;
    // Random suffix: two bookings in the same ms (double-tap / two phones) must never share an id.
    // Slot key includes service so changing duration (30m -> 120m) re-arms the overbook warning.
    const slotKey = `${apptDate}|${apptTime}|${apptStaffId || 'blended'}|${apptServiceId}`;
    if (apptClash && apptClashOk !== slotKey) { setApptClashOk(slotKey); return; }
    setApptClashOk('');
    const svc = services.find((s) => s.id === apptServiceId);
    onSaveAppointment({
      id: `appt-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      dateISO: apptDate,
      time: apptTime,
      clientName: apptName.trim(),
      phone: apptPhone.trim(),
      serviceId: apptServiceId,
      serviceName: svc?.name || 'Service',
      staffId: apptStaffId,
      status: 'booked',
    });
    setApptName('');
    setApptPhone('');
  };

  const billFromAppointment = (appt) => {
    if (appt?.serviceId) addToCart(appt.serviceId);
    if (appt?.clientName) setBillClient(appt.clientName);
    if (appt?.phone) setBillPhone(appt.phone);
    if (appt?.staffId) setBillStaffId(appt.staffId);
    setActiveSub('billing');
  };

  // ── STOCK STATE ──
  const [stockSearch, setStockSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // all | low | out
  const stockRows = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return products
      .map((p) => {
        const qty = p?.stockQty;
        const tracked = qty !== undefined && qty !== null && qty !== '';
        const num = tracked ? toFinite(qty, 0) : null;
        const reorder = toFinite(p?.reorderLevel, 5);
        const status = !tracked ? 'untracked' : num <= 0 ? 'out' : num <= reorder ? 'low' : 'ok';
        return { p, tracked, num, reorder, status };
      })
      .filter((r) => {
        if (q && !`${r.p.name} ${r.p.brand} ${r.p.category}`.toLowerCase().includes(q)) return false;
        if (stockFilter === 'low' && !(r.status === 'low' || r.status === 'out')) return false;
        if (stockFilter === 'out' && r.status !== 'out') return false;
        return true;
      });
  }, [products, stockSearch, stockFilter]);
  const lowStockCount = useMemo(() => products.filter((p) => {
    if (p?.stockQty === undefined || p?.stockQty === null || p?.stockQty === '') return false;
    return toFinite(p.stockQty, 0) <= toFinite(p?.reorderLevel, 5);
  }).length, [products]);

  const subTabs = [
    { id: 'billing', label: 'New Client Bill', short: 'Bill', icon: Receipt },
    { id: 'sales', label: 'Sales & Reports', short: 'Reports', icon: TrendingUp, badge: todaySales.length > 0 ? `${todaySales.length} today` : null },
    { id: 'clients', label: 'Client CRM', short: 'Clients', icon: Users, badge: lapsed.length > 0 ? `${lapsed.length} lapsed` : null },
    { id: 'appointments', label: 'Appointments', short: 'Book', icon: CalendarDays, badge: dayAppointments.filter((a) => a.status === 'booked').length > 0 ? `${dayAppointments.filter((a) => a.status === 'booked').length} booked` : null },
    { id: 'stock', label: 'Dispensary Stock', short: 'Stock', icon: Package, badge: lowStockCount > 0 ? `${lowStockCount} low` : null },
  ];

  const maxWeek = Math.max(1, ...weekSeries.map((w) => w.revenue));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">Daily Business &amp; Register Operations</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Point-of-sale checkout, cash collections, client directory, appointment scheduling, and dispensary stock levels.</p>
            <p className="text-[11px] text-slate-500 mt-1">Multi-Device Protocol: Process bills sequentially and confirm <span className="text-emerald-300 font-semibold">Synced ✓</span> on the status indicator before generating bills on secondary devices to prevent counter overwrite.</p>
          </div>
        </div>
        {/* Today strip — hero answer: today's profit kept */}
        <p className="h-kicker"><span className="h-kicker__index">01</span> Today's Register Performance<span className="h-kicker__count">{todayTotals.bills} bills finalized</span></p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4">
          <div className="pro-panel p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Realized Collections</p>
            {(() => {
              const pend = todaySales.filter((s) => String(s?.paymentMode || '').toLowerCase() === 'pending').reduce((s, b) => s + Math.max(0, toFinite(b?.total, 0)), 0);
              const collected = Math.max(0, todayTotals.revenue - pend);
              return (
                <>
                  <p className="text-xl font-black text-white font-mono mt-0.5">{curr}{Math.round(collected).toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-slate-400">{todayTotals.bills} bills • avg {curr}{todayTotals.bills > 0 ? Math.round(todayTotals.revenue / todayTotals.bills).toLocaleString('en-IN') : 0}{pend > 0 ? ` • ${curr}${Math.round(pend).toLocaleString('en-IN')} outstanding receivables` : ''}</p>
                </>
              );
            })()}
          </div>
          <div className="pro-panel anchor-card p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Retained Net Profit Today</p>
            <p className={`kpi-hero-sm mt-0.5 ${todayTotals.profit < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{todayTotals.profit < 0 ? `-${curr}${Math.abs(Math.round(todayTotals.profit)).toLocaleString('en-IN')}` : `${curr}${Math.round(todayTotals.profit).toLocaleString('en-IN')}`}</p>
            <p className="text-[11px] text-slate-400">Net earnings after direct products, stylist labor &amp; station overhead</p>
          </div>
          <div className="pro-panel p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daily Break-Even Trajectory</p>
            <p className="text-xl font-black text-white font-mono tabular-nums mt-0.5">{breakEvenDay > 0 ? `${curr}${Math.round(todayTotals.revenue).toLocaleString('en-IN')} / ${curr}${Math.round(breakEvenDay).toLocaleString('en-IN')}` : '—'}</p>
            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden mt-2">
              <div className={`h-full rounded-full ${todayPct >= 100 ? 'bg-emerald-400' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, todayPct)}%` }} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">{todayPct}% of daily break-even target achieved</p>
          </div>
          <div className="pro-panel p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Operational Attention Items</p>
            <p className="text-xl font-black text-white font-mono mt-0.5">{lapsed.length + lowStockCount}</p>
            <p className="text-[11px] text-slate-400">{lapsed.length} lapsed clients • {lowStockCount} inventory items low</p>
          </div>
        </div>
        {/* Sub-tool tabs */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4 pt-4 border-t border-white/[0.06]">
          {subTabs.map((t) => {
            const Icon = t.icon;
            const active = activeSub === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSub(t.id)}
                aria-pressed={active}
                className={`px-2 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1 min-h-[52px] sm:min-h-[44px] border ${active ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800 hover:text-white'}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.short}</span>
                {t.badge && <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black ${active ? 'bg-slate-950/15' : 'bg-white/[0.07] text-slate-300'}`}>{t.badge}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── BILLING ── */}
      {activeSub === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Receipt className="w-4 h-4 text-gold-300" /> 1. Select Menu Services</h3>
              {(cart.length > 0 || billClient || billPhone) && (
                <button type="button" onClick={clearDraft} className="text-[11px] font-bold text-slate-400 hover:text-white min-h-[36px] px-2">Clear Current Bill</button>
              )}
            </div>
            {draftRestored && cart.length > 0 && (
              <p className="text-[11px] text-emerald-300 font-semibold bg-emerald-500/[0.07] border border-emerald-500/30 rounded-xl px-3 py-2">Active Draft Restored: Your previously interrupted checkout has been recovered. Click "Clear Current Bill" if the client departed without checkout.</p>
            )}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={billSearch} onChange={(e) => setBillSearch(e.target.value)} placeholder="Search services by name or category (e.g. Haircut, Facial, Keratin)…" className="pro-input w-full pl-9 pr-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {billServiceResults.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#100e0c] border border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-400">{s.category} • {s.durationMinutes} mins duration</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-white text-sm">{curr}{s.currentMenuPrice}</span>
                    <button type="button" onClick={() => addToCart(s.id)} className="p-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition min-h-[36px] min-w-[36px] flex items-center justify-center" title={`Add ${s.name} to bill`} aria-label={`Add ${s.name} to bill`}>
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {billServiceResults.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No matching services found in catalog. Try searching with alternative terms.</p>}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Users className="w-4 h-4 text-gold-300" /> 2. Client, Stylist Assignment &amp; Payment</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input value={billClient} onChange={(e) => setBillClient(e.target.value)} placeholder="Client Name (or Walk-in)" aria-label="Client name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
              <input value={billPhone} onChange={(e) => setBillPhone(e.target.value)} placeholder="10-Digit Mobile (for WhatsApp Receipt)" inputMode="tel" aria-label="Client phone" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            {billPhone.trim() !== '' && billPhone.replace(/\D/g, '').length < 10 && (
              <p className="text-[11px] text-amber-300 font-semibold">Mobile number has fewer than 10 digits — instant WhatsApp receipt delivery may fail. Bill will still save normally.</p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <select value={billStaffId} onChange={(e) => setBillStaffId(e.target.value)} className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Stylist for this bill">
                <option value="blended">Salon Team (Blended Stylist Allocation)</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={billPayMode} onChange={(e) => setBillPayMode(e.target.value)} className="pro-input px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Payment mode">
                {['Cash', 'UPI', 'Card', 'Pending'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span className="font-bold">Discretionary Bill Discount</span>
                <span className="font-black text-amber-300 font-mono">{Math.min(Number(billDiscount) || 0, discountCap)}% OFF{discountCap < 40 ? ` (salon policy cap: ${discountCap}%)` : ''}</span>
              </div>
              <input type="range" min="0" max={discountCap} step="5" value={Math.min(Number(billDiscount) || 0, discountCap)} onChange={(e) => setBillDiscount(Number(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500" aria-label={`Discretionary discount, maximum ${discountCap} percent`} />
              {memberDeal && <p className="text-[11px] text-emerald-300 font-bold mt-1.5">Active Membership Tier: {memberDeal.discountPercent}% ({memberDeal.name}) auto-applied. Single highest discount rule enforced — discounts never stack.</p>}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Coupon Code (e.g. WELCOME10)" className="pro-input w-full px-3 py-2.5 text-xs font-mono min-h-[44px]" aria-label="Coupon code" />
                {couponInput.trim() && <p className={`text-[11px] mt-1 font-semibold ${couponDeal?.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{couponDeal?.ok ? `${couponDeal.code}: ${couponDeal.percent}% discount applied` : couponDeal?.reason}</p>}
              </div>
              <div>
                <input value={giftInput} onChange={(e) => setGiftInput(e.target.value.toUpperCase())} placeholder="Gift Card Voucher Code" className="pro-input w-full px-3 py-2.5 text-xs font-mono min-h-[44px]" aria-label="Gift card code" />
                {giftInput.trim() && <p className={`text-[11px] mt-1 font-semibold ${giftTender?.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{giftTender?.ok ? `Gift tender covers ${curr}${giftTender.amount} (remaining balance ${curr}${giftTender.balance})` : giftTender?.reason}</p>}
              </div>
            </div>

            {clientPoints > 0 && (
              <div className="bg-amber-500/[0.07] border border-amber-500/30 rounded-xl p-3 text-xs">
                <div className="flex justify-between text-slate-300 mb-1.5">
                  <span className="font-bold">{matchedBillClient?.name} has {clientPoints} available loyalty points (value: {curr}{clientPoints})</span>
                  <span className="font-mono font-black text-amber-300">−{curr}{loyaltyUse}</span>
                </div>
                {maxLoyalty > 0 ? (
                  <>
                    <input type="range" min="0" max={maxLoyalty} step="1" value={loyaltyUse} onChange={(e) => setLoyaltyRs(Number(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500" aria-label="Loyalty points to redeem" />
                    <p className="text-[11px] text-slate-400 mt-1">Redeem up to {curr}{maxLoyalty} (maximum 20% of net bill). Earns +{loyaltyEarnedFor(billTotal)} points on this visit.</p>
                  </>
                ) : (
                  <p className="text-[11px] text-slate-400">Loyalty redemption unlocked on bills above minimum threshold (up to 20% of bill). This visit earns +{loyaltyEarnedFor(billTotal)} points.</p>
                )}
              </div>
            )}

            <div className="rounded-xl p-2 space-y-1" style={{ backgroundColor: 'var(--surface-canvas-hex)', border: '1px solid var(--border-subtle)' }}>
              {cartDetailed.length === 0 && <p className="text-xs text-neutral-500 px-4 py-3">No services added to current bill. Select services from the menu on the left.</p>}
              {cartDetailed.map((c) => (
                <div key={c.serviceId} className="flex items-center justify-between gap-2 text-xs px-4 py-3 rounded-lg hover:bg-white/[0.03] transition-colors duration-150">
                  <span className="text-neutral-200 truncate flex-1">{c.svc.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => setCart((p) => p.map((x) => x.serviceId === c.serviceId ? { ...x, qty: Math.max(1, (x.qty || 1) - 1) } : x))} className="w-7 h-7 rounded-lg text-neutral-300 hover:text-white hover:bg-white/5 transition-colors duration-150 font-bold" style={{ border: '1px solid var(--border-subtle)' }}>−</button>
                    <span className="font-mono tabular-nums font-bold text-white w-5 text-center">{c.qty}</span>
                    <button type="button" onClick={() => setCart((p) => p.map((x) => x.serviceId === c.serviceId ? { ...x, qty: Math.min(9, (x.qty || 1) + 1) } : x))} className="w-7 h-7 rounded-lg text-neutral-300 hover:text-white hover:bg-white/5 transition-colors duration-150 font-bold" style={{ border: '1px solid var(--border-subtle)' }}>+</button>
                    <span className="font-mono tabular-nums text-neutral-200 w-16 text-right">{curr}{c.unitPrice * (c.qty || 1)}</span>
                    <button type="button" onClick={() => setCart((p) => p.filter((x) => x.serviceId !== c.serviceId))} className="p-1.5 text-neutral-500 hover:text-rose-300 transition-colors duration-150" aria-label={`Remove ${c.svc.name}`}><X className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
              {cartDetailed.length > 0 && (
                <div className="pt-2 mt-1 border-t border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400"><span>Gross Subtotal</span><span className="font-mono text-white">{curr}{Math.round(billSubtotal).toLocaleString('en-IN')}</span></div>
                  {effDiscount > 0 && <div className="flex justify-between text-amber-300"><span>Promotional Discount ({effDiscount}%{memberDeal && effDiscount === toFinite(memberDeal.discountPercent, 0) ? ' member tier' : couponDeal?.ok && effDiscount === toFinite(couponDeal.percent, 0) ? ` ${couponDeal.code}` : ''})</span><span className="font-mono">−{curr}{Math.round(billSubtotal - afterDisc).toLocaleString('en-IN')}</span></div>}
                  {loyaltyUse > 0 && <div className="flex justify-between text-amber-300"><span>Loyalty Points Redeemed</span><span className="font-mono">−{curr}{loyaltyUse}</span></div>}
                  {giftTender?.ok && <div className="flex justify-between text-emerald-300"><span>Gift Card Tender ({giftTender.code})</span><span className="font-mono">{curr}{giftTender.amount}{giftTender.amount < billTotal ? ` • remainder ${curr}${billTotal - giftTender.amount} via ${billPayMode}` : ' • fully settled'}</span></div>}
                  {topPack && maxPackage > 0 && (
                    <div className="bg-gold-500/[0.07] border border-gold-500/25 rounded-xl p-3">
                      <div className="flex justify-between text-xs text-slate-200 mb-1.5">
                        <span className="font-bold">{topPack.name}: {curr}{Math.round(toFinite(topPack.balance, 0)).toLocaleString('en-IN')} prepaid balance</span>
                        <span className="font-mono font-black text-gold-200">−{curr}{packageUse}</span>
                      </div>
                      <input type="range" min="0" max={maxPackage} step="1" value={packageUse} onChange={(e) => setPackageRs(Number(e.target.value))} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-gold-500" aria-label="Package balance to use" />
                    </div>
                  )}
                  {packageUse > 0 && <div className="flex justify-between text-gold-200"><span>Prepaid Package Tender ({topPack?.name})</span><span className="font-mono">{curr}{packageUse}</span></div>}
                  <div className="flex justify-between items-center text-base font-black text-white"><span>Final Payable Total</span><span className="font-mono tabular-nums">{curr}{Math.round(billTotal).toLocaleString('en-IN')}</span></div>
                  <div className={`flex justify-between font-bold ${billProfit < 0 ? 'text-rose-300' : 'text-emerald-300'}`}><span>{billProfit < 0 ? 'Projected Operational Loss on Bill' : 'Projected Retained Net Profit'}</span><span className="font-mono tabular-nums">{billProfit < 0 ? `-${curr}${Math.abs(Math.round(billProfit)).toLocaleString('en-IN')}` : `+${curr}${Math.round(billProfit).toLocaleString('en-IN')}`}</span></div>
                </div>
              )}
            </div>

            {isFeeOnly && <p className="text-[11px] text-slate-400 bg-slate-950/60 border border-slate-800 rounded-xl p-2.5">Membership and prepaid package purchases are capital transactions excluded from promotional discounting. Package wallet balances cannot tender prepaid fee purchases. Loyalty points continue to accrue on settlement.</p>}
            {cartDetailed.length > 0 && billSubtotal <= 0 && (
              <p className="text-[11px] text-rose-200 font-bold bg-rose-500/[0.08] border border-rose-500/40 rounded-xl p-2.5">This bill totals {curr}0 — complimentary service delivery. Save only if you intend to authorize a zero-charge booking.</p>
            )}

            {(billTotal <= 0 || billProfit < 0) && cartDetailed.length > 0 && (
              <p role="alert" className="text-[11px] font-bold bg-rose-500/[0.08] border border-rose-500/40 rounded-xl p-2.5 text-rose-200">
                {billTotal <= 0
                  ? `This bill totals ${curr}0 — tap Save again only if you authorize complimentary service delivery.`
                  : `This booking results in an unrecovered loss of ${curr}${Math.abs(billProfit)} — tap Save again to confirm authorization.`}
              </p>
            )}
            <button type="button" onClick={handleSaveBill} disabled={cartDetailed.length === 0 || saving} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-sm transition min-h-[48px] flex items-center justify-center gap-2">
              <Check className="w-4 h-4" /> {saving ? 'Bill Finalized & Saved ✓' : ((billTotal <= 0 || billProfit < 0) && cartDetailed.length > 0 ? `Tap Again to Confirm Authorization — ${curr}${Math.round(billTotal).toLocaleString('en-IN')}` : `Save & Finalize Bill — ${curr}${Math.round(billTotal).toLocaleString('en-IN')}`)}
            </button>

            {lastBill && (
              <div className="bg-emerald-500/[0.07] border border-emerald-500/30 rounded-xl p-3.5 text-xs space-y-2">
                <p className="font-bold text-emerald-200">Bill successfully finalized: #{lastBill.billNo || lastBill.id} • {curr}{lastBill.total} ({lastBill.paymentMode})</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => handlePrintBill(lastBill)} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-1.5 min-h-[40px]"><Printer className="w-3.5 h-3.5" /> Print Receipt</button>
                  <a href={buildWhatsAppLink(lastBill.clientPhone, buildBillText({ salonName: salonInfo.name, sale: lastBill }))} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 min-h-[40px]"><MessageCircle className="w-3.5 h-3.5" /> Send WhatsApp Receipt</a>
                  <button type="button" onClick={() => handleCopyBill(lastBill)} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-1.5 min-h-[40px]">{copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied to Clipboard' : 'Copy Text'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SALES & REPORTS ── */}
      {activeSub === 'sales' && (
        <div className="space-y-5">
          <div className="surface-card rounded-2xl p-5">
            <h3 className="text-sm font-extrabold text-white">7-Day Realized Revenue Trend</h3>
            <p className="text-[11px] text-slate-400">Audited cash and digital collections realized at the register. 7-day gross volume: {curr}{Math.round(weekTotals.revenue).toLocaleString('en-IN')} • Retained salon profit: {curr}{Math.round(weekTotals.profit).toLocaleString('en-IN')}.</p>
            <div className="flex items-end gap-2 mt-4 h-32">
              {weekSeries.map((w) => (
                <div key={w.key} className="flex-1 flex flex-col items-center gap-1.5 min-w-0" title={`${w.dateLabel}: ${curr}${w.revenue} • ${w.bills} bills`}>
                  <span className="text-[10px] font-mono font-bold text-slate-300">{w.revenue > 0 ? `${Math.round(w.revenue / 1000)}k` : ''}</span>
                  <div className="w-full rounded-lg bg-slate-800 overflow-hidden flex flex-col justify-end" style={{ height: '100%' }}>
                    <div className={`w-full rounded-lg ${w.key === todayKey() ? 'bg-emerald-400' : 'bg-gold-500/70'}`} style={{ height: `${Math.max(4, (w.revenue / maxWeek) * 100)}%` }} />
                  </div>
                  <span className={`text-[10px] font-bold ${w.key === todayKey() ? 'text-emerald-300' : 'text-slate-400'}`}>{w.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="surface-card rounded-2xl p-5">
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Payment Tender Breakdown</h4>
              <div className="space-y-2 mt-3">
                {paySplit.length === 0 && <p className="text-xs text-slate-500">No transactions recorded yet — generate your first bill in Point of Sale.</p>}
                {paySplit.map((p) => (
                  <div key={p.mode} className="flex justify-between text-xs"><span className="text-slate-300 font-semibold">{p.mode}</span><span className="font-mono font-bold text-white">{curr}{Math.round(p.total).toLocaleString('en-IN')}</span></div>
                ))}
              </div>
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mt-5">Top Revenue Generating Services</h4>
              <div className="space-y-2 mt-3">
                {topServices.length === 0 && <p className="text-xs text-slate-500">Top-performing service volume will populate as bills are finalized.</p>}
                {topServices.map((t) => (
                  <div key={t.name} className="flex justify-between text-xs"><span className="text-slate-300 truncate mr-2">{t.name} ×{t.qty}</span><span className="font-mono font-bold text-white shrink-0">{curr}{Math.round(t.revenue).toLocaleString('en-IN')}</span></div>
                ))}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Stylist Revenue Leaderboard</h4>
              <div className="space-y-2 mt-3">
                {leaderboard.length === 0 && <p className="text-xs text-slate-500">Assign stylists during checkout to track individual productivity and sales volume.</p>}
                {leaderboard.map((r, i) => (
                  <div key={r.staffId} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                    <span className="font-bold text-white truncate">#{i + 1} {r.name}</span>
                    <span className="font-mono text-slate-300 shrink-0">{r.bills} bills • {curr}{Math.round(r.revenue).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Transaction Ledger</h4>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setHistTodayOnly((v) => !v)} aria-pressed={histTodayOnly} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border min-h-[36px] ${histTodayOnly ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800'}`} title="Filter to show only today's transactions">Today Only</button>
                  {(() => {
                    const cut = new Date();
                    cut.setMonth(cut.getMonth() - 6);
                    const cutKey = todayKey(cut);
                    const oldCount = sales.filter((s) => saleDateKey(s) < cutKey).length;
                    if (oldCount === 0 || !onArchiveOldSales) return null;
                    return <ArchiveOldBills count={oldCount} sales={sales} cutKey={cutKey} curr={curr} onArchive={onArchiveOldSales} />;
                  })()}
                </div>
              </div>
              <div className="relative mt-3">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={histSearch} onChange={(e) => setHistSearch(e.target.value)} placeholder="Search ledger by client, phone, bill number, or amount…" className="pro-input w-full pl-9 pr-3 py-2 text-xs min-h-[40px]" aria-label="Search transaction ledger" />
              </div>
              <div className="space-y-2 mt-3 max-h-80 overflow-y-auto pr-1">
                {filteredHistory.map((s) => (
                  <div key={s.id} className="px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-2 hover:bg-white/[0.03] transition-colors duration-150" style={{ backgroundColor: 'var(--surface-canvas-hex)', border: '1px solid var(--border-subtle)' }}>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white truncate tabular-nums">
                        {s.clientName} • {curr}{Math.round(toFinite(s.total, 0)).toLocaleString('en-IN')}
                        {dupeBillIds.has(s.id) && <span className="ml-1.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 align-middle">2× Verification</span>}
                      </p>
                      <p className="text-[11px] text-neutral-400 flex items-center gap-1 flex-wrap">
                        <span>{s.billNo || s.id} • {saleDateKey(s)} {s.timeLabel || ''} • {s.paymentMode} •</span>
                        {onUpdateSaleStaff ? (
                          <select
                            value={s.staffId || 'blended'}
                            onChange={(e) => onUpdateSaleStaff(s.id, e.target.value)}
                            className="bg-slate-900 border border-slate-700 rounded-lg pl-1 pr-0.5 py-0.5 text-[11px] font-bold text-slate-200 min-h-[32px] max-w-[110px]"
                            aria-label={`Stylist for bill ${s.billNo || s.id}`}
                            title="Reassign stylist — stylist commission recalculates with this transaction"
                          >
                            <option value="blended">Team</option>
                            {staff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                          </select>
                        ) : (
                          <span>{s.staffName}</span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {String(s?.paymentMode || '').toLowerCase() === 'pending' && onUpdateSalePayment && (
                        <>
                          <button type="button" onClick={() => onUpdateSalePayment(s.id, 'Cash')} className="px-2 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[10px] font-black min-h-[40px]" title="Record payment settled via cash">Cash ✓</button>
                          <button type="button" onClick={() => onUpdateSalePayment(s.id, 'UPI')} className="px-2 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[10px] font-black min-h-[40px]" title="Record payment settled via UPI">UPI ✓</button>
                        </>
                      )}
                      <button type="button" onClick={() => handlePrintBill(s)} className="p-2 rounded-lg bg-transparent text-neutral-400 hover:text-white hover:bg-white/5 transition-colors duration-150 min-h-[40px] min-w-[40px] flex items-center justify-center" style={{ border: '1px solid var(--border-subtle)' }} title="Print tax invoice receipt" aria-label={`Print ${s.id}`}><Printer className="w-3.5 h-3.5" /></button>
                      {onDeleteSale && <ConfirmDeleteButton onConfirm={() => onDeleteSale(s.id)} title="Void and delete transaction (reverts inventory and wallet balances)" ariaLabel={`Delete bill ${s.id}`} small />}
                    </div>
                  </div>
                ))}
                {sales.length === 0 && <p className="text-xs text-slate-500">No transaction records in current ledger.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CLIENTS ── */}
      {activeSub === 'clients' && (
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={clientSearch} onChange={(e) => setClientSearch(e.target.value)} placeholder="Search client directory by name or 10-digit mobile number…" className="pro-input w-full pl-9 pr-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-slate-400">{clients.length} registered clients • {lapsed.length} inactive</span>
              <select value={lapseDays} onChange={(e) => setLapseDays(Number(e.target.value))} className="pro-input pl-2 pr-1 py-1.5 text-[11px] font-bold min-h-[36px]" aria-label="Lapsed threshold in days" title="Clients with no visit exceeding this threshold are flagged as lapsed">
                {[30, 60, 90].map((d) => <option key={d} value={d}>{d}+ days since last visit</option>)}
              </select>
            </div>
          </div>
          {lapsed.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span><strong>{lapsed.length} clients</strong> have not visited the salon in the last {lapseDays}+ days. Reactivate lapsed clients with a tailored win-back offer via WhatsApp — acquiring new clients costs 5× more.</span>
            </div>
          )}
          <DuplicateMerger clients={clients} curr={curr} onMerge={onMergeClients} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredClients.map((c) => (
              <div key={c.id} className="p-3.5 rounded-xl bg-[#100e0c] border border-slate-800">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white text-sm truncate">{c.name}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5"><Phone className="w-3 h-3" /> {c.phone || 'No phone recorded'} • {c.visits || 0} visits • Last visit: {c.lastVisitISO ? c.lastVisitISO.slice(0, 10) : '—'}</p>
                  </div>
                  <span className="font-mono font-black text-emerald-300 text-sm shrink-0">{curr}{Math.round(toFinite(c.totalSpend, 0)).toLocaleString('en-IN')}</span>
                </div>
                {editingClient === c.id ? (
                  <div className="mt-2.5 space-y-2">
                    <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={2} placeholder="Client preferences, scalp conditions, hair color formulation records (e.g., Majirel 5.3 + 20 Vol, sensitive scalp)…" className="pro-input w-full px-3 py-2 text-xs min-h-[56px]" />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { onSaveClient && onSaveClient({ ...c, notes: editNotes }); setEditingClient(null); }} className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-bold min-h-[40px]">Save Notes</button>
                      <button type="button" onClick={() => setEditingClient(null)} className="px-3 py-2 rounded-lg bg-slate-800 text-white text-xs font-bold min-h-[40px]">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {c.notes && <p className="text-[11px] text-slate-300 mt-2 bg-slate-900/70 border border-slate-800 rounded-lg p-2">{c.notes}</p>}
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <button type="button" onClick={() => { setEditingClient(c.id); setEditNotes(c.notes || ''); }} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px]">Service Notes</button>
                      <a href={buildWhatsAppLink(c.phone, `Hi ${c.name}! We miss you at ${salonInfo.name || 'our salon'}. Your last visit was ${c.lastVisitISO ? c.lastVisitISO.slice(0, 10) : 'a while ago'} — come back this week for a complimentary deep-conditioning ritual with any service. Reply to reserve your slot!`)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 min-h-[36px]"><MessageCircle className="w-3 h-3" /> Win-Back Invite</a>
                      <button type="button" onClick={() => { setBillClient(c.name || ''); setBillPhone(c.phone || ''); setActiveSub('billing'); }} className="px-3 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-[11px] font-bold min-h-[36px]">New Bill</button>
                      {onDeleteClient && <ConfirmDeleteButton onConfirm={() => onDeleteClient(c.id)} title="Delete client record permanently" ariaLabel={`Delete ${c.name}`} small />}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          {filteredClients.length === 0 && (
            <div className="text-center py-8">
              <UserPlus className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-white mt-2">No clients found</p>
              <p className="text-xs text-slate-400">Client profiles are automatically generated and linked with mobile numbers each time a bill is finalized.</p>
            </div>
          )}
        </div>
      )}

      {/* ── APPOINTMENTS ── */}
      {activeSub === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><CalendarCheck className="w-4 h-4 text-gold-300" /> Schedule Client Appointment</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input type="date" value={apptDate} min={todayKey()} onChange={(e) => setApptDate(e.target.value)} className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Appointment date" />
              <input type="time" value={apptTime} onChange={(e) => setApptTime(e.target.value)} className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Appointment time" />
            </div>
            {apptDate && apptDate < todayKey() && (
              <p role="alert" className="text-[11px] text-rose-300 font-semibold">Past dates cannot be scheduled — select today or an upcoming date.</p>
            )}
            {apptDate === todayKey() && isPastTimeToday && (
              <p role="alert" className="text-[11px] text-rose-300 font-semibold">The selected time slot has already elapsed today — select a future time slot.</p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <input value={apptName} onChange={(e) => setApptName(e.target.value)} placeholder="Client Name" aria-label="Client name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
              <input value={apptPhone} onChange={(e) => setApptPhone(e.target.value)} placeholder="10-Digit Mobile" inputMode="tel" aria-label="Client phone" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            {apptPhone.trim() && apptPhone.replace(/\D/g, '').length < 10 && (
              <p className="text-[11px] text-amber-300 font-semibold">Mobile number has fewer than 10 digits — visit tracking and loyalty points may fragment into separate profiles.</p>
            )}
            <select value={apptServiceId} onChange={(e) => setApptServiceId(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Service">
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {curr}{s.currentMenuPrice}</option>)}
            </select>
            <select value={apptStaffId} onChange={(e) => setApptStaffId(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Stylist">
              <option value="blended">Any Available Stylist</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {apptClash && apptClashOk !== `${apptDate}|${apptTime}|${apptStaffId || 'blended'}|${apptServiceId}` && (
              <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/40 text-xs text-amber-200">
                <strong>{apptClash.clientName}</strong> is already scheduled with this stylist at {apptTime} ({apptClash.serviceName}). Tap Book again to authorize double-booking, or select another available time slot.
              </div>
            )}
            <button type="button" onClick={handleAddAppointment} disabled={!apptName.trim() || (apptDate && apptDate < todayKey()) || isPastTimeToday} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-sm min-h-[48px]">{apptClash && apptClashOk !== `${apptDate}|${apptTime}|${apptStaffId || 'blended'}|${apptServiceId}` ? `Authorize Double-Booking • ${apptTime}` : `Schedule Appointment for ${apptDate} • ${apptTime}`}</button>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Pro Tip: Send a WhatsApp reminder 24 hours prior to appointment to reduce no-shows by up to 70%.</p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">Scheduled Bookings for {apptDate}</h3>
              <span className="text-[11px] text-slate-400">{dayAppointments.length} total scheduled</span>
            </div>
            {(() => {
              const c = { booked: 0, done: 0, 'no-show': 0, cancelled: 0 };
              for (const a of dayAppointments) c[a?.status] = (c[a?.status] || 0) + 1;
              return (
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold" aria-label="Booking status breakdown for selected date">
                  <span className="px-2 py-1 rounded-full bg-gold-500/12 text-gold-200 border border-gold-500/30">{c.booked} Waiting</span>
                  <span className="px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">{c.done} Completed</span>
                  <span className="px-2 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/40">{c['no-show']} No-Show</span>
                  <span className="px-2 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">{c.cancelled} Cancelled</span>
                </div>
              );
            })()}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {dayAppointments.map((a) => (
                <div key={a.id} className={`p-3 rounded-xl border text-xs ${a.status === 'cancelled' ? 'bg-slate-950/40 border-slate-800 opacity-60' : a.status === 'done' ? 'bg-emerald-500/[0.06] border-emerald-500/30' : 'bg-[#100e0c] border-slate-800'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-white">{a.time} • {a.clientName}</p>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${a.status === 'done' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : a.status === 'cancelled' ? 'bg-slate-800 text-slate-400 border-slate-700' : a.status === 'no-show' ? 'bg-rose-500/15 text-rose-300 border-rose-500/40' : 'bg-gold-500/12 text-gold-200 border-gold-500/30'}`}>{a.status === 'booked' ? 'Waiting' : a.status === 'done' ? 'Completed' : a.status === 'no-show' ? 'No-Show' : 'Cancelled'}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{a.serviceName}{a.phone ? ` • ${a.phone}` : ''}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {a.status === 'booked' && (
                      <>
                        <button type="button" onClick={() => billFromAppointment(a)} className="px-2.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-[11px] font-black min-h-[36px]">Convert to Bill <ChevronRight className="w-3 h-3 inline" /></button>
                        <button type="button" onClick={() => onUpdateAppointmentStatus && onUpdateAppointmentStatus(a.id, 'done')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold min-h-[36px]">Mark Done</button>
                        <button type="button" onClick={() => onUpdateAppointmentStatus && onUpdateAppointmentStatus(a.id, 'no-show')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold min-h-[36px]">No-Show</button>
                        <button type="button" onClick={() => onUpdateAppointmentStatus && onUpdateAppointmentStatus(a.id, 'cancelled')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold min-h-[36px]">Cancel</button>
                        {a.phone && <a href={buildWhatsAppLink(a.phone, `Hi ${a.clientName}! Confirming your ${a.serviceName} appointment on ${a.dateISO} at ${a.time} at ${salonInfo.name || 'our salon'}. Please reply YES to confirm your arrival.`)} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] inline-flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Send Reminder</a>}
                      </>
                    )}
                    {onDeleteAppointment && <ConfirmDeleteButton onConfirm={() => onDeleteAppointment(a.id)} title="Delete appointment booking permanently" ariaLabel="Delete booking" small />}
                  </div>
                </div>
              ))}
              {dayAppointments.length === 0 && <p className="text-xs text-slate-500 text-center py-6">No client appointments scheduled for this date. Book an appointment using the form on the left.</p>}
            </div>
          </div>
        </div>
      )}

      {/* ── STOCK ── */}
      {activeSub === 'stock' && (
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={stockSearch} onChange={(e) => setStockSearch(e.target.value)} placeholder="Search dispensary products by chemical formula, brand, or category…" className="pro-input w-full pl-9 pr-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <div className="flex gap-1.5">
              {[['all', 'All Products'], ['low', `Low Stock (${lowStockCount})`], ['out', 'Out of Stock']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setStockFilter(k)} aria-pressed={stockFilter === k} className={`px-3 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] ${stockFilter === k ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800'}`}>{label}</button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-slate-400">Maintain accurate backbar dispensary inventory so technical chemical and texture services are never interrupted. When quantity falls to or below the reorder threshold, an inventory reorder alert is triggered.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {stockRows.slice(0, 60).map(({ p, tracked, num, reorder, status }) => (
              <div key={p.id} className={`p-3 rounded-xl border ${status === 'out' ? 'bg-rose-950/20 border-rose-500/40' : status === 'low' ? 'bg-amber-950/20 border-amber-500/40' : 'bg-[#100e0c] border-slate-800'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{p.name}</p>
                    <p className="text-[11px] text-slate-400">{p.brand} • {p.packSize}{p.unit} • {curr}{p.packCost}/pack</p>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${status === 'out' ? 'bg-rose-500/15 text-rose-300 border-rose-500/40' : status === 'low' ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : status === 'untracked' ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'}`}>
                    {status === 'untracked' ? 'Untracked' : status === 'out' ? 'Out of Stock' : status === 'low' ? 'Reorder Needed' : 'In Stock'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2.5">
                  <label className="text-[11px] text-slate-400 font-semibold">In Stock</label>
                  <input type="number" min="0" step="any" value={tracked ? num : ''} placeholder="—" onChange={(e) => {
                    if (!onUpdateProductStock) return;
                    if (e.target.value === '') { onUpdateProductStock(p.id, { stockQty: undefined }); return; }
                    const n = Number(e.target.value);
                    onUpdateProductStock(p.id, { stockQty: Number.isFinite(n) ? Math.max(0, n) : 0 });
                  }} className="pro-input w-20 px-2 py-1.5 text-xs font-mono min-h-[36px]" aria-label={`Stock quantity for ${p.name}`} />
                  <span className="text-[11px] text-slate-500">{p.unit}</span>
                  <label className="text-[11px] text-slate-400 font-semibold ml-2">Reorder Level</label>
                  <input type="number" min="0" step="any" value={reorder} onChange={(e) => {
                    if (!onUpdateProductStock) return;
                    const n = Number(e.target.value);
                    onUpdateProductStock(p.id, { reorderLevel: Number.isFinite(n) ? Math.max(0, n) : 0 });
                  }} className="pro-input w-16 px-2 py-1.5 text-xs font-mono min-h-[36px]" aria-label={`Reorder level for ${p.name}`} />
                </div>
              </div>
            ))}
          </div>
          {stockRows.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No dispensary products match your search query.</p>}
        </div>
      )}
    </div>
  );
}
