// Daily Business Hub — pure sales / client / appointment analytics.
// Uses pure sale classification from pricingCalculations.js so prepaid package
// and membership sales stay liabilities until actually redeemed.
import { classifySale, recognizedProfitForSale } from './pricingCalculations.js';

export function toFinite(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function todayKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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
        prepaidSold: acc.prepaidSold + (isPrepaid ? total : 0),
        profit: acc.profit + recProfit,
        recognizedProfit: acc.recognizedProfit + recProfit,
        bills: acc.bills + 1,
        serviceBills: acc.serviceBills + (isPrepaid ? 0 : 1),
        prepaidBills: acc.prepaidBills + (isPrepaid ? 1 : 0),
      };
    },
    { revenue: 0, serviceRevenue: 0, prepaidSold: 0, profit: 0, recognizedProfit: 0, bills: 0, serviceBills: 0, prepaidBills: 0 }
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
  const map = {};
  for (const s of Array.isArray(sales) ? sales : []) {
    if (classifySale(s) === 'void') continue;
    const total = Math.max(0, toFinite(s?.total, 0));
    const gift = Math.max(0, Math.min(total, toFinite(s?.giftAmount, 0)));
    const pack = Math.max(0, Math.min(total - gift, toFinite(s?.packageRedeemed, 0)));
    const cash = Math.max(0, total - gift - pack);
    const mode = (s?.paymentMode || 'Cash').toString();
    if (gift > 0) map['Gift Card'] = (map['Gift Card'] || 0) + gift;
    if (pack > 0) map['Package'] = (map['Package'] || 0) + pack;
    if (mode.toLowerCase() === 'pending') {
      if (cash > 0) map['Pending (owed)'] = (map['Pending (owed)'] || 0) + cash;
    } else if (cash > 0 || (gift === 0 && pack === 0 && total === 0)) {
      map[mode] = (map[mode] || 0) + cash;
    }
  }
  return Object.entries(map)
    .map(([mode, total]) => ({ mode, total }))
    .sort((a, b) => b.total - a.total);
}

export function getStaffLeaderboard(sales, staffList = []) {
  const map = {};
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
  const map = {};
  for (const s of Array.isArray(sales) ? sales : []) {
    for (const it of Array.isArray(s?.items) ? s.items : []) {
      const key = it?.serviceId || it?.name || 'unknown';
      if (!map[key]) map[key] = { name: it?.name || 'Service', qty: 0, revenue: 0 };
      map[key].qty += toFinite(it?.qty, 1) || 1;
      map[key].revenue += toFinite(it?.price, 0) * (toFinite(it?.qty, 1) || 1);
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

export function getAppointmentsForDate(salonData, dateKey) {
  const list = Array.isArray(salonData?.appointments) ? salonData.appointments : [];
  return list
    .filter((a) => (a?.dateISO || '').slice(0, 10) === dateKey)
    .sort((a, b) => String(a?.time || '').localeCompare(String(b?.time || '')));
}

export function uniqueBillId() {
  let rand = '';
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      rand = crypto.randomUUID().slice(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    }
  } catch {}
  if (!rand) {
    rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  }
  return `sale-${Date.now().toString(36).toUpperCase()}${rand}`;
}

export function buildBillText({ salonName, sale, salonInfo }) {
  const info = salonInfo || {};
  const lines = [];
  lines.push(`${salonName || 'Shiv Unisex Salon'} — Service Receipt & Tax Invoice`);
  if (info.phone || info.address) lines.push(`${info.phone || ''}${info.phone && info.address ? ' • ' : ''}${info.address || ''}`);
  if (info.gstin) lines.push(`GSTIN: ${info.gstin}`);
  lines.push(`Invoice No: ${sale?.billNo || sale?.id || ''} | Date: ${saleDateKey(sale)} ${sale?.timeLabel || ''}`);
  if (sale?.clientName) lines.push(`Client: ${sale.clientName}${sale?.clientPhone ? ` (${sale.clientPhone})` : ''}`);
  if (Array.isArray(sale?.staffSplits) && sale.staffSplits.length > 1) {
    lines.push(`Attending Stylists (Split): ${sale.staffSplits.map((sp) => `${sp.staffName} (${Math.round(toFinite(sp.sharePercent, 0))}%)`).join(', ')}`);
  } else if (sale?.staffName) {
    lines.push(`Attending Stylist: ${sale.staffName}`);
  }
  lines.push('------------------------------');
  for (const it of Array.isArray(sale?.items) ? sale.items : []) {
    const qty = toFinite(it?.qty, 1) || 1;
    lines.push(`${it?.name || 'Service'} (Qty: ${qty}) — ₹${Math.round(toFinite(it?.price, 0) * qty)}`);
  }
  lines.push('------------------------------');
  lines.push(`Service Subtotal: ₹${Math.round(toFinite(sale?.subtotal, sale?.total))}`);
  if (toFinite(sale?.discountPercent, 0) > 0) {
    lines.push(`Privilege Discount: ${toFinite(sale?.discountPercent, 0)}%${sale?.couponCode ? ` (Promo: ${sale.couponCode})` : ''}${sale?.memberDiscountApplied > 0 ? ' [Membership Benefit]' : ''}`);
  }
  if (toFinite(sale?.loyaltyRedeemed, 0) > 0) lines.push(`Rewards Redeemed: -₹${Math.round(toFinite(sale.loyaltyRedeemed, 0))}`);
  if (toFinite(sale?.giftAmount, 0) > 0) lines.push(`Gift Card Applied (${sale.giftCardCode || ''}): -₹${Math.round(toFinite(sale.giftAmount, 0))}`);
  if (toFinite(sale?.packageRedeemed, 0) > 0) lines.push(`Prepaid Package Applied: -₹${Math.round(toFinite(sale.packageRedeemed, 0))}`);
  if (toFinite(sale?.taxAmount, 0) > 0) {
    lines.push(sale?.taxInclusive === false
      ? `Statutory GST Added (Extra): ₹${Math.round(toFinite(sale.taxAmount, 0))}`
      : `Statutory GST Included: ₹${Math.round(toFinite(sale.taxAmount, 0))}`);
  }
  const isPendingBill = String(sale?.paymentMode || '').toLowerCase() === 'pending';
  lines.push(isPendingBill
    ? `Bill Total (Pending / Due): ₹${Math.round(toFinite(sale?.total, 0))}`
    : `Total Amount Paid: ₹${Math.round(toFinite(sale?.total, 0))} via ${sale?.paymentMode || 'Cash'}`);
  if (toFinite(sale?.loyaltyEarned, 0) > 0) lines.push(`Rewards Earned Today: +${Math.floor(toFinite(sale.loyaltyEarned, 0))} Points`);
  lines.push('Thank you for choosing Shiv Unisex Salon! We look forward to welcoming you again.');
  return lines.join('\n');
}

export function buildWhatsAppLink(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '');
  const msg = encodeURIComponent(text || '');
  // wa.me without number opens share picker; with digits opens direct chat.
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
}
