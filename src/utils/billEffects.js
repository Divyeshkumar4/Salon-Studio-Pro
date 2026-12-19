import { classifySale, HAIR_LENGTH_TIERS, HAIR_DENSITY_TIERS } from './pricingCalculations.js';
import { activeMembershipFor, activePackagesFor, giftExpiryStatus, findCoupon, validateCoupon } from './opsExtended.js';
import { clampStockQty } from './storage.js';

const tracked = p => p.stockQty != null && p.stockQty !== '';
const codeKey = code => String(code || '').trim().toUpperCase();

function recipeAmounts(services, items) {
  const usage = new Map();
  for (const item of items || []) {
    const service = services.find(s => s.id === item.serviceId);
    if (!Array.isArray(service?.materials)) continue;
    const count = Math.max(0, Number(item.qty) || 0)
      * (HAIR_LENGTH_TIERS[item.lengthKey]?.productMultiplier || 1)
      * (HAIR_DENSITY_TIERS[item.densityKey]?.productMultiplier || 1);
    for (const material of service.materials) {
      const amount = Math.max(0, Number(material.quantity) || 0) * count;
      if (material.productId && amount) usage.set(material.productId, (usage.get(material.productId) || 0) + amount);
    }
  }
  return usage;
}

export function deductSaleStock(salon, sale) {
  const usage = recipeAmounts(salon.services, sale.items);
  const stockDebits = [];
  const products = salon.products.map(product => {
    if (!tracked(product) || !usage.has(product.id)) return product;
    const before = clampStockQty(product.stockQty);
    const stockQty = clampStockQty(before - usage.get(product.id));
    if (before === stockQty) return product;
    stockDebits.push({ productId: product.id, qty: clampStockQty(before - stockQty) });
    return { ...product, stockQty };
  });
  return { products, stockDebits };
}

export function restoreSaleStock(salon, sale) {
  // An empty recorded list means nothing was deducted. Only legacy sales
  // without a snapshot have to fall back to the current recipe.
  const amounts = Array.isArray(sale.stockDebits)
    ? new Map(sale.stockDebits.map(row => [row?.productId, clampStockQty(row?.qty)]))
    : recipeAmounts(salon.services, sale.items);
  return salon.products.map(product => tracked(product) && amounts.get(product.id)
    ? { ...product, stockQty: clampStockQty(Number(product.stockQty) + amounts.get(product.id)) }
    : product);
}

export function checkoutProblem(salon, sale, client) {
  if (sale.linkedPrepaidType === 'membership' && activeMembershipFor(salon.clientMemberships, sale)) {
    return 'This client already has an active membership.';
  }
  if (sale.membershipId) {
    const plan = activeMembershipFor(salon.clientMemberships, sale);
    if (plan?.id !== sale.membershipId || Math.min(50, Number(plan.discountPercent)) !== sale.memberDiscountApplied) {
      return 'The membership changed. Check the discount before billing.';
    }
  }
  if (sale.couponCode) {
    const deal = validateCoupon(findCoupon(salon.coupons, sale.couponCode), sale.subtotal);
    if (!deal.ok || Math.min(60, deal.percent) !== sale.discountPercent) return 'The coupon changed. Check the discount before billing.';
  }
  if (sale.giftAmount > 0) {
    const cards = salon.giftCards.filter(g => codeKey(g.code) === codeKey(sale.giftCardCode));
    const card = cards[0];
    if (cards.length !== 1 || (card.status || 'active') !== 'active' ||
        giftExpiryStatus(card).expired || !(Number(card.balance) >= sale.giftAmount)) {
      return 'Check the gift card again. Its available balance or status has changed.';
    }
  }
  if (sale.packageRedeemed > 0 && !activePackagesFor(salon.clientPackages, sale)
    .some(p => p.id === sale.packageId && p.balance >= sale.packageRedeemed)) {
    return 'Check the package again. Its available balance or status has changed.';
  }
  if (sale.loyaltyPointsUsed > (Number(client?.points) || 0)) return 'The loyalty balance changed. Review the points before billing.';
  if (sale.linkedAppointmentId) {
    const appointment = salon.appointments.find(a => a.id === sale.linkedAppointmentId);
    if (!appointment || ['done', 'no-show', 'cancelled'].includes(appointment.status) ||
        salon.sales.some(s => s?.linkedAppointmentId === sale.linkedAppointmentId && classifySale(s) !== 'void')) {
      return 'This appointment is no longer available for billing. Check its status and recent bills.';
    }
  }
  return '';
}

export function voidProblem(salon, sale) {
  if (!sale?.linkedPrepaidId) return '';
  const id = sale.linkedPrepaidId;
  if (sale.linkedPrepaidType === 'giftCard') {
    const card = salon.giftCards.find(g => g.id === id);
    if (card && Number(card.balance) !== Number(card.amount)) return 'This gift card has been used. Reverse the redemption before voiding its sale.';
  }
  if (sale.linkedPrepaidType === 'package') {
    const pack = salon.clientPackages.find(p => p.id === id);
    if (pack && Number(pack.balance) !== Number(pack.initialValue)) return 'This package has been used. Reverse the redemption before voiding its sale.';
  }
  if (sale.linkedPrepaidType === 'membership' && salon.sales.some(s => s.membershipId === id)) {
    return 'This membership has been used. Review the discounted bills before voiding its sale.';
  }
  return '';
}

export function loyaltyPaymentChange(sale, mode) {
  const wasPending = String(sale.paymentMode).toLowerCase() === 'pending';
  const nowPending = String(mode).toLowerCase() === 'pending';
  if (wasPending === nowPending) return 0;
  const amount = Math.max(0, Math.floor(Number(nowPending ? sale.loyaltyEarned : sale.pendingLoyaltyEarned) || 0));
  return nowPending ? -amount : amount;
}

export function undoLinkedBenefits(salon, sale) {
  const clientMemberships = sale.linkedPrepaidType === 'membership' && sale.linkedPrepaidId
    ? salon.clientMemberships.map(m => m.id === sale.linkedPrepaidId ? { ...m, status: 'void' } : m)
    : salon.clientMemberships;
  const appointments = sale.linkedAppointmentId && sale.previousAppointmentStatus
    ? salon.appointments.map(a => a.id === sale.linkedAppointmentId && a.status === 'done'
      ? { ...a, status: sale.previousAppointmentStatus } : a)
    : salon.appointments;
  return { clientMemberships, appointments };
}
