// Daily Business Hub — pure sales / client / appointment analytics.
// Uses pure sale classification from pricingCalculations.js so prepaid package
// and membership sales stay liabilities until actually redeemed.
import { classifySale, recognizedProfitForSale, saleTenderAmounts, summarizeSalesAccounting } from './pricingCalculations.js';
import { localDayKey } from './calendar.js';
import { isProvisionalBill } from './invoiceNumbers.js';

export function toFinite(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function todayKey(date = new Date()) {
  return localDayKey(date) || localDayKey(new Date());
}

export function saleDateKey(sale) {
  // Prefer the local calendar date captured at billing time. Slicing a UTC
  // ISO string shifts the day for bills saved after ~12:30am IST, putting
  // real sales on the wrong day-close/reports. Legacy bills without
  // localDate fall back to the old behavior so history never breaks.
  try {
    const local = sale?.localDate;
    if (typeof local === 'string' && /^\d{4}-\d{2}-\d{2}/.test(local)) return local.slice(0, 10);
    const iso = sale?.dateISO || sale?.createdAt || '';
    if (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10);
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) return todayKey(d);
  } catch {}
  return todayKey();
}

export function saleMonthKey(sale) {
  return saleDateKey(sale).slice(0, 7);
}

// Period is a local calendar day (YYYY-MM-DD) or accounting month (YYYY-MM).
// Old records without a settlement date retain their billing-day attribution.
export function summarizeSalesPeriod(sales, period, salonData) {
  const billedSales = [];
  const entries = [];
  let receiptsCollected = 0, drawerReceipts = 0, receiptCount = 0, prepaidCollected = 0, pendingAtClose = 0;
  for (const sale of Array.isArray(sales) ? sales : []) {
    if (!period || !sale || classifySale(sale) === 'void') continue;
    const billDay = saleDateKey(sale);
    const billed = billDay.startsWith(period);
    const receiptDay = (typeof sale.paymentReceivedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sale.paymentReceivedDate) && sale.paymentReceivedDate)
      || (typeof sale.paymentReceivedAt === 'string' && localDayKey(sale.paymentReceivedAt)) || billDay;
    const tender = saleTenderAmounts(sale);
    const received = receiptDay.startsWith(period) ? tender.received : 0;
    if (!billed && received === 0) continue;
    if (billed) {
      billedSales.push(sale);
      pendingAtClose += tender.pending;
      if (receiptDay.slice(0, period.length) > period) pendingAtClose += tender.received;
    }
    if (received > 0) {
      receiptsCollected += received;
      receiptCount++;
      if (String(sale.paymentMode || 'Cash').toLowerCase() === 'cash') drawerReceipts += received;
      if (classifySale(sale) === 'prepaid-sale') prepaidCollected += received;
    }
    entries.push({ sale, billed, receiptDay, received });
  }
  const accounting = summarizeSalesAccounting(billedSales, salonData);
  return { ...accounting, billedSales, entries, receiptsCollected, receiptCount, prepaidCollected, drawerReceipts, pendingAtClose };
}

export function getSalesList(salonData) {
  const list = salonData?.sales;
  return Array.isArray(list) ? list : [];
}

export function getTodaySales(salonData, refDate = new Date()) {
  const key = todayKey(refDate);
  return getSalesList(salonData).filter((s) => saleDateKey(s) === key);
}

export function sumSales(sales) {
  return (Array.isArray(sales) ? sales : []).reduce(
    (acc, s) => {
      const kind = classifySale(s);
      if (kind === 'void') return acc;
      const total = toFinite(s?.total, 0);
      const recProfit = recognizedProfitForSale(s);
      const isPrepaid = kind === 'prepaid-sale';
      return {
        revenue: acc.revenue + total,
        serviceRevenue: acc.serviceRevenue + (isPrepaid ? 0 : total),
        serviceNetRevenue: acc.serviceNetRevenue + (isPrepaid ? 0 : Math.max(0, total - toFinite(s?.taxAmount, 0))),
        prepaidSold: acc.prepaidSold + (isPrepaid ? total : 0),
        profit: acc.profit + recProfit,
        recognizedProfit: acc.recognizedProfit + recProfit,
        bills: acc.bills + 1,
        serviceBills: acc.serviceBills + (isPrepaid ? 0 : 1),
        prepaidBills: acc.prepaidBills + (isPrepaid ? 1 : 0),
      };
    },
    { revenue: 0, serviceRevenue: 0, serviceNetRevenue: 0, prepaidSold: 0, profit: 0, recognizedProfit: 0, bills: 0, serviceBills: 0, prepaidBills: 0 }
  );
}

export function getLast7DaysSeries(salonData, refDate = new Date()) {
  const out = [];
  const base = refDate instanceof Date ? new Date(refDate) : new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const key = todayKey(d);
    const daySales = getSalesList(salonData).filter((s) => saleDateKey(s) === key);
    const t = sumSales(daySales);
    out.push({
      key,
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateLabel: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      ...t,
    });
  }
  return out;
}

export function getPaymentSplit(sales) {
  // Split-tender aware: gift/package portions are tendered separately, Pending is unpaid balance.
  const map = Object.create(null);
  for (const s of Array.isArray(sales) ? sales : []) {
    if (classifySale(s) === 'void') continue;
    const { total, gift, pack, received, pending } = saleTenderAmounts(s);
    const mode = (s?.paymentMode || 'Cash').toString();
    if (gift > 0) map['Gift Card'] = (map['Gift Card'] || 0) + gift;
    if (pack > 0) map['Package'] = (map['Package'] || 0) + pack;
    if (mode.toLowerCase() === 'pending') {
      if (pending > 0) map['Pending (owed)'] = (map['Pending (owed)'] || 0) + pending;
    } else if (received > 0 || (gift === 0 && pack === 0 && total === 0)) {
      map[mode] = (map[mode] || 0) + received;
    }
  }
  return Object.entries(map)
    .map(([mode, total]) => ({ mode, total }))
    .sort((a, b) => b.total - a.total);
}

export function getStaffLeaderboard(sales, staffList = []) {
  const map = Object.create(null);
  for (const s of Array.isArray(sales) ? sales : []) {
    const saleKind = classifySale(s);
    if (saleKind === 'void' || saleKind === 'prepaid-sale') continue;
    if (Array.isArray(s?.staffSplits) && s.staffSplits.length > 0) {
      const totalBillRev = toFinite(s?.total, 0);
      const billProfit = recognizedProfitForSale(s);
      const sumShareRev = s.staffSplits.reduce((acc, sp) => acc + Math.max(0, toFinite(sp?.revenueShare, 0)), 0);
      for (const sp of s.staffSplits) {
        const sid = sp?.staffId || 'blended';
        const w = sumShareRev > 0
          ? Math.max(0, toFinite(sp?.revenueShare, 0)) / sumShareRev
          : Math.max(0, toFinite(sp?.sharePercent, 0)) / 100;
        if (!map[sid]) map[sid] = { staffId: sid, revenue: 0, profit: 0, bills: 0 };
        map[sid].revenue += totalBillRev * w;
        map[sid].profit += billProfit * w;
        map[sid].bills += 1;
      }
      continue;
    }
    const id = s?.staffId || 'blended';
    if (!map[id]) map[id] = { staffId: id, revenue: 0, profit: 0, bills: 0 };
    map[id].revenue += toFinite(s?.total, 0);
    map[id].profit += recognizedProfitForSale(s);
    map[id].bills += 1;
  }
  const nameOf = (id) => {
    if (id === 'blended') return 'Team / Walk-in';
    const st = (Array.isArray(staffList) ? staffList : []).find((x) => x?.id === id);
    return st?.name || 'Former staff';
  };
  return Object.values(map)
    .map((r) => ({ ...r, revenue: Math.round(r.revenue), profit: Math.round(r.profit), name: nameOf(r.staffId) }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function getTopServices(sales, limit = 5) {
  const map = Object.create(null);
  for (const s of Array.isArray(sales) ? sales : []) {
    if (classifySale(s) !== 'service') continue;
    const items = Array.isArray(s?.items) ? s.items : [];
    const lineValue = (it) => Math.max(0, toFinite(it?.price, 0)) * Math.max(0, toFinite(it?.qty ?? 1, 1));
    const subtotal = items.reduce((sum, it) => sum + lineValue(it), 0);
    const earned = Math.max(0, toFinite(s?.total ?? subtotal, subtotal) - toFinite(s?.taxAmount, 0));
    for (const it of items) {
      const key = it?.serviceId || it?.name || 'unknown';
      if (!map[key]) map[key] = { name: it?.name || 'Service', qty: 0, revenue: 0 };
      map[key].qty += Math.max(0, toFinite(it?.qty ?? 1, 1));
      map[key].revenue += subtotal > 0 ? earned * lineValue(it) / subtotal : 0;
    }
  }
  return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function getClientList(salonData) {
  const list = salonData?.clients;
  return Array.isArray(list) ? list : [];
}

export function getLapsedClients(salonData, daysThreshold = 30, refDate = new Date()) {
  const now = refDate instanceof Date ? refDate : new Date();
  return getClientList(salonData)
    .map((c) => {
      let daysSince = 9999;
      try {
        const last = new Date(c?.lastVisitISO || c?.lastVisit || 0);
        if (!Number.isNaN(last.getTime())) {
          daysSince = Math.floor((now.getTime() - last.getTime()) / 86400000);
        }
      } catch {}
      let lastVisitDate = '';
      if (daysSince < 9999) {
        try {
          const ld = new Date(c?.lastVisitISO || c?.lastVisit || 0);
          if (!Number.isNaN(ld.getTime())) {
            lastVisitDate = `${ld.getFullYear()}-${String(ld.getMonth() + 1).padStart(2, '0')}-${String(ld.getDate()).padStart(2, '0')}`;
          }
        } catch {}
      }
      return { ...c, daysSince, lastVisitDate };
    })
    .filter((c) => (c?.visits || 0) > 0 && c.daysSince >= daysThreshold)
    .sort((a, b) => b.daysSince - a.daysSince);
}

// Compare local calendar minutes, including appointments spanning midnight.
export function appointmentConflict(salon, candidate) {
  const inactive = a => ['cancelled', 'no-show'].includes(a.status);
  if (!candidate.staffId || candidate.staffId === 'blended' || inactive(candidate)) return null;
  const start = a => {
    const [hours, minutes] = String(a.time).split(':').map(Number);
    return Date.parse(String(a.dateISO).slice(0, 10)) / 60000 + hours * 60 + minutes;
  };
  const durations = new Map((salon.services || []).map(s => [s.id, Number(s.durationMinutes)]));
  const duration = a => Math.max(0, Number(a.durationMinutes) || durations.get(a.serviceId) || 0);
  const from = start(candidate);
  return (salon.appointments || []).find(a => {
    if (!a || (candidate.id && a.id === candidate.id) || a.staffId !== candidate.staffId || inactive(a)) return false;
    const other = start(a);
    return from === other || (from < other ? from + duration(candidate) > other : other + duration(a) > from);
  }) || null;
}

export function getAppointmentsForDate(salonData, dateKey) {
  const list = Array.isArray(salonData?.appointments) ? salonData.appointments : [];
  return list
    .filter((a) => (a?.dateISO || '').slice(0, 10) === dateKey)
    .sort((a, b) => String(a?.time || '').localeCompare(String(b?.time || '')));
}

export function uniqueBillId() {
  if (globalThis.crypto.randomUUID) return 'sale-' + crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return 'sale-' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function buildBillText({ salonName, sale, salonInfo }) {
  const info = salonInfo || {};
  const curr = info.currency || '₹';
  const name = salonName || info.name || 'Salon Studio Pro';
  const lines = [];
  const provisional = isProvisionalBill(sale);
  lines.push(`${name} — ${provisional ? 'Provisional receipt' : 'Service Receipt & Tax Invoice'}`);
  if (info.phone || info.address) lines.push(`${info.phone || ''}${info.phone && info.address ? ' • ' : ''}${info.address || ''}`);
  if (info.gstin) lines.push(`GSTIN: ${info.gstin}`);
  lines.push(`${provisional ? 'Invoice number pending. Receipt' : 'Invoice No'}: ${sale?.billNo || sale?.id || ''} | Date: ${saleDateKey(sale)} ${sale?.timeLabel || ''}`);
  if (sale?.provisionalBillNo) lines.push(`Original receipt: ${sale.provisionalBillNo}`);
  if (sale?.clientName) lines.push(`Client: ${sale.clientName}${sale?.clientPhone ? ` (${sale.clientPhone})` : ''}`);
  if (Array.isArray(sale?.staffSplits) && sale.staffSplits.length > 1) {
    lines.push(`Attending Stylists (Split): ${sale.staffSplits.map((sp) => `${sp.staffName} (${Math.round(toFinite(sp.sharePercent, 0))}%)`).join(', ')}`);
  } else if (sale?.staffName) {
    lines.push(`Attending Stylist: ${sale.staffName}`);
  }
  lines.push('------------------------------');
  for (const it of Array.isArray(sale?.items) ? sale.items : []) {
    const qty = toFinite(it?.qty, 1) || 1;
    lines.push(`${it?.name || 'Service'} (Qty: ${qty}) — ${curr}${Math.round(toFinite(it?.price, 0) * qty)}`);
  }
  lines.push('------------------------------');
  lines.push(`Service Subtotal: ${curr}${Math.round(toFinite(sale?.subtotal, sale?.total))}`);
  if (toFinite(sale?.discountPercent, 0) > 0) {
    lines.push(`Privilege Discount: ${toFinite(sale?.discountPercent, 0)}%${sale?.couponCode ? ` (Promo: ${sale.couponCode})` : ''}${sale?.memberDiscountApplied > 0 ? ' [Membership Benefit]' : ''}`);
  }
  if (toFinite(sale?.loyaltyRedeemed, 0) > 0) lines.push(`Rewards Redeemed: -${curr}${Math.round(toFinite(sale.loyaltyRedeemed, 0))}`);
  const { total, gift, pack, received, pending } = saleTenderAmounts(sale);
  if (gift > 0) lines.push(`Gift card applied (${sale.giftCardCode || ''}): ${curr}${Math.round(gift)}`);
  if (pack > 0) lines.push(`Prepaid package applied: ${curr}${Math.round(pack)}`);
  if (toFinite(sale?.taxAmount, 0) > 0) {
    lines.push(sale?.taxInclusive === false
      ? `Statutory GST Added (Extra): ${curr}${Math.round(toFinite(sale.taxAmount, 0))}`
      : `Statutory GST Included: ${curr}${Math.round(toFinite(sale.taxAmount, 0))}`);
  }
  const isPendingBill = String(sale?.paymentMode || '').toLowerCase() === 'pending';
  lines.push(`Bill total: ${curr}${Math.round(total)}`);
  if (isPendingBill) lines.push(`Balance due: ${curr}${Math.round(pending)}`);
  else if (received > 0) lines.push(`Paid via ${sale?.paymentMode || 'Cash'}: ${curr}${Math.round(received)}`);
  if (toFinite(sale?.loyaltyEarned, 0) > 0) lines.push(`Rewards Earned Today: +${Math.floor(toFinite(sale.loyaltyEarned, 0))} Points`);
  lines.push(`Thank you for choosing ${name}!`);
  return lines.join('\n');
}

export function buildWhatsAppLink(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '');
  const msg = encodeURIComponent(text || '');
  // wa.me without number opens share picker; with digits opens direct chat.
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
}
