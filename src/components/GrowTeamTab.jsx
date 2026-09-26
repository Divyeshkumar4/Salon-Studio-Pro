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
      w.document.write(`<html><head><title>Day Close Reconciliation — ${escapeHtml(closeDate)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;color:#111;line-height:1.4}.h{font-size:17px;font-weight:900;text-align:center;letter-spacing:-0.02em}.s{font-size:11px;color:#666;text-align:center;margin-top:2px}table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:8px 4px;border-bottom:1px dashed #ddd;font-size:12px}.r{text-align:right;font-family:monospace;font-weight:700}.b{font-weight:900;font-size:13px;border-top:1px solid #111;border-bottom:2px solid #111}.note{font-size:10px;color:#777;text-align:center;margin-top:12px;font-style:italic}</style></head><body><div class="h">${escapeHtml(salonInfo.name || 'Shiv Unisex Salon')} — Daily Register Close</div><div class="s">${escapeHtml(closeDate)} • ${dayT.bills} Finalized Invoices</div><table><tr><td>Gross Drawer Collections</td><td class="r">₹${Math.round(dayT.revenue).toLocaleString('en-IN')}</td></tr><tr><td>Retained Service Profit</td><td class="r">₹${Math.round(dayT.profit).toLocaleString('en-IN')}</td></tr><tr><td>Inventory Stock Purchases</td><td class="r">₹${Math.round(dayPurchT).toLocaleString('en-IN')}</td></tr><tr><td>Daily Fixed Obligations (Rent + Base Salaries)</td><td class="r">₹${dailyBurn.toLocaleString('en-IN')}</td></tr><tr><td class="b">Net Operating Cash Balance</td><td class="r b">₹${netCash.toLocaleString('en-IN')}</td></tr></table><div class="note">Certified daily close report generated by Salon Studio Pro.</div><script>window.onload=function(){window.print();}</script></body></html>`);
      w.document.close();
    } catch {}
  };

  // Booking share
  const bookingMsg = `Hello ${salonInfo.name || 'Shiv Unisex Salon'}! I would like to reserve a service appointment. Client Name: ____, Requested Service: ____, Preferred Date & Time: ____. Thank you!`;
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
      w.document.write(`<html><head><title>Monthly P&L Statement — ${escapeHtml(plMonth)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;color:#111;line-height:1.4}.h{font-size:17px;font-weight:900;text-align:center;letter-spacing:-0.02em}.s{font-size:11px;color:#666;text-align:center;margin-top:2px}table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:8px 4px;border-bottom:1px dashed #ddd;font-size:12px}.r{text-align:right;font-family:monospace;font-weight:700}.b{font-weight:900;font-size:13px;border-top:1px solid #111;border-bottom:2px solid #111}.note{font-size:10px;color:#777;text-align:center;margin-top:12px;font-style:italic}</style></head><body><div class="h">${escapeHtml(salonInfo.name || 'Shiv Unisex Salon')} — Monthly Profit & Loss Statement</div><div class="s">Accounting Period: ${escapeHtml(plMonth)} • ${plT.bills} Finalized Transactions</div><table><tr><td>Gross Realized Collections</td><td class="r">₹${Math.round(plT.revenue).toLocaleString('en-IN')}</td></tr><tr><td>Retained Service Profit (Net Margin)</td><td class="r">₹${Math.round(plT.profit).toLocaleString('en-IN')}</td></tr><tr><td>Wholesale Stock Orders</td><td class="r">₹${Math.round(plPurchT).toLocaleString('en-IN')}</td></tr><tr><td>Facility & Overhead Allocation</td><td class="r">₹${plOverheads.toLocaleString('en-IN')}</td></tr><tr><td>Contracted Stylist Base Payroll</td><td class="r">₹${plPayroll.toLocaleString('en-IN')}</td></tr><tr><td class="b">Net Operating Cash Flow</td><td class="r b">₹${plCashNet.toLocaleString('en-IN')}</td></tr><tr><td>Statutory GST Component (${salonInfo.gstEnabled ? `${salonInfo.taxRatePercent || 0}% Included` : 'GST Exempt / Inactive'})</td><td class="r">₹${plGst.toLocaleString('en-IN')}</td></tr></table><div class="note">Official managerial cash flow statement for executive review and chartered accountant tax preparation.</div><script>window.onload=function(){window.print();}</script></body></html>`);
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
    { id: 'packs', label: 'Prepaid Packages', short: 'Packages', icon: Wallet, badge: packOutstanding > 0 ? `₹${Math.round(packOutstanding / 1000)}k bal` : null },
    { id: 'gifts', label: 'Gift Cards', short: 'Gifts', icon: Gift, badge: giftOutstanding > 0 ? `₹${Math.round(giftOutstanding / 1000)}k due` : null },
    { id: 'coupons', label: 'Coupons & Loyalty', short: 'Offers', icon: Ticket },
    { id: 'team', label: 'Team Duty & Payouts', short: 'Payroll', icon: Users },
    { id: 'orders', label: 'Stock Orders', short: 'Stock', icon: Truck },
    { id: 'reports', label: 'Monthly P&L', short: 'P&L', icon: FileBarChart },
    { id: 'follow', label: 'Follow-ups & Dues', short: 'Follow-ups', icon: BellRing, badge: (pendingBills.length + tomorrowAppts.length) > 0 ? `${pendingBills.length + tomorrowAppts.length} due` : null },
    { id: 'close', label: 'Day Close & Cash', short: 'Day Close', icon: CalendarCheck },
  ];

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">Client Retention & Team Operations</p>
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300"><Crown className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">Client Retention, Team Operations & Register Close</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Prepaid memberships, packages, gift cards, team payroll, stock orders, and daily register reconciliation.</p>
          </div>
        </div>
        <div className="mt-4 pt-3 no-print" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div role="tablist" aria-label="Client retention and operational tools" className="flex items-center gap-1 overflow-x-auto touch-scroll scrollbar-none p-1 rounded-xl [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--surface-canvas-hex)' }}>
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
                    active
                      ? 'bg-amber-400/15 border border-amber-400/35 text-amber-200 dark:text-amber-200 light:text-amber-900 light:bg-amber-100/80 light:border-amber-400/40 font-bold shadow-sm'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.short}</span>
                  {t.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                        active
                          ? 'bg-black/25 text-amber-200 dark:text-amber-200 light:bg-amber-200 light:text-amber-950'
                          : 'bg-white/[0.07] text-neutral-300'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {sub === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Membership Plans (Recurring Loyalty & Protected Margins)</h3>
            <div className="space-y-2">
              {membershipPlans.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#0e1017] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-white">{p.name} • {p.discountPercent}% off • {p.validityDays} days validity</p>
                    <p className="text-[11px] text-slate-400">{p.description || ''} • Sells at {curr}{Math.round(toNum(p.price, 0)).toLocaleString('en-IN')}</p>
                  </div>
                  {onDeleteMembershipPlan && <ConfirmDeleteButton onConfirm={() => onDeleteMembershipPlan(p.id)} title="Delete membership plan" ariaLabel={`Delete ${p.name}`} small />}
                </div>
              ))}
              {membershipPlans.length === 0 && <p className="text-xs text-slate-500">No membership plans created yet. Add your first plan below.</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label htmlFor="grow-plan-name" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Plan Name</label>
                <input id="grow-plan-name" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="e.g. Platinum VIP Club" className="surface-canvas-input px-3 py-2.5 text-sm min-h-[44px] w-full" />
              </div>
              <div>
                <label htmlFor="grow-plan-price" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Enrollment Fee</label>
                <div className="relative">
                  <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">₹</span>
                  <input id="grow-plan-price" type="number" value={planPrice} onChange={(e) => setPlanPrice(Number(e.target.value))} placeholder="2500" className="surface-canvas-input pl-7 pr-3 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Plan price in rupees" />
                </div>
              </div>
              <div>
                <label htmlFor="grow-plan-disc" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Discount Rate</label>
                <div className="relative">
                  <input id="grow-plan-disc" type="number" value={planDisc} onChange={(e) => setPlanDisc(Number(e.target.value))} placeholder="10" className="surface-canvas-input pl-3 pr-8 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Plan discount percent" />
                  <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">%</span>
                </div>
              </div>
              <div>
                <label htmlFor="grow-plan-days" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Validity Horizon</label>
                <div className="relative">
                  <input id="grow-plan-days" type="number" value={planDays} onChange={(e) => setPlanDays(Number(e.target.value))} placeholder="90" className="surface-canvas-input pl-3 pr-11 py-2.5 text-sm tabular-nums min-h-[44px] w-full" aria-label="Validity in days" />
                  <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">days</span>
                </div>
              </div>
              <div className="flex items-end">
                <button type="button" onClick={handleAddPlan} className="w-full px-3 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5 transition-colors duration-150"><Plus className="w-4 h-4" /> Add Plan</button>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-white">Enroll Client (Prepaid Cash Collection + Guaranteed Retention)</h3>
            <div>
              <label htmlFor="grow-sell-plan" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Select Membership Plan</label>
              <select id="grow-sell-plan" value={sellPlanId} onChange={(e) => setSellPlanId(e.target.value)} className="surface-canvas-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Plan to sell">
                {membershipPlans.map((p) => <option key={p.id} value={p.id}>{p.name} — {curr}{Math.round(toNum(p.price, 0))} ({p.discountPercent}% off)</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="grow-sell-name" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Client Full Name</label>
                <input id="grow-sell-name" value={sellName} onChange={(e) => setSellName(e.target.value)} placeholder="Client name" className="surface-canvas-input px-3 py-2.5 text-sm min-h-[44px] w-full" />
              </div>
              <div>
                <label htmlFor="grow-sell-phone" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Phone Number</label>
                <input id="grow-sell-phone" value={sellPhone} onChange={(e) => setSellPhone(e.target.value)} placeholder="Phone number" inputMode="tel" className="surface-canvas-input px-3 py-2.5 text-sm tabular-nums min-h-[44px] w-full" />
              </div>
            </div>
            <div>
              <label htmlFor="grow-sell-pay" className="block text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-1">Payment Tender</label>
              <select id="grow-sell-pay" value={sellPayMode} onChange={(e) => setSellPayMode(e.target.value)} className="surface-canvas-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Membership payment mode">
                {['Cash', 'UPI', 'Card', 'Pending'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <button type="button" onClick={handleSellMembership} disabled={!sellName.trim() || membershipPlans.length === 0} className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-b from-[#fce49e] via-[#e5b842] to-[#cca031] text-[#08090c] font-extrabold text-sm min-h-[48px] shadow-xl shadow-amber-500/25 hover:brightness-105 active:scale-[0.98] border border-white/40 tracking-tight transition-all disabled:opacity-40">Enroll Member & Record Payment</button>
            {(() => {
              const mb = sales.filter((s) => toNum(s?.memberDiscountApplied, 0) > 0);
              const rev = mb.reduce((s, b) => s + toNum(b?.total, 0), 0);
              return (
                <p className={mb.length === 0 ? 'text-[11px] font-semibold text-slate-500' : 'text-[11px] font-semibold text-emerald-300'}>
                  {mb.length === 0 ? 'No member-discounted visits recorded yet.' : `${mb.length} member visits • ${curr}${Math.round(rev).toLocaleString('en-IN')} realized revenue at member rates`}
                </p>
              );
            })()}
            <div className="flex gap-1.5">
              {[['active', 'Active Members'], ['all', 'All Records'], ['dead', 'Expired / Cancelled']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setMemFilter(k)} aria-pressed={memFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] border min-h-[40px] transition-all ${memFilter === k ? 'bg-[#e5b842] text-[#08090c] font-bold border-transparent shadow-md shadow-amber-500/20' : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {filteredMems.length === 0 && <p className="text-xs text-slate-500 text-center py-3">{memFilter === 'active' ? 'No active client memberships — enroll your first client above.' : 'No membership records match this filter.'}</p>}
              {filteredMems.map((m) => (
                <div key={m.id} className="bg-[#0e1017] border border-white/[0.08] rounded-xl p-3 hover:border-white/[0.14] transition-all text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{m.clientName} • {m.name} ({m.discountPercent}% off)</p>
                    <p className="text-[11px] text-slate-400">Valid until {(m.endsISO || '').slice(0, 10)} • Paid {curr}{Math.round(toNum(m.amountPaid, 0))} • Status: {m.status}</p>
                  </div>
                  {onDeleteClientMembership && <ConfirmDeleteButton onConfirm={() => onDeleteClientMembership(m.id)} title="Remove membership record" ariaLabel={`Remove membership for ${m.clientName}`} small />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {sub === 'gifts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Issue Prepaid Gift Voucher</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Prepaid upfront cash flow for celebrations, corporate gifts, and holidays. Redeemable across future appointments.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={giftAmt} onChange={(e) => setGiftAmt(Number(e.target.value))} placeholder="Voucher Amount (₹)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Voucher Amount" />
              <input value={giftTo} onChange={(e) => setGiftTo(e.target.value)} placeholder="Recipient or Buyer Name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Recipient Name" />
            </div>
            <input value={giftPhone} onChange={(e) => setGiftPhone(e.target.value)} placeholder="Mobile Number (to WhatsApp voucher code)" inputMode="tel" className="pro-input w-full px-3 py-2.5 text-sm min-h-[44px]" aria-label="Mobile Number" />
            <button type="button" onClick={handleIssueGift} className="w-full py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#08090c] font-black text-sm min-h-[48px] flex items-center justify-center gap-2"><Gift className="w-4 h-4" /> Issue ₹{Math.round(toNum(giftAmt, 0)).toLocaleString('en-IN')} Gift Voucher</button>
            <p className="text-[11px] text-slate-400">Total outstanding voucher liability: <strong className="text-white font-mono">{curr}{Math.round(giftOutstanding).toLocaleString('en-IN')}</strong> — prepaid client funds reserved for future salon visits.</p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={giftSearch} onChange={(e) => setGiftSearch(e.target.value)} placeholder="Search voucher code, recipient name, or phone…" className="pro-input w-full pl-9 pr-3 py-2.5 text-sm min-h-[44px]" aria-label="Search gift vouchers" />
            </div>
            <div className="flex gap-1.5">
              {[['active', 'Active & Usable'], ['all', 'All Vouchers'], ['dead', 'Redeemed / Expired']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setGiftFilter(k)} aria-pressed={giftFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] border min-h-[40px] transition-all ${giftFilter === k ? 'bg-[#e5b842] text-[#08090c] font-bold border-transparent shadow-md shadow-amber-500/20' : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredGifts.map((g) => (
                <div key={g.id} className="p-3 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono font-black text-amber-300">{g.code}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-white">Balance: {curr}{Math.round(giftBalance(g)).toLocaleString('en-IN')}</span>
                      {onDeleteGiftCard && <ConfirmDeleteButton onConfirm={() => onDeleteGiftCard(g.id)} title="Delete voucher record" ariaLabel={`Delete voucher ${g.code}`} small />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Issued to {g.issuedTo}{g.phone ? ` • ${g.phone}` : ''} • Issued {(g.issuedISO || '').slice(0, 10)} (Initial value {curr}{Math.round(toNum(g.amount, 0))}){(() => { const st = giftExpiryStatus(g); if (st.expired) return ' • Expired — redemption disabled'; if (st.label) return ` • ${st.label}`; return ''; })()}</p>
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => copyText(g.id, `Gift Voucher ${g.code} worth ₹${Math.round(toNum(g.amount, 0)).toLocaleString('en-IN')} for ${salonInfo.name || 'Shiv Unisex Salon'}. Available Balance: ₹${Math.round(giftBalance(g)).toLocaleString('en-IN')}. Present this voucher code at front-desk billing.`)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1">{copied === g.id ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />} {copied === g.id ? 'Copied' : 'Copy Voucher Code'}</button>
                    {g.phone && <a href={buildWhatsAppLink(g.phone, `Hello ${g.issuedTo}! Your gift voucher ${g.code} worth ₹${Math.round(toNum(g.amount, 0)).toLocaleString('en-IN')} for ${salonInfo.name || 'Shiv Unisex Salon'} is active. Present this code at checkout to redeem. Available Balance: ₹${Math.round(giftBalance(g)).toLocaleString('en-IN')}. We look forward to welcoming you!`)} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] inline-flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Send via WhatsApp</a>}
                  </div>
                </div>
              ))}
              {filteredGifts.length === 0 && <p className="text-xs text-slate-500 text-center py-4">{giftFilter === 'active' ? 'No active gift vouchers found — issue a new voucher above.' : 'No voucher records found matching this filter.'}</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Promotional Coupons & Controlled Discounts</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Strict percentage incentives with minimum bill thresholds to protect operational profit margins.</p>
            </div>
            <div className="space-y-2">
              {coupons.map((c) => {
                const used = sales.filter((s) => String(s?.couponCode || '').toUpperCase() === String(c.code || '').toUpperCase());
                const usedRev = used.reduce((s, b) => s + toNum(b?.total, 0), 0);
                return (
                <div key={c.id} className="p-3 rounded-xl bg-[#0e1017] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-black text-white">{c.code} • {c.percent}% Discount</p>
                    <p className="text-[11px] text-slate-400">Min. bill requirement: {curr}{Math.round(toNum(c.minBill, 0))} • Status: {c.active === false ? 'Inactive' : 'Active'}{c.expiresISO ? ` • Valid until ${String(c.expiresISO).slice(0, 10)}` : ' • Permanent (No Expiry)'} {c.description ? `• ${c.description}` : ''}</p>
                    <p className="text-[11px] mt-0.5 font-semibold"><span className={used.length === 0 ? 'text-slate-500' : 'text-emerald-300'}>{used.length === 0 ? 'Never redeemed yet' : `Redeemed ${used.length}× • Generated ${curr}${Math.round(usedRev).toLocaleString('en-IN')} gross billing`}</span></p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => onSaveCoupon && onSaveCoupon({ ...c, active: !(c.active !== false) })} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] transition-colors">{c.active === false ? 'Activate' : 'Deactivate'}</button>
                    {onDeleteCoupon && <ConfirmDeleteButton onConfirm={() => onDeleteCoupon(c.id)} title="Delete coupon rule" ariaLabel={`Delete coupon ${c.code}`} small />}
                  </div>
                </div>
                );
              })}
              {coupons.length === 0 && <p className="text-xs text-slate-500 text-center py-2">No active coupon codes created yet.</p>}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input value={cpnCode} onChange={(e) => setCpnCode(e.target.value.toUpperCase())} placeholder="COUPON CODE (e.g. FESTIVE20)" className="pro-input px-3 py-2.5 text-sm font-mono min-h-[44px]" aria-label="Coupon code" />
              <input type="number" value={cpnPct} onChange={(e) => setCpnPct(Number(e.target.value))} placeholder="Discount (%)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Discount percentage" />
              <input type="number" value={cpnMin} onChange={(e) => setCpnMin(Number(e.target.value))} placeholder="Min. Bill (₹)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Minimum bill amount" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-400 font-semibold whitespace-nowrap" htmlFor="cpn-exp">Valid Until (Optional)</label>
              <input id="cpn-exp" type="date" value={cpnExp} onChange={(e) => setCpnExp(e.target.value)} className="pro-input flex-1 px-3 py-2.5 text-sm min-h-[44px]" aria-label="Coupon expiry date" />
              {cpnExp && <button type="button" onClick={() => setCpnExp('')} className="text-[11px] text-slate-400 hover:text-white min-h-[40px] px-2">Clear Date</button>}
            </div>
            {couponError && <p role="alert" className="text-[11px] text-rose-300 font-semibold">{couponError}</p>}
            <button type="button" onClick={handleAddCoupon} className="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-black min-h-[44px] flex items-center justify-center gap-1.5"><Plus className="w-4 h-4" /> Create Promotional Coupon</button>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Client Loyalty Rewards Wallet</h3>
              <p className="text-xs text-slate-400 mt-0.5">Automatic repeat visit engine: Clients accrue <strong className="text-white">1 loyalty reward point per {curr}{LOYALTY.pointsPerRs} spent</strong>. 1 point = {curr}{LOYALTY.rupeePerPoint} billing credit (capped at maximum {LOYALTY.maxRedeemPercent}% of total bill). Points accumulate automatically on finalized bills and can be redeemed chair-side in Daily Business.</p>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {[...clients].sort((a, b) => toNum(b.points, 0) - toNum(a.points, 0)).slice(0, 20).map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{c.name}</p>
                    <p className="text-[11px] text-slate-400">{c.visits || 0} completed visits • {curr}{Math.round(toNum(c.totalSpend, 0)).toLocaleString('en-IN')} lifetime billing</p>
                  </div>
                  <span className="font-mono font-black text-amber-300 shrink-0">{Math.floor(toNum(c.points, 0))} pts ≈ {curr}{Math.floor(toNum(c.points, 0) * LOYALTY.rupeePerPoint)} credit</span>
                </div>
              ))}
              {clients.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Loyalty reward point balances will appear automatically once your first client bill is finalized.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-sm font-extrabold text-white">Daily Stylist Duty & Attendance</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Track shifts and calculate payable days accurately.</p>
              </div>
              {staff.length > 0 && onMarkAttendance && (
                <button type="button" onClick={() => staff.forEach((st) => onMarkAttendance({ dateISO: attDate, staffId: st.id, status: 'present' }))} className="px-3 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-black min-h-[40px] hover:bg-emerald-600/30 transition-colors" title="Mark all rostered stylists present today — adjust individual exceptions below">Mark All Present ✓</button>
              )}
            </div>
            <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Attendance duty date" />
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {staff.map((st) => {
                const cur = markFor(st.id, attDate)?.status || '';
                return (
                  <div key={st.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                    <p className="font-bold text-white">{st.name} <span className="text-slate-400 font-medium">• Contracted Base: {curr}{toNum(st.monthlyBaseSalary, 0).toLocaleString('en-IN')}/mo + {toNum(st.commissionPercent, 0)}% Commission</span></p>
                    <div className="grid grid-cols-4 gap-1.5 mt-2">
                      {[['present', 'Present'], ['half', 'Half Day'], ['absent', 'Absent'], ['leave', 'Paid Leave']].map(([k, label]) => (
                        <button key={k} type="button" onClick={() => onMarkAttendance && onMarkAttendance({ dateISO: attDate, staffId: st.id, status: k })} aria-pressed={cur === k} className={`py-2 rounded-lg text-[11px] font-bold border min-h-[40px] transition-colors ${cur === k ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black' : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'}`}>{label}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
              {staff.length === 0 && <p className="text-xs text-slate-500 py-3 text-center">No stylists found. Add team members in the Staff tab first.</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">Monthly Payroll & Commission Summary</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Calculated from verified attendance and actual service sales.</p>
              </div>
              <input type="month" value={attMonth} onChange={(e) => setAttMonth(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="Payroll accounting month" />
            </div>
            <div className="space-y-2">
              {summary.map((row) => {
                const comm = commissionDueFor(sales, row.staff.id, staff, attMonth);
                const salary = salaryForMonth(row.staff, row.payableDays, salonData?.capacity?.workingDaysPerMonth || 26);
                const open = payoutOpen === row.staff.id;
                const staffBills = open ? sales.filter((s) => s?.staffId === row.staff.id && String(s?.localDate || s?.dateISO || '').slice(0, 7) === attMonth).slice().reverse() : [];
                return (
                  <div key={row.staff.id} className="p-3 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                    <button type="button" onClick={() => setPayoutOpen(open ? '' : row.staff.id)} className="w-full flex items-center justify-between gap-2 text-left min-h-[40px]" aria-expanded={open} title="Tap to inspect every bill contributing to this commission">
                      <p className="font-bold text-white">{row.staff.name} <span className="text-slate-500 font-medium">{open ? '▴' : '▾'}</span></p>
                      <span className="font-mono font-black text-white shrink-0">Total Payout: {curr}{(salary + comm.due).toLocaleString('en-IN')}</span>
                    </button>
                    <p className="text-[11px] text-slate-400 mt-0.5">Duty Breakdown: {row.present} Full, {row.half} Half, {row.absent} Absent, {row.leave} Leave → {row.payableDays} Payable Days = {curr}{salary.toLocaleString('en-IN')} Base Pay + {curr}{comm.due.toLocaleString('en-IN')} Commission ({comm.bills} services billed at {comm.pct}%)</p>
                    {open && (
                      <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 max-h-44 overflow-y-auto pr-1">
                        {staffBills.length === 0 && <p className="text-[11px] text-slate-500">No billed services recorded for this stylist in {attMonth}.</p>}
                        {staffBills.map((b) => (
                          <div key={b.id} className="flex justify-between gap-2 text-[11px]">
                            <span className="text-slate-300 truncate">Invoice #{b.billNo || b.id} • {String(b?.localDate || b?.dateISO || '').slice(0, 10)} • {b.clientName}</span>
                            <span className="font-mono text-white shrink-0">{curr}{Math.round(toNum(b.total, 0)).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={() => printPayoutSlip(row)} className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1.5 transition-colors"><Printer className="w-3 h-3" /> Print Payroll Slip</button>
                  </div>
                );
              })}
              {summary.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No staff members found for monthly payroll calculation.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Truck className="w-4 h-4 text-gold-300" /> Wholesale Stock Purchase Order</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Receive supplier shipments directly into salon inventory with automatic unit-cost tracking.</p>
            </div>
            <input value={poSupplier} onChange={(e) => setPoSupplier(e.target.value)} placeholder="Distributor or Supplier Name (e.g. L'Oréal Professional Direct)" className="pro-input w-full px-3 py-2.5 text-sm min-h-[44px]" aria-label="Supplier Name" />
            <select value={poProductId} onChange={(e) => { setPoProductId(e.target.value); const p = products.find((x) => x.id === e.target.value); if (p) setPoCost(p.packCost); }} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Select Product">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.packSize}{p.unit})</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="1" value={poQty} onChange={(e) => setPoQty(Number(e.target.value))} placeholder="Package Quantity (Packs)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Quantity of packs" />
              <input type="number" min="0" value={poCost} onChange={(e) => setPoCost(Number(e.target.value))} placeholder="Purchase Cost per Pack (₹)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Cost per pack" />
            </div>
            <div className="flex justify-between items-center text-xs py-1 border-t border-slate-800"><span className="text-slate-400 font-semibold">Total Purchase Commitment</span><span className="font-mono font-black text-white text-base">{curr}{poTotal.toLocaleString('en-IN')}</span></div>
            <button type="button" onClick={handleSavePurchase} className="w-full py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#08090c] font-black text-sm min-h-[48px] transition-colors">Record Purchase & Receive into Stock</button>
            <p className="text-[11px] text-slate-400">Total inventory purchases this month: <strong className="text-white font-mono">{curr}{Math.round(poMonthSpend).toLocaleString('en-IN')}</strong></p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Recent Inventory Receipts</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {[...purchases].reverse().slice(0, 25).map((p) => (
                <div key={p.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{p.productName} × {p.qty} pack{p.qty !== 1 ? 's' : ''}</p>
                    <p className="text-[11px] text-slate-400">Received {(p.dateISO || '').slice(0, 10)} • Supplier: {p.supplier}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono font-bold text-white">{curr}{Math.round(toNum(p.totalCost, 0)).toLocaleString('en-IN')}</span>
                    {onDeletePurchase && <ConfirmDeleteButton onConfirm={() => onDeletePurchase(p.id)} title="Delete stock receipt" ariaLabel="Delete stock receipt" small />}
                  </div>
                </div>
              ))}
              {purchases.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No wholesale stock purchase orders recorded yet. Record incoming inventory to maintain live cost tracking.</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'packs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Wallet className="w-4 h-4 text-gold-300" /> Prepaid Service Wallet Plans</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Client-specific prepaid packages with bonus value and clear validity limits — securing client retention without open-ended liability.</p>
            </div>
            <div className="space-y-2">
              {packagePlans.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#0e1017] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-white">{p.name} • Client pays {curr}{Math.round(toNum(p.price, 0)).toLocaleString('en-IN')} → Receives {curr}{Math.round(toNum(p.value, p.price)).toLocaleString('en-IN')} credit</p>
                    <p className="text-[11px] text-slate-400">{p.validityDays} days validity window {p.description ? `• ${p.description}` : ''}</p>
                  </div>
                  {onDeletePackagePlan && <ConfirmDeleteButton onConfirm={() => onDeletePackagePlan(p.id)} title="Delete package plan" ariaLabel={`Delete plan ${p.name}`} small />}
                </div>
              ))}
              {packagePlans.length === 0 && <p className="text-xs text-slate-500 py-2">No package plans configured yet. Create your first plan below.</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={packName} onChange={(e) => setPackName(e.target.value)} placeholder="Plan Name (e.g. Bridal Glow Wallet)" className="pro-input px-3 py-2.5 text-sm min-h-[44px] col-span-2" aria-label="Package Plan Name" />
              <input type="number" value={packPrice} onChange={(e) => setPackPrice(Number(e.target.value))} placeholder="Client Upfront Price (₹)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package price" />
              <input type="number" value={packValue} onChange={(e) => setPackValue(Number(e.target.value))} placeholder="Credit Value Received (₹)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package credit value" />
              <input type="number" value={packDays} onChange={(e) => setPackDays(Number(e.target.value))} placeholder="Validity (Days)" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Package validity days" />
              <button type="button" onClick={handleAddPackPlan} className="px-3 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-[#08090c] text-xs font-black min-h-[44px] flex items-center justify-center gap-1.5 transition-colors"><Plus className="w-4 h-4" /> Create Package Plan</button>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Enroll Client in Prepaid Package</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Collect advance payment upfront; credit automatically applies during subsequent checkout sessions.</p>
            </div>
            <select value={sellPackId} onChange={(e) => setSellPackId(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Select package plan to sell">
              {packagePlans.map((p) => <option key={p.id} value={p.id}>{p.name} — Client pays {curr}{Math.round(toNum(p.price, 0))}, receives {curr}{Math.round(toNum(p.value, p.price))} credit</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input value={sellPackName} onChange={(e) => setSellPackName(e.target.value)} placeholder="Client Full Name" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Client Name" />
              <input value={sellPackPhone} onChange={(e) => setSellPackPhone(e.target.value)} placeholder="Mobile Number" inputMode="tel" className="pro-input px-3 py-2.5 text-sm min-h-[44px]" aria-label="Mobile Number" />
            </div>
            <select value={sellPackPayMode} onChange={(e) => setSellPackPayMode(e.target.value)} className="pro-input w-full px-3 py-2.5 text-xs font-semibold min-h-[44px]" aria-label="Package payment mode">
              {['Cash', 'UPI', 'Card', 'Pending'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button type="button" onClick={handleSellPack} disabled={!sellPackName.trim() || packagePlans.length === 0} className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-sm min-h-[48px] transition-colors duration-150">Enroll Client &amp; Record Prepaid Collection</button>
            <p className="text-[11px] text-slate-400">Total outstanding package liability: <strong className="text-white font-mono">{curr}{Math.round(packOutstanding).toLocaleString('en-IN')}</strong> — committed future salon appointments pre-funded by clients.</p>
            <div className="flex gap-1.5">
              {[['active', 'Active & Usable'], ['all', 'All Packages'], ['dead', 'Fully Redeemed / Expired']].map(([k, label]) => (
                <button key={k} type="button" onClick={() => setPackFilter(k)} aria-pressed={packFilter === k} className={`flex-1 px-2 py-2 rounded-xl text-[11px] border min-h-[40px] transition-all ${packFilter === k ? 'bg-[#e5b842] text-[#08090c] font-bold border-transparent shadow-md shadow-amber-500/20' : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'}`}>{label}</button>
              ))}
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredPacks.length === 0 && <p className="text-xs text-slate-500 text-center py-3">{packFilter === 'active' ? 'No active prepaid packages — enroll your first client above.' : 'No package records match this filter.'}</p>}
              {filteredPacks.map((p) => (
                <div key={p.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{p.clientName} • {p.name}</p>
                    <p className="text-[11px] text-slate-400">Available Balance: {curr}{Math.round(toNum(p.balance, 0))} (Paid {curr}{Math.round(toNum(p.paid, 0))}) • Valid until {(p.endsISO || '').slice(0, 10)} • Status: {p.status}</p>
                  </div>
                  {onDeleteClientPackage && <ConfirmDeleteButton onConfirm={() => onDeleteClientPackage(p.id)} title="Remove client package" ariaLabel="Remove package" small />}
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
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><FileBarChart className="w-4 h-4 text-gold-300" /> Monthly Salon Financial Performance (P&L Summary)</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Comprehensive accounting statement for management review and tax advisory.</p>
              </div>
              <input type="month" value={plMonth} onChange={(e) => setPlMonth(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="Accounting Statement Month" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gross Realized Collections</p>
                <p className="text-lg font-black text-white font-mono">{curr}{Math.round(plT.revenue).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">{plT.bills} finalized bills{(() => { const p = pendingTotalFor(plSales); return p > 0 ? ` • ${curr}${Math.round(p).toLocaleString('en-IN')} uncollected` : ''; })()}</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Retained Service Profit</p>
                <p className="text-lg font-black text-emerald-300 font-mono">{curr}{Math.round(plT.profit).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">After direct products, stylist labor & chair overhead</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inventory Purchases</p>
                <p className="text-lg font-black text-white font-mono">{curr}{Math.round(plPurchT).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">{plPurch.length} wholesale orders placed</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Operating Cash Flow</p>
                <p className={`text-lg font-black font-mono ${plCashNet < 0 ? 'text-rose-300' : 'text-white'}`}>{curr}{plCashNet.toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">Collections − Inventory Orders − Facility Overheads − Base Payroll</p>
              </div>
            </div>
            <div className="bg-[#0e1017] border border-slate-800 rounded-xl p-3 text-xs space-y-1">
              <div className="flex justify-between text-slate-400"><span>Monthly Facility & Overhead Commitment</span><span className="font-mono text-white">{curr}{plOverheads.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-slate-400"><span>Contracted Stylist Base Payroll</span><span className="font-mono text-white">{curr}{plPayroll.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-slate-400"><span>Estimated GST Component in Billing ({salonInfo.gstEnabled ? `${salonInfo.taxRatePercent || 0}% ${salonInfo.taxInclusive !== false ? 'Tax-Inclusive' : 'Tax-Exclusive'}` : 'GST Disabled in Settings'})</span><span className="font-mono text-white">{curr}{plGst.toLocaleString('en-IN')}</span></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportPL} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5 transition-colors"><Download className="w-3.5 h-3.5" /> Export Monthly CSV</button>
              <button type="button" onClick={printPL} className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-black min-h-[40px] flex items-center gap-1.5 transition-colors"><Printer className="w-3.5 h-3.5" /> Print P&L Statement</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:col-span-2">
            <div className="surface-card rounded-2xl p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-white">Register Voids & Cancellation Audit Trail — {plMonth}</h3>
              <p className="text-[11px] text-slate-400">Every cancelled invoice remains recorded with timestamp and reason to maintain full audit accountability and prevent cash leakage.</p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {(() => {
                  const voids = (Array.isArray(salonData?.activityLog) ? salonData.activityLog : []).filter((e) => e?.kind === 'void' && String(e?.ts || '').slice(0, 7) === plMonth);
                  if (voids.length === 0) return <p className="text-xs text-emerald-300 font-semibold py-2">Clean register audit — zero voided transactions recorded this month. ✓</p>;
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
              <h3 className="text-sm font-extrabold text-white">Prepaid Client Service Liabilities</h3>
              <p className="text-[11px] text-slate-400">Total advance collections held for appointments and services yet to be delivered.</p>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between p-2.5 rounded-xl bg-[#0e1017] border border-slate-800"><span className="text-slate-300 font-semibold">Active Gift Vouchers</span><span className="font-mono font-black text-white">{curr}{Math.round(giftOutstanding).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#0e1017] border border-slate-800"><span className="text-slate-300 font-semibold">Prepaid Package Wallets</span><span className="font-mono font-black text-white">{curr}{Math.round(packOutstanding).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[#0e1017] border border-slate-800"><span className="text-slate-300 font-semibold">Active VIP Club Members</span><span className="font-mono font-black text-white">{activeCount} active members</span></div>
                <div className="flex justify-between p-2.5 rounded-xl bg-amber-500/[0.07] border border-amber-500/40 font-bold"><span className="text-amber-200">Total Outstanding Service Obligations</span><span className="font-mono text-amber-200">{curr}{Math.round(giftOutstanding + packOutstanding).toLocaleString('en-IN')}</span></div>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white">Executive Financial Interpretation (30-Second Guide)</h3>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p><strong className="text-white">Gross Collections</strong> reflects physical money collected at the front desk. <strong className="text-white">Retained Service Profit</strong> isolates the true operational margin by subtracting precise product formula usage, stylist labor compensation, and chair-minute overhead from each bill.</p>
              <p><strong className="text-white">Net Operating Cash Flow</strong> equals Collections minus wholesale inventory shipments, monthly facility overheads, and contracted staff base salaries. This is your primary cash liquidity metric for tax planning and salon stability.</p>
              <p><strong className="text-white">Estimated GST</strong> reflects statutory tax provisions calculated from gross billing. Configure your salon's GST registration in Settings and verify reconciliations with your chartered accountant before filing returns.</p>
            </div>
          </div>
        </div>
      )}

      {sub === 'follow' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Outstanding Accounts Receivable <span className="text-rose-300 font-mono">({curr}{Math.round(pendingTotal).toLocaleString('en-IN')})</span></h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {pendingBills.map((b) => {
                let ageDays = 0;
                try {
                  const bd = new Date(saleDateKey(b));
                  const now = new Date(todayKey());
                  if (!Number.isNaN(bd.getTime())) ageDays = Math.max(0, Math.round((now - bd) / 86400000));
                } catch {}
                return (
                <div key={b.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                  <p className="font-bold text-white truncate">
                    {b.clientName} • {curr}{Math.round(toNum(b.total, 0))}
                    <span className={`ml-1.5 text-[9px] font-black px-1.5 py-0.5 rounded-full border align-middle ${ageDays <= 1 ? 'bg-slate-800 text-slate-300 border-slate-700' : ageDays <= 7 ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : 'bg-rose-500/15 text-rose-300 border-rose-500/40'}`}>
                      {ageDays <= 0 ? 'Due Today' : ageDays === 1 ? '1 Day Overdue' : `${ageDays} Days Overdue`}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">{saleDateKey(b)} • {(Array.isArray(b.items) ? b.items : []).map((i) => i?.name).join(', ').slice(0, 60)}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {b.clientPhone && <a href={buildWhatsAppLink(b.clientPhone, `Hello ${b.clientName}! Gentle reminder from ${salonInfo.name || 'Shiv Unisex Salon'}: An outstanding balance of ₹${Math.round(toNum(b.total, 0)).toLocaleString('en-IN')} is pending for your appointment on ${String(b.dateISO || '').slice(0, 10)}. You may settle conveniently via UPI or during your next salon visit. Thank you!`)} target="_blank" rel="noopener noreferrer" className="inline-flex px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] items-center gap-1"><MessageCircle className="w-3 h-3" /> Send Reminder</a>}
                    {onUpdateSalePayment && (
                      <>
                        <button type="button" onClick={() => onUpdateSalePayment(b.id, 'Cash')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-black min-h-[36px] transition-colors" title="Settle pending balance via cash payment">Cash ✓</button>
                        <button type="button" onClick={() => onUpdateSalePayment(b.id, 'UPI')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-black min-h-[36px] transition-colors" title="Settle pending balance via UPI payment">UPI ✓</button>
                      </>
                    )}
                  </div>
                </div>
                );
              })}
              {pendingBills.length === 0 && <p className="text-xs text-slate-500 text-center py-4">All client balances are fully settled — zero pending receivables!</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">Tomorrow's Reserved Chairs <span className="text-slate-400 font-mono">({tomorrowKey})</span></h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {tomorrowAppts.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                  <p className="font-bold text-white">{a.time} • {a.clientName} • {a.serviceName}</p>
                  {a.phone && <a href={buildWhatsAppLink(a.phone, `Hello ${a.clientName}! This is ${salonInfo.name || 'Shiv Unisex Salon'} confirming your appointment for ${a.serviceName} tomorrow (${a.dateISO} at ${a.time}). Please reply YES to confirm your chair reservation. We look forward to seeing you!`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold min-h-[36px] items-center gap-1"><MessageCircle className="w-3 h-3" /> Send Confirmation</a>}
                </div>
              ))}
              {tomorrowAppts.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No appointments scheduled for tomorrow yet — reach out to lapsed clients to fill open chair slots.</p>}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white">Client Win-Back Outreach</h3>
              <select value={followLapse} onChange={(e) => setFollowLapse(Number(e.target.value))} className="pro-input pl-2 pr-1 py-1.5 text-[11px] font-bold min-h-[36px]" aria-label="Win-back inactivity threshold in days">
                {[30, 60, 90].map((d) => <option key={d} value={d}>{d}+ days inactive</option>)}
              </select>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {lapsedList.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                  <p className="font-bold text-white truncate">{c.name} <span className="text-amber-300 font-medium">• {c.daysSince}d away</span></p>
                  <p className="text-[11px] text-slate-400">{c.visits || 0} previous visits • {curr}{Math.round(toNum(c.totalSpend, 0)).toLocaleString('en-IN')} lifetime billing</p>
                  <a href={buildWhatsAppLink(c.phone, `Hello ${c.name}! We miss having you in our salon chairs at ${salonInfo.name || 'Shiv Unisex Salon'}. Treat yourself this week — enjoy a complimentary nourishing scalp massage or conditioning treatment with any haircut or skin service. Reply to reserve your appointment!`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px] font-bold min-h-[36px] items-center gap-1 hover:bg-amber-500/25 transition-colors"><MessageCircle className="w-3 h-3" /> Send VIP Invitation</a>
                </div>
              ))}
              {lapsedList.length === 0 && <p className="text-xs text-slate-500 text-center py-4">All clients have visited recently — your chair retention is running at peak capacity!</p>}
            </div>
          </div>
        </div>
      )}

      {sub === 'close' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">End-of-Day Register Reconciliation</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Verify physical drawer collections, supplier disbursements, and operational break-even.</p>
              </div>
              <input type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} className="pro-input px-3 py-2 text-xs min-h-[40px]" aria-label="Register Close Date" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gross Collections</p>
                <p className="text-lg font-black text-white font-mono">{curr}{Math.round(dayT.revenue).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">{dayT.bills} finalized bills</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Retained Service Profit</p>
                <p className="text-lg font-black text-emerald-300 font-mono">{curr}{Math.round(dayT.profit).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">Net earnings after all cost components</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Stock Disbursements</p>
                <p className="text-lg font-black text-white font-mono">{curr}{Math.round(dayPurchT).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">{dayPurch.length} orders purchased</p>
              </div>
              <div className="pro-panel p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Cash Balance</p>
                <p className="text-lg font-black text-white font-mono">{curr}{netCash.toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-slate-400">Collections − Stock Orders{dayPending > 0 ? ` • ${curr}${Math.round(dayPending).toLocaleString('en-IN')} uncollected` : ''}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">Fixed Daily Overhead Commitment (Rent + Base Salaries): <strong className="text-white font-mono">{curr}{dailyBurn.toLocaleString('en-IN')}</strong> • Break-Even Target: <strong className="text-white font-mono">{curr}{Math.round(toNum(analytics?.breakEvenRevenuePerDay, 0)).toLocaleString('en-IN')}</strong> required per operating day.</p>
            <div className="bg-[#0e1017] border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Physical Drawer Verification — By Tender Mode</p>
              {dayModeSplit.length === 0 && <p className="text-[11px] text-slate-500 py-1">No transactions recorded for this date.</p>}
              {dayModeSplit.map((r) => (
                <div key={r.mode} className="flex justify-between items-center py-0.5">
                  <span className={r.mode === 'Cash' ? 'text-emerald-300 font-bold' : 'text-slate-300'}>{r.mode === 'Cash' ? 'Physical Cash in Register (Count Drawer!)' : `${r.mode} Collections`}</span>
                  <span className="font-mono font-bold text-white">{curr}{r.total.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportDaySales} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5 transition-colors"><Download className="w-3.5 h-3.5" /> Export Sales CSV</button>
              <button type="button" onClick={exportPurchases} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold min-h-[40px] flex items-center gap-1.5 transition-colors"><Download className="w-3.5 h-3.5" /> Export Orders CSV</button>
              <button type="button" onClick={printDayClose} className="px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-black min-h-[40px] flex items-center gap-1.5 transition-colors"><Printer className="w-3.5 h-3.5" /> Print Reconciliation</button>
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5 lg:col-span-2">
            <h3 className="text-sm font-extrabold text-white">Daily Register Activity & Audit Log — {closeDate}</h3>
            <p className="text-[11px] text-slate-400">Immutable ledger tracking voids, payment status modifications, vouchers, and wholesale orders. Ensures zero discrepancy between drawer cash and recorded billing.</p>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {(() => {
                const log = (Array.isArray(salonData?.activityLog) ? salonData.activityLog : []).filter((e) => String(e?.ts || '').slice(0, 10) === closeDate).slice(0, 20);
                if (log.length === 0) return <p className="text-xs text-slate-500 text-center py-3">No register audit events recorded for this date yet.</p>;
                return log.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0e1017] border border-slate-800 text-xs">
                    <span className="text-slate-200 truncate">{e.text}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${e.kind === 'void' ? 'bg-rose-500/15 text-rose-300 border-rose-500/40' : e.kind === 'sale' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>{e.kind}</span>
                  </div>
                ));
              })()}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Share2 className="w-4 h-4 text-emerald-300" /> Direct WhatsApp Appointment Booking (Zero Marketplace Commissions)</h3>
              <p className="text-xs text-slate-400 mt-0.5">Retain 100% of your earnings. Clients tap the link or scan the QR code to open WhatsApp with a pre-configured reservation request. Display the printed QR card at your reception desk or styling mirrors.</p>
            </div>
            <div className="flex items-center gap-3 bg-[#0e1017] border border-slate-800 rounded-xl p-3">
              <img src={qrURL} alt="Salon WhatsApp Booking QR Code" onError={(e) => { try { e.currentTarget.style.display = 'none'; } catch {} }} className="w-24 h-24 rounded-lg bg-white p-1 shrink-0" loading="lazy" />
              <div className="min-w-0 text-xs space-y-1.5">
                <p className="text-slate-300 break-all leading-snug">{bookingLink}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => copyText('booking', bookingLink)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold min-h-[36px] flex items-center gap-1 transition-colors">{copied === 'booking' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />} {copied === 'booking' ? 'Copied' : 'Copy Booking Link'}</button>
                  <a href={bookingLink} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold min-h-[36px] inline-flex items-center gap-1 transition-colors"><MessageCircle className="w-3 h-3" /> Test Booking Link</a>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 bg-slate-950/60 border border-slate-800 rounded-xl p-3">Front-Desk Display Prompt: &quot;Scan the QR code to schedule your next appointment directly on WhatsApp — reply YES to reserve your chair instantly.&quot;</div>
          </div>
        </div>
      )}
    </div>
  );
}
