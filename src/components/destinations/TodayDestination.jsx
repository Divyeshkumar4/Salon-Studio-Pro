import React, { useMemo, useState, useEffect } from 'react';
import {
  Receipt,
  CalendarDays,
  BarChart3,
  CalendarCheck,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  Copy,
  Check,
  MessageCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculateBreakEvenSensitivity,
  getEffectiveTaxRate,
  applyBillDiscount,
  backOutInclusiveTax,
  splitStylistCommission,
  summarizeSalesAccounting,
} from '../../utils/pricingCalculations';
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
  getAppointmentsForDate,
  buildBillText,
  buildWhatsAppLink,
  uniqueBillId,
} from '../../utils/salesAnalytics';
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
  purchasesForDate,
  pendingTotalFor,
  toCSV,
  downloadCSV,
  copyTextToClipboard,
  escapeHtml,
  makeUniqueId,
} from '../../utils/opsExtended';
import { Button, MoneyText, StatusBadge, TextInput, SelectInput, ConfirmDialog, EmptyState } from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'bill', label: 'New Bill', Icon: Receipt },
  { id: 'appts', label: 'Appointments', Icon: CalendarDays },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'close', label: 'Day Close', Icon: CalendarCheck },
];

const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Pending'];
const BILLS_PAGE_SIZE = 20;

export default function TodayDestination({
  salonData,
  analytics,
  initialSubTab = 'bill',
  pendingQuoteDraft = null,
  onClearQuoteDraft,
  onCreateSale,
  onDeleteSale,
  onSaveAppointment,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onUpdateSalePayment,
  onArchiveOldSales,
  onUpdateSaleStaff,
  onNavigateToMenu,
}) {
  const { error: toastError, success: toastSuccess } = useToast();
  const salonInfo = salonData?.salonInfo || {};
  const curr = salonInfo.currency || '₹';
  const services = useMemo(
    () => (Array.isArray(salonData?.services) ? salonData.services : []),
    [salonData?.services]
  );
  const staff = useMemo(
    () => (Array.isArray(salonData?.staff) ? salonData.staff : []),
    [salonData?.staff]
  );
  const clients = useMemo(
    () => (Array.isArray(salonData?.clients) ? salonData.clients : []),
    [salonData?.clients]
  );

  const [sub, setSub] = useState(initialSubTab || 'bill');
  const [beScenario, setBeScenario] = useState('mix'); // Default: Salon Mix

  useEffect(() => {
    if (initialSubTab) setSub(initialSubTab);
  }, [initialSubTab]);

  // POS Bill State
  const [billSearch, setBillSearch] = useState('');
  const [billCategory, setBillCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [billClient, setBillClient] = useState('');
  const [billPhone, setBillPhone] = useState('');
  const [billStaffId, setBillStaffId] = useState(salonInfo.defaultCostingStaffId || staff[0]?.id || 'blended');
  const [billDiscount, setBillDiscount] = useState(0);
  const [billPayMode, setBillPayMode] = useState('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [giftInput, setGiftInput] = useState('');
  const [loyaltyRs, setLoyaltyRs] = useState(0);
  const [packageRs, setPackageRs] = useState(0);
  const [showTenders, setShowTenders] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveArmed, setSaveArmed] = useState('');
  const [lastBill, setLastBill] = useState(null);
  const [copiedBillId, setCopiedBillId] = useState('');

  // Appointments state
  const [apptDate, setApptDate] = useState(() => todayKey());
  const [apptClient, setApptClient] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [apptTime, setApptTime] = useState('11:00');
  const [apptServiceId, setApptServiceId] = useState(() => services[0]?.id || '');
  const [apptStaffId, setApptStaffId] = useState(() => staff[0]?.id || 'blended');

  useEffect(() => {
    if (billStaffId !== 'blended' && !staff.some((s) => s.id === billStaffId)) {
      setBillStaffId(salonInfo.defaultCostingStaffId || staff[0]?.id || 'blended');
    }
    if (apptStaffId !== 'blended' && !staff.some((s) => s.id === apptStaffId)) {
      setApptStaffId(staff[0]?.id || 'blended');
    }
  }, [staff, billStaffId, apptStaffId, salonInfo.defaultCostingStaffId]);

  useEffect(() => {
    if (services.length > 0 && !services.some((s) => s.id === apptServiceId)) {
      setApptServiceId(services[0].id);
    }
  }, [services, apptServiceId]);

  // Reports pagination & void confirm
  const [visibleBillsCount, setVisibleBillsCount] = useState(BILLS_PAGE_SIZE);
  const [archiveConfirmCount, setArchiveConfirmCount] = useState(0);

  // Day close state
  const [closeDate, setCloseDate] = useState(() => todayKey());
  const [countedCash, setCountedCash] = useState('');

  // Handle incoming Quick Quote draft
  useEffect(() => {
    if (!pendingQuoteDraft) return;
    setSub('bill');
    const qDur = Math.max(1, toFinite(pendingQuoteDraft.durationMinutes, 30));
    setCart((prev) => [
      ...prev,
      {
        serviceId: makeUniqueId('quote'),
        customName: pendingQuoteDraft.name || 'Custom Quote Service',
        customPrice: toFinite(pendingQuoteDraft.unitPrice, 0),
        customDuration: qDur,
        customHandsOn: Math.min(qDur, Math.max(0, toFinite(pendingQuoteDraft.handsOnMinutes ?? qDur, qDur))),
        customProductCost: Math.max(0, toFinite(pendingQuoteDraft.productCost, 0)),
        qty: 1,
      },
    ]);
    if (pendingQuoteDraft.staffId) setBillStaffId(pendingQuoteDraft.staffId);
    onClearQuoteDraft?.();
  }, [pendingQuoteDraft, onClearQuoteDraft]);

  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);
  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category).filter(Boolean))).sort(),
    [services]
  );

  // Live Sales KPIs (Local date)
  const todayStr = todayKey();
  const allSales = useMemo(() => getSalesList(salonData), [salonData]);
  const todaySales = useMemo(() => getTodaySales(salonData, todayStr), [salonData, todayStr]);
  const todaySummary = useMemo(() => sumSales(todaySales), [todaySales]);
  const sensitivity = useMemo(
    () => calculateBreakEvenSensitivity(salonData, analytics),
    [salonData, analytics]
  );

  const breakEvenTargets = {
    low: {
      label: sensitivity.lowName || 'Cuts & Grooming',
      clients: sensitivity.dailyClientsLow,
      ticket: sensitivity.lowTicket,
      perChair: sensitivity.perChairLow,
    },
    mix: {
      label: 'Salon Mix',
      clients: sensitivity.dailyClientsMix,
      ticket: sensitivity.mixTicket,
      perChair: sensitivity.perChairMix,
    },
    avg: {
      label: 'Menu Average',
      clients: sensitivity.dailyClientsAvg,
      ticket: sensitivity.avgTkt,
      perChair: sensitivity.perChairAvg,
    },
    high: {
      label: sensitivity.highName || 'Treatments',
      clients: sensitivity.dailyClientsHigh,
      ticket: sensitivity.highTicket,
      perChair: sensitivity.perChairHigh,
    },
  };
  const activeBE = breakEvenTargets[beScenario] || breakEvenTargets.mix;
  const breakEvenPct =
    activeBE.clients > 0
      ? Math.min(100, Math.round((todaySummary.serviceBills / activeBE.clients) * 100))
      : 100;

  // Cart Details + Billing Math routed strictly through pricingCalculations.js
  const cartDetailed = useMemo(() => {
    return cart
      .map((item) => {
        if (item.customPrice !== undefined) {
          const price = toFinite(item.customPrice, 0);
          const qDur = Math.max(1, toFinite(item.customDuration, 30));
          return {
            ...item,
            svc: {
              id: item.serviceId,
              name: item.customName || 'Custom Service',
              currentMenuPrice: price,
              durationMinutes: qDur,
              handsOnMinutes: Math.min(qDur, Math.max(0, toFinite(item.customHandsOn ?? qDur, qDur))),
              customProductCost: Math.max(0, toFinite(item.customProductCost ?? item.customBaseCost, 0)),
              materials: [],
            },
            unitPrice: price,
            lineTotal: price * (item.qty || 1),
          };
        }
        const svc = serviceById.get(item.serviceId);
        if (!svc) return null;
        const unitPrice = toFinite(svc.currentMenuPrice, 0);
        return {
          ...item,
          svc,
          unitPrice,
          lineTotal: unitPrice * (item.qty || 1),
        };
      })
      .filter(Boolean);
  }, [cart, serviceById]);

  const billSubtotal = useMemo(
    () => cartDetailed.reduce((sum, c) => sum + c.lineTotal, 0),
    [cartDetailed]
  );

  const matchedClient = useMemo(
    () => matchClient(clients, billClient, billPhone),
    [clients, billClient, billPhone]
  );
  const clientPoints = toFinite(matchedClient?.points, 0);

  const memberDeal = useMemo(() => {
    try {
      return activeMembershipFor(salonData?.clientMemberships, {
        name: billClient,
        phone: billPhone,
      });
    } catch {
      return null;
    }
  }, [salonData?.clientMemberships, billClient, billPhone]);

  const couponDeal = useMemo(() => {
    const code = couponInput.trim();
    if (!code) return null;
    const c = findCoupon(salonData?.coupons, code);
    const v = validateCoupon(c, billSubtotal);
    return { ...v, code: c?.code || code.toUpperCase() };
  }, [salonData?.coupons, couponInput, billSubtotal]);

  const discountCap = Math.max(0, Math.min(90, toFinite(salonInfo.maxManualDiscount, 40)));
  const effDiscount = useMemo(() => {
    const manual = Math.max(0, Math.min(90, Math.min(Number(billDiscount) || 0, discountCap)));
    const mem = memberDeal ? Math.max(0, Math.min(50, toFinite(memberDeal.discountPercent, 0))) : 0;
    const cpn = couponDeal?.ok ? Math.max(0, Math.min(60, toFinite(couponDeal.percent, 0))) : 0;
    return Math.max(manual, mem, cpn);
  }, [billDiscount, discountCap, memberDeal, couponDeal]);

  // PricingCalculations: Discount -> Loyalty -> Tax -> Commission split
  const discountResult = useMemo(
    () => applyBillDiscount(billSubtotal, effDiscount),
    [billSubtotal, effDiscount]
  );
  const maxLoyalty = useMemo(
    () => maxLoyaltyRedeemRs(discountResult.afterDiscount, clientPoints),
    [discountResult.afterDiscount, clientPoints]
  );
  const loyaltyUse = Math.max(0, Math.min(maxLoyalty, Math.floor(toFinite(loyaltyRs, 0))));
  const preTaxBill = Math.max(0, discountResult.afterDiscount - loyaltyUse);
  const billTaxInfo = useMemo(() => {
    const taxRate = getEffectiveTaxRate(salonInfo);
    const inclusive = salonInfo.taxInclusive !== false;
    return backOutInclusiveTax(preTaxBill, taxRate, inclusive);
  }, [preTaxBill, salonInfo]);
  const roundedBillTax = Math.round(billTaxInfo.taxAmount);
  const billTotal = billTaxInfo.taxInclusive ? preTaxBill : preTaxBill + roundedBillTax;

  const giftTender = useMemo(() => {
    const g = findGiftCard(salonData?.giftCards, giftInput);
    if (!g) {
      return {
        ok: giftInput.trim() ? false : null,
        amount: 0,
        reason: giftInput.trim() ? 'Gift card not found.' : '',
      };
    }
    if (giftExpiryStatus(g).expired) {
      return { ok: false, amount: 0, reason: 'Card has expired.' };
    }
    const bal = giftBalance(g);
    if (bal <= 0) return { ok: false, amount: 0, reason: 'Card balance is zero.' };
    return { ok: true, amount: Math.min(bal, billTotal), code: g.code, balance: bal };
  }, [salonData?.giftCards, giftInput, billTotal]);

  const clientPacks = useMemo(() => {
    try {
      return activePackagesFor(salonData?.clientPackages, { name: billClient, phone: billPhone });
    } catch {
      return [];
    }
  }, [salonData?.clientPackages, billClient, billPhone]);
  const topPack = clientPacks[0] || null;
  const giftApplied = giftTender?.ok ? giftTender.amount : 0;
  const maxPackage = topPack
    ? Math.min(toFinite(topPack.balance, 0), Math.max(0, billTotal - giftApplied))
    : 0;
  const packageUse = Math.max(0, Math.min(maxPackage, Math.floor(toFinite(packageRs, 0))));

  const billProfit = useMemo(() => {
    const staffRate = billStaffId === 'blended' ? null : staff.find((s) => s.id === billStaffId) || null;
    const fallbackComm = staffRate ? toFinite(staffRate.commissionPercent, 0) : 0;
    const split = splitStylistCommission(
      cartDetailed,
      billTaxInfo.netRevenue,
      billSubtotal,
      fallbackComm,
      salonData,
      billStaffId
    );
    return split.estimatedProfit;
  }, [cartDetailed, billTaxInfo.netRevenue, billSubtotal, billStaffId, staff, salonData]);

  const billServiceResults = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return services
      .filter((s) => {
        if (billCategory !== 'all' && s.category !== billCategory) return false;
        if (!q) return true;
        return `${s.name} ${s.category}`.toLowerCase().includes(q);
      })
      .slice(0, 32);
  }, [services, billCategory, billSearch]);

  const addToCart = (serviceId) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.serviceId === serviceId);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? { ...c, qty: Math.min(9, (c.qty || 1) + 1) } : c));
      }
      return [...prev, { serviceId, qty: 1 }];
    });
  };

  const setCartQty = (serviceId, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => c.serviceId !== serviceId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.serviceId === serviceId ? { ...c, qty: Math.min(9, nextQty) } : c))
    );
  };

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
    setTimeout(() => setSaving(false), 1200);

    const now = new Date();
    const staffName =
      billStaffId === 'blended'
        ? 'Team'
        : staff.find((x) => x.id === billStaffId)?.name || 'Team';

    const resolvedPayMode =
      billTotal > 0 && giftApplied + packageUse >= billTotal
        ? giftApplied > 0 && packageUse > 0
          ? 'Gift + Package'
          : giftApplied > 0
          ? 'Gift Card'
          : 'Package'
        : billPayMode;

    const sale = {
      id: uniqueBillId(),
      kind: 'service',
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
      taxAmount: roundedBillTax,
      taxInclusive: billTaxInfo.taxInclusive,
      taxRatePercent: billTaxInfo.taxRatePercent,
      profit: billProfit,
      paymentMode: resolvedPayMode,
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
  };

  const handleCopyBill = async (sale) => {
    const s = sale || lastBill;
    if (!s) return;
    const text = buildBillText({ salonName: salonInfo.name, sale: s, salonInfo });
    const copied = await copyTextToClipboard(text);
    if (copied) {
      setCopiedBillId(s.id || 'last');
      setTimeout(() => setCopiedBillId(''), 1800);
      toastSuccess('Bill receipt copied to clipboard.');
    } else {
      toastError('Copy blocked by browser permissions.');
    }
  };

  const handlePrintBill = (sale) => {
    const s = sale || lastBill;
    if (!s) return;
    try {
      const w = window.open('', '_blank', 'width=420,height=640');
      if (!w) {
        window.print();
        return;
      }
      w.opener = null;
      const rows = (Array.isArray(s.items) ? s.items : [])
        .map(
          (it) =>
            `<tr><td>${escapeHtml(it?.name || 'Service')}</td><td style="text-align:center">${toFinite(it?.qty, 1)}</td><td style="text-align:right">${escapeHtml(curr)}${Math.round(toFinite(it?.price, 0) * toFinite(it?.qty, 1))}</td></tr>`
        )
        .join('');
      const taxRow = toFinite(s.taxAmount, 0) > 0
        ? `<div class="r" style="font-size:12px;color:#444;margin-bottom:4px">${s.taxInclusive === false ? 'GST Added (Extra)' : 'GST Included'}: ${escapeHtml(curr)}${Math.round(toFinite(s.taxAmount, 0))}</div>`
        : '';
      w.document.write(
        `<html><head><title>Bill ${escapeHtml(s.billNo || s.id)}</title><style>body{font-family:system-ui,sans-serif;padding:20px;color:#111}table{width:100%;border-collapse:collapse;margin:12px 0}td,th{padding:6px 4px;border-bottom:1px dashed #ccc;font-size:13px}.c{text-align:center}.r{text-align:right}</style></head><body><div class="c"><strong>${escapeHtml(salonInfo.name || 'Salon')}</strong></div><div class="c" style="font-size:12px;color:#555">${escapeHtml(saleDateKey(s))} ${escapeHtml(s.timeLabel || '')}</div><p style="font-size:12px">Bill: ${escapeHtml(s.billNo || s.id)}<br/>Client: ${escapeHtml(s.clientName || 'Walk-in')}<br/>Stylist: ${escapeHtml(s.staffName || 'Team')} (${escapeHtml(s.paymentMode || 'Cash')})</p><table><tr><th style="text-align:left">Service</th><th>Qty</th><th style="text-align:right">Amount</th></tr>${rows}</table>${taxRow}<div class="r"><strong>Total: ${escapeHtml(curr)}${Math.round(toFinite(s.total, 0))}</strong></div><script>window.onload=function(){window.print();}</script></body></html>`
      );
      w.document.close();
    } catch {
      window.print();
    }
  };

  // Appointments logic
  const dayAppointments = useMemo(
    () => getAppointmentsForDate(salonData, apptDate),
    [salonData, apptDate]
  );

  const handleAddAppt = (e) => {
    e.preventDefault();
    if (!apptClient.trim()) {
      toastError('Enter client name before saving an appointment.');
      return;
    }
    if (!onSaveAppointment) return;
    const svc = serviceById.get(apptServiceId) || services[0];
    const st = staff.find((x) => x.id === apptStaffId);
    onSaveAppointment({
      id: makeUniqueId('apt'),
      dateISO: apptDate,
      time: apptTime || '11:00',
      clientName: apptClient.trim(),
      clientPhone: apptPhone.trim(),
      serviceId: svc?.id || '',
      serviceName: svc?.name || 'Service',
      staffId: st?.id || 'blended',
      staffName: st?.name || 'Team',
      status: 'booked',
    });
    setApptClient('');
    setApptPhone('');
    toastSuccess('Appointment booked.');
  };

  // Reports analytics
  const last7Days = useMemo(() => getLast7DaysSeries(salonData), [salonData]);
  const max7Rev = useMemo(
    () => Math.max(1, ...last7Days.map((d) => toFinite(d.revenue, 0))),
    [last7Days]
  );
  const paymentSplit = useMemo(() => getPaymentSplit(allSales), [allSales]);
  const staffBoard = useMemo(() => getStaffLeaderboard(allSales, staff), [allSales, staff]);
  const topServices = useMemo(() => getTopServices(allSales, 5), [allSales]);
  const reversedBills = useMemo(() => [...allSales].reverse(), [allSales]);
  const shownBills = useMemo(
    () => reversedBills.slice(0, visibleBillsCount),
    [reversedBills, visibleBillsCount]
  );

  const sixMonthsCutoff = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 6);
    return todayKey(d);
  }, []);
  const oldBillsCount = useMemo(
    () => allSales.filter((s) => saleDateKey(s) < sixMonthsCutoff).length,
    [allSales, sixMonthsCutoff]
  );

  const todayAccounting = useMemo(
    () => summarizeSalesAccounting(todaySales, salonData),
    [todaySales, salonData]
  );

  // Day Close calculations (local date + split-tender cash drawer safe + prepaid liability T-109)
  const daySalesClose = useMemo(
    () => allSales.filter((s) => saleDateKey(s) === closeDate),
    [allSales, closeDate]
  );
  const dayCloseTotals = useMemo(() => sumSales(daySalesClose), [daySalesClose]);
  const dayAccounting = useMemo(
    () => summarizeSalesAccounting(daySalesClose, salonData),
    [daySalesClose, salonData]
  );
  const dayPurchases = useMemo(
    () => purchasesForDate(salonData?.purchases, closeDate),
    [salonData?.purchases, closeDate]
  );
  const dayPurchasesTotal = useMemo(
    () => dayPurchases.reduce((s, p) => s + toFinite(p?.totalCost, 0), 0),
    [dayPurchases]
  );
  const dayPending = useMemo(() => pendingTotalFor(daySalesClose), [daySalesClose]);
  const expectedDrawerCash = useMemo(() => {
    let cash = 0;
    for (const s of daySalesClose) {
      if (String(s?.paymentMode || '').toLowerCase() !== 'cash') continue;
      const tot = Math.max(0, toFinite(s?.total, 0));
      const nonCash = Math.min(tot, toFinite(s?.giftAmount, 0) + toFinite(s?.packageRedeemed, 0));
      cash += Math.max(0, tot - nonCash);
    }
    return Math.round(cash - dayPurchasesTotal);
  }, [daySalesClose, dayPurchasesTotal]);
  const dailyFixedBurn = Math.round(toFinite(analytics?.dailyFixedCommitment, 0));
  const netCashClose = Math.round(dayAccounting.cashCollected - dayPending - dayPurchasesTotal);

  const handleExportDayCloseCsv = () => {
    const rows = daySalesClose.map((s) => [
      saleDateKey(s),
      s?.timeLabel || '',
      s?.clientName || '',
      s?.clientPhone || '',
      (s?.items || []).map((i) => `${i?.name} x${i?.qty}`).join(' | '),
      s?.total ?? 0,
      s?.profit ?? 0,
      s?.paymentMode || '',
      s?.staffName || '',
    ]);
    const ok = downloadCSV(
      `day_close_${closeDate}.csv`,
      toCSV(rows, ['Date', 'Time', 'Client', 'Phone', 'Items', 'Total', 'Profit', 'Payment', 'Stylist'])
    );
    if (!ok) {
      toastError('Download blocked — allow downloads in your browser.');
    } else {
      toastSuccess(`Exported ${daySalesClose.length} ${daySalesClose.length === 1 ? 'bill' : 'bills'} for ${closeDate}.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Anchor Hero Card */}
      <section className="pro-card anchor-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-sm font-medium text-[var(--text-secondary)]">
              Today&apos;s salon pulse · {todayStr}
            </h1>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <MoneyText value={todayAccounting.cashCollected} currency={curr} className="kpi-hero" />
              <span className="text-sm text-[var(--text-secondary)]">
                collected across <strong className="text-[var(--text-primary)] nums-tabular">{todayAccounting.bills}</strong>{' '}
                {todayAccounting.bills === 1 ? 'bill' : 'bills'}
                {todayAccounting.prepaidSold > 0 && (
                  <>
                    {' '}({curr}{Math.round(todayAccounting.serviceRevenue).toLocaleString('en-IN')} service + {curr}
                    {Math.round(todayAccounting.prepaidSold).toLocaleString('en-IN')} prepaid liability)
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Recognized service profit today:{' '}
              <MoneyText
                value={todayAccounting.recognizedProfit}
                currency={curr}
                tone={todayAccounting.recognizedProfit < 0 ? 'danger' : 'ink'}
                className="font-semibold"
              />{' '}
              after products, labor, overhead &amp; commission
              {todayAccounting.prepaidSold > 0 ? ' (prepaid deposits excluded until redeemed).' : '.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {analytics?.lossCount > 0 && onNavigateToMenu && (
              <Button variant="danger-soft" size="md" onClick={onNavigateToMenu}>
                <AlertTriangle className="w-4 h-4" />
                <span>{analytics.lossCount} losing services</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              variant="primary"
              className="btn-dominant"
              onClick={() => setSub('bill')}
            >
              <Plus className="w-4 h-4" />
              <span>New Bill</span>
            </Button>
          </div>
        </div>

        {/* Plain-language Break-Even Bar + Scenario Selector (default: Salon Mix) */}
        <div className="pro-panel p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-semibold text-[var(--text-primary)]">
                Daily break-even pace:{' '}
                <span className="nums-tabular">
                  {todaySummary.bills} / {activeBE.clients} clients
                </span>
              </span>
              <span className="text-[var(--text-muted)] ml-2">
                ({activeBE.label}, ~{curr}
                {activeBE.ticket} avg ticket · {activeBE.perChair} clients/chair)
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {Object.entries(breakEvenTargets).map(([k, info]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBeScenario(k)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                    beScenario === k
                      ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                      : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {k === 'mix' ? 'Salon Mix' : info.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[var(--bg-surface-3)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--brand)] transition-[width] duration-200"
              style={{ width: `${breakEvenPct}%` }}
            />
          </div>
        </div>

        {/* Clean sub-navigation */}
        <div
          role="tablist"
          aria-label="Today workspace sections"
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

      {/* 1. POS BILLING */}
      {sub === 'bill' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Service Catalog Picker */}
          <div className="lg:col-span-7 pro-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={billSearch}
                  onChange={(e) => setBillSearch(e.target.value)}
                  placeholder="Search service to add to bill..."
                  aria-label="Search service"
                  className="w-full min-h-[44px] pl-9 pr-3 text-sm rounded-lg"
                />
              </div>
              <select
                aria-label="Filter category"
                value={billCategory}
                onChange={(e) => setBillCategory(e.target.value)}
                className="min-h-[44px] px-3 text-sm rounded-lg sm:w-44"
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[460px] overflow-y-auto pr-1">
              {billServiceResults.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => addToCart(svc.id)}
                  className="min-h-[56px] p-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left flex items-center justify-between gap-2 cursor-pointer focus-ring"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {svc.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {svc.category} · {svc.durationMinutes || 30} min
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <MoneyText value={svc.currentMenuPrice} currency={curr} className="text-sm font-semibold" />
                    <Plus className="w-4 h-4 text-[var(--brand-text)]" />
                  </div>
                </button>
              ))}
              {billServiceResults.length === 0 && (
                <div className="sm:col-span-2 py-8 text-center text-sm text-[var(--text-secondary)]">
                  No matching services found.
                </div>
              )}
            </div>
          </div>

          {/* Current Ticket */}
          <div className="lg:col-span-5 space-y-4">
            <div className="pro-card p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Current bill
                </h2>
                {cartDetailed.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    Clear items
                  </button>
                )}
              </div>

              {cartDetailed.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)] py-6 text-center pro-panel">
                  Tap services on the left to build a client bill.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {cartDetailed.map((c) => (
                    <div
                      key={c.serviceId}
                      className="pro-panel p-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-[var(--text-primary)] truncate">
                          {c.svc.name}
                        </div>
                        <MoneyText value={c.unitPrice} currency={curr} className="text-[var(--text-muted)]" />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setCartQty(c.serviceId, (c.qty || 1) - 1)}
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono font-semibold text-[var(--text-primary)]">
                          {c.qty || 1}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setCartQty(c.serviceId, (c.qty || 1) + 1)}
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <MoneyText value={c.lineTotal} currency={curr} className="font-semibold w-16 text-right shrink-0" />
                    </div>
                  ))}
                </div>
              )}

              {/* Client & Stylist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <TextInput
                  label="Client name"
                  value={billClient}
                  onChange={(e) => setBillClient(e.target.value)}
                  placeholder="Walk-in"
                />
                <TextInput
                  label="Phone (optional)"
                  type="tel"
                  value={billPhone}
                  onChange={(e) => setBillPhone(e.target.value)}
                  placeholder="For membership & points"
                />
              </div>

              <SelectInput
                label="Stylist"
                value={billStaffId}
                onChange={(e) => setBillStaffId(e.target.value)}
              >
                <option value="blended">Team (split / default)</option>
                {staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </SelectInput>

              {/* Discount (1% smooth control!) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Discount (%)</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {effDiscount}%{memberDeal ? ` (${memberDeal.planName || 'Member'})` : ''}
                  </span>
                </div>
                <input
                  aria-label="Bill discount percentage"
                  type="range"
                  min="0"
                  max={discountCap}
                  step="1"
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Payment modes */}
              <div className="space-y-1.5">
                <div className="text-xs text-[var(--text-secondary)]">Payment method</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {PAYMENT_MODES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setBillPayMode(m)}
                      className={`min-h-[40px] rounded-lg text-xs font-medium border cursor-pointer ${
                        billPayMode === m
                          ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Coupon / Gift / Package / Loyalty accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowTenders((v) => !v)}
                  className="text-xs font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                >
                  {showTenders
                    ? 'Hide coupon, gift card & wallet options'
                    : 'Add coupon code, gift card, loyalty or package balance'}
                </button>
                {showTenders && (
                  <div className="mt-2.5 pro-panel p-3 space-y-2.5 text-xs">
                    <TextInput
                      label="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      error={couponInput && couponDeal && !couponDeal.ok ? couponDeal.reason : ''}
                      placeholder="Enter code"
                    />
                    <TextInput
                      label="Gift card code"
                      value={giftInput}
                      onChange={(e) => setGiftInput(e.target.value)}
                      error={giftTender?.ok === false ? giftTender.reason : ''}
                      hint={giftTender?.ok ? `Applied ${curr}${giftTender.amount} (${curr}${giftTender.balance} avail.)` : ''}
                      placeholder="GIFT-..."
                    />
                    {maxLoyalty > 0 && (
                      <TextInput
                        label={`Redeem loyalty points (max ${curr}${maxLoyalty})`}
                        type="number"
                        min="0"
                        max={maxLoyalty}
                        value={loyaltyRs}
                        onChange={(e) => setLoyaltyRs(e.target.value)}
                      />
                    )}
                    {topPack && maxPackage > 0 && (
                      <TextInput
                        label={`Use package balance (${topPack.name} — max ${curr}${maxPackage})`}
                        type="number"
                        min="0"
                        max={maxPackage}
                        value={packageRs}
                        onChange={(e) => setPackageRs(e.target.value)}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Summary & Save */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                {billTaxInfo.taxAmount > 0 && (
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>
                      {billTaxInfo.taxInclusive
                        ? `Includes ${billTaxInfo.taxRatePercent}% GST`
                        : `Pre-tax ₹${Math.round(preTaxBill).toLocaleString('en-IN')} + ${billTaxInfo.taxRatePercent}% GST`}
                    </span>
                    <span className="font-mono nums-tabular">
                      {billTaxInfo.taxInclusive ? '' : '+'}
                      {curr}
                      {roundedBillTax.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">Total due</span>
                  <MoneyText value={billTotal} currency={curr} className="kpi-hero-sm" />
                </div>
                {cartDetailed.length > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Estimated profit on bill</span>
                    <StatusBadge
                      tone={billProfit < 0 ? 'loss' : 'healthy'}
                      label={`${billProfit < 0 ? 'Loss ' : 'Keep '}${curr}${Math.abs(billProfit)}`}
                    />
                  </div>
                )}
                <Button
                  variant={saveArmed ? 'danger' : 'primary'}
                  className="w-full"
                  disabled={cartDetailed.length === 0 || saving}
                  onClick={handleSaveBill}
                >
                  {saveArmed
                    ? 'Profit is negative or ₹0 — Tap again to confirm'
                    : saving
                    ? 'Saving bill...'
                    : `Complete Bill (${curr}${billTotal})`}
                </Button>
              </div>
            </div>

            {lastBill && (
              <div className="pro-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="healthy" label={`Saved ${lastBill.billNo || 'Bill'}`} />
                  <MoneyText value={lastBill.total} currency={curr} className="text-base font-semibold" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handlePrintBill(lastBill)}>
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleCopyBill(lastBill)}>
                    {copiedBillId === (lastBill.id || 'last') ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedBillId ? 'Copied' : 'Copy text'}</span>
                  </Button>
                  {lastBill.clientPhone && (
                    <a
                      href={buildWhatsAppLink(
                        lastBill.clientPhone,
                        buildBillText({ salonName: salonInfo.name, sale: lastBill, salonInfo })
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-secondary min-h-[36px] px-3 text-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. APPOINTMENTS */}
      {sub === 'appts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleAddAppt} className="lg:col-span-4 pro-card p-4 sm:p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Book appointment</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <TextInput
                label="Date"
                type="date"
                value={apptDate}
                onChange={(e) => setApptDate(e.target.value)}
              />
              <TextInput
                label="Time"
                type="time"
                value={apptTime}
                onChange={(e) => setApptTime(e.target.value)}
              />
            </div>
            <TextInput
              label="Client name"
              required
              value={apptClient}
              onChange={(e) => setApptClient(e.target.value)}
              placeholder="Client full name"
            />
            <TextInput
              label="Phone (optional)"
              type="tel"
              value={apptPhone}
              onChange={(e) => setApptPhone(e.target.value)}
              placeholder="98..."
            />
            <SelectInput
              label="Service"
              value={apptServiceId}
              onChange={(e) => setApptServiceId(e.target.value)}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({curr}
                  {s.currentMenuPrice})
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Stylist"
              value={apptStaffId}
              onChange={(e) => setApptStaffId(e.target.value)}
            >
              <option value="blended">Team</option>
              {staff.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </SelectInput>
            <Button type="submit" variant="primary" className="w-full">
              Add Booking
            </Button>
          </form>

          <div className="lg:col-span-8 pro-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Schedule for {apptDate} ({dayAppointments.length})
              </h2>
            </div>

            {dayAppointments.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No bookings on this date"
                description="Use the form on the left to reserve a chair slot or add walk-in appointments."
              />
            ) : (
              <div className="space-y-2.5">
                {dayAppointments.map((a) => (
                  <div
                    key={a.id}
                    className="pro-panel p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {a.time} — {a.clientName}
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {a.serviceName} · {a.staffName || 'Team'}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {['booked', 'arrived', 'done'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateAppointmentStatus?.(a.id, st)}
                          className={`min-h-[36px] px-2.5 rounded-md font-medium capitalize border cursor-pointer ${
                            a.status === st
                              ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                              : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          if (a.serviceId) addToCart(a.serviceId);
                          setBillClient(a.clientName || '');
                          setBillPhone(a.clientPhone || '');
                          if (a.staffId) setBillStaffId(a.staffId);
                          setSub('bill');
                        }}
                      >
                        Bill now
                      </Button>
                      <ConfirmDeleteButton
                        onConfirm={() => onDeleteAppointment?.(a.id)}
                        label="Remove"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. REPORTS */}
      {sub === 'reports' && (
        <div className="space-y-5">
          {/* 7-day trend */}
          <div className="pro-card p-5 space-y-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Last 7 days</h2>
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {last7Days.map((d) => {
                const h = Math.max(6, Math.round((toFinite(d.revenue, 0) / max7Rev) * 100));
                const isTodayBar = d.key === todayStr;
                return (
                  <div key={d.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div className="text-[11px] nums-tabular text-[var(--text-secondary)] truncate max-w-full">
                      {curr}
                      {Math.round(toFinite(d.revenue, 0))}
                    </div>
                    <div
                      className={`w-full max-w-[36px] rounded-t-md ${
                        isTodayBar ? 'bg-[var(--brand)]' : 'bg-[var(--bg-surface-3)]'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    <div className="text-xs text-[var(--text-muted)]">{d.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment split, staff & top services */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="pro-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Payment modes</h3>
              {paymentSplit.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No bills recorded yet.</p>
              ) : (
                paymentSplit.map((p) => (
                  <div key={p.mode} className="flex items-center justify-between text-xs py-1">
                    <span className="text-[var(--text-secondary)]">{p.mode}</span>
                    <MoneyText value={p.total} currency={curr} className="font-semibold" />
                  </div>
                ))
              )}
            </div>

            <div className="pro-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Stylists</h3>
              {staffBoard.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No stylist bills yet.</p>
              ) : (
                staffBoard.slice(0, 5).map((s) => (
                  <div key={s.staffId || s.name} className="flex items-center justify-between text-xs py-1">
                    <span className="text-[var(--text-secondary)] truncate">
                      {s.name} ({s.bills})
                    </span>
                    <MoneyText value={s.revenue} currency={curr} className="font-semibold" />
                  </div>
                ))
              )}
            </div>

            <div className="pro-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Top services</h3>
              {topServices.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No service data yet.</p>
              ) : (
                topServices.map((t) => (
                  <div key={t.name} className="flex items-center justify-between text-xs py-1">
                    <span className="text-[var(--text-secondary)] truncate">
                      {t.name} (×{t.qty})
                    </span>
                    <MoneyText value={t.revenue} currency={curr} className="font-semibold" />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bills table with Showing N of M */}
          <div className="pro-card overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent bills (Showing {shownBills.length} of {reversedBills.length})
              </h3>
              {oldBillsCount > 0 && onArchiveOldSales && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setArchiveConfirmCount(oldBillsCount)}
                >
                  Archive {oldBillsCount} older bills (6+ mo)
                </Button>
              )}
            </div>
            <div className="mobile-table-scroll">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th scope="col" className="px-3 py-3 font-medium">Bill</th>
                    <th scope="col" className="px-3 py-3 font-medium">Client</th>
                    <th scope="col" className="px-3 py-3 font-medium">Stylist</th>
                    <th scope="col" className="px-3 py-3 font-medium">Payment</th>
                    <th scope="col" className="px-3 py-3 font-medium">Total</th>
                    <th scope="col" className="px-3 py-3 font-medium">Profit</th>
                    <th scope="col" className="px-3 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {shownBills.map((s) => (
                    <tr key={s.id} className="hover:bg-[var(--bg-surface-2)]">
                      <td className="px-3 py-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        <div>{s.billNo || s.id.slice(-6)}</div>
                        <div className="text-[var(--text-muted)]">{saleDateKey(s)}</div>
                      </td>
                      <td className="px-3 py-3 font-medium text-[var(--text-primary)] max-w-[160px]">
                        {s.clientName || 'Walk-in'}
                      </td>
                      <td className="px-3 py-3">
                        <select
                          aria-label="Reassign stylist"
                          value={s.staffId || 'blended'}
                          onChange={(e) => {
                            const stId = e.target.value;
                            const stName =
                              stId === 'blended'
                                ? 'Team'
                                : staff.find((x) => x.id === stId)?.name || 'Team';
                            onUpdateSaleStaff?.(s.id, stId, stName);
                          }}
                          className="min-h-[36px] px-2 rounded-md text-xs max-w-[136px]"
                        >
                          <option value="blended">Team</option>
                          {staff.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          aria-label="Payment mode"
                          value={s.paymentMode || 'Cash'}
                          onChange={(e) => onUpdateSalePayment?.(s.id, e.target.value)}
                          className="min-h-[36px] px-2 rounded-md text-xs"
                        >
                          {PAYMENT_MODES.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <MoneyText value={s.total} currency={curr} className="font-semibold" />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <MoneyText
                          value={s.profit}
                          currency={curr}
                          tone={toFinite(s.profit, 0) < 0 ? 'danger' : 'ink'}
                          className="font-medium"
                        />
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="ghost" size="sm" onClick={() => handlePrintBill(s)}>
                            Print
                          </Button>
                          <ConfirmDeleteButton
                            onConfirm={() => onDeleteSale?.(s.id)}
                            label="Void"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {reversedBills.length > visibleBillsCount && (
              <div className="p-3 border-t border-[var(--border-subtle)] flex justify-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleBillsCount((v) => v + BILLS_PAGE_SIZE)}
                >
                  Load {Math.min(BILLS_PAGE_SIZE, reversedBills.length - visibleBillsCount)} more bills
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. CONSOLIDATED DAY CLOSE */}
      {sub === 'close' && (
        <div className="pro-card p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                End-of-day register close
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Reconciles collected bills, stock purchases, and physical cash drawer for the chosen date.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Close date"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
                className="min-h-[40px] px-3 rounded-lg text-sm"
              />
              <Button variant="secondary" size="sm" onClick={handleExportDayCloseCsv}>
                Export CSV
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Collected total</div>
              <MoneyText value={dayAccounting.cashCollected} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {dayAccounting.bills} bills
                {dayAccounting.prepaidSold > 0 && (
                  <>
                    {' '}({curr}{Math.round(dayAccounting.serviceRevenue).toLocaleString('en-IN')} service +{' '}
                    {curr}{Math.round(dayAccounting.prepaidSold).toLocaleString('en-IN')} prepaid)
                  </>
                )}
              </div>
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Recognized service profit</div>
              <MoneyText value={dayAccounting.recognizedProfit} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Daily fixed rent+pay: {curr}
                {dailyFixedBurn}
              </div>
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Stock orders today</div>
              <MoneyText value={dayPurchasesTotal} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {dayPurchases.length} orders
              </div>
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Net cash balance</div>
              <MoneyText
                value={netCashClose}
                currency={curr}
                tone={netCashClose < 0 ? 'danger' : 'ink'}
                className="kpi-hero-sm mt-1 block"
              />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Excludes {curr}
                {Math.round(dayPending)} pending dues
              </div>
            </div>
          </div>

          {(dayAccounting.prepaidSold > 0 || dayAccounting.outstandingPrepaidLiability > 0) && (
            <div className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-[var(--text-primary)]">Prepaid &amp; Gift Liability:</strong>{' '}
                Sold on date: <MoneyText value={dayAccounting.prepaidSold} currency={curr} className="font-semibold" /> ·
                Active balance owed: <MoneyText value={dayAccounting.outstandingPrepaidLiability} currency={curr} className="font-semibold" />
              </span>
              <span className="text-[var(--text-muted)]">Deposits count toward cash drawer only, not profit until redeemed.</span>
            </div>
          )}

          {/* Drawer count check */}
          <div className="pro-panel p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Expected physical cash in drawer</div>
              <MoneyText value={expectedDrawerCash} currency={curr} className="text-lg font-semibold mt-0.5 block" />
            </div>
            <TextInput
              label="Counted cash in drawer"
              prefix={curr}
              type="number"
              value={countedCash}
              onChange={(e) => setCountedCash(e.target.value)}
              placeholder={String(expectedDrawerCash)}
            />
            <div>
              {countedCash !== '' && (
                <div>
                  <div className="text-xs text-[var(--text-muted)] mb-1">Drawer variance</div>
                  {(() => {
                    const diff = Math.round(toFinite(countedCash, 0) - expectedDrawerCash);
                    return (
                      <StatusBadge
                        tone={diff === 0 ? 'healthy' : diff > 0 ? 'info' : 'loss'}
                        label={
                          diff === 0
                            ? 'Matched'
                            : `${diff > 0 ? '+' : '-'}${curr}${Math.abs(diff)}`
                        }
                      />
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={archiveConfirmCount > 0}
        onClose={() => setArchiveConfirmCount(0)}
        onConfirm={() => {
          const old = allSales.filter((s) => saleDateKey(s) < sixMonthsCutoff);
          const rows = old.map((s) => [
            saleDateKey(s),
            s?.clientName || '',
            s?.total ?? 0,
            s?.profit ?? 0,
            s?.paymentMode || '',
          ]);
          const ok = downloadCSV(
            `bills_archive_before_${sixMonthsCutoff}.csv`,
            toCSV(rows, ['Date', 'Client', 'Total', 'Profit', 'Payment'])
          );
          if (ok) onArchiveOldSales?.(6);
          setArchiveConfirmCount(0);
        }}
        title={`Archive ${archiveConfirmCount} older bills?`}
        description="Downloads a CSV copy of all bills older than 6 months, then clears them from active browser storage. Client profiles and loyalty points remain intact."
        confirmLabel="Export CSV & Archive"
        tone="warning"
      />
    </div>
  );
}
