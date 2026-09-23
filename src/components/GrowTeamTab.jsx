import React, { useState, useMemo } from 'react';
import {
  Crown,
  Gift,
  Ticket,
  Users,
  Truck,
  CalendarCheck,
  Share2,
  Plus,
  Copy,
  Check,
  Printer,
  MessageCircle,
  Download,
  Search,
  Wallet,
  BellRing,
  FileBarChart,
} from 'lucide-react';
import { todayKey, sumSales, getSalesList, buildWhatsAppLink, getLapsedClients, getAppointmentsForDate, saleDateKey, uniqueBillId } from '../utils/salesAnalytics';
import ConfirmDeleteButton from './ConfirmDeleteButton';
import { getEffectiveTaxRate } from '../utils/pricingCalculations';
import {
  toNum,
  makeCode,
  giftCode,
  membershipEndsISO,
  giftBalance,
  attendanceSummary,
  commissionDueFor,
  salaryForMonth,
  purchasesForDate,
  purchasesTotal,
  toCSV,
  downloadCSV,
  escapeHtml,
  LOYALTY,
  activePackagesFor,
  packageOutstanding,
  monthSales,
  monthPurchases,
  gstEstimateFor,
  giftExpiryISO,
  giftExpiryStatus,
  pendingTotalFor,
  computeBillTax,
} from '../utils/opsExtended';

/**
 * GrowTeamTab — Sprint 2+3 hub: Memberships, Gift Cards, Coupons & Loyalty,
 * Prepaid Packages, Team Duty & Payouts, Stock Orders, Day Close & Share,
 * Monthly P&L + Follow-ups.
 * Plain-English, Simple-mode safe. Never touches TDABC formulas.
 */
export default function GrowTeamTab({
  salonData,
  analytics,
  onCreateSale,
  onSaveMembershipPlan,
  onDeleteMembershipPlan,
  onAssignMembership,
  onDeleteClientMembership,
  onIssueGiftCard,
  onDeleteGiftCard,
  onSaveCoupon,
  onDeleteCoupon,
  onMarkAttendance,
  onSavePurchase,
  onDeletePurchase,
  onSavePackagePlan,
  onDeletePackagePlan,
  onSellPackage,
  onDeleteClientPackage,
  onUpdateSalePayment,
}) {
  const { salonInfo = {}, staff = [], products = [], clients = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const membershipPlans = Array.isArray(salonData?.membershipPlans) ? salonData.membershipPlans : [];
  const clientMemberships = Array.isArray(salonData?.clientMemberships) ? salonData.clientMemberships : [];
  const giftCards = Array.isArray(salonData?.giftCards) ? salonData.giftCards : [];
  const coupons = Array.isArray(salonData?.coupons) ? salonData.coupons : [];
  const attendance = Array.isArray(salonData?.attendance) ? salonData.attendance : [];
  const purchases = Array.isArray(salonData?.purchases) ? salonData.purchases : [];
  const packagePlans = Array.isArray(salonData?.packagePlans) ? salonData.packagePlans : [];
  const clientPackages = Array.isArray(salonData?.clientPackages) ? salonData.clientPackages : [];
  const sales = useMemo(() => getSalesList(salonData), [salonData]);

  const [sub, setSub] = useState('members');
  const [copied, setCopied] = useState('');
  const copyText = async (key, text) => {
    let ok = false;
    try { if (navigator?.clipboard?.writeText) { await navigator.clipboard.writeText(text); ok = true; } } catch { ok = false; }
    if (!ok) return;
    setCopied(key);
    setTimeout(() => setCopied(''), 1400);
  };

  // ── MEMBERS state ──
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState(999);
  const [planDisc, setPlanDisc] = useState(10);
  const [planDays, setPlanDays] = useState(90);
  const [sellPlanId, setSellPlanId] = useState(membershipPlans[0]?.id || '');
  const [sellName, setSellName] = useState('');
  const [sellPhone, setSellPhone] = useState('');
  const [sellPayMode, setSellPayMode] = useState('UPI');
  const activeCount = useMemo(() => clientMemberships.filter((m) => (m?.status || 'active') === 'active').length, [clientMemberships]);

  const handleAddPlan = () => {
    if (!planName.trim() || !onSaveMembershipPlan) return;
    onSaveMembershipPlan({ id: makeCode('mem'), name: planName.trim(), price: Math.max(0, toNum(planPrice, 0)), discountPercent: Math.max(0, Math.min(50, toNum(planDisc, 0))), validityDays: Math.max(7, toNum(planDays, 90)), description: '' });
    setPlanName('');
  };

  const handleSellMembership = () => {
    const plan = membershipPlans.find((p) => p.id === sellPlanId) || membershipPlans[0];
    if (!plan || !sellName.trim()) return;
    const now = new Date();
    const endsISO = membershipEndsISO(now.toISOString(), plan.validityDays);
    if (onAssignMembership) onAssignMembership({ id: makeCode('cm'), clientName: sellName.trim(), phone: sellPhone.trim(), membershipId: plan.id, name: plan.name, discountPercent: plan.discountPercent, startsISO: now.toISOString(), endsISO, amountPaid: toNum(plan.price, 0), status: 'active' });
    if (onCreateSale) {
      onCreateSale({ id: uniqueBillId(), dateISO: now.toISOString(), localDate: todayKey(now), timeLabel: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), clientName: sellName.trim(), clientPhone: sellPhone.trim(), items: [{ serviceId: `membership-${plan.id}`, name: `Membership: ${plan.name} (${plan.discountPercent}% off, ${plan.validityDays} days)`, price: toNum(plan.price, 0), qty: 1 }], subtotal: Math.round(toNum(plan.price, 0)), discountPercent: 0, total: Math.round(toNum(plan.price, 0)), taxAmount: computeBillTax(Math.round(toNum(plan.price, 0)), getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive), profit: Math.round(toNum(plan.price, 0)), paymentMode: sellPayMode, staffId: 'blended', staffName: 'Team' });
    }
    setSellName(''); setSellPhone('');
  };

  // ── GIFT state ──
  const [giftAmt, setGiftAmt] = useState(1000);
  const [giftTo, setGiftTo] = useState('');
  const [giftPhone, setGiftPhone] = useState('');
  const [giftSearch, setGiftSearch] = useState('');
  const [giftFilter, setGiftFilter] = useState('active'); // active | all | dead
  const giftOutstanding = useMemo(() => giftCards.filter((g) => giftBalance(g) > 0).reduce((s, g) => s + giftBalance(g), 0), [giftCards]);
  const giftIsDead = (g) => giftBalance(g) <= 0 || giftExpiryStatus(g).expired;
  const filteredGifts = useMemo(() => {
    const q = giftSearch.trim().toLowerCase();
    let list = [...giftCards].reverse();
    if (giftFilter === 'active') list = list.filter((g) => !giftIsDead(g));
    if (giftFilter === 'dead') list = list.filter((g) => giftIsDead(g));
    if (q) list = list.filter((g) => `${g.code} ${g.issuedTo} ${g.phone}`.toLowerCase().includes(q));
    return list.slice(0, 30);
  }, [giftCards, giftSearch, giftFilter]);

  const handleIssueGift = () => {
    if (toNum(giftAmt, 0) <= 0 || !onIssueGiftCard) return;
    const code = giftCode(giftCards);
    onIssueGiftCard({ id: makeCode('gc'), code, amount: Math.round(toNum(giftAmt, 0)), balance: Math.round(toNum(giftAmt, 0)), issuedTo: giftTo.trim() || 'Gift buyer', phone: giftPhone.trim(), issuedISO: new Date().toISOString(), expiresISO: giftExpiryISO(new Date(), 365), status: 'active' });
    setGiftTo(''); setGiftPhone('');
  };

  // ── COUPON state ──
  const [cpnCode, setCpnCode] = useState('');
  const [cpnPct, setCpnPct] = useState(10);
  const [cpnMin, setCpnMin] = useState(500);
  const [cpnExp, setCpnExp] = useState('');
  const [couponError, setCouponError] = useState('');
  const handleAddCoupon = () => {
    if (!cpnCode.trim() || !onSaveCoupon) return;
    const code = cpnCode.trim().toUpperCase();
    // Duplicate codes misattribute revenue (first match wins) — reject loudly.
    if ((coupons || []).some((k) => String(k?.code || '').toUpperCase() === code)) {
      setCouponError(`Code ${code} already exists — pick a different code.`);
      return;
    }
    setCouponError('');
    onSaveCoupon({ id: makeCode('cpn'), code, percent: Math.max(1, Math.min(60, toNum(cpnPct, 10))), minBill: Math.max(0, toNum(cpnMin, 0)), active: true, description: '', ...(cpnExp ? { expiresISO: cpnExp } : {}) });
    setCpnCode(''); setCpnExp('');
  };

  // ── ATTENDANCE state ──
  const [attDate, setAttDate] = useState(todayKey());
  const [attMonth, setAttMonth] = useState(new Date().toISOString().slice(0, 7));
  const summary = useMemo(() => attendanceSummary(attendance, staff, attMonth), [attendance, staff, attMonth]);
  // Commission disputes end here: tap a payout row to see every bill behind it.
  const [payoutOpen, setPayoutOpen] = useState('');
  const markFor = (staffId, dateISO) => (Array.isArray(attendance) ? attendance : []).find((a) => a.staffId === staffId && String(a.dateISO || '').slice(0, 10) === String(dateISO).slice(0, 10));

  const printPayoutSlip = (row) => {
    const comm = commissionDueFor(sales, row.staff.id, staff, attMonth);
    const salary = salaryForMonth(row.staff, row.payableDays, salonData?.capacity?.workingDaysPerMonth || 26);
    try {
      const w = window.open('', '_blank', 'width=440,height=640');
      if (!w) return;
      try { w.opener = null; } catch {}
      w.document.write(`<html><head><title>Payout ${escapeHtml(row.staff.name)}</title><style>body{font-family:Arial;padding:20px;color:#111}.h{font-size:18px;font-weight:800;text-align:center}.s{font-size:12px;color:#555;text-align:center}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:7px 4px;border-bottom:1px dashed #ccc;font-size:13px}.r{text-align:right}.b{font-weight:800;font-size:15px}</style></head><body><div class="h">${escapeHtml(salonInfo.name || 'Salon')} — Payout Slip</div><div class="s">${escapeHtml(attMonth)} • ${escapeHtml(row.staff.name)} (${escapeHtml(row.staff.role || '')})</div><table><tr><td>Payable days (present + half/2)</td><td class="r">${escapeHtml(row.payableDays)} (P:${escapeHtml(row.present)} H:${escapeHtml(row.half)} A:${escapeHtml(row.absent)} L:${escapeHtml(row.leave)})</td></tr><tr><td>Base pay for month</td><td class="r">Rs.${salary}</td></tr><tr><td>Service revenue (${comm.bills} bills × ${comm.pct}%)</td><td class="r">Rs.${comm.revenue}</td></tr><tr><td>Commission due</td><td class="r">Rs.${comm.due}</td></tr><tr><td class="b">Total payout</td><td class="r b">Rs.${salary + comm.due}</td></tr></table><div class="s">Base Rs.${escapeHtml(row.staff.monthlyBaseSalary)}/mo ÷ ${escapeHtml(salonData?.capacity?.workingDaysPerMonth || 26)} days. Commission on real billed revenue.</div><script>window.onload=function(){window.print();}</script></body></html>`);
      w.document.close();
    } catch {}
  };

  // ── PURCHASE state ──
  const [poSupplier, setPoSupplier] = useState('');
  const [poProductId, setPoProductId] = useState(products[0]?.id || '');
  const [poQty, setPoQty] = useState(1);
  const [poCost, setPoCost] = useState(products[0]?.packCost || 500);
  const poTotal = Math.round(toNum(poQty, 0) * toNum(poCost, 0));
  const poMonthSpend = useMemo(() => {
    const mk = new Date().toISOString().slice(0, 7);
    return listTotal(purchases.filter((p) => String(p?.dateISO || '').slice(0, 7) === mk));
    function listTotal(l) { return l.reduce((s, p) => s + toNum(p?.totalCost, 0), 0); }
  }, [purchases]);

  const handleSavePurchase = () => {
    const prod = products.find((p) => p.id === poProductId);
    // Zero-cost purchases add stock for free and inflate net cash — block them.
    if (!prod || !onSavePurchase) return;
    const qty = Math.floor(toNum(poQty, 0));
    const rawUnit = toNum(poCost, 0);
    if (qty <= 0 || !(rawUnit > 0)) return;
    const unit = rawUnit;
    onSavePurchase({ id: makeCode('po'), dateISO: new Date().toISOString(), localDate: todayKey(new Date()), supplier: poSupplier.trim() || 'Local supplier', productId: prod.id, productName: prod.name, qty, unitCost: unit, totalCost: Math.round(qty * unit), note: `${prod.packSize}${prod.unit} pack` });
  };

  // ── DAY CLOSE state ──
  const [closeDate, setCloseDate] = useState(todayKey());
  const daySales = useMemo(() => getSalesList(salonData).filter((s) => saleDateKey(s) === closeDate), [salonData, closeDate]);
  const dayT = useMemo(() => sumSales(daySales), [daySales]);
  const dayPurch = useMemo(() => purchasesForDate(purchases, closeDate), [purchases, closeDate]);
  const dayPurchT = useMemo(() => purchasesTotal(dayPurch), [dayPurch]);
  const dailyBurn = useMemo(() => Math.round(toNum(analytics?.dailyFixedCommitment, 0)), [analytics]);
  const dayPending = useMemo(() => pendingTotalFor(daySales), [daySales]);
  // Net cash = collected revenue (excl. Pending owed) minus purchases.
  const netCash = Math.round((dayT.revenue - dayPending) - dayPurchT);
  // Cash-drawer owner: "how much physical CASH should be in the drawer tonight?"
  // Split-tender aware: gift/package portions are not cash in drawer.
  // Pending is owed, not collected — net cash and collection use cash-collected only.
  const cashCollectedFor = (s) => {
    const total = Math.max(0, toNum(s?.total, 0));
    if (String(s?.paymentMode || '').toLowerCase() === 'pending') return 0;
    const gift = Math.max(0, Math.min(total, toNum(s?.giftAmount, 0)));
    const pack = Math.max(0, Math.min(total - gift, toNum(s?.packageRedeemed, 0)));
    return Math.max(0, total - gift - pack);
  };
  const dayModeSplit = useMemo(() => {
    const m = {};
    for (const s of daySales) {
      const total = Math.max(0, toNum(s?.total, 0));
      const gift = Math.max(0, Math.min(total, toNum(s?.giftAmount, 0)));
      const pack = Math.max(0, Math.min(total - gift, toNum(s?.packageRedeemed, 0)));
      const cash = Math.max(0, total - gift - pack);
      const mode = String(s?.paymentMode || 'Cash');
      if (gift > 0) m['Gift Card'] = (m['Gift Card'] || 0) + gift;
      if (pack > 0) m['Package'] = (m['Package'] || 0) + pack;
      // Owed money is tracked separately so Cash is never overstated.
      if (mode.toLowerCase() === 'pending') m['Pending (owed)'] = (m['Pending (owed)'] || 0) + total;
      else m[mode] = (m[mode] || 0) + cash;
    }
    return Object.entries(m).map(([mode, total]) => ({ mode, total: Math.round(total) })).sort((a, b) => b.total - a.total);
  }, [daySales]);

  const exportDaySales = () => {
    const rows = daySales.map((s) => [saleDateKey(s), s?.timeLabel || '', s?.clientName || '', s?.clientPhone || '', (Array.isArray(s?.items) ? s.items : []).map((i) => `${i?.name} x${i?.qty}`).join(' | '), s?.subtotal ?? '', s?.discountPercent ?? '', s?.couponCode || '', s?.loyaltyRedeemed ?? '', s?.giftCardCode || '', s?.giftAmount ?? '', s?.packageRedeemed ?? '', s?.total ?? '', s?.taxAmount ?? billTaxAmountFallback(s), s?.profit ?? '', s?.paymentMode || '', s?.staffName || '']);
    const ok = downloadCSV(`day_sales_${closeDate}.csv`, toCSV(rows, ['Date', 'Time', 'Client', 'Phone', 'Items', 'Subtotal', 'Disc%', 'Coupon', 'LoyaltyRs', 'GiftCode', 'GiftRs', 'PackageRs', 'Total', 'Tax', 'Profit', 'Payment', 'Stylist']));
    if (!ok) alert('Download blocked — allow downloads before relying on this export.');
  };
  const billTaxAmountFallback = (s) => {
    try {
      if (Number.isFinite(Number(s?.taxAmount)) && Number(s.taxAmount) >= 0) return Number(s.taxAmount);
      const r = Math.max(0, Number(getEffectiveTaxRate(salonInfo)) || 0);
      if (r <= 0) return 0;
      const t = Math.max(0, Number(s?.total) || 0);
      return Math.round(salonInfo.taxInclusive !== false ? t - t / (1 + r / 100) : t * (r / 100));
    } catch { return 0; }
  };
  const exportPurchases = () => {
    const rows = dayPurch.map((p) => [String(p?.dateISO || '').slice(0, 10), p?.supplier || '', p?.productName || '', p?.qty ?? '', p?.unitCost ?? '', p?.totalCost ?? '']);
    const ok = downloadCSV(`day_purchases_${closeDate}.csv`, toCSV(rows, ['Date', 'Supplier', 'Product', 'Qty', 'UnitCost', 'Total']));
    if (!ok) alert('Download blocked — allow downloads before relying on this export.');
  };
  const printDayClose = () => {
    try {
      const w = window.open('', '_blank', 'width=440,height=640');
      if (!w) return;
      try { w.opener = null; } catch {}
      w.document.write(`<html><head><title>Day Close ${escapeHtml(closeDate)}</title><style>body{font-family:Arial;padding:20px;color:#111}.h{font-size:18px;font-weight:800;text-align:center}.s{font-size:12px;color:#555;text-align:center}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:7px 4px;border-bottom:1px dashed #ccc;font-size:13px}.r{text-align:right}.b{font-weight:800}</style></head><body><div class="h">${escapeHtml(salonInfo.name || 'Salon')} — Day Close</div><div class="s">${escapeHtml(closeDate)} • ${dayT.bills} bills</div><table><tr><td>Collection</td><td class="r">Rs.${Math.round(dayT.revenue)}</td></tr><tr><td>Service profit</td><td class="r">Rs.${Math.round(dayT.profit)}</td></tr><tr><td>Stock purchases</td><td class="r">Rs.${Math.round(dayPurchT)}</td></tr><tr><td>Fixed daily burn (rent+pay)</td><td class="r">Rs.${dailyBurn}</td></tr><tr><td class="b">Net cash (collection − purchases)</td><td class="r b">Rs.${netCash}</td></tr></table><script>window.onload=function(){window.print();}</script></body></html>`);
      w.document.close();
    } catch {}
  };

  // Booking share
  const bookingMsg = `Hi ${salonInfo.name || 'Salon'}! I want to book an appointment. My name: ____, Service: ____, Preferred day/time: ____.`;
  const bookingLink = buildWhatsAppLink('', bookingMsg);
  const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(bookingLink)}`;

  // ── PACKAGES state (Sprint 3: prepaid wallets with bonus value) ──
  const [packName, setPackName] = useState('');
  const [packPrice, setPackPrice] = useState(5000);
  const [packValue, setPackValue] = useState(6000);
  const [packDays, setPackDays] = useState(180);
  const [sellPackId, setSellPackId] = useState(packagePlans[0]?.id || '');
  const [sellPackName, setSellPackName] = useState('');
  const [sellPackPhone, setSellPackPhone] = useState('');
  const [sellPackPayMode, setSellPackPayMode] = useState('UPI');
  const packOutstanding = useMemo(() => packageOutstanding(clientPackages), [clientPackages]);

  const handleAddPackPlan = () => {
    if (!packName.trim() || !onSavePackagePlan) return;
    const price = Math.max(1, Math.round(toNum(packPrice, 0)));
    const value = Math.max(price, Math.round(toNum(packValue, price)));
    onSavePackagePlan({ id: makeCode('pack'), name: packName.trim(), price, value, validityDays: Math.max(7, toNum(packDays, 180)), description: '' });
    setPackName('');
  };

  const handleSellPack = () => {
    const plan = packagePlans.find((p) => p.id === sellPackId) || packagePlans[0];
    if (!plan || !sellPackName.trim()) return;
    const now = new Date();
    if (onSellPackage) onSellPackage({ id: makeCode('cp'), clientName: sellPackName.trim(), phone: sellPackPhone.trim(), planId: plan.id, name: plan.name, paid: toNum(plan.price, 0), balance: toNum(plan.value, plan.price), startsISO: now.toISOString(), endsISO: membershipEndsISO(now.toISOString(), plan.validityDays), status: 'active' });
    if (onCreateSale) {
      onCreateSale({ id: uniqueBillId(), dateISO: now.toISOString(), localDate: todayKey(now), timeLabel: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), clientName: sellPackName.trim(), clientPhone: sellPackPhone.trim(), items: [{ serviceId: `package-${plan.id}`, name: `Package: ${plan.name} (pay ${curr}${toNum(plan.price, 0)}, worth ${curr}${toNum(plan.value, plan.price)})`, price: toNum(plan.price, 0), qty: 1 }], subtotal: Math.round(toNum(plan.price, 0)), discountPercent: 0, total: Math.round(toNum(plan.price, 0)), taxAmount: computeBillTax(Math.round(toNum(plan.price, 0)), getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive), profit: Math.round(toNum(plan.price, 0)), paymentMode: sellPackPayMode, staffId: 'blended', staffName: 'Team' });
    }
    setSellPackName(''); setSellPackPhone('');
  };

  // ── PACKAGES list filter ──
  const [packFilter, setPackFilter] = useState('active');
  const [memFilter, setMemFilter] = useState('active');
  const packIsDead = (p) => toNum(p?.balance, 0) <= 0 || (p?.status || 'active') !== 'active' || (() => { try { return p?.endsISO && new Date(p.endsISO).getTime() < Date.now(); } catch { return false; } })();
  const filteredPacks = useMemo(() => {
    let list = [...clientPackages].reverse();
    if (packFilter === 'active') list = list.filter((p) => !packIsDead(p));
    if (packFilter === 'dead') list = list.filter((p) => packIsDead(p));
    return list.slice(0, 20);
  }, [clientPackages, packFilter]);
  const memIsDead = (m) => (m?.status || 'active') !== 'active' || (() => { try { return m?.endsISO && new Date(m.endsISO).getTime() < Date.now(); } catch { return false; } })();
  const filteredMems = useMemo(() => {
    let list = [...clientMemberships].reverse();
    if (memFilter === 'active') list = list.filter((m) => !memIsDead(m));
    if (memFilter === 'dead') list = list.filter((m) => memIsDead(m));
    return list.slice(0, 20);
  }, [clientMemberships, memFilter]);

  // ── MONTHLY P&L state (Sprint 3) ──
  const [plMonth, setPlMonth] = useState(new Date().toISOString().slice(0, 7));
  const plSales = useMemo(() => monthSales(sales, plMonth), [sales, plMonth]);
  const plT = useMemo(() => sumSales(plSales), [plSales]);
  const plPurch = useMemo(() => monthPurchases(purchases, plMonth), [purchases, plMonth]);
  const plPurchT = useMemo(() => plPurch.reduce((s, p) => s + toNum(p?.totalCost, 0), 0), [plPurch]);
  const plOverheads = useMemo(() => Math.round(toNum(analytics?.monthlyOverheads, 0)), [analytics]);
  const plPayroll = useMemo(() => Math.round(toNum(analytics?.totalStaffSalaries, 0)), [analytics]);
  const plCashNet = Math.round(plT.revenue - plPurchT - plOverheads - plPayroll);
  const plGst = useMemo(() => {
    try {
      return gstEstimateFor(plSales, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive);
    } catch { return 0; }
  }, [plSales, salonInfo]);
  const exportPL = () => {
    const rows = plSales.map((s) => [saleDateKey(s), s?.timeLabel || '', s?.clientName || '', s?.clientPhone || '', (Array.isArray(s?.items) ? s.items : []).map((i) => `${i?.name} x${i?.qty}`).join(' | '), s?.subtotal ?? '', s?.discountPercent ?? '', s?.couponCode || '', s?.loyaltyRedeemed ?? '', s?.giftCardCode || '', s?.giftAmount ?? '', s?.packageRedeemed ?? '', s?.total ?? '', billTaxAmountFallback(s), s?.profit ?? '', s?.paymentMode || '', s?.staffName || '']);
    downloadCSV(`month_pl_sales_${plMonth}.csv`, toCSV(rows, ['Date', 'Time', 'Client', 'Phone', 'Items', 'Subtotal', 'Disc%', 'Coupon', 'LoyaltyRs', 'GiftCode', 'GiftRs', 'PackageRs', 'Total', 'Tax', 'Profit', 'Payment', 'Stylist']));
  };
  const printPL = () => {
    try {
      const w = window.open('', '_blank', 'width=440,height=640');
      if (!w) return;
      try { w.opener = null; } catch {}
      w.document.write(`<html><head><title>P&L ${escapeHtml(plMonth)}</title><style>body{font-family:Arial;padding:20px;color:#111}.h{font-size:18px;font-weight:800;text-align:center}.s{font-size:12px;color:#555;text-align:center}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:7px 4px;border-bottom:1px dashed #ccc;font-size:13px}.r{text-align:right}.b{font-weight:800}</style></head><body><div class="h">${escapeHtml(salonInfo.name || 'Salon')} — Monthly P&L</div><div class="s">${escapeHtml(plMonth)} • ${plT.bills} bills</div><table><tr><td>Collection</td><td class="r">Rs.${Math.round(plT.revenue)}</td></tr><tr><td>Service profit (after product+pay+shop share)</td><td class="r">Rs.${Math.round(plT.profit)}</td></tr><tr><td>Stock orders</td><td class="r">Rs.${Math.round(plPurchT)}</td></tr><tr><td>Shop overheads</td><td class="r">Rs.${plOverheads}</td></tr><tr><td>Base payroll</td><td class="r">Rs.${plPayroll}</td></tr><tr><td class="b">Cash net (collection − orders − overheads − payroll)</td><td class="r b">Rs.${plCashNet}</td></tr><tr><td>GST in bills (estimate${salonInfo.gstEnabled ? '' : ', GST off'})</td><td class="r">Rs.${plGst}</td></tr></table><div class="s">Cash view for tax filing — hand to your CA with the CSV.</div><script>window.onload=function(){window.print();}</script></body></html>`);
      w.document.close();
    } catch {}
  };

  // ── FOLLOW-UPS state (Sprint 3) ──
  const pendingBills = useMemo(() => [...sales].reverse().filter((s) => String(s?.paymentMode || '').toLowerCase() === 'pending').slice(0, 15), [sales]);
  const pendingTotal = useMemo(() => pendingBills.reduce((s, b) => s + toNum(b?.total, 0), 0), [pendingBills]);
  const [followLapse, setFollowLapse] = useState(30);
  const lapsedList = useMemo(() => getLapsedClients(salonData, followLapse).slice(0, 15), [salonData, followLapse]);
  const tomorrowKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return todayKey(d);
  }, []);
  const tomorrowAppts = useMemo(() => getAppointmentsForDate(salonData, tomorrowKey).filter((a) => a.status === 'booked'), [salonData, tomorrowKey]);

  const tabs = [
    { id: 'members', label: 'Memberships', short: 'Members', icon: Crown, badge: activeCount > 0 ? `${activeCount} active` : null },
    { id: 'packs', label: 'Packages', short: 'Packs', icon: Wallet, badge: packOutstanding > 0 ? `Rs.${Math.round(packOutstanding / 1000)}k bal` : null },
    { id: 'gifts', label: 'Gift Cards', short: 'Gifts', icon: Gift, badge: giftOutstanding > 0 ? `Rs.${Math.round(giftOutstanding / 1000)}k due` : null },
    { id: 'coupons', label: 'Coupons & Loyalty', short: 'Offers', icon: Ticket },
    { id: 'team', label: 'Team Duty & Payout', short: 'Team', icon: Users },
    { id: 'orders', label: 'Stock Orders', short: 'Orders', icon: Truck },
    { id: 'reports', label: 'Monthly P&L', short: 'P&L', icon: FileBarChart },
    { id: 'follow', label: 'Follow-ups', short: 'Follow', icon: BellRing, badge: (pendingBills.length + tomorrowAppts.length) > 0 ? `${pendingBills.length + tomorrowAppts.length} due` : null },
    { id: 'close', label: 'Day Close & Share', short: 'Close', icon: CalendarCheck },
  ];

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">Repeat business</p>
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300"><Crown className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">Grow & Team Hub</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Repeat visits, prepaid cash, team payouts, stock orders & day-close — plain English, no jargon.</p>
          </div>
        </div>
        <div className="mt-4 pt-3 no-print" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div role="tablist" aria-label="Grow and team tools" className="flex items-center gap-1 overflow-x-auto touch-scroll scrollbar-none p-1 rounded-xl [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface-canvas-hex)' }}>
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = sub === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSub(t.id)}
                  title={t.badge ? `${t.label} — ${t.badge}` : t.label}
                  className={`shrink-0 h-9 px-3 rounded-lg text-xs font-semibold transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap ${
                    active ? 'text-stone-950' : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04]'
                  }`}
                  style={active ? { backgroundColor: 'rgba(212,168,83,0.16)', border: '1px solid var(--brand-line)', color: '#f1deac' } : { border: '1px solid transparent' }}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.short}</span>
                  {t.badge && <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${active ? '' : 'bg-white/[0.07] text-neutral-300'}`} style={active ? { backgroundColor: 'rgba(0,0,0,0.25)', color: '#f1deac' } : undefined}>{t.badge}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {sub === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Membership plans (sell once, fill chairs for months)</h3>
            <div className="space-y-2">
              {membershipPlans.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#100e0c] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-white">{p.name} • {p.discountPercent}% off • {p.validityDays} days</p>
                    <p className="text-[11px] text-slate-400">{p.description || ''} • Sells at {curr}{Math.round(toNum(p.price, 0)).toLocaleString('en-IN')}</p>
                  </div>
                  {onDeleteMembershipPlan && <ConfirmDeleteButton onConfirm={() => onDeleteMembershipPlan(p.id)} title="Delete plan" ariaLabel={`Delete ${p.name}`} small />}
                </div>
              ))}
              {membershipPlans.length === 0 && <p className="text-xs text-slate-500">No plans. Add your first below.</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label htmlFor="grow-plan-name" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Plan name</label>
                <input id="grow-plan-name" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="e.g. Platinum" className="surface-canvas-input px-3 py-2.5 text-sm min-h-[44px] w-full" />
              </div>
              <div>
                <label htmlFor="grow-plan-price" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Price</label>
                <div className="relative">
                  <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">₹</span>
                  <input id="grow-plan-price" type="number" value={planPrice} onChange={(e) => setPlanPrice(Number(e.target.value))} placeholder="2500" className="surface-canvas-input pl-7 pr-3 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Plan price in rupees" />
                </div>
              </div>
              <div>
                <label htmlFor="grow-plan-disc" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Discount</label>
                <div className="relative">
                  <input id="grow-plan-disc" type="number" value={planDisc} onChange={(e) => setPlanDisc(Number(e.target.value))} placeholder="10" className="surface-canvas-input pl-3 pr-8 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Plan discount percent" />
                  <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">%</span>
                </div>
              </div>
              <div>
                <label htmlFor="grow-plan-days" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Validity</label>
                <div className="relative">
                  <input id="grow-plan-days" type="number" value={planDays} onChange={(e) => setPlanDays(Number(e.target.value))} placeholder="90" className="surface-canvas-input pl-3 pr-11 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Validity in days" />
                  <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">days</span>
                </div>
              </div>
              <div className="flex items-end">
                <button type="button" onClick={handleAddPlan} className="w-full px-3 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-semibold min-h-[44px] flex items-center justify-center gap-1.5 transition-colors duration-150"><Plus className="w-4 h-4" /> Add plan</button>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Sell membership (instant prepaid cash + loyal client)</h3>
            <div>
              <label htmlFor="grow-sell-plan" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Plan</label>
              <select id="grow-sell-plan" value={sellPlanId} onChange={(e) => setSellPlanId(e.target.value)} className="surface-canvas-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Plan to sell">
                {membershipPlans.map((p) => <option key={p.id} value={p.id}>{p.name} — {curr}{Math.round(toNum(p.price, 0))} ({p.discountPercent}% off)</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="grow-sell-name" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Client</label>
                <input id="grow-sell-name" value={sellName} onChange={(e) => setSellName(e.target.value)} placeholder="Client name" className="surface-canvas-input px-3 py-2.5 text-sm min-h-[44px] w-full" />
              </div>
              <div>
                <label htmlFor="grow-sell-phone" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Phone</label>
                <input id="grow-sell-phone" value={sellPhone} onChange={(e) => setSellPhone(e.target.value)} placeholder="Phone" inputMode="tel" className="surface-canvas-input px-3 py-2.5 text-sm tabular-nums min-h-[44px] w-full" />
              </div>
            </div>
            <div>
              <label htmlFor="grow-sell-pay" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Payment</label>
              <select id="grow-sell-pay" value={sellPayMode} onChange={(e) => setSellPayMode(e.target.value)} className="surface-canvas-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Membership payment mode">
                {['Cash', 'UPI', 'Card', 'Pending'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <button type="button" onClick={handleSellMembership} disabled={!sellName.trim() || membershipPlans.length === 0} className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 font-semibold text-sm min-h-[48px] transition-colors duration-150">Sell membership + record payment</button>
            {(() => {
              // Do memberships actually fill chairs? Count member-discounted
              // bills straight from the register — no guessing.
              const mb = sales.filter((s) => toNum(s?.memberDiscountApplied, 0) > 0);
              const rev = mb.reduce((s, b) => s + toNum(b?.total, 0), 0);
              return (
                <p className={mb.length === 0 ? 'text-[11px] font-semibold text-slate-500' : 'text-[11px] font-semibold text-emerald-300'}>
                  {mb.length === 0 ? 'No member-discounted visits yet.' : `${mb.length} member visits • ${curr}${Math.round(rev).toLocaleString('en-IN')} revenue at member prices`}
                </p>
              );
            })()}
            <div className="flex gap-1.5">
              {[['active', 'Usable'], ['all', 'All'], ['dead', 'Expired/off']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setMemFilter(k)} aria-pressed={memFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] ${memFilter === k ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {filteredMems.length === 0 && <p className="text-xs text-slate-500 text-center py-3">{memFilter === 'active' ? 'No usable memberships — sell the first one above.' : 'Nothing here.'}</p>}
              {filteredMems.map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{m.clientName} • {m.name} ({m.discountPercent}%)</p>
                    <p className="text-[11px] text-slate-400">till {(m.endsISO || '').slice(0, 10)} • Rs.{Math.round(toNum(m.amountPaid, 0))} • {m.status}</p>
                  </div>
                  {onDeleteClientMembership && <ConfirmDeleteButton onConfirm={() => onDeleteClientMembership(m.id)} title="Remove membership" ariaLabel="Remove membership" small />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {sub === 'gifts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Issue gift card (festival cash in advance)</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={giftAmt} onChange={(e) => setGiftAmt(Number(e.target.value))} placeholder="Amount Rs." className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Gift amount" />
              <input value={giftTo} onChange={(e) => setGiftTo(e.target.value)} placeholder="Buyer / receiver name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <input value={giftPhone} onChange={(e) => setGiftPhone(e.target.value)} placeholder="Phone (to WhatsApp the code)" inputMode="tel" className="pro-input w-full px-3 py-2.5 text-sm min-h-[44px]" />
            <button type="button" onClick={handleIssueGift} className="w-full py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#1a1408] font-black text-sm min-h-[48px] flex items-center justify-center gap-2"><Gift className="w-4 h-4" /> Issue Rs.{Math.round(toNum(giftAmt, 0)).toLocaleString('en-IN')} gift card</button>
            <p className="text-[11px] text-slate-400">Outstanding gift value: <strong className="text-white font-mono">{curr}{Math.round(giftOutstanding).toLocaleString('en-IN')}</strong> — that's future visits already paid for.</p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={giftSearch} onChange={(e) => setGiftSearch(e.target.value)} placeholder="Search code, name, phone…" className="pro-input w-full pl-9 pr-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <div className="flex gap-1.5">
              {[['active', 'Usable'], ['all', 'All'], ['dead', 'Used/expired']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setGiftFilter(k)} aria-pressed={giftFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] ${giftFilter === k ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredGifts.map((g) => (
                <div key={g.id} className="p-3 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono font-black text-amber-300">{g.code}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-white">Bal {curr}{Math.round(giftBalance(g)).toLocaleString('en-IN')}</span>
                      {onDeleteGiftCard && <ConfirmDeleteButton onConfirm={() => onDeleteGiftCard(g.id)} title="Delete gift card" ariaLabel={`Delete ${g.code}`} small />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{g.issuedTo}{g.phone ? ` • ${g.phone}` : ''} • issued {(g.issuedISO || '').slice(0, 10)} (of {curr}{Math.round(toNum(g.amount, 0))}){(() => { const st = giftExpiryStatus(g); if (st.expired) return ' • expired — cannot be used'; if (st.label) return ` • ${st.label}`; return ''; })()}</p>
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => copyText(g.id, `Gift Card ${g.code} worth Rs.${Math.round(toNum(g.amount, 0))} at ${salonInfo.name || 'our salon'}. Balance Rs.${Math.round(giftBalance(g))}. Show this code at billing.`)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1">{copied === g.id ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />} {copied === g.id ? 'Copied' : 'Copy code'}</button>
                    {g.phone && <a href={buildWhatsAppLink(g.phone, `Hi ${g.issuedTo}! Your gift card ${g.code} worth Rs.${Math.round(toNum(g.amount, 0))} at ${salonInfo.name || 'our salon'} is ready. Show this code at billing. Balance Rs.${Math.round(giftBalance(g))}.`)} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] inline-flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Send code</a>}
                  </div>
                </div>
              ))}
              {filteredGifts.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No gift cards yet.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Coupon codes (controlled discounts, no margin leaks)</h3>
            <div className="space-y-2">
              {coupons.map((c) => {
                // Marketing ROI: a coupon nobody uses is clutter; one that never
                // pays is a leak. Usage is counted straight from real bills.
                const used = sales.filter((s) => String(s?.couponCode || '').toUpperCase() === String(c.code || '').toUpperCase());
                const usedRev = used.reduce((s, b) => s + toNum(b?.total, 0), 0);
                return (
                <div key={c.id} className="p-3 rounded-xl bg-[#100e0c] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-black text-white">{c.code} • {c.percent}% off</p>
                    <p className="text-[11px] text-slate-400">min bill {curr}{Math.round(toNum(c.minBill, 0))} • {c.active === false ? 'OFF' : 'ON'}{c.expiresISO ? ` • till ${String(c.expiresISO).slice(0, 10)}` : ' • no expiry'} {c.description ? `• ${c.description}` : ''}</p>
                    <p className="text-[11px] mt-0.5 font-semibold"><span className={used.length === 0 ? 'text-slate-500' : 'text-emerald-300'}>{used.length === 0 ? 'Never used yet' : `Used ${used.length}× • ${curr}${Math.round(usedRev).toLocaleString('en-IN')} revenue`}</span></p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => onSaveCoupon && onSaveCoupon({ ...c, active: !(c.active !== false) })} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold min-h-[36px]">{c.active === false ? 'Turn on' : 'Turn off'}</button>
                    {onDeleteCoupon && <ConfirmDeleteButton onConfirm={() => onDeleteCoupon(c.id)} title="Delete coupon" ariaLabel={`Delete ${c.code}`} small />}
                  </div>
                </div>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input value={cpnCode} onChange={(e) => setCpnCode(e.target.value.toUpperCase())} placeholder="CODE" className="pro-input px-3 py-2.5 text-sm font-mono min-h-[44px]" />
              <input type="number" value={cpnPct} onChange={(e) => setCpnPct(Number(e.target.value))} placeholder="% off" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Percent off" />
              <input type="number" value={cpnMin} onChange={(e) => setCpnMin(Number(e.target.value))} placeholder="Min bill" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Minimum bill" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-400 font-semibold whitespace-nowrap" htmlFor="cpn-exp">Expires (optional)</label>
              <input id="cpn-exp" type="date" value={cpnExp} onChange={(e) => setCpnExp(e.target.value)} className="pro-input flex-1 px-3 py-2.5 text-sm min-h-[44px]" aria-label="Coupon expiry date" />
              {cpnExp && <button type="button" onClick={() => setCpnExp('')} className="text-[11px] text-slate-400 hover:text-white min-h-[40px] px-2">Clear</button>}
            </div>
            {couponError && <p role="alert" className="text-[11px] text-rose-300 font-semibold">{couponError}</p>}
            <button type="button" onClick={handleAddCoupon} className="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-black min-h-[44px] flex items-center justify-center gap-1.5"><Plus className="w-4 h-4" /> Add coupon</button>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Loyalty wallet (automatic repeat visits)</h3>
            <p className="text-xs text-slate-400">Every client earns <strong className="text-white">1 point per {curr}{LOYALTY.pointsPerRs}</strong>. 1 point = {curr}{LOYALTY.rupeePerPoint} off, max {LOYALTY.maxRedeemPercent}% of bill. Points auto-add on every bill; redeem at billing in Daily Business.</p>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {[...clients].sort((a, b) => toNum(b.points, 0) - toNum(a.points, 0)).slice(0, 20).map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{c.name}</p>
                    <p className="text-[11px] text-slate-400">{c.visits || 0} visits • Rs.{Math.round(toNum(c.totalSpend, 0)).toLocaleString('en-IN')} total</p>
                  </div>
                  <span className="font-mono font-black text-amber-300 shrink-0">{Math.floor(toNum(c.points, 0))} pts ≈ {curr}{Math.floor(toNum(c.points, 0) * LOYALTY.rupeePerPoint)}</span>
                </div>
              ))}
              {clients.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Loyalty starts with your first billed client.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-white">Mark attendance</h3>
              {staff.length > 0 && onMarkAttendance && (
                <button type="button" onClick={() => staff.forEach((st) => onMarkAttendance({ dateISO: attDate, staffId: st.id, status: 'present' }))} className="px-3 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-black min-h-[40px]" title="Everyone worked today — adjust exceptions after">All present ✓</button>
              )}
            </div>
            <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Attendance date" />
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {staff.map((st) => {
                const cur = markFor(st.id, attDate)?.status || '';
                return (
                  <div key={st.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                    <p className="font-bold text-white">{st.name} <span className="text-slate-400 font-medium">• Rs.{toNum(st.monthlyBaseSalary, 0).toLocaleString('en-IN')}/mo + {toNum(st.commissionPercent, 0)}%</span></p>
                    <div className="grid grid-cols-4 gap-1.5 mt-2">
                      {[['present', 'Present'], ['half', 'Half'], ['absent', 'Absent'], ['leave', 'Leave']].map(([k, label]) => (
                        <button key={k} type="button" onClick={() => onMarkAttendance && onMarkAttendance({ dateISO: attDate, staffId: st.id, status: k })} aria-pressed={cur === k} className={`py-2 rounded-lg text-[11px] font-bold border min-h-[40px] ${cur === k ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-900 text-slate-300 border-slate-800'}`}>{label}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
              {staff.length === 0 && <p className="text-xs text-slate-500">Add stylists in Staff tab first.</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">Monthly payout</h3>
              <input type="month" value={attMonth} onChange={(e) => setAttMonth(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="Payout month" />
            </div>
            <div className="space-y-2">
              {summary.map((row) => {
                const comm = commissionDueFor(sales, row.staff.id, staff, attMonth);
                const salary = salaryForMonth(row.staff, row.payableDays, salonData?.capacity?.workingDaysPerMonth || 26);
                const open = payoutOpen === row.staff.id;
                const staffBills = open ? sales.filter((s) => s?.staffId === row.staff.id && String(s?.localDate || s?.dateISO || '').slice(0, 7) === attMonth).slice().reverse() : [];
                return (
                  <div key={row.staff.id} className="p-3 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                    <button type="button" onClick={() => setPayoutOpen(open ? '' : row.staff.id)} className="w-full flex items-center justify-between gap-2 text-left min-h-[40px]" aria-expanded={open} title="Tap to see every bill behind this commission">
                      <p className="font-bold text-white">{row.staff.name} <span className="text-slate-500 font-medium">{open ? '▴' : '▾'}</span></p>
                      <span className="font-mono font-black text-white shrink-0">{curr}{(salary + comm.due).toLocaleString('en-IN')}</span>
                    </button>
                    <p className="text-[11px] text-slate-400 mt-0.5">Duty: P{row.present} H{row.half} A{row.absent} L{row.leave} → pay {row.payableDays} days = {curr}{salary} + commission {curr}{comm.due} ({comm.bills} bills × {comm.pct}%)</p>
                    {open && (
                      <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 max-h-44 overflow-y-auto pr-1">
                        {staffBills.length === 0 && <p className="text-[11px] text-slate-500">No billed revenue for this stylist in {attMonth}.</p>}
                        {staffBills.map((b) => (
                          <div key={b.id} className="flex justify-between gap-2 text-[11px]">
                            <span className="text-slate-300 truncate">{b.billNo || b.id} • {String(b?.localDate || b?.dateISO || '').slice(0, 10)} • {b.clientName}</span>
                            <span className="font-mono text-white shrink-0">{curr}{Math.round(toNum(b.total, 0)).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={() => printPayoutSlip(row)} className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1.5"><Printer className="w-3 h-3" /> Print slip</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {sub === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Truck className="w-4 h-4 text-gold-300" /> New stock order (auto-adds to shelf)</h3>
            <input value={poSupplier} onChange={(e) => setPoSupplier(e.target.value)} placeholder="Supplier name, e.g. Beauty Wholesale" className="pro-input w-full px-3 py-2.5 text-sm min-h-[44px]" />
            <select value={poProductId} onChange={(e) => { setPoProductId(e.target.value); const p = products.find((x) => x.id === e.target.value); if (p) setPoCost(p.packCost); }} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Product">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.packSize}{p.unit})</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="1" value={poQty} onChange={(e) => setPoQty(Number(e.target.value))} placeholder="Packs" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Quantity packs" />
              <input type="number" min="0" value={poCost} onChange={(e) => setPoCost(Number(e.target.value))} placeholder="Cost per pack" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Cost per pack" />
            </div>
            <div className="flex justify-between text-xs"><span className="text-slate-400 font-semibold">Order total</span><span className="font-mono font-black text-white text-base">{curr}{poTotal.toLocaleString('en-IN')}</span></div>
            <button type="button" onClick={handleSavePurchase} className="w-full py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#1a1408] font-black text-sm min-h-[48px]">Save order + add to stock</button>
            <p className="text-[11px] text-slate-400">This month's orders: <strong className="text-white font-mono">{curr}{Math.round(poMonthSpend).toLocaleString('en-IN')}</strong></p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Recent orders</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {[...purchases].reverse().slice(0, 25).map((p) => (
                <div key={p.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{p.productName} × {p.qty}</p>
                    <p className="text-[11px] text-slate-400">{(p.dateISO || '').slice(0, 10)} • {p.supplier}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono font-bold text-white">{curr}{Math.round(toNum(p.totalCost, 0)).toLocaleString('en-IN')}</span>
                    {onDeletePurchase && <ConfirmDeleteButton onConfirm={() => onDeletePurchase(p.id)} title="Delete order" ariaLabel="Delete order" small />}
                  </div>
                </div>
              ))}
              {purchases.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No orders yet. Order before the shelf goes empty.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'packs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Wallet className="w-4 h-4 text-gold-300" /> Package plans (client-locked wallets with bonus)</h3>
            <p className="text-[11px] text-slate-400">Unlike gift cards (anyone can use), packages belong to one client, carry bonus value, and expire — so prepaid cash never sits forever.</p>
            <div className="space-y-2">
              {packagePlans.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#100e0c] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-white">{p.name} • pay {curr}{Math.round(toNum(p.price, 0)).toLocaleString('en-IN')} → worth {curr}{Math.round(toNum(p.value, p.price)).toLocaleString('en-IN')}</p>
                    <p className="text-[11px] text-slate-400">{p.validityDays} days validity {p.description ? `• ${p.description}` : ''}</p>
                  </div>
                  {onDeletePackagePlan && <ConfirmDeleteButton onConfirm={() => onDeletePackagePlan(p.id)} title="Delete plan" ariaLabel={`Delete ${p.name}`} small />}
                </div>
              ))}
              {packagePlans.length === 0 && <p className="text-xs text-slate-500">No package plans. Add your first below.</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={packName} onChange={(e) => setPackName(e.target.value)} placeholder="Plan name, e.g. Glow Wallet" className="pro-input px-3 py-2.5 text-sm min-h-[44px] col-span-2" />
              <input type="number" value={packPrice} onChange={(e) => setPackPrice(Number(e.target.value))} placeholder="Pay Rs." className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package price" />
              <input type="number" value={packValue} onChange={(e) => setPackValue(Number(e.target.value))} placeholder="Worth Rs." className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package value" />
              <input type="number" value={packDays} onChange={(e) => setPackDays(Number(e.target.value))} placeholder="Validity days" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package validity days" />
              <button type="button" onClick={handleAddPackPlan} className="px-3 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#1a1408] text-xs font-black min-h-[44px] flex items-center justify-center gap-1.5"><Plus className="w-4 h-4" /> Add plan</button>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Sell package (prepaid cash today, visits tomorrow)</h3>
            <select value={sellPackId} onChange={(e) => setSellPackId(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Package to sell">
              {packagePlans.map((p) => <option key={p.id} value={p.id}>{p.name} — pay {curr}{Math.round(toNum(p.price, 0))}, worth {curr}{Math.round(toNum(p.value, p.price))}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input value={sellPackName} onChange={(e) => setSellPackName(e.target.value)} placeholder="Client name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
              <input value={sellPackPhone} onChange={(e) => setSellPackPhone(e.target.value)} placeholder="Phone" inputMode="tel" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" />
            </div>
            <select value={sellPackPayMode} onChange={(e) => setSellPackPayMode(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Package payment mode">
              {['Cash', 'UPI', 'Card', 'Pending'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button type="button" onClick={handleSellPack} disabled={!sellPackName.trim() || packagePlans.length === 0} className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 font-semibold text-sm min-h-[48px] transition-colors duration-150">Sell package + record payment</button>
            <p className="text-[11px] text-slate-400">Outstanding package liability: <strong className="text-white font-mono">{curr}{Math.round(packOutstanding).toLocaleString('en-IN')}</strong> — future visits already paid for.</p>
            <div className="flex gap-1.5">
              {[['active', 'Usable'], ['all', 'All'], ['dead', 'Used/expired']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setPackFilter(k)} aria-pressed={packFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] ${packFilter === k ? 'bg-gold-500 text-[#1a1408] border-gold-500' : 'bg-[#100e0c] text-slate-300 border-slate-800'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredPacks.length === 0 && <p className="text-xs text-slate-500 text-center py-3">{packFilter === 'active' ? 'No usable packages — sell the first one above.' : 'Nothing here.'}</p>}
              {filteredPacks.map((p) => (
                <div key={p.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{p.clientName} • {p.name}</p>
                    <p className="text-[11px] text-slate-400">bal {curr}{Math.round(toNum(p.balance, 0))} (paid {curr}{Math.round(toNum(p.paid, 0))}) • till {(p.endsISO || '').slice(0, 10)} • {p.status}</p>
                  </div>
                  {onDeleteClientPackage && <ConfirmDeleteButton onConfirm={() => onDeleteClientPackage(p.id)} title="Remove package" ariaLabel="Remove package" small />}
                </div>
              ))}

            </div>
          </div>
        </div>
      )}

      {sub === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><FileBarChart className="w-4 h-4 text-gold-300" /> Monthly P&L (for you + your CA)</h3>
              <input type="month" value={plMonth} onChange={(e) => setPlMonth(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="P&L month" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Collection</p><p className="text-lg font-black text-white font-mono">{curr}{Math.round(plT.revenue).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">{plT.bills} bills{(() => { const p = pendingTotalFor(plSales); return p > 0 ? ` • ${curr}${Math.round(p).toLocaleString('en-IN')} owed` : ''; })()}</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Service profit</p><p className="text-lg font-black text-emerald-300 font-mono">{curr}{Math.round(plT.profit).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">after product + pay + shop share</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Stock orders</p><p className="text-lg font-black text-white font-mono">{curr}{Math.round(plPurchT).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">{plPurch.length} orders</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cash net</p><p className={`text-lg font-black font-mono ${plCashNet < 0 ? 'text-rose-300' : 'text-white'}`}>{curr}{plCashNet.toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">collection − orders − overheads − payroll</p></div>
            </div>
            <div className="bg-[#100e0c] border border-slate-800 rounded-xl p-3 text-xs space-y-1">
              <div className="flex justify-between text-slate-400"><span>Shop overheads (month)</span><span className="font-mono text-white">{curr}{plOverheads.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-slate-400"><span>Base payroll (month)</span><span className="font-mono text-white">{curr}{plPayroll.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-slate-400"><span>GST inside bills (estimate{salonInfo.gstEnabled ? `, ${salonInfo.taxRatePercent || 0}% ${salonInfo.taxInclusive !== false ? 'inclusive' : 'exclusive'}` : ', GST is OFF — enable in Settings if registered'})</span><span className="font-mono text-white">{curr}{plGst.toLocaleString('en-IN')}</span></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportPL} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Month CSV</button>
              <button type="button" onClick={printPL} className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-black min-h-[40px] flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Print P&L</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:col-span-2">
            <div className="surface-card rounded-2xl p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-white">Voids register — {plMonth}</h3>
              <p className="text-[11px] text-slate-400">Cancelled bills stay visible here with their invoice numbers. A void without a matching log entry is the red flag.</p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {(() => {
                  const voids = (Array.isArray(salonData?.activityLog) ? salonData.activityLog : []).filter((e) => e?.kind === 'void' && String(e?.ts || '').slice(0, 7) === plMonth);
                  if (voids.length === 0) return <p className="text-xs text-emerald-300 font-semibold">Clean month — zero voids. ✓</p>;
                  return voids.map((e) => (
                    <div key={e.id} className="flex justify-between gap-2 p-2 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs">
                      <span className="text-slate-200 truncate">{e.text}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{String(e.ts || '').slice(0, 10)}</span>
                    </div>
                  ));
                })()}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-white">Prepaid liabilities (owed in services)</h3>
              <p className="text-[11px] text-slate-400">Cash already taken for visits not yet delivered. If you shut for a month, this is what you owe.</p>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between p-2.5 rounded-xl bg-[#100e0c] border border-slate-800"><span className="text-slate-300 font-semibold">Gift cards outstanding</span><span className="font-mono font-black text-white">{curr}{Math.round(giftOutstanding).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#100e0c] border border-slate-800"><span className="text-slate-300 font-semibold">Package wallets outstanding</span><span className="font-mono font-black text-white">{curr}{Math.round(packOutstanding).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#100e0c] border border-slate-800"><span className="text-slate-300 font-semibold">Active memberships</span><span className="font-mono font-black text-white">{activeCount} members</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-amber-500/[0.07] border border-amber-500/40 font-bold"><span className="text-amber-200">Total owed in services</span><span className="font-mono text-amber-200">{curr}{Math.round(giftOutstanding + packOutstanding).toLocaleString('en-IN')}</span></div>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white">How to read this (30 seconds)</h3>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p><strong className="text-white">Collection</strong> is real cash in. <strong className="text-white">Service profit</strong> already removes creams, stylist pay and shop-share per bill.</p>
              <p><strong className="text-white">Cash net</strong> = collection − stock orders − full overheads − full base payroll. This is the number your CA wants. Service profit is for pricing decisions; cash net is for tax and survival.</p>
              <p><strong className="text-white">GST</strong> is estimated from bill totals because bills don't store tax breakup — enable GST in Settings and confirm with your CA before filing.</p>
            </div>
          </div>
        </div>
      )}

      {sub === 'follow' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Pending payments <span className="text-rose-300 font-mono">({curr}{Math.round(pendingTotal).toLocaleString('en-IN')})</span></h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {pendingBills.map((b) => {
                // Aging: ₹500 owed since 40 days ago is a different conversation
                // than yesterday's pending. Overdue buckets drive the tone.
                let ageDays = 0;
                try {
                  const bd = new Date(saleDateKey(b));
                  const now = new Date(todayKey());
                  if (!Number.isNaN(bd.getTime())) ageDays = Math.max(0, Math.round((now - bd) / 86400000));
                } catch {}
                return (
                <div key={b.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                  <p className="font-bold text-white truncate">
                    {b.clientName} • {curr}{Math.round(toNum(b.total, 0))}
                    <span className={`ml-1.5 text-[9px] font-black px-1.5 py-0.5 rounded-full border align-middle ${ageDays <= 1 ? 'bg-slate-800 text-slate-300 border-slate-700' : ageDays <= 7 ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : 'bg-rose-500/15 text-rose-300 border-rose-500/40'}`}>
                      {ageDays <= 0 ? 'due today' : ageDays === 1 ? '1 day overdue' : `${ageDays} days overdue`}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">{saleDateKey(b)} • {(Array.isArray(b.items) ? b.items : []).map((i) => i?.name).join(', ').slice(0, 60)}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {b.clientPhone && <a href={buildWhatsAppLink(b.clientPhone, `Hi ${b.clientName}! Gentle reminder: Rs.${Math.round(toNum(b.total, 0))} is pending for your visit on ${String(b.dateISO || '').slice(0, 10)} at ${salonInfo.name || 'our salon'}. You can pay on UPI anytime. Thank you!`)} target="_blank" rel="noopener noreferrer" className="inline-flex px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] items-center gap-1"><MessageCircle className="w-3 h-3" /> Remind</a>}
                    {onUpdateSalePayment && (
                      <>
                        <button type="button" onClick={() => onUpdateSalePayment(b.id, 'Cash')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-black min-h-[36px]" title="Client paid in cash">Cash ✓</button>
                        <button type="button" onClick={() => onUpdateSalePayment(b.id, 'UPI')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-black min-h-[36px]" title="Client paid on UPI">UPI ✓</button>
                      </>
                    )}
                  </div>
                </div>
                );
              })}
              {pendingBills.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No pending payments. Clean register!</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Tomorrow's chairs <span className="text-slate-400 font-mono">({tomorrowKey})</span></h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {tomorrowAppts.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                  <p className="font-bold text-white">{a.time} • {a.clientName} • {a.serviceName}</p>
                  {a.phone && <a href={buildWhatsAppLink(a.phone, `Hi ${a.clientName}! Confirming your ${a.serviceName} tomorrow (${a.dateISO} at ${a.time}) at ${salonInfo.name || 'our salon'}. Reply YES to confirm.`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] items-center gap-1"><MessageCircle className="w-3 h-3" /> Confirm</a>}
                </div>
              ))}
              {tomorrowAppts.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Nothing booked tomorrow — message 3 lapsed clients instead.</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">Win back</h3>
              <select value={followLapse} onChange={(e) => setFollowLapse(Number(e.target.value))} className="pro-input pl-2 pr-1 py-1.5 text-[11px] font-bold min-h-[36px]" aria-label="Win-back threshold in days">
                {[30, 60, 90].map((d) => <option key={d} value={d}>{d}+ days away</option>)}
              </select>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {lapsedList.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                  <p className="font-bold text-white truncate">{c.name} <span className="text-amber-300 font-medium">• {c.daysSince}d away</span></p>
                  <p className="text-[11px] text-slate-400">{c.visits || 0} visits • Rs.{Math.round(toNum(c.totalSpend, 0)).toLocaleString('en-IN')} lifetime</p>
                  <a href={buildWhatsAppLink(c.phone, `Hi ${c.name}! We miss you at ${salonInfo.name || 'our salon'}. Come back this week — free head massage with any service. Reply to book!`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px] font-bold min-h-[36px] items-center gap-1"><MessageCircle className="w-3 h-3" /> Win-back</a>
                </div>
              ))}
              {lapsedList.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Nobody lapsed. Your chairs are full!</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'close' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">Day close</h3>
              <input type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="Close date" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Collection</p><p className="text-lg font-black text-white font-mono">{curr}{Math.round(dayT.revenue).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">{dayT.bills} bills</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Service profit</p><p className="text-lg font-black text-emerald-300 font-mono">{curr}{Math.round(dayT.profit).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">after all costs</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Stock orders</p><p className="text-lg font-black text-white font-mono">{curr}{Math.round(dayPurchT).toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">{dayPurch.length} orders</p></div>
              <div className="pro-panel p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net cash</p><p className="text-lg font-black text-white font-mono">{curr}{netCash.toLocaleString('en-IN')}</p><p className="text-[11px] text-slate-400">collection − orders{dayPending > 0 ? ` • ${curr}${Math.round(dayPending).toLocaleString('en-IN')} owed` : ''}</p></div>
            </div>
            <p className="text-[11px] text-slate-400">Fixed daily burn (rent + base pay): <strong className="text-white font-mono">{curr}{dailyBurn.toLocaleString('en-IN')}</strong> • Break-even needs <strong className="text-white font-mono">{curr}{Math.round(toNum(analytics?.breakEvenRevenuePerDay, 0)).toLocaleString('en-IN')}</strong>/day at register.</p>
            <div className="bg-[#100e0c] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Drawer check — by payment mode</p>
              {dayModeSplit.length === 0 && <p className="text-[11px] text-slate-500">No bills this date.</p>}
              {dayModeSplit.map((r) => (
                <div key={r.mode} className="flex justify-between">
                  <span className={r.mode === 'Cash' ? 'text-emerald-300 font-bold' : 'text-slate-300'}>{r.mode === 'Cash' ? 'Cash in drawer (count this!)' : r.mode}</span>
                  <span className="font-mono font-bold text-white">{curr}{r.total.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportDaySales} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Sales CSV</button>
              <button type="button" onClick={exportPurchases} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Orders CSV</button>
              <button type="button" onClick={printDayClose} className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] text-xs font-black min-h-[40px] flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Print close</button>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5 lg:col-span-2">
            <h3 className="text-sm font-extrabold text-white">Register activity — who did what on {closeDate}</h3>
            <p className="text-[11px] text-slate-400">Voids, paid-marking, gifts, stock orders — nothing here can be edited or deleted. If cash and bills ever disagree, this list tells you why.</p>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {(() => {
                const log = (Array.isArray(salonData?.activityLog) ? salonData.activityLog : []).filter((e) => String(e?.ts || '').slice(0, 10) === closeDate).slice(0, 20);
                if (log.length === 0) return <p className="text-xs text-slate-500 text-center py-3">No register moves recorded for this date yet.</p>;
                return log.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#100e0c] border border-slate-800 text-xs">
                    <span className="text-slate-200 truncate">{e.text}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${e.kind === 'void' ? 'bg-rose-500/15 text-rose-300 border-rose-500/40' : e.kind === 'sale' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>{e.kind}</span>
                  </div>
                ));
              })()}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Share2 className="w-4 h-4 text-emerald-300" /> Booking share (online booking, zero commission)</h3>
            <p className="text-xs text-slate-400">No marketplace fees. Clients tap, WhatsApp opens with booking text pre-filled. Print the QR for your desk mirror.</p>
            <div className="flex items-center gap-3 bg-[#100e0c] border border-slate-800 rounded-xl p-3">
              <img src={qrURL} alt="Booking QR code" onError={(e) => { try { e.currentTarget.style.display = 'none'; } catch {} }} className="w-24 h-24 rounded-lg bg-white p-1 shrink-0" loading="lazy" />
              <div className="min-w-0 text-xs space-y-1.5">
                <p className="text-slate-300 break-all leading-snug">{bookingLink}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => copyText('booking', bookingLink)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1">{copied === 'booking' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />} {copied === 'booking' ? 'Copied' : 'Copy link'}</button>
                  <a href={bookingLink} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold min-h-[36px] inline-flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Test booking</a>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 bg-slate-950/60 border border-slate-800 rounded-xl p-3">Desk script: &quot;Scan to book on WhatsApp — reply YES and we hold your chair.&quot;</div>
          </div>
        </div>
      )}
    </div>
  );
}
