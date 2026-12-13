import useSection from '../kit/useSection';
import RangeInput from '../kit/RangeInput';
import SectionTabs from '../kit/SectionTabs';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Receipt,
  ChevronDown,
  ArrowUp,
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
  Users,
  UserCheck,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculateBreakEvenSensitivity,
  getEffectiveTaxRate,
  applyBillDiscount,
  backOutInclusiveTax,
  splitStylistCommission,
  saleTenderAmounts,
  classifySale,
  recognizedProfitForSale,
  HAIR_LENGTH_TIERS,
  isHairVariableService,
  getServiceLengthTiers,
} from '../../utils/pricingCalculations';
import {
  toFinite,
  todayKey,
  saleDateKey,
  getSalesList,
  summarizeSalesPeriod,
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
  getLoyaltyConfig,
  loyaltyPointsUsedForRs,
  matchClient,
  findClientConflict,
  normalizePhoneKey,
  activePackagesFor,
  giftExpiryStatus,
  purchasesForDate,
  cashPurchaseTotalForDate,
  cashPayoutTotalForDate,
  attendanceStatusForDate,
  isStaffUnavailableOnDate,
  toCSV,
  downloadCSV,
  copyTextToClipboard,
  escapeHtml,
  makeUniqueId,
} from '../../utils/opsExtended';
import { openPrintDocument } from '../../utils/printTemplate';
import { archiveCandidates, isProvisionalBill } from '../../services/dataAccess';
import { Button, MoneyText, StatusBadge, TextInput, SelectInput, ConfirmDialog, EmptyState } from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'overview', label: 'Overview', Icon: BarChart3 },
  { id: 'bill', label: 'New Bill', Icon: Receipt },
  { id: 'appts', label: 'Appointments', short: 'Bookings', Icon: CalendarDays },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'close', label: 'Day Close', short: 'Close', Icon: CalendarCheck },
];

const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Pending'];
const BILLS_PAGE_SIZE = 20;

function SalesWeek({ days, currency, selected, onPick }) {
  const peak = Math.max(1, ...days.map(day => day.revenue));
  return (
    <div className="sales-week">
      <div className="sales-chart nums-tabular" role="group" aria-label="Daily billed sales">
        {days.map(day => {
          const amount = day.revenue.toLocaleString(currency === '₹' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 });
          const compact = amount.length > 6
            ? day.revenue.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })
            : amount;
          const label = day.label + ', ' + day.dateLabel + ' · ' + currency + amount + ' billed';
          return (
            <button type="button" key={day.key} className="focus-ring" title={label}
              aria-label={'View report for ' + label} aria-pressed={selected === day.key}
              onClick={() => onPick(day.key)}>
              <span>{amount}</span>
              <span className="compact-amount">{compact}</span>
              <i style={{ '--bar-share': Math.max(0, day.revenue / peak) }} />
              <b>{day.label}</b>
              <time dateTime={day.key}>{day.dateLabel}</time>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TodayDestination({
  salonData,
  analytics,
  onSectionChange,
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
  onFirstService,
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

  const [sub, setSub] = useSection(initialSubTab, onSectionChange, 'bill');


  // POS Bill State
  const [billSearch, setBillSearch] = useState('');
  const [billCategory, setBillCategory] = useState('');
  const [cart, setCart] = useState([]);
  const [billClient, setBillClient] = useState('');
  const [billPhone, setBillPhone] = useState('');
  const [selectedBillClientId, setSelectedBillClientId] = useState('');
  const [billClientResolution, setBillClientResolution] = useState(null);
  const [showClientPicker, setShowClientPicker] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);
  const [billingFromApptId, setBillingFromApptId] = useState('');
  const [billSplitStaffIds, setBillSplitStaffIds] = useState([]);
  const [billSplitPercents, setBillSplitPercents] = useState({});
  const [splitCustomized, setSplitCustomized] = useState(false);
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
  const [savedReceipt, setSavedReceipt] = useState(null);
  const [receiptSearch, setReceiptSearch] = useState('');
  const [copiedBillId, setCopiedBillId] = useState('');

  // Appointments state
  const [apptDate, setApptDate] = useState(() => todayKey());
  const [apptClient, setApptClient] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [showApptClientPicker, setShowApptClientPicker] = useState(false);
  const [apptTime, setApptTime] = useState('11:00');
  const [apptServiceId, setApptServiceId] = useState(() => services[0]?.id || '');
  const [apptStaffId, setApptStaffId] = useState(() => staff[0]?.id || 'blended');

  // Refresh the week even when a register stays open overnight.
  const [todayKeyStr, setTodayKey] = useState(todayKey);
  useEffect(() => {
    let timer;
    function schedule() {
      clearTimeout(timer);
      const now = new Date();
      setTodayKey(todayKey(now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(schedule, midnight - now);
    }
    schedule();
    window.addEventListener('focus', schedule);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', schedule);
    };
  }, []);
  const availableTodayStaff = useMemo(
    () => staff.filter((s) => !isStaffUnavailableOnDate(salonData?.attendance, s.id, todayKeyStr)),
    [staff, salonData?.attendance, todayKeyStr]
  );

  useEffect(() => {
    if (
      billStaffId !== 'blended' &&
      (!staff.some((s) => s.id === billStaffId) || isStaffUnavailableOnDate(salonData?.attendance, billStaffId, todayKeyStr))
    ) {
      const def = salonInfo.defaultCostingStaffId;
      const fallbackId =
        def && def !== 'blended' && availableTodayStaff.some((s) => s.id === def)
          ? def
          : availableTodayStaff[0]?.id || 'blended';
      setBillStaffId(fallbackId);
    }
    if (
      apptStaffId !== 'blended' &&
      (!staff.some((s) => s.id === apptStaffId) || isStaffUnavailableOnDate(salonData?.attendance, apptStaffId, apptDate))
    ) {
      const availAppt = staff.find((s) => !isStaffUnavailableOnDate(salonData?.attendance, s.id, apptDate));
      setApptStaffId(availAppt?.id || 'blended');
    }
  }, [staff, availableTodayStaff, billStaffId, apptStaffId, salonInfo.defaultCostingStaffId, salonData?.attendance, todayKeyStr, apptDate]);

  useEffect(() => {
    if (services.length > 0 && !services.some((s) => s.id === apptServiceId)) {
      setApptServiceId(services[0].id);
    }
  }, [services, apptServiceId]);

  // Reports pagination & void confirm
  const [visibleBillsCount, setVisibleBillsCount] = useState(BILLS_PAGE_SIZE);
  const [archiveSelection, setArchiveSelection] = useState([]);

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
  const todayStr = todayKeyStr;
  const appointmentsToday = getAppointmentsForDate(salonData, todayStr);
  const agenda = appointmentsToday.filter(a => !a.status || a.status === 'booked' || a.status === 'arrived');
  const allSales = useMemo(() => getSalesList(salonData), [salonData]);
  const lastBill = savedReceipt && (allSales.find(s => s.id === savedReceipt.id) ||
    (savedReceipt.source === allSales ? savedReceipt.sale : null));
  useEffect(() => {
    // Keep just the ID after the parent publishes the save. A void, account
    // change or restore must remove the old customer's receipt and phone.
    setSavedReceipt(current => {
      if (!current || current.source === allSales) return current;
      if (!allSales.some(s => s.id === current.id)) return null;
      return current.source ? { id: current.id } : current;
    });
  }, [allSales, savedReceipt?.source]);
  const todayAccounting = useMemo(
    () => summarizeSalesPeriod(allSales, todayStr, salonData),
    [allSales, todayStr, salonData]
  );
  const sensitivity = useMemo(
    () => calculateBreakEvenSensitivity(salonData, analytics),
    [salonData, analytics]
  );

  const breakEvenTarget = sensitivity.dailyRevenueMix ?? 0;
  const breakEvenAchievable = sensitivity.isAchievableMix !== false;
  const breakEvenRawCM = sensitivity.rawMixCM ?? sensitivity.mixCM ?? 0;
  const menuKeepPct = Math.round((sensitivity.cmrMix || 0) * 100);
  const hasTodayServiceSales = todayAccounting.serviceBills > 0 && todayAccounting.serviceKeepRatio !== null;
  const todayKeepPct = hasTodayServiceSales
    ? Math.round(todayAccounting.serviceKeepRatio * 100)
    : menuKeepPct;
  const breakEvenEarned = Math.round(todayAccounting.serviceBilledExclExtraTax);
  const breakEvenPct = !breakEvenAchievable
    ? 0
    : breakEvenTarget > 0
      ? Math.min(100, Math.round((breakEvenEarned / breakEvenTarget) * 100))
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
        const variableLen = Boolean(svc.hasHairLengthMatrix || svc.isVariableLength || isHairVariableService(svc));
        const tiers = variableLen ? getServiceLengthTiers(svc, unitPrice, salonData) : null;
        const chosenLen = variableLen && item.lengthKey && tiers?.[item.lengthKey] ? item.lengthKey : (variableLen ? 'medium' : null);
        const effectivePrice = chosenLen && tiers?.[chosenLen] ? toFinite(tiers[chosenLen], unitPrice) : unitPrice;
        const lenLabel = chosenLen && chosenLen !== 'medium' && HAIR_LENGTH_TIERS[chosenLen] ? ` (${HAIR_LENGTH_TIERS[chosenLen].shortLabel})` : '';
        return {
          ...item,
          svc: lenLabel ? { ...svc, name: `${svc.name}${lenLabel}` } : svc,
          lengthTiers: tiers,
          isVariableLength: variableLen,
          lengthKey: chosenLen,
          unitPrice: effectivePrice,
          lineTotal: effectivePrice * (item.qty || 1),
        };
      })
      .filter(Boolean);
  }, [cart, serviceById, salonData]);

  const billSubtotal = useMemo(
    () => cartDetailed.reduce((sum, c) => sum + c.lineTotal, 0),
    [cartDetailed]
  );

  const loyaltyCfg = useMemo(() => getLoyaltyConfig(salonInfo), [salonInfo]);
  const matchedClient = useMemo(
    () => matchClient(clients, billClient, billPhone, selectedBillClientId),
    [clients, billClient, billPhone, selectedBillClientId]
  );
  const phoneConflict = useMemo(
    () => (billClientResolution ? null : findClientConflict(clients, billClient, billPhone, selectedBillClientId)),
    [clients, billClient, billPhone, selectedBillClientId, billClientResolution]
  );
  const clientSuggestions = useMemo(() => {
    const qName = billClient.trim().toLowerCase();
    const qPhone = normalizePhoneKey(billPhone);
    const list = [...clients].sort((a, b) => (Number(b?.visits) || 0) - (Number(a?.visits) || 0));
    if (!qName && !qPhone) return showClientPicker ? list.slice(0, 8) : [];
    return list
      .filter((c) => {
        const cn = String(c?.name || '').toLowerCase();
        const cp = normalizePhoneKey(c?.phone);
        const cpRaw = String(c?.phone || '').replace(/\D/g, '');
        if (selectedBillClientId && c?.id === selectedBillClientId) return false;
        if (qName && cn.includes(qName)) return true;
        if (qPhone && (cp.includes(qPhone) || cpRaw.includes(qPhone))) return true;
        return false;
      })
      .slice(0, 6);
  }, [clients, billClient, billPhone, selectedBillClientId, showClientPicker]);
  const apptClientSuggestions = useMemo(() => {
    const qName = apptClient.trim().toLowerCase();
    const qPhone = normalizePhoneKey(apptPhone);
    const list = [...clients].sort((a, b) => (Number(b?.visits) || 0) - (Number(a?.visits) || 0));
    if (!qName && !qPhone) return showApptClientPicker ? list.slice(0, 6) : [];
    return list
      .filter((c) => {
        const cn = String(c?.name || '').toLowerCase();
        const cp = normalizePhoneKey(c?.phone);
        return (qName && cn.includes(qName)) || (qPhone && cp.includes(qPhone));
      })
      .slice(0, 5);
  }, [clients, apptClient, apptPhone, showApptClientPicker]);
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
  const manual = Math.max(0, Math.min(Number(billDiscount) || 0, discountCap));
  const membershipPercent = Math.max(0, Math.min(50, toFinite(memberDeal?.discountPercent, 0)));
  const couponPercent = couponDeal?.ok ? Math.max(0, Math.min(60, toFinite(couponDeal.percent, 0))) : 0;
  const effDiscount = Math.max(manual, membershipPercent, couponPercent);
  const usesMembership = membershipPercent > Math.max(manual, couponPercent);
  const usesCoupon = !usesMembership && couponPercent > manual;

  // PricingCalculations: Discount -> Loyalty -> Tax -> Commission split
  const discountResult = useMemo(
    () => applyBillDiscount(billSubtotal, effDiscount),
    [billSubtotal, effDiscount]
  );
  const maxLoyalty = useMemo(
    () => maxLoyaltyRedeemRs(discountResult.afterDiscount, clientPoints, salonInfo),
    [discountResult.afterDiscount, clientPoints, salonInfo]
  );
  const loyaltyUse = Math.max(0, Math.min(maxLoyalty, Math.floor(toFinite(loyaltyRs, 0))));
  const loyaltyPtsUsed = useMemo(
    () => loyaltyPointsUsedForRs(loyaltyUse, clientPoints, salonInfo),
    [loyaltyUse, clientPoints, salonInfo]
  );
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
    if ((g.status || 'active') !== 'active' || giftExpiryStatus(g).expired) {
      return { ok: false, amount: 0, reason: 'Card is expired, used or void.' };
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

  const activeSplitStaffIds = useMemo(() => {
    if (billStaffId !== 'blended') return [];
    const availSet = new Set(availableTodayStaff.map((s) => s.id));
    if (splitCustomized) {
      return billSplitStaffIds.filter((id) => availSet.has(id));
    }
    return availableTodayStaff.map((s) => s.id);
  }, [billStaffId, availableTodayStaff, splitCustomized, billSplitStaffIds]);

  const effectiveSplitPercents = useMemo(() => {
    const out = {};
    activeSplitStaffIds.forEach((id, i) => {
      const customVal = Number(billSplitPercents[id]);
      out[id] = splitCustomized && Number.isFinite(customVal) && customVal >= 0
        ? customVal : equalShare(activeSplitStaffIds.length, i);
    });
    return out;
  }, [activeSplitStaffIds, billSplitPercents, splitCustomized]);

  const needsStylist = staff.length > 0 && billStaffId === 'blended' &&
    activeSplitStaffIds.length === 0 &&
    cartDetailed.some(c => !c.staffId || c.staffId === 'blended');

  const billSplitResult = useMemo(() => {
    const staffRate = billStaffId === 'blended' ? null : staff.find((s) => s.id === billStaffId) || null;
    const fallbackComm = staffRate ? toFinite(staffRate.commissionPercent, 0) : 0;
    const splitConfig = billStaffId === 'blended' && activeSplitStaffIds.length > 0
      ? { staffIds: activeSplitStaffIds, percents: effectiveSplitPercents }
      : null;
    return splitStylistCommission(
      cartDetailed,
      billTaxInfo.netRevenue,
      billSubtotal,
      fallbackComm,
      salonData,
      billStaffId,
      splitConfig
    );
  }, [cartDetailed, billTaxInfo.netRevenue, billSubtotal, billStaffId, staff, salonData, activeSplitStaffIds, effectiveSplitPercents]);
  const billProfit = billSplitResult.estimatedProfit;

  const filteredServices = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return services.filter((s) => {
      if (billCategory !== '' && s.category !== billCategory) return false;
      if (!q) return true;
      return `${s.name} ${s.category}`.toLowerCase().includes(q);
    });
  }, [services, billCategory, billSearch]);

  const billServiceResults = useMemo(
    () => (showAllServices || billSearch.trim() || billCategory !== '' ? filteredServices : filteredServices.slice(0, 32)),
    [filteredServices, showAllServices, billSearch, billCategory]
  );

  const ticket = useRef(null);
  const catalogue = useRef(null);
  const quantities = new Map(cartDetailed.map(item => [item.serviceId, item.qty]));
  const units = cartDetailed.reduce((count, item) => count + item.qty, 0);
  const jumpTo = ref => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView?.({ block: 'start' });
  };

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

  const setCartItemPatch = (serviceId, patch) => {
    setCart((prev) => prev.map((c) => (c.serviceId === serviceId ? { ...c, ...patch } : c)));
  };

  const toggleSplitStaff = (stId) => {
    if (isStaffUnavailableOnDate(salonData?.attendance, stId, todayKeyStr)) {
      toastError('This stylist is marked Leave or Absent today.');
      return;
    }
    const nextIds = activeSplitStaffIds.includes(stId)
      ? activeSplitStaffIds.filter(id => id !== stId) : [...activeSplitStaffIds, stId];
    setSplitCustomized(true);
    setBillSplitStaffIds(nextIds);
    setBillSplitPercents({});
  };

  // Invalidate the confirmation immediately if the price, quantity or service changes.
  const armKey = (billTotal <= 0 || billProfit < 0) && cartDetailed.length
    ? JSON.stringify([billTotal, billProfit, cartDetailed.map(c => [c.serviceId, c.qty, c.lengthKey, c.staffId])])
    : '';
  const confirmingBill = Boolean(saveArmed && saveArmed === armKey);
  useEffect(() => {
    if (!saveArmed) return;
    if (saveArmed !== armKey) {
      setSaveArmed('');
      return;
    }
    const timer = setTimeout(() => setSaveArmed(''), 4000);
    return () => clearTimeout(timer);
  }, [armKey, saveArmed]);

  const handleSaveBill = async () => {
    if (cartDetailed.length === 0 || !onCreateSale || saving) return;
    if (couponDeal?.ok === false) {
      setShowTenders(true);
      toastError(`${couponDeal.reason} Correct or clear the coupon before billing.`);
      return;
    }
    if (giftTender?.ok === false) {
      setShowTenders(true);
      toastError(`${giftTender.reason} Correct or clear the gift code before billing.`);
      return;
    }
    if (phoneConflict) {
      toastError(`Phone matches "${phoneConflict.name}". Pick an option above to avoid overwriting the client profile.`);
      return;
    }
    if (staff.length > 0 && availableTodayStaff.length === 0) {
      toastError('All stylists are marked Leave or Absent today. Mark someone Present in Team -> Attendance first.');
      return;
    }
    if (billStaffId !== 'blended' && isStaffUnavailableOnDate(salonData?.attendance, billStaffId, todayKeyStr)) {
      const blockedSt = staff.find((x) => x.id === billStaffId);
      const stLabel = attendanceStatusForDate(salonData?.attendance, billStaffId, todayKeyStr);
      toastError(`${blockedSt?.name || 'Selected stylist'} is marked ${stLabel === 'leave' ? 'On Leave' : 'Absent'} today and cannot be billed.`);
      return;
    }
    const blockedCartLine = cartDetailed.find(
      (c) => c.staffId && c.staffId !== 'blended' && isStaffUnavailableOnDate(salonData?.attendance, c.staffId, todayKeyStr)
    );
    if (blockedCartLine) {
      const bSt = staff.find((x) => x.id === blockedCartLine.staffId);
      toastError(`${bSt?.name || 'Stylist'} assigned to ${blockedCartLine.svc.name} is marked Leave/Absent today.`);
      return;
    }
    if (needsStylist) {
      toastError('Select at least 1 available stylist in Team Split (or assign stylists per service) so commission is credited.');
      return;
    }
    if (armKey && !confirmingBill) {
      setSaveArmed(armKey);
      return;
    }
    setSaveArmed('');
    setSaving(true);

    const now = new Date();
    const staffName =
      billSplitResult.staffSplits.length > 1
        ? `Team (${billSplitResult.staffSplits.map((sp) => `${sp.staffName} ${Math.round(sp.sharePercent)}%`).join(' + ')})`
        : billSplitResult.staffSplits.length === 1
          ? billSplitResult.staffSplits[0].staffName
          : billStaffId === 'blended'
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

    const netLoyaltySpendBase = Math.max(0, billTotal - giftApplied - packageUse);
    const earnedPts = loyaltyEarnedFor(netLoyaltySpendBase, salonInfo);
    const isPending = resolvedPayMode === 'Pending';

    const sale = {
      id: uniqueBillId(),
      kind: 'service',
      dateISO: now.toISOString(),
      localDate: todayKey(now),
      timeLabel: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      clientName:
        billClientResolution === 'use-existing' && matchedClient?.name
          ? matchedClient.name
          : billClient.trim() || 'Walk-in',
      clientPhone: billPhone.trim(),
      selectedClientId: selectedBillClientId || matchedClient?.id || '',
      clientResolution: billClientResolution || undefined,
      linkedAppointmentId: billingFromApptId || undefined,
      items: cartDetailed.map((c) => ({
        serviceId: c.serviceId,
        name: c.svc.name,
        price: c.unitPrice,
        qty: toFinite(c.qty, 1) || 1,
        ...(c.lengthKey ? { lengthKey: c.lengthKey } : {}),
        ...(c.staffId && c.staffId !== 'blended' ? { staffId: c.staffId } : {}),
      })),
      subtotal: Math.round(billSubtotal),
      discountPercent: effDiscount,
      manualDiscount: manual,
      memberDiscountApplied: usesMembership ? membershipPercent : 0,
      ...(usesMembership && memberDeal?.id ? { membershipId: memberDeal.id } : {}),
      couponCode: usesCoupon ? couponDeal.code : '',
      loyaltyRedeemed: loyaltyUse,
      loyaltyPointsUsed: loyaltyPtsUsed,
      loyaltyEarned: isPending ? 0 : earnedPts,
      ...(isPending && earnedPts > 0 ? { pendingLoyaltyEarned: earnedPts } : {}),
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
      staffId:
        billSplitResult.staffSplits.length === 1 && billStaffId === 'blended'
          ? billSplitResult.staffSplits[0].staffId
          : billStaffId,
      staffName,
      staffSplits: billSplitResult.staffSplits,
      productCost: Math.round((billSplitResult.productCostSum || 0) * 100) / 100,
      commissionAmount: Math.round(billSplitResult.commissionSum || 0),
    };

    let billNo;
    try {
      const result = onCreateSale(sale);
      billNo = result?.then ? await result : result;
    } catch (error) {
      setSaving(false);
      toastError(error.message || 'The sale could not be saved. Your cart is still available.');
      return;
    }
    setSaving(false);
    setSavedReceipt({ id: sale.id, source: allSales, sale: { ...sale, billNo } });
    setCart([]);
    setBillClient('');
    setBillPhone('');
    setSelectedBillClientId('');
    setBillClientResolution(null);
    setShowClientPicker(false);
    setBillingFromApptId('');
    setBillDiscount(0);
    setCouponInput('');
    setGiftInput('');
    setLoyaltyRs(0);
    setPackageRs(0);
    setSplitCustomized(false);
    setBillSplitStaffIds([]);
    setBillSplitPercents({});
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
    const rows = (Array.isArray(s.items) ? s.items : [])
      .map(
        (it) =>
          `<tr><td>${escapeHtml(it?.name || 'Service')}</td><td class="c">${toFinite(it?.qty, 1)}</td><td class="r">${escapeHtml(curr)}${Math.round(toFinite(it?.price, 0) * toFinite(it?.qty, 1))}</td></tr>`
      )
      .join('');
    const discountRow = toFinite(s.discountPercent, 0) > 0
      ? `<div class="r sub">Discount (${toFinite(s.discountPercent, 0)}%${s.couponCode ? ` • ${escapeHtml(s.couponCode)}` : ''})</div>`
      : '';
    const tenderRows = [
      toFinite(s.loyaltyRedeemed, 0) > 0 ? `<div class="r sub">Loyalty Redeemed: -${escapeHtml(curr)}${Math.round(toFinite(s.loyaltyRedeemed, 0))}</div>` : '',
      toFinite(s.giftAmount, 0) > 0 ? `<div class="r sub">Gift Card (${escapeHtml(s.giftCardCode || '')}): -${escapeHtml(curr)}${Math.round(toFinite(s.giftAmount, 0))}</div>` : '',
      toFinite(s.packageRedeemed, 0) > 0 ? `<div class="r sub">Prepaid Package: -${escapeHtml(curr)}${Math.round(toFinite(s.packageRedeemed, 0))}</div>` : '',
    ].join('');
    const taxRow = toFinite(s.taxAmount, 0) > 0
      ? `<div class="r sub" style="margin-bottom:4px">${s.taxInclusive === false ? 'GST Added (Extra)' : 'GST Included'}: ${escapeHtml(curr)}${Math.round(toFinite(s.taxAmount, 0))}</div>`
      : '';
    const stylistText = Array.isArray(s.staffSplits) && s.staffSplits.length > 1
      ? s.staffSplits.map((sp) => `${sp.staffName} (${Math.round(toFinite(sp.sharePercent, 0))}%)`).join(', ')
      : (s.staffName || 'Team');
    const isPendingPrint = String(s.paymentMode || '').toLowerCase() === 'pending';
    const { total, pending, received } = saleTenderAmounts(s);
    const paymentRow = isPendingPrint
      ? `<div class="r"><strong>Balance due: ${escapeHtml(curr)}${Math.round(pending)}</strong></div>`
      : received > 0 ? `<div class="r sub">Paid via ${escapeHtml(s.paymentMode || 'Cash')}: ${escapeHtml(curr)}${Math.round(received)}</div>` : '';
    const earnedRow = toFinite(s.loyaltyEarned, 0) > 0
      ? `<div class="c muted" style="margin-top:6px">Loyalty Earned: +${Math.floor(toFinite(s.loyaltyEarned, 0))} pts</div>`
      : '';
    const bodyHtml =
      `<div class="c"><strong>${escapeHtml(salonInfo.name || 'Salon')}</strong></div>` +
      (salonInfo.gstin ? `<div class="c muted">GSTIN: ${escapeHtml(salonInfo.gstin)}</div>` : '') +
      `<div class="c muted">${escapeHtml(saleDateKey(s))} ${escapeHtml(s.timeLabel || '')}</div>` +
      `<p>${isProvisionalBill(s) ? 'Provisional receipt (invoice number pending)' : 'Bill'}: ${escapeHtml(s.billNo || s.id)}` +
      (s.provisionalBillNo ? `<br/>Original receipt: ${escapeHtml(s.provisionalBillNo)}` : '') +
      `<br/>Client: ${escapeHtml(s.clientName || 'Walk-in')}${s.clientPhone ? ` (${escapeHtml(s.clientPhone)})` : ''}<br/>Stylist: ${escapeHtml(stylistText)} (${escapeHtml(s.paymentMode || 'Cash')})</p>` +
      `<table><tr><th style="text-align:left">Service</th><th>Qty</th><th style="text-align:right">Amount</th></tr>${rows}</table>` +
      `<div class="r sub">Subtotal: ${escapeHtml(curr)}${Math.round(toFinite(s.subtotal, s.total))}</div>` +
      `${discountRow}${taxRow}<div class="r"><strong>Bill total: ${escapeHtml(curr)}${Math.round(total)}</strong></div>${tenderRows}${paymentRow}${earnedRow}`;
    openPrintDocument({
      title: `Bill ${s.billNo || s.id}`,
      bodyHtml,
      width: 420,
      height: 640,
      compact: true,
      onBlocked: 'print-fallback',
    });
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
    if (apptStaffId !== 'blended' && isStaffUnavailableOnDate(salonData?.attendance, apptStaffId, apptDate)) {
      const blocked = staff.find((x) => x.id === apptStaffId);
      const stLabel = attendanceStatusForDate(salonData?.attendance, apptStaffId, apptDate);
      toastError(`${blocked?.name || 'Stylist'} is marked ${stLabel === 'leave' ? 'On Leave' : 'Absent'} on ${apptDate}. Pick another stylist.`);
      return;
    }
    const svc = serviceById.get(apptServiceId) || services[0];
    const st = staff.find((x) => x.id === apptStaffId);
    const toMins = (tStr) => {
      const [h, m] = String(tStr || '11:00').split(':').map(Number);
      return (Number.isFinite(h) ? h : 11) * 60 + (Number.isFinite(m) ? m : 0);
    };
    const newStart = toMins(apptTime || '11:00');
    const newDur = Math.max(15, toFinite(svc?.durationMinutes, 30));
    if (st?.id) {
      const clash = dayAppointments.find((a) => {
        if (a?.staffId !== st.id) return false;
        if (a?.status === 'cancelled' || a?.status === 'no-show' || a?.status === 'done') return false;
        const aSvc = serviceById.get(a?.serviceId);
        const aStart = toMins(a?.time);
        const aDur = Math.max(15, toFinite(aSvc?.durationMinutes, 30));
        return newStart < aStart + aDur && newStart + newDur > aStart;
      });
      if (clash) {
        toastError(`${st.name} already has ${clash.clientName} at ${clash.time} on ${apptDate}. Choose another time or stylist.`);
        return;
      }
    }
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
    setShowApptClientPicker(false);
    toastSuccess('Appointment booked.');
  };

  // Reports analytics
  const last7Days = useMemo(() => getLast7DaysSeries(salonData), [salonData, todayStr]);
  const [reportKey, setReportKey] = useState(null);
  const reportHeading = useRef(null);
  const focusReport = useRef(false);
  const selectedDay = last7Days.find(day => day.key === reportKey);
  const report = useMemo(() => {
    if (!selectedDay) return null;
    return selectedDay.key === todayStr ? todayAccounting : summarizeSalesPeriod(allSales, selectedDay.key, salonData);
  }, [selectedDay, todayStr, todayAccounting, allSales, salonData]);
  const reportSales = useMemo(() => report?.billedSales ?? allSales.filter(s => s && classifySale(s) !== 'void'), [report, allSales]);
  const showReport = key => {
    setReportKey(key);
    setReceiptSearch('');
    setVisibleBillsCount(BILLS_PAGE_SIZE);
    if (sub !== 'reports') {
      focusReport.current = true;
      setSub('reports');
    }
  };
  useEffect(() => {
    if (sub === 'reports' && focusReport.current) {
      focusReport.current = false;
      reportHeading.current?.focus({ preventScroll: true });
    }
  }, [sub]);
  const paymentSplit = useMemo(() => getPaymentSplit(reportSales), [reportSales]);
  const staffBoard = useMemo(() => getStaffLeaderboard(reportSales, staff), [reportSales, staff]);
  const topServices = useMemo(() => getTopServices(reportSales, 5), [reportSales]);
  const reversedBills = useMemo(() => {
    const query = receiptSearch.trim().toLowerCase();
    const matched = query ? reportSales.filter(s => [s.billNo, s.provisionalBillNo, s.clientName, s.clientPhone, s.id]
      .some(value => String(value || '').toLowerCase().includes(query))) : [...reportSales];
    return matched.reverse();
  }, [reportSales, receiptSearch]);
  const shownBills = useMemo(
    () => reversedBills.slice(0, visibleBillsCount),
    [reversedBills, visibleBillsCount]
  );

  const oldBills = useMemo(() => archiveCandidates(allSales, 6), [allSales, todayStr]);
  const oldBillsCount = oldBills.length;

  // Day Close calculations (local date + split-tender cash drawer safe + prepaid liability T-109)
  const dayAccounting = useMemo(
    () => closeDate === todayStr ? todayAccounting : summarizeSalesPeriod(allSales, closeDate, salonData),
    [allSales, closeDate, salonData, todayStr, todayAccounting]
  );
  const dayPurchases = useMemo(
    () => purchasesForDate(salonData?.purchases, closeDate),
    [salonData?.purchases, closeDate]
  );
  const dayPurchasesTotal = useMemo(
    () => dayPurchases.reduce((s, p) => s + toFinite(p?.totalCost, 0), 0),
    [dayPurchases]
  );
  const dayCashPurchasesTotal = useMemo(
    () => cashPurchaseTotalForDate(salonData?.purchases, closeDate),
    [salonData?.purchases, closeDate]
  );
  const dayCashPayoutsTotal = useMemo(
    () => cashPayoutTotalForDate(salonData?.payouts, closeDate),
    [salonData?.payouts, closeDate]
  );
  const dayPending = dayAccounting.pendingAtClose;
  const expectedDrawerCash = Math.round(dayAccounting.drawerReceipts - dayCashPurchasesTotal - dayCashPayoutsTotal);
  const dailyFixedBurn = Math.round(toFinite(analytics?.dailyFixedCommitment, 0));
  const netCashClose = Math.round(dayAccounting.receiptsCollected - dayCashPurchasesTotal - dayCashPayoutsTotal);

  const handleExportDayCloseCsv = () => {
    const rows = dayAccounting.entries.map(({ sale: s, billed, receiptDay, received }) => [
      saleDateKey(s),
      s?.timeLabel || '',
      s?.clientName || '',
      s?.clientPhone || '',
      (s?.items || []).map((i) => `${i?.name} x${i?.qty}`).join(' | '),
      billed ? s.total : 0,
      billed ? recognizedProfitForSale(s) : 0,
      s?.paymentMode || '',
      s?.staffName || '',
      received > 0 ? receiptDay : '',
      received,
      s?.billNo || '',
      s?.provisionalBillNo || '',
      s?.id || '',
    ]);
    const ok = downloadCSV(
      `day_close_${closeDate}.csv`,
      toCSV(rows, ['Bill date', 'Time', 'Client', 'Phone', 'Items', 'Billed in period', 'Profit', 'Payment', 'Stylist', 'Receipt date', 'Amount received', 'Bill No', 'Original receipt', 'Sale ID'])
    );
    if (!ok) {
      toastError('Download blocked — allow downloads in your browser.');
    } else {
      toastSuccess(`Exported ${rows.length} billing and payment records for ${closeDate}.`);
    }
  };

  return (
    <div className="destination space-y-5">
      <section className="studio-heading">
        <div className="flex justify-between items-center gap-2">
          <div>
            <h1>{sub === 'overview' ? 'Today at a glance' : SUBTABS.find(item => item.id === sub)?.label}</h1>
            <p className="studio-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          {sub !== 'bill' && <Button variant="primary" onClick={() => setSub('bill')}><Plus className="size-4" />New Bill</Button>}
        </div>
        {sub !== 'overview' && <details className="day-details">
          <summary className="focus-ring">
            <span>Today’s totals</span>
            <MoneyText value={todayAccounting.receiptsCollected} currency={curr} />
            <ChevronDown size={16} />
          </summary>
          <div className="work-summary">
            <div className="flex flex-col gap-2">
              <div className="space-y-1.5">

                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <MoneyText value={todayAccounting.receiptsCollected} currency={curr} className="kpi-hero" />
                  <span className="text-sm text-[var(--text-secondary)]">
                    collected across <strong className="text-[var(--text-primary)] nums-tabular">{todayAccounting.receiptCount}</strong>{' '}
                    {todayAccounting.receiptCount === 1 ? 'payment' : 'payments'}
                    {todayAccounting.prepaidCollected > 0 && (
                      <>
                        {' '}including {curr}{Math.round(todayAccounting.prepaidCollected).toLocaleString('en-IN')} in prepaid sales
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

              {analytics?.lossCount > 0 && onNavigateToMenu && (
                  <Button variant="danger-soft" size="md" onClick={onNavigateToMenu}>
                    <AlertTriangle className="w-4 h-4" />
                    <span>{analytics.lossCount} losing services</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
              )}
            </div>

            {/* Single daily break-even readout in currency */}
            <div className="day-target">
              {!breakEvenAchievable ? (
                <p className="text-[var(--danger)]">
                  Daily break-even unreachable — menu cost exceeds price (-{curr}
                  {Math.abs(Math.round(breakEvenRawCM)).toLocaleString('en-IN')} per client)
                </p>
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <h3>Daily break-even</h3>
                    {breakEvenTarget > 0 && <strong className="nums-tabular">
                      {curr}{breakEvenEarned.toLocaleString('en-IN')} / {curr}{breakEvenTarget.toLocaleString('en-IN')}
                    </strong>}
                  </div>
                  {breakEvenTarget > 0 ? (
                    <>
                      <div role="progressbar" aria-label="Daily break-even progress" aria-valuenow={breakEvenPct}>
                        <div style={{ width: `${breakEvenPct}%` }} />
                      </div>
                      {breakEvenTarget > breakEvenEarned
                        ? <strong>{curr}{(breakEvenTarget - breakEvenEarned).toLocaleString('en-IN')} remaining today</strong>
                        : <strong><Check size={15} /> Target reached · {curr}{(breakEvenEarned - breakEvenTarget).toLocaleString('en-IN')} surplus</strong>}
                    </>
                  ) : <p>Check fixed costs to see your daily target.</p>}
                  <p>{hasTodayServiceSales
                    ? `${todayKeepPct}% kept today after products & commission${todayKeepPct !== menuKeepPct ? ` (menu ~${menuKeepPct}%)` : ''}`
                    : `~${menuKeepPct}% menu mix kept after products & commission`}</p>
                </>
              )}
            </div>
          </div>
        </details>}
        {/* Clean sub-navigation */}
        <SectionTabs label="Today workspace sections" items={SUBTABS} value={sub} onChange={setSub} />
      </section>

      {sub === 'overview' && (
        <div className="studio-overview">
          <dl className="studio-totals">
            <div><dt>Collected</dt><dd><MoneyText value={todayAccounting.receiptsCollected} currency={curr} /></dd>
              <small>{todayAccounting.receiptCount} {todayAccounting.receiptCount === 1 ? 'payment' : 'payments'} today</small></div>
            <div><dt>Service profit</dt><dd><MoneyText value={todayAccounting.recognizedProfit} currency={curr} /></dd>
              <small>After costs &amp; commission</small></div>
            <div><dt>Daily break-even</dt><dd>{breakEvenAchievable && breakEvenTarget > 0
              ? <MoneyText value={breakEvenTarget} currency={curr} /> : '—'}</dd>
              <small>{!breakEvenAchievable ? 'Review service costs' : !breakEvenTarget ? 'Check fixed costs' :
                breakEvenEarned >= breakEvenTarget ? 'Target reached' : Math.min(99, breakEvenPct) + '% of target billed'}</small></div>
            <div><dt>Appointments</dt><dd>{appointmentsToday.filter(a => a.status !== 'cancelled').length}</dd>
              <small>{agenda.length} still booked</small></div>
          </dl>
          <div className="studio-grid">
            <section className="studio-sheet">
              <div className="sheet-title"><h2>Weekly sales</h2>
                <button type="button" className="focus-ring" onClick={() => showReport(null)}>All reports <ArrowRight className="size-4" /></button>
              </div>
              <div className="sheet-figure"><MoneyText value={last7Days.reduce((total, d) => total + d.revenue, 0)} currency={curr} /></div>
              <p className="studio-date">Billed over the last 7 days. Select a day for its report.</p>
              <SalesWeek days={last7Days} currency={curr} onPick={showReport} />
            </section>
            <section className="studio-sheet">
              <div className="sheet-title"><h2>Today’s appointments</h2>
                <button type="button" className="focus-ring" onClick={() => { setApptDate(todayStr); setSub('appts'); }}>Schedule <ArrowRight className="size-4" /></button>
              </div>
              {!agenda.length && <p className="studio-date">No more appointments booked for today.</p>}
              {agenda.slice(0, 4).map(a => (
                <div className="agenda-row" key={a.id}>
                  <time>{a.time}</time>
                  <div><strong>{a.clientName}</strong><p>{a.serviceName} · {a.staffName || 'Unassigned'}</p></div>
                </div>
              ))}
            </section>
          </div>
          {analytics?.lossCount > 0 && onNavigateToMenu && <Button variant="danger-soft" onClick={onNavigateToMenu}>
            Review {analytics.lossCount} services priced below cost</Button>}
        </div>
      )}

      {/* 1. POS BILLING */}
      {sub === 'bill' && (
        <div className="register">
          {/* Service Catalog Picker */}
          <div className="catalogue pro-card" ref={catalogue} tabIndex={-1}>
            <div className="register-title">
              <h2>Services</h2>
              <span>{filteredServices.length} available</span>
            </div>
            <div className="catalogue-search">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={billSearch}
                  onChange={(e) => setBillSearch(e.target.value)}
                  placeholder="Find service"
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
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="service-picker">
              {billServiceResults.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => addToCart(svc.id)}
                  className="service-option focus-ring"
                  title={quantities.get(svc.id) >= 9 ? 'Limit of 9 per service' : undefined}
                  disabled={quantities.get(svc.id) >= 9}
                  data-selected={quantities.has(svc.id)}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {svc.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {svc.category} · {svc.durationMinutes || 30} min
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <MoneyText value={svc.currentMenuPrice} currency={curr} className="text-sm font-semibold" />
                    <span className="service-add" aria-hidden="true">
                      {quantities.get(svc.id) || <Plus size={16} />}
                    </span>
                  </div>
                </button>
              ))}
              {billServiceResults.length === 0 && (
                <div className="sm:col-span-2 py-8 text-center text-sm text-[var(--text-secondary)]">
                  {services.length ? <>
                    No matching services found.
                    <Button variant="ghost" onClick={() => { setBillSearch(''); setBillCategory(''); }}>Clear filters</Button>
                  </> : (
                    <div className="space-y-3">
                      <p>Add your first service to start billing.</p>
                      {onFirstService && <Button variant="primary" onClick={onFirstService}>Add a service</Button>}
                    </div>
                  )}
                </div>
              )}
            </div>
            {filteredServices.length > 32 && !billSearch.trim() && billCategory === '' && (
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                <span>
                  Showing {billServiceResults.length} of {filteredServices.length} services
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllServices((v) => !v)}
                  className="font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                >
                  {showAllServices ? 'Show compact (32)' : `Show all ${filteredServices.length} services`}
                </button>
              </div>
            )}
            {units > 0 && (
              <button type="button" className="review-bill focus-ring no-print" onClick={() => jumpTo(ticket)}>
                <span>View bill · {units} {units === 1 ? 'item' : 'items'}</span>
                <MoneyText value={billTotal} currency={curr} />
                <ArrowRight size={17} />
              </button>
            )}
          </div>

          {/* Current Ticket */}
          <div className="ticket space-y-4" ref={ticket} tabIndex={-1}>
            <div className="pro-card p-4 sm:p-5 space-y-4">
              <div className="register-title">
                <h2>Current bill</h2>
                <button className="return-catalogue focus-ring" type="button" onClick={() => jumpTo(catalogue)}>
                  <ArrowUp size={15} /> Services
                </button>
                {cartDetailed.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="focus-ring text-xs text-[var(--text-secondary)] hover:text-[var(--danger)] min-h-11"
                  >
                    Clear items
                  </button>
                )}
              </div>

              {cartDetailed.length === 0 ? (
                <p className="empty-ticket">
                  <Receipt size={22} strokeWidth={1.5} /> Choose a service to start a bill.
                </p>
              ) : (
                <div className="bill-lines">
                  {cartDetailed.map((c) => (
                    <div
                      key={c.serviceId}
                      className="bill-line text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-[var(--text-primary)]">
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
                            disabled={c.qty >= 9}
                            onClick={() => setCartQty(c.serviceId, (c.qty || 1) + 1)}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <MoneyText value={c.lineTotal} currency={curr} className="font-semibold w-16 text-right shrink-0" />
                      </div>
                      <div className="line-options">
                        {c.isVariableLength && c.lengthTiers && (
                          <div className="inline-flex items-center gap-1" role="group" aria-label={`Hair length for ${c.svc.name}`}>
                            {['short', 'medium', 'long', 'extraLong'].map((lk) => (
                              <button
                                key={lk}
                                type="button"
                                aria-pressed={(c.lengthKey || 'medium') === lk}
                                title={HAIR_LENGTH_TIERS[lk].shortLabel}
                                onClick={() => setCartItemPatch(c.serviceId, { lengthKey: lk })}
                                className={`px-1.5 py-0.5 rounded text-[11px] font-medium border cursor-pointer ${
                                  (c.lengthKey || 'medium') === lk
                                    ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                                    : 'bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                }`}
                              >
                                {HAIR_LENGTH_TIERS[lk].shortLabel === 'Extra Long' ? 'XL' : HAIR_LENGTH_TIERS[lk].shortLabel[0]}
                              </button>
                            ))}
                          </div>
                        )}
                        {staff.length > 0 && <select
                          aria-label={`Stylist for ${c.svc.name}`}
                          value={c.staffId || ''}
                          onChange={(e) => setCartItemPatch(c.serviceId, { staffId: e.target.value })}
                          className="min-h-[36px] px-2.5 py-1.5 leading-normal text-xs text-[var(--text-primary)] bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] rounded-md focus-ring ml-auto max-w-[180px]"
                        >
                          <option value="">Follow bill stylist</option>
                          {staff.map((st) => {
                            const attSt = attendanceStatusForDate(salonData?.attendance, st.id, todayKeyStr);
                            const unavail = attSt === 'leave' || attSt === 'absent';
                            return (
                              <option key={st.id} value={st.id} disabled={unavail}>
                                {st.name}{attSt === 'leave' ? ' (On Leave)' : attSt === 'absent' ? ' (Absent)' : ''}
                              </option>
                            );
                          })}
                        </select>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Client & Stylist */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Client details</span>
                  {clients.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowClientPicker((v) => !v)}
                      className="inline-flex items-center gap-2 font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                    >
                      <Users className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                      <span>{showClientPicker ? 'Hide existing clients' : `Pick existing client (${clients.length})`}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput
                    label="Client name"
                    value={billClient}
                    onChange={(e) => {
                      setBillClient(e.target.value);
                      setSelectedBillClientId('');
                      setBillClientResolution(null);
                    }}
                    placeholder="Name or walk-in"
                  />
                  <TextInput
                    label="Phone (optional)"
                    type="tel"
                    value={billPhone}
                    onChange={(e) => {
                      setBillPhone(e.target.value);
                      setSelectedBillClientId('');
                      setBillClientResolution(null);
                    }}
                    placeholder="10-digit mobile"
                    hint={billPhone.replace(/\D/g, '').length > 0 && billPhone.replace(/\D/g, '').length < 7 ? 'Enter at least 7 digits for CRM lookup' : ''}
                  />
                </div>
                {matchedClient && !phoneConflict && (
                  <div className="px-3 py-2 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
                      <UserCheck className="w-3.5 h-3.5 text-[var(--brand-text)]" />
                      {matchedClient.name} · {matchedClient.visits || 0} visits
                    </span>
                    <span className="text-[var(--text-secondary)] nums-tabular">
                      {Math.floor(toFinite(matchedClient.points, 0))} pts
                      {loyaltyCfg.enabled ? ` (${curr}${Math.floor(toFinite(matchedClient.points, 0) * loyaltyCfg.rupeePerPoint)} value)` : ''}
                    </span>
                  </div>
                )}
                {clientSuggestions.length > 0 && (
                  <div className="pro-panel p-2 space-y-1 max-h-44 overflow-y-auto" role="listbox" aria-label="Matching existing clients">
                    <div className="text-[11px] font-medium text-[var(--text-muted)] px-1.5">
                      Existing clients — click to fill
                    </div>
                    {clientSuggestions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setBillClient(c.name || '');
                          setBillPhone(c.phone || '');
                          setSelectedBillClientId(c.id);
                          setBillClientResolution('use-existing');
                          setShowClientPicker(false);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-md hover:bg-[var(--bg-surface-2)] text-left flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <span className="font-medium text-[var(--text-primary)] truncate">
                          {c.name} {c.phone ? `· ${c.phone}` : ''}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)] shrink-0 nums-tabular">
                          {c.visits || 0} visits · {Math.floor(toFinite(c.points, 0))} pts
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {phoneConflict && (
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--warning)] text-xs space-y-2">
                    <div className="font-semibold text-[var(--warning)]">
                      Phone number belongs to &quot;{phoneConflict.name}&quot; ({phoneConflict.visits || 0} visits · {Math.floor(toFinite(phoneConflict.points, 0))} pts)
                    </div>
                    <p className="text-[var(--text-secondary)]">
                      Choose how to handle this different name so profiles never merge or overwrite by mistake:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setBillClient(phoneConflict.name || '');
                          setSelectedBillClientId(phoneConflict.id);
                          setBillClientResolution('use-existing');
                        }}
                      >
                        Use &quot;{phoneConflict.name}&quot;
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedBillClientId(phoneConflict.id);
                          setBillClientResolution('rename');
                        }}
                      >
                        Rename profile to &quot;{billClient.trim()}&quot;
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedBillClientId('');
                          setBillClientResolution('separate');
                        }}
                      >
                        Bill as separate person
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {staff.length > 0 && <div className="space-y-2.5">
                <SelectInput
                  label="Stylist"
                  value={billStaffId}
                  onChange={(e) => setBillStaffId(e.target.value)}
                >
                  <option value="blended">Team split</option>
                  {staff.map((st) => {
                    const attSt = attendanceStatusForDate(salonData?.attendance, st.id, todayKeyStr);
                    const unavail = attSt === 'leave' || attSt === 'absent';
                    return (
                      <option key={st.id} value={st.id} disabled={unavail}>
                        {st.name}
                        {attSt === 'leave' ? ' (On Leave — blocked)' : attSt === 'absent' ? ' (Absent — blocked)' : attSt === 'half' ? ' (Half day)' : ''}
                      </option>
                    );
                  })}
                </SelectInput>

                {staff.length > 0 && availableTodayStaff.length === 0 && (
                  <div className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--danger)] text-xs text-[var(--danger)]">
                    All staff are marked Leave or Absent today. Billing is disabled until someone is marked Present in Team → Attendance.
                  </div>
                )}

                {billStaffId === 'blended' && availableTodayStaff.length > 0 && (
                  <CommissionSplit staff={staff} ids={activeSplitStaffIds} shares={effectiveSplitPercents}
                    attendance={salonData?.attendance} date={todayKeyStr} needsStylist={needsStylist}
                    onToggle={toggleSplitStaff}
                    onEqualize={() => setBillSplitPercents({})}
                    onEdit={(id, value) => {
                      setSplitCustomized(true);
                      setBillSplitStaffIds(activeSplitStaffIds);
                      setBillSplitPercents({ ...effectiveSplitPercents, [id]: value });
                    }}
                    credited={billSplitResult.staffSplits} currency={curr} />
                )}
              </div>}

              {/* Discount */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Manual discount</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {manual}%
                  </span>
                </div>
                <RangeInput
                  aria-label="Bill discount percentage"
                  min="0"
                  max={discountCap}
                  step="1"
                  value={manual}
                  onChange={(e) => setBillDiscount(Number(e.target.value))}
                  className="w-full"
                />
                {discountCap === 0 && <p className="stat-sub">Manual discounts are off in Salon Settings.</p>}
                {(usesMembership || usesCoupon) && (
                  <p className="stat-sub">Applied {effDiscount}% from {usesMembership ? memberDeal.planName || 'membership' : couponDeal.code}. The highest discount applies.</p>
                )}
              </div>

              {/* Payment modes */}
              <div className="space-y-1.5">
                <div className="text-xs text-[var(--text-secondary)]">Payment method</div>
                <div className="payment-options" role="group" aria-label="Payment method">
                  {PAYMENT_MODES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={billPayMode === m}
                      onClick={() => setBillPayMode(m)}
                      className={`min-h-[40px] rounded-lg text-xs font-medium border cursor-pointer ${
                        billPayMode === m
                          ? 'bg-[var(--brand-soft)] border-[var(--brand-line)] text-[var(--brand-text)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {billPayMode === m && <Check size={14} aria-hidden="true" />} {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Coupon / Gift / Package / Loyalty accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={showTenders}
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
                    {!loyaltyCfg.enabled ? (
                      <div className="text-[var(--text-muted)]">
                        Loyalty rewards are paused (turn On in Settings or Clients → Loyalty).
                      </div>
                    ) : maxLoyalty > 0 ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[var(--text-secondary)]">
                            Redeem loyalty ({clientPoints} pts = {curr}
                            {Math.floor(clientPoints * loyaltyCfg.rupeePerPoint)} value · max {curr}
                            {maxLoyalty})
                          </span>
                          <button
                            type="button"
                            onClick={() => setLoyaltyRs(maxLoyalty)}
                            className="text-[11px] font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                          >
                            Use Max
                          </button>
                        </div>
                        <TextInput
                          aria-label="Redeem loyalty amount"
                          type="number"
                          min="0"
                          max={maxLoyalty}
                          value={loyaltyRs}
                          onChange={(e) => setLoyaltyRs(e.target.value)}
                          hint={loyaltyUse > 0 ? `Uses ${loyaltyPtsUsed} points (1 pt = ${curr}${loyaltyCfg.rupeePerPoint})` : ''}
                        />
                      </div>
                    ) : clientPoints > 0 && loyaltyCfg.minPoints > clientPoints ? (
                      <div className="text-[var(--text-muted)]">
                        Client has {clientPoints} pts — needs {loyaltyCfg.minPoints} pts minimum to redeem.
                      </div>
                    ) : null}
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
                        : `Pre-tax ${curr}${Math.round(preTaxBill).toLocaleString('en-IN')} + ${billTaxInfo.taxRatePercent}% GST`}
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
                  variant={confirmingBill ? 'danger' : 'primary'}
                  className="w-full"
                  disabled={cartDetailed.length === 0 || saving || needsStylist}
                  onClick={handleSaveBill}
                >
                  {confirmingBill
                    ? `Loss or zero total · Confirm ${curr}${billTotal}`
                    : saving
                    ? 'Saving bill...'
                    : `Complete Bill (${curr}${billTotal.toLocaleString('en-IN')})`}
                </Button>
              </div>
            </div>

            {lastBill && (
              <div className="pro-card p-4 space-y-3">
                <div className="flex flex-wrap gap-2 items-center justify-between" aria-live="polite">
                  <StatusBadge tone="healthy" label={`Saved ${lastBill.billNo || 'Bill'}`} />
                  <MoneyText value={lastBill.total} currency={curr} className="text-base font-semibold" />
                </div>
                {isProvisionalBill(lastBill) && (
                  <p className="text-sm">Provisional receipt. The final invoice number will appear in Reports after sync.</p>
                )}
                {lastBill.provisionalBillNo && (
                  <p className="text-sm">Original receipt {lastBill.provisionalBillNo}</p>
                )}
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
            <div className="booking-time grid grid-cols-2 gap-2.5">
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
              <div className="space-y-1.5">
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
                {clients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowApptClientPicker((v) => !v)}
                    className="text-xs font-medium text-[var(--brand-text)] hover:underline cursor-pointer"
                  >
                    {showApptClientPicker ? 'Hide saved clients' : 'Choose from saved clients'}
                  </button>
                )}
                {apptClientSuggestions.length > 0 && (
                  <div className="pro-panel p-1.5 space-y-1 max-h-32 overflow-y-auto text-xs">
                    {apptClientSuggestions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setApptClient(c.name || '');
                          setApptPhone(c.phone || '');
                          setShowApptClientPicker(false);
                        }}
                        className="w-full px-2 py-1 rounded hover:bg-[var(--bg-surface-2)] text-left flex justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate font-medium text-[var(--text-primary)]">{c.name}</span>
                        <span className="text-[var(--text-muted)] shrink-0">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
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
                {staff.map((st) => {
                  const attSt = attendanceStatusForDate(salonData?.attendance, st.id, apptDate);
                  const unavail = attSt === 'leave' || attSt === 'absent';
                  return (
                    <option key={st.id} value={st.id} disabled={unavail}>
                      {st.name}
                      {attSt === 'leave' ? ` (On Leave ${apptDate})` : attSt === 'absent' ? ` (Absent ${apptDate})` : ''}
                    </option>
                  );
                })}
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
                      {['booked', 'arrived', 'done', 'no-show', 'cancelled'].map((st) => (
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
                          setSelectedBillClientId('');
                          setBillClientResolution(null);
                          setBillingFromApptId(a.id);
                          if (a.staffId && !isStaffUnavailableOnDate(salonData?.attendance, a.staffId, todayKeyStr)) {
                            setBillStaffId(a.staffId);
                          } else {
                            setBillStaffId(availableTodayStaff[0]?.id || 'blended');
                          }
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
          <section className="studio-sheet">
            <div className="sheet-title">
              <h2 ref={reportHeading} tabIndex={-1} className="focus-ring">Last 7 days</h2>
              {selectedDay && <button type="button" className="focus-ring" onClick={() => showReport(null)}>All dates</button>}
            </div>
            <p className="studio-date">Select a day to see its totals and bills.</p>
            <SalesWeek days={last7Days} currency={curr} selected={selectedDay?.key} onPick={showReport} />
            <div className="report-summary" role="status">
              {selectedDay ? (
                <>
                  <h3>{selectedDay.label}, {selectedDay.dateLabel} · {selectedDay.bills} {selectedDay.bills === 1 ? 'bill' : 'bills'}</h3>
                  <dl>
                    <div><dt>Billed</dt><dd><MoneyText value={selectedDay.revenue} currency={curr} /></dd></div>
                    <div><dt>Collected</dt><dd><MoneyText value={report.receiptsCollected} currency={curr} /></dd></div>
                    <div><dt>Service profit</dt><dd><MoneyText value={report.recognizedProfit} currency={curr} /></dd></div>
                  </dl>
                  {!selectedDay.bills && <p>No bills issued on this day.</p>}
                  {report.entries.some(entry => !entry.billed) && <p>Collected includes payments for earlier bills.</p>}
                </>
              ) : <h3>All dates · {reportSales.length} {reportSales.length === 1 ? 'bill' : 'bills'}</h3>}
            </div>
          </section>

          {/* Payment split, staff & top services */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="pro-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{selectedDay ? 'Payment modes on these bills' : 'Payment modes'}</h3>
              {paymentSplit.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No payments recorded.</p>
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
                <p className="text-xs text-[var(--text-muted)]">No stylist bills for this period.</p>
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
                <p className="text-xs text-[var(--text-muted)]">No services for this period.</p>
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
                {selectedDay ? 'Bills for ' + selectedDay.dateLabel : 'Recent bills'} (Showing {shownBills.length} of {reversedBills.length})
              </h3>
              <input type="search" className="pro-input w-full sm:max-w-xs text-sm min-h-11 px-3"
                aria-label="Find a bill by number, receipt or client" placeholder="Bill number, receipt or client"
                value={receiptSearch} onChange={event => { setReceiptSearch(event.target.value); setVisibleBillsCount(BILLS_PAGE_SIZE); }} />
              {!selectedDay && oldBillsCount > 0 && onArchiveOldSales && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setArchiveSelection(oldBills)}
                >
                  Archive {oldBillsCount} older bills (6+ mo)
                </Button>
              )}
            </div>
            <div className="mobile-table-scroll">
              <table className="ledger-table bill-table w-full text-left text-xs border-collapse">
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
                        {isProvisionalBill(s) && <div className="font-sans">Invoice number pending</div>}
                        {s.provisionalBillNo && <div>Receipt {s.provisionalBillNo}</div>}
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
                            if (stId !== 'blended' && isStaffUnavailableOnDate(salonData?.attendance, stId, saleDateKey(s))) {
                              toastError(`That stylist was marked Leave/Absent on ${saleDateKey(s)}.`);
                              return;
                            }
                            onUpdateSaleStaff?.(s.id, stId);
                          }}
                          className="min-h-[36px] px-2 rounded-md text-xs max-w-[146px]"
                        >
                          <option value="blended">
                            {Array.isArray(s.staffSplits) && s.staffSplits.length > 1
                              ? s.staffSplits.map((sp) => `${sp.staffName} ${Math.round(sp.sharePercent)}%`).join(' + ')
                              : 'Team'}
                          </option>
                          {staff.map((st) => {
                            const attSt = attendanceStatusForDate(salonData?.attendance, st.id, saleDateKey(s));
                            const unavail = attSt === 'leave' || attSt === 'absent';
                            return (
                              <option key={st.id} value={st.id} disabled={unavail}>
                                {st.name}{attSt === 'leave' ? ' (Leave)' : attSt === 'absent' ? ' (Absent)' : ''}
                              </option>
                            );
                          })}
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
                          {!PAYMENT_MODES.includes(s.paymentMode || 'Cash') && s.paymentMode && (
                            <option value={s.paymentMode}>{s.paymentMode}</option>
                          )}
                        </select>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <MoneyText value={s.total} currency={curr} className="font-semibold" />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <MoneyText
                          value={recognizedProfitForSale(s)}
                          currency={curr}
                          tone={recognizedProfitForSale(s) < 0 ? 'danger' : 'ink'}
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
            {receiptSearch.trim() && !shownBills.length && <p className="p-4 text-sm" role="status">No bills match this search.</p>}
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
              <MoneyText value={dayAccounting.receiptsCollected} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {dayAccounting.receiptCount} {dayAccounting.receiptCount === 1 ? 'payment' : 'payments'}
                {dayAccounting.prepaidCollected > 0 && (
                  <>
                    {' '}including {curr}{Math.round(dayAccounting.prepaidCollected).toLocaleString('en-IN')} in prepaid sales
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
              <div className="text-xs text-[var(--text-muted)]">Cash payouts &amp; stock</div>
              <MoneyText value={dayCashPurchasesTotal + dayCashPayoutsTotal} currency={curr} className="kpi-hero-sm mt-1 block" />
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {dayPurchases.length} orders ({curr}{Math.round(dayCashPurchasesTotal)} cash · {curr}{Math.round(dayPurchasesTotal - dayCashPurchasesTotal)} bank/credit){dayCashPayoutsTotal > 0 ? ` + ${curr}${Math.round(dayCashPayoutsTotal)} staff cash` : ''}
              </div>
            </div>
            <div className="pro-panel p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Receipts less cash payouts &amp; stock</div>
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
              <span className="text-[var(--text-muted)]">Cash deposits enter the drawer. Service profit is earned at redemption.</span>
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
        isOpen={archiveSelection.length > 0}
        onClose={() => setArchiveSelection([])}
        onConfirm={() => {
          const rows = archiveSelection.map((s) => [
            s?.billNo || '',
            s?.provisionalBillNo || '',
            s?.id || '',
            saleDateKey(s),
            s?.clientName || '',
            s?.total ?? 0,
            s?.profit ?? 0,
            s?.paymentMode || '',
          ]);
          const ok = downloadCSV(
            `bills_archive_${todayStr}.csv`,
            toCSV(rows, ['Bill No', 'Original receipt', 'Sale ID', 'Date', 'Client', 'Total', 'Profit', 'Payment'])
          );
          if (ok) onArchiveOldSales?.(archiveSelection);
          else toastError('Archive download failed. Your bills are still in Reports.');
          setArchiveSelection([]);
        }}
        title={`Archive ${archiveSelection.length} older bills?`}
        description="Downloads a CSV of eligible, settled bills older than six months, then removes those bills from active storage. Pending bills stay in Reports for collection."
        confirmLabel="Export CSV & Archive"
        tone="warning"
      />
    </div>
  );
}

function equalShare(count, index) {
  const whole = Math.floor(100 / count);
  return index === 0 ? 100 - whole * (count - 1) : whole;
}

function CommissionSplit({ staff, ids, shares, attendance, date, needsStylist, onToggle, onEqualize, onEdit, credited, currency }) {
  const total = ids.reduce((sum, id) => sum + shares[id], 0);
  const even = ids.every((id, i) => shares[id] === equalShare(ids.length, i));
  return (
    <div className="split-panel">
      <div className="flex items-center justify-between gap-2">
        <h3>Commission split <span>· {ids.length} selected</span></h3>
        {ids.length > 1 && (
          <button type="button" className="focus-ring" disabled={even} onClick={onEqualize}>
            Split evenly
          </button>
        )}
      </div>
      <div className="split-list" role="group" aria-label="Stylists sharing commission">
        {staff.map(st => {
          const status = attendanceStatusForDate(attendance, st.id, date);
          const unavailable = status === 'leave' || status === 'absent';
          const active = ids.includes(st.id);
          return (
            <div key={st.id} className="split-row">
              <button type="button" className="focus-ring" disabled={unavailable}
                aria-pressed={active} onClick={() => onToggle(st.id)}>
                <span aria-hidden="true">{active && <Check size={13} strokeWidth={3} />}</span>
                {st.name}{unavailable && (status === 'leave' ? ' (Leave)' : ' (Absent)')}
              </button>
              {active && (ids.length > 1 ? (
                <label>
                  <input type="number" min="0" max="100" inputMode="decimal" step="any"
                    aria-label={`Split % for ${st.name}`}
                    value={shares[st.id]}
                    onFocus={event => event.target.select()}
                    onChange={event => onEdit(st.id, Math.max(0, Math.min(100, Number(event.target.value))))}
                    className="nums-tabular focus-ring" />
                  <span>%</span>
                </label>
              ) : <strong>100%</strong>)}
            </div>
          );
        })}
      </div>
      {ids.length > 1 && Math.abs(total - 100) > 0.0001 && (
        <p role="status">{total === 0 ? 'All shares are zero. Commission will be split equally.'
          : `Shares total ${Number(total.toFixed(2))}%. Each share will be scaled to total 100%.`}</p>
      )}
      {needsStylist ? (
        <p role="alert"><AlertTriangle size={15} /> Select a stylist or assign one to each service.</p>
      ) : credited.length > 0 && (
        <p>Credited commission: {credited
          .map(sp => `${sp.staffName} ${Math.round(sp.sharePercent)}% (${currency}${sp.commissionAmount})`)
          .join(' · ')}</p>
      )}
    </div>
  );
}
