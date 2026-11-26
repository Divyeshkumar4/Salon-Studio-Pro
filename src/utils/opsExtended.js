// Sprint 2 — Grow & Team pure helpers. No TDABC formulas here; only ops aggregation.
// Loyalty policy (single source): 1 point per Rs.100, 1 point = Rs.1, redeem max 20% of bill.
export const LOYALTY = Object.freeze({ pointsPerRs: 100, rupeePerPoint: 1, maxRedeemPercent: 20 });

export function getLoyaltyConfig(salonInfo = {}) {
  const info = salonInfo || {};
  return {
    enabled: info.loyaltyEnabled !== false,
    pointsPerRs: Math.max(1, Math.min(10000, toNum(info.loyaltyPointsPerRs, LOYALTY.pointsPerRs))),
    rupeePerPoint: Math.max(0.1, Math.min(1000, toNum(info.loyaltyRupeePerPoint, LOYALTY.rupeePerPoint))),
    maxRedeemPercent: Math.max(0, Math.min(100, toNum(info.loyaltyMaxRedeemPercent, LOYALTY.maxRedeemPercent))),
    minPoints: Math.max(0, Math.min(100000, Math.floor(toNum(info.loyaltyMinPoints, 0)))),
  };
}

export function toNum(v, fb = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fb;
}

export function listOf(d, key) {
  const l = d?.[key];
  return Array.isArray(l) ? l : [];
}

export function makeCode(prefix) {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  } catch {}
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${rand}`;
}

export function giftCode(existing = []) {
  // Unique loop: gift codes must never collide (revenue misattribution).
  const seen = new Set((Array.isArray(existing) ? existing : []).map((g) => String(g?.code || '').toUpperCase()));
  for (let i = 0; i < 20; i++) {
    let code = '';
    try {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) code = `GIFT-${crypto.randomUUID().slice(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X')}`;
    } catch {}
    if (!code) {
      const rand = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
      code = `GIFT-${rand}`;
    }
    if (!seen.has(code)) return code;
  }
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
  return `GIFT-${rand}${Date.now().toString(36).toUpperCase()}`;
}

// ── Memberships ──
export function activeMembershipFor(clientMemberships, client) {
  const name = (client?.name || client?.clientName || '').trim().toLowerCase();
  const phone = normalizePhoneKey(client?.phone || client?.clientPhone);
  const nowDay = localDayKey(new Date());
  const cands = listOf({ clientMemberships }, 'clientMemberships').filter((m) => {
    if ((m?.status || 'active') !== 'active') return false;
    const recPhone = normalizePhoneKey(m?.phone);
    const samePhone = phone && recPhone === phone && phone.length >= 7;
    const sameName = (!phone || !recPhone) && (m?.clientName || '').trim().toLowerCase() === name && name && name !== 'walk-in';
    if (!samePhone && !sameName) return false;
    try {
      if (m?.endsISO && localDayKey(new Date(m.endsISO)) < nowDay) return false;
    } catch {}
    return true;
  });
  // highest discount wins
  cands.sort((a, b) => toNum(b.discountPercent, 0) - toNum(a.discountPercent, 0));
  return cands[0] || null;
}

export function membershipEndsISO(startsISO, validityDays) {
  try {
    const s = new Date(startsISO || Date.now());
    const d = new Date(s);
    d.setDate(s.getDate() + Math.max(1, toNum(validityDays, 90)));
    return d.toISOString();
  } catch {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString();
  }
}

// ── Coupons ──
export function findCoupon(coupons, code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  return listOf({ coupons }, 'coupons').find((k) => String(k?.code || '').trim().toUpperCase() === c) || null;
}

export function localDayKey(d) {
  try {
    const dt = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch { return ''; }
}

export function validateCoupon(coupon, subtotal, refDate = new Date()) {
  if (!coupon) return { ok: false, reason: 'Promotional code not found. Please verify the code.' };
  if (coupon.active === false) return { ok: false, reason: 'This promotional code is currently inactive.' };
  try {
    if (coupon.expiresISO) {
      const exp = new Date(coupon.expiresISO);
      const now = refDate instanceof Date ? refDate : new Date();
      // Local-day compare: UTC slicing shifts expiry by a day for IST evenings.
      if (!Number.isNaN(exp.getTime()) && localDayKey(exp) < localDayKey(now)) {
        return { ok: false, reason: `This promotional code expired on ${localDayKey(exp)}.` };
      }
    }
  } catch {}
  const min = toNum(coupon.minBill, 0);
  if (toNum(subtotal, 0) < min) return { ok: false, reason: `Minimum bill subtotal of ₹${min} required to apply this code.` };
  return { ok: true, percent: Math.max(0, Math.min(90, toNum(coupon.percent, 0))) };
}

// ── Fraud-proofing: append-only register log (cap 300, newest first) ──
// Staff can void bills; they cannot erase the log. Owners review it in Day Close.
export function appendLog(list, entry) {
  const arr = Array.isArray(list) ? [...list] : [];
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  arr.unshift({
    id: `log-${Date.now().toString(36).toUpperCase()}${rand}`,
    ts: new Date().toISOString(),
    kind: entry?.kind || 'note',
    text: String(entry?.text || '').slice(0, 240),
    amount: toNum(entry?.amount, 0),
  });
  return arr.slice(0, 300);
}

export function nextBillNo(seq) {
  return `INV-${String(Math.max(1, Math.floor(toNum(seq, 1)))).padStart(4, '0')}`;
}

// ── Gift cards ──
export function findGiftCard(giftCards, code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  return listOf({ giftCards }, 'giftCards').find((g) => String(g?.code || '').trim().toUpperCase() === c) || null;
}

export function giftBalance(g) {
  return Math.max(0, toNum(g?.balance, 0));
}

// ── Loyalty ──
export function loyaltyEarnedFor(amount, salonInfo = null) {
  const cfg = getLoyaltyConfig(salonInfo);
  if (!cfg.enabled) return 0;
  return Math.floor(Math.max(0, toNum(amount, 0)) / cfg.pointsPerRs);
}

export function maxLoyaltyRedeemRs(total, points, salonInfo = null) {
  const cfg = getLoyaltyConfig(salonInfo);
  if (!cfg.enabled) return 0;
  const pts = Math.max(0, Math.floor(toNum(points, 0)));
  if (pts < cfg.minPoints || pts <= 0) return 0;
  const cap = Math.floor(Math.max(0, toNum(total, 0)) * (cfg.maxRedeemPercent / 100));
  return Math.max(0, Math.min(Math.floor(pts * cfg.rupeePerPoint), cap));
}

export function normalizePhoneKey(phone) {
  // Indian numbers arrive as 9876543210, 919876543210, +91-98765-43210.
  // Matching uses the last 10 digits so country-code variants merge to one client.
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length > 10) return d.slice(-10);
  return d;
}

export function matchClient(clients, name, phone, preferredClientId = null) {
  const p = normalizePhoneKey(phone);
  const n = String(name || '').trim().toLowerCase();
  const arr = Array.isArray(clients) ? clients : [];
  if (preferredClientId) {
    const byId = arr.find((c) => c?.id === preferredClientId);
    if (byId) return byId;
  }
  if (p.length >= 7) {
    const matches = arr.filter((c) => normalizePhoneKey(c?.phone) === p);
    if (matches.length > 1 && n && n !== 'walk-in') {
      const exactName = matches.find((c) => (c?.name || '').trim().toLowerCase() === n);
      if (exactName) return exactName;
    }
    if (matches.length > 0) return matches[0];
  }
  if (n && n !== 'walk-in') {
    const hit = arr.find((c) => (c?.name || '').trim().toLowerCase() === n && !String(c?.phone || '').replace(/\D/g, ''));
    if (hit) return hit;
  }
  return null;
}

export function loyaltyPointsUsedForRs(rupees, pointsAvailable, salonInfo = null) {
  const cfg = getLoyaltyConfig(salonInfo);
  const avail = Math.max(0, Math.floor(toNum(pointsAvailable, 0)));
  const r = Math.max(0, toNum(rupees, 0));
  if (r <= 0 || avail <= 0) return 0;
  return Math.min(avail, Math.ceil(r / cfg.rupeePerPoint));
}

export function findClientConflict(clients, name, phone, selectedClientId = null) {
  const arr = Array.isArray(clients) ? clients : [];
  const p = normalizePhoneKey(phone);
  const nl = String(name || '').trim().toLowerCase();
  if (p.length < 7) return null;
  const phoneMatches = arr.filter((c) => normalizePhoneKey(c?.phone) === p);
  if (phoneMatches.length === 0) return null;
  if (selectedClientId) {
    const sel = phoneMatches.find((c) => c?.id === selectedClientId);
    if (sel && (!nl || (sel.name || '').trim().toLowerCase() === nl)) return null;
  }
  if (!nl || nl === 'walk-in') return null;
  const exactSame = phoneMatches.find((c) => (c?.name || '').trim().toLowerCase() === nl);
  if (exactSame) return null;
  return phoneMatches[0];
}

// ── Prepaid packages (client-locked wallets with bonus value + expiry) ──
export function activePackagesFor(clientPackages, client) {
  const name = (client?.name || client?.clientName || '').trim().toLowerCase();
  const phone = normalizePhoneKey(client?.phone || client?.clientPhone);
  const nowDay = localDayKey(new Date());
  return listOf({ clientPackages }, 'clientPackages')
    .filter((p) => {
      if ((p?.status || 'active') !== 'active') return false;
      if (toNum(p?.balance, 0) <= 0) return false;
      const recPhone = normalizePhoneKey(p?.phone);
      const samePhone = phone && recPhone === phone && phone.length >= 7;
      const sameName = (!phone || !recPhone) && (p?.clientName || '').trim().toLowerCase() === name && name && name !== 'walk-in';
      if (!samePhone && !sameName) return false;
      try {
        // Day-granular like gifts/coupons: a pack valid "till today" works all day IST.
        if (p?.endsISO && localDayKey(new Date(p.endsISO)) < nowDay) return false;
      } catch {}
      return true;
    })
    .sort((a, b) => toNum(b.balance, 0) - toNum(a.balance, 0));
}

export function packageOutstanding(clientPackages) {
  return listOf({ clientPackages }, 'clientPackages')
    .filter((p) => (p?.status || 'active') === 'active')
    .reduce((s, p) => s + Math.max(0, toNum(p?.balance, 0)), 0);
}

// ── Gift-card expiry ──
// Cards issued from Sprint 3 carry expiresISO (default +365 days). Older cards
// without it are grandfathered as no-expiry so past sales stay valid.
export function giftExpiryStatus(g, refDate = new Date()) {
  try {
    if (!g?.expiresISO) return { expired: false, label: '' };
    const exp = new Date(g.expiresISO);
    if (Number.isNaN(exp.getTime())) return { expired: false, label: '' };
    const now = refDate instanceof Date ? refDate : new Date();
    // Local-day compare: UTC slicing shifts expiry by a day for IST evenings.
    const expDay = localDayKey(exp);
    const sameDay = expDay >= localDayKey(now);
    if (sameDay) return { expired: false, label: `Valid through ${expDay}` };
    return { expired: true, label: `Expired on ${expDay}` };
  } catch {
    return { expired: false, label: '' };
  }
}

export function giftExpiryISO(fromDate = new Date(), days = 365) {
  try {
    const d = new Date(fromDate);
    d.setDate(d.getDate() + Math.max(1, toNum(days, 365)));
    return d.toISOString();
  } catch {
    const d = new Date();
    d.setDate(d.getDate() + 365);
    return d.toISOString();
  }
}

// ── Monthly P&L (cash view — labelled honestly, no double-counting) ──
export function monthSales(sales, mKey) {
  return (Array.isArray(sales) ? sales : []).filter((s) => {
    const k = typeof s?.localDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s.localDate)
      ? s.localDate.slice(0, 7)
      : String(s?.dateISO || '').slice(0, 7);
    return k === mKey;
  });
}

export function monthPurchases(purchases, mKey) {
  return (Array.isArray(purchases) ? purchases : []).filter((p) => purchaseDayKey(p).slice(0, 7) === mKey);
}

// Pending-payment bills are revenue owed, not cash in drawer. Reports must
// disclose them (net of any gift card or prepaid package applied) cleanly.
export function pendingTotalFor(sales) {
  return (Array.isArray(sales) ? sales : [])
    .filter((s) => s?.voided !== true && s?.kind !== 'void' && String(s?.paymentMode || '').toLowerCase() === 'pending')
    .reduce((sum, s) => {
      const total = Math.max(0, toNum(s?.total, 0));
      const gift = Math.max(0, Math.min(total, toNum(s?.giftAmount, 0)));
      const pack = Math.max(0, Math.min(total - gift, toNum(s?.packageRedeemed, 0)));
      return sum + Math.max(0, total - gift - pack);
    }, 0);
}

export function billTaxAmount(sale, taxRate, taxInclusive) {
  // Stored-first: POS bills since the tax-hardening sprint carry their exact
  // taxAmount. Older bills fall back to estimation so history still reports.
  if (sale && Number.isFinite(Number(sale.taxAmount)) && Number(sale.taxAmount) >= 0) {
    return Number(sale.taxAmount);
  }
  const r = Math.max(0, toNum(taxRate, 0));
  if (r <= 0) return 0;
  const t = Math.max(0, toNum(sale?.total, 0));
  if (taxInclusive !== false) return t - t / (1 + r / 100);
  return t * (r / 100);
}

export function gstEstimateFor(sales, taxRate, taxInclusive) {
  const r = Math.max(0, toNum(taxRate, 0));
  if (r <= 0) return 0;
  let tax = 0;
  for (const s of Array.isArray(sales) ? sales : []) {
    if (s?.voided === true || s?.kind === 'void') continue;
    tax += billTaxAmount(s, r, taxInclusive);
  }
  return Math.round(tax);
}

export function computeBillTax(total, taxRate, taxInclusive) {
  const r = Math.max(0, toNum(taxRate, 0));
  const t = Math.max(0, toNum(total, 0));
  if (r <= 0 || t <= 0) return 0;
  if (taxInclusive !== false) return Math.round(t - t / (1 + r / 100));
  return Math.round(t * (r / 100));
}

// ── Attendance / payroll ──
export function monthKey(dateISO) {
  try {
    const d = new Date(dateISO);
    if (Number.isNaN(d.getTime())) {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  } catch {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
}

export function attendanceStatusForDate(attendance, staffId, dateKey) {
  if (!staffId || staffId === 'blended' || !dateKey) return null;
  const rec = (Array.isArray(attendance) ? attendance : []).find(
    (a) => a?.staffId === staffId && String(a?.dateISO || '').slice(0, 10) === dateKey
  );
  return rec?.status || null;
}

export function isStaffUnavailableOnDate(attendance, staffId, dateKey) {
  const st = attendanceStatusForDate(attendance, staffId, dateKey);
  return st === 'leave' || st === 'absent';
}

export function attendanceSummary(attendance, staffList, mKey) {
  const rows = (Array.isArray(staffList) ? staffList : []).map((st) => {
    const marks = (Array.isArray(attendance) ? attendance : []).filter(
      (a) => a?.staffId === st.id && String(a?.dateISO || '').slice(0, 7) === mKey
    );
    let present = 0, half = 0, absent = 0, leave = 0;
    for (const m of marks) {
      if (m.status === 'present') present++;
      else if (m.status === 'half') half++;
      else if (m.status === 'leave') leave++;
      else absent++;
    }
    return { staff: st, present, half, absent, leave, total: marks.length, payableDays: present + half * 0.5 };
  });
  return rows;
}

export function commissionDueFor(sales, staffId, staffList, mKey) {
  const st = (Array.isArray(staffList) ? staffList : []).find((x) => x?.id === staffId);
  const pct = Math.max(0, Math.min(100, toNum(st?.commissionPercent, 0)));
  let dueExact = 0;
  const staffRateFallback = pct;
  let revenue = 0, bills = 0;
  for (const s of Array.isArray(sales) ? sales : []) {
    if (s?.voided === true || s?.kind === 'void') continue;
    const sKind = String(s?.kind || '').toLowerCase();
    const sItems = Array.isArray(s?.items) ? s.items : [];
    const allPrepaidItems = sItems.length > 0 && sItems.every((it) => {
      const sid = String(it?.serviceId || '');
      return sid.startsWith('mem-') || sid.startsWith('package-') || sid.startsWith('gift-') || String(it?.kind || '').toLowerCase() === 'prepaid';
    });
    if (sKind === 'prepaid-sale' || sKind === 'membership-sale' || sKind === 'package-sale' || sKind === 'gift-card-sale' || allPrepaidItems) continue;
    const hasSplits = Array.isArray(s?.staffSplits) && s.staffSplits.length > 0;
    const spEntry = hasSplits ? s.staffSplits.find((sp) => sp?.staffId === staffId) : null;
    if (hasSplits ? !spEntry : s?.staffId !== staffId) continue;
    const mk = typeof s?.localDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s.localDate)
      ? s.localDate.slice(0, 7)
      : String(s?.dateISO || '').slice(0, 7);
    if (mk !== mKey) continue;
    if (spEntry) {
      revenue += Math.max(0, toNum(spEntry.revenueShare, 0));
      dueExact += Math.max(0, toNum(spEntry.commissionAmount, 0));
    } else {
      const rev = Number.isFinite(Number(s?.taxAmount)) && Number(s.taxAmount) >= 0
        ? Math.max(0, toNum(s?.total, 0) - toNum(s.taxAmount, 0))
        : Math.max(0, toNum(s?.total, 0));
      revenue += rev;
      dueExact += rev * (staffRateFallback / 100);
    }
    bills++;
  }
  return { revenue: Math.round(revenue), bills, pct, due: Math.round(dueExact) };
}

export function salaryForMonth(staffMember, payableDays, workingDaysPerMonth) {
  const monthly = Math.max(0, toNum(staffMember?.monthlyBaseSalary, 0));
  const denom = Math.max(1, toNum(workingDaysPerMonth, 26));
  return Math.round(monthly * (Math.max(0, payableDays) / denom));
}

// ── Purchases / day-close ──
export function purchaseDayKey(p) {
  // Same midnight-TZ reasoning as saleDateKey: prefer captured local date.
  try {
    const local = p?.localDate;
    if (typeof local === 'string' && /^\d{4}-\d{2}-\d{2}/.test(local)) return local.slice(0, 10);
    const iso = p?.dateISO || '';
    if (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10);
  } catch {}
  return '';
}

export function purchasesForDate(purchases, dateKey) {
  return listOf({ purchases }, 'purchases').filter((p) => purchaseDayKey(p) === dateKey);
}

export function purchasesTotal(purchases) {
  return listOf({ purchases }, 'purchases').reduce((s, p) => s + toNum(p?.totalCost, 0), 0);
}

export function payoutsForMonth(payouts, mKey) {
  return (Array.isArray(payouts) ? payouts : []).filter((p) => {
    const pm = String(p?.monthKey || p?.localDate || p?.dateISO || '').slice(0, 7);
    return pm === mKey;
  });
}

export function payoutSummaryFor(payouts, staffId, mKey, totalEarned = 0) {
  const records = payoutsForMonth(payouts, mKey)
    .filter((p) => p?.staffId === staffId)
    .sort((a, b) => String(b?.dateISO || '').localeCompare(String(a?.dateISO || '')));
  const paidAmount = records.reduce((sum, p) => sum + Math.max(0, toNum(p?.amount, 0)), 0);
  const earned = Math.max(0, toNum(totalEarned, 0));
  const balanceDue = Math.max(0, Math.round(earned - paidAmount));
  const overpaid = Math.max(0, Math.round(paidAmount - earned));
  let status = 'unpaid';
  if (earned <= 0 && paidAmount <= 0) status = 'zero';
  else if (overpaid > 0) status = 'overpaid';
  else if (balanceDue === 0 && paidAmount > 0) status = 'paid';
  else if (paidAmount > 0 && balanceDue > 0) status = 'partial';
  return { earned, paidAmount, balanceDue, overpaid, status, records };
}

export function cashPurchaseTotalForDate(purchases, dateKey) {
  return purchasesForDate(purchases, dateKey)
    .filter((p) => String(p?.paymentMode || 'Cash').toLowerCase() === 'cash')
    .reduce((s, p) => s + Math.max(0, toNum(p?.totalCost, 0)), 0);
}

export function cashPayoutTotalForDate(payouts, dateKey) {
  return (Array.isArray(payouts) ? payouts : [])
    .filter((p) => {
      const d = typeof p?.localDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(p.localDate)
        ? p.localDate.slice(0, 10)
        : String(p?.dateISO || '').slice(0, 10);
      return d === dateKey && String(p?.paymentMode || '').toLowerCase() === 'cash';
    })
    .reduce((s, p) => s + Math.max(0, toNum(p?.amount, 0)), 0);
}

import { sanitizeCsvCell, escapeHtml } from './security.js';

export { sanitizeCsvCell, escapeHtml };

export function toCSV(rows, headers) {
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const r of rows) lines.push(r.map(sanitizeCsvCell).join(','));
  return lines.join('\n');
}

export function downloadCSV(filename, csv) {
  try {
    const safeFilename = String(filename || 'export.csv')
      .replace(/[\r\n\0]/g, '')
      .replace(/[/\\?%*:|"<>]/g, '_')
      .trim() || 'export.csv';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}

let _idSeq = 0;
export function makeUniqueId(prefix = 'id') {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
    }
  } catch {}
  _idSeq = (_idSeq + 1) % 100000;
  return `${prefix}-${Date.now().toString(36)}-${_idSeq.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Copy text to clipboard reliably with a DOM execCommand fallback for non-secure
 * contexts or restricted embedded webviews. Resolves true only if copied.
 */
export async function copyTextToClipboard(text) {
  const value = String(text ?? '');
  if (!value) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {}
  try {
    if (typeof document === 'undefined' || !document.body) return false;
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}
