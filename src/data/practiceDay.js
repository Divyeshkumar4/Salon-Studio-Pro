import { defaultSalonData } from './defaultSalonData.js';
import { deductSaleStock } from '../utils/billEffects.js';
import { calculateServiceEconomics } from '../utils/pricingCalculations.js';

// A fictional morning. The guide owns these values and never accepts an owner's
// workspace, a payment handler or a persistence callback.
const appointments = [
  ['10:00', 'Ira', 'srv-3', 'Cash'],
  ['10:15', 'Neha', 'srv-11', 'UPI'],
  ['10:25', 'Diya', 'srv-27', 'Card'],
  ['11:15', 'Mira', 'srv-1'],
  ['12:00', 'Leena', 'srv-15'],
  ['12:20', 'Tara', 'srv-73'],
];

// Only the illustrated root touch-up assumes a 20-minute processing interval.
// No timing, recipe or price is written back to the editable service menu.
export const practiceMenu = defaultSalonData.services.map(service =>
  service.id === 'srv-11' ? { ...service, handsOnMinutes: 30 } : service
);

const openingStock = {
  // Quantity on hand and reorder point, in the same units as each recipe.
  'prod-1': [155, 100], 'prod-2': [370, 120], 'prod-3': [42, 15],
  'prod-4': [90, 30], 'prod-5': [420, 150], 'prod-11': [320, 100],
  'prod-13': [3, 1], 'prod-19': [46, 10], 'prod-20': [27, 10],
};

export function createPracticeDay() {
  const visits = appointments.map(([time, client, id, paidBy]) => {
    const service = practiceMenu.find(item => item.id === id);
    const staff = defaultSalonData.staff.find(person => person.id === service.preferredStaffId);
    const costs = calculateServiceEconomics(service, defaultSalonData);
    return { time, client, service, staff, costs, paidBy };
  });
  const products = defaultSalonData.products.filter(p => openingStock[p.id]).map(product => {
    const [stockQty, reorderLevel] = openingStock[product.id];
    return { ...product, stockQty, reorderLevel };
  });
  return visits.reduce((day, visit) => visit.paidBy
    ? consumeRecipe(day, visit) : day, { visits, products });
}

function consumeRecipe(day, visit) {
  const sale = { items: [{ serviceId: visit.service.id, qty: 1 }] };
  const { products } = deductSaleStock({ services: practiceMenu, products: day.products }, sale);
  return { ...day, products };
}

export function completePracticeVisit(day, time, method) {
  const next = day.visits.find(visit => !visit.paidBy);
  if (!next || next.time !== time || !['Cash', 'UPI', 'Card'].includes(method)) return day;
  const visits = day.visits.map(v => v === next ? { ...v, paidBy: method } : v);
  return consumeRecipe({ ...day, visits, lastPaid: next.client }, next);
}

export function restockPracticeProduct(day, id) {
  const products = day.products.map(p => p.id === id && p.stockQty <= p.reorderLevel
    ? { ...p, stockQty: p.stockQty + p.packSize } : p);
  return { ...day, products };
}
