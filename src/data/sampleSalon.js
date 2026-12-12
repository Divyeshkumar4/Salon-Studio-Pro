import { times, days } from './practiceDay.js';
import { defaultSalonData } from './defaultSalonData.js';
import { calculateServiceEconomics } from '../utils/pricingCalculations.js';
import { localDayKey } from '../utils/calendar.js';

// A compact, editable price list. Each row refers to the stable recipe ID.
const list = [
  [1, 'Haircut & finish', 650, 40], [3, 'Wash & condition', 250, 20],
  [6, 'Wash & blow-dry', 550, 35], [9, 'Occasion styling', 950, 45],
  [11, 'Root touch-up', 1450, 70, 40], [12, 'Full colour', 2900, 110, 65],
  [15, 'Hydrating hair spa', 1250, 55, 40], [23, 'Keratin smoothing', 3600, 120, 85],
  [30, 'Express clean-up', 750, 35], [28, 'Radiance facial', 1800, 65, 55],
  [73, 'Brow threading', 100, 10], [74, 'Full face threading', 300, 25],
  [51, 'Full arms wax', 550, 30], [56, 'Full legs wax', 750, 45],
  [2, 'Fringe trim', 200, 15], [7, 'Iron styling', 500, 30],
];

const people = ['Asha Rao', 'Kabir Sen', 'Tara Jain', 'Noor Shah'];
const guests = [
  'Mira Desai', 'Rhea Paul', 'Sana Ali', 'Leena Bhat', 'Nina Roy', 'Diya Rao',
  'Aditi Joshi', 'Kavya Shah', 'Isha Sen', 'Pia Nair', 'Anika Das', 'Meera Patel',
  'Aanya Jain', 'Samira Gill', 'Zoya Khan', 'Priya Kapur', 'Ira Mehta', 'Nisha Bose',
  'Anya Rao', 'Asha Das', 'Tanvi Rane', 'Anu Bose', 'Sara Rai', 'Leela Joshi',
  'Rina Shah', 'Maya Singh', 'Naina Sen', 'Tia Kapoor', 'Kiran Das', 'Esha Dutt',
  'Riya Nair', 'Zara Mir', 'Tanya Shah', 'Geeta Gill', 'Aditi Roy', 'Rani Rai',
  'Sara Shah', 'Gia Patel', 'Juhi Sen', 'Ila Jain', 'Nadia Dey', 'Neha Kapoor',
  'Rakhi Rai', 'Nisha Batra', 'Sonal Sen', 'Avni Amin', 'Saira Roy', 'Nora Seth',
];
const clone = value => JSON.parse(JSON.stringify(value));

export function starterMenu() {
  return list.map(([number, name, currentMenuPrice, durationMinutes, handsOnMinutes]) => {
    const recipe = clone(defaultSalonData.services.find(s => s.id === 'srv-' + number));
    const { lengthTiers, comboServiceIds, ...service } = recipe;
    return { ...service, preferredStaffId: [6, 7, 2, 15].includes(number) ? "staff-3" : service.preferredStaffId, name, currentMenuPrice, durationMinutes,
      handsOnMinutes: handsOnMinutes ?? durationMinutes, targetMarginPercent: 35,
      isCombo: false, hasHairLengthMatrix: false,
      description: number === 12 ? 'One shade from roots to ends, with a rinse and finish.' : number === 1 ? 'Wash, cut and blow-dry with a finish of your choice.' : service.description };
  });
}

export function newSalon(name, includeMenu = false) {
  const data = clone(defaultSalonData);
  data.salonInfo = { ...data.salonInfo, name: name.trim(), stylistName: '', tagline: '', activePresetId: '' };
  data.services = includeMenu ? starterMenu().map(s => ({ ...s, preferredStaffId: 'blended' })) : [];
  data.products = includeMenu ? data.products.filter(p =>
    data.services.some(s => s.materials.some(m => m.productId === p.id))) : [];
  data.capacity = { ...data.capacity, hairStations: 1, washStations: 1, treatmentRooms: 0 };
  for (const key of ['expenses', 'staff', 'membershipPlans', 'coupons', 'packagePlans']) data[key] = [];
  return data;
}

export function createSampleSalon(reference = new Date()) {
  const data = clone(defaultSalonData);
  Object.assign(data.salonInfo, { name: 'Willow & Co.', tagline: 'Hair and beauty studio', stylistName: people[0], activePresetId: '' });
  data.services = starterMenu();
  data.staff.forEach((s, i) => {
    s.name = people[i];
    s.role = ['Creative director', 'Colour specialist', 'Hair stylist', 'Beauty therapist'][i];
  });
  const selected = new Set(data.services.flatMap(s => s.materials.map(m => m.productId)));
  data.products = data.products.filter(p => selected.has(p.id)).map((p, i) => ({
    ...p, brand: 'Studio supplies', stockQty: p.id === 'prod-3' ? 14 : Math.ceil(p.packSize * (1.1 + (i % 4) / 4)),
    reorderLevel: Math.ceil(p.packSize * 0.25),
  }));
  const at = (days, time = '12:00') => {
    const dt = new Date(reference);
    dt.setDate(dt.getDate() + days);
    const [h, m] = time.split(':').map(Number);
    dt.setHours(h, m, 0, 0);
    return dt;
  };
  const iso = offset => at(offset).toISOString();
  const names = guests.concat(...[7, 21, 34].map(shift => guests.map((name, i) =>
    name.split(' ')[0] + ' ' + guests[(i + shift) % guests.length].split(' ')[1])));
  const clients = [...new Set(names)].map((name, i) => ({
    id: 'willow-client-' + i, name, phone: '', visits: 0, totalSpend: 0, totalProfit: 0, points: 0,
    notes: ['Prefers a quiet appointment.', 'Likes a soft finish.', 'Prefers afternoon appointments.', '', 'Books ahead on weekends.', ''][i % 6],
  }));
  data.clients = clients;
  // Local calendar days keep the dashboard current across months and time zones.
  const services = new Map(data.services.map(s => [s.id, s]));
  const economics = new Map(data.services.map(s => [s.id, calculateServiceEconomics(s, data)]));
  const nextAvailable = new Map();
  const add = (offset, time, number, guest, paymentMode) => {
    let dt = at(offset, time);
    const date = localDayKey(dt);
    const service = services.get('srv-' + number);
    const staff = data.staff.find(s => s.id === service.preferredStaffId);
    const c = clients[guest];
    // Allow parallel visits in different chairs, with a short changeover.
    const free = nextAvailable.get(staff.id);
    if (free > dt) {
      dt = free;
      time = dt.toTimeString().slice(0, 5);
    }
    nextAvailable.set(staff.id, new Date(+dt + (service.durationMinutes + 5) * 60000));
    const visit = { id: 'willow-apt-' + date + '-' + time + '-' + staff.id, dateISO: date, time,
      clientName: c.name, clientPhone: '', serviceId: service.id, serviceName: service.name,
      staffId: staff.id, staffName: staff.name, status: paymentMode ? 'done' : 'booked',
      durationMinutes: service.durationMinutes };
    data.appointments.push(visit);
    if (!paymentMode) return;
    const e = economics.get(service.id);
    const total = service.currentMenuPrice;
    const profit = Math.round(e.currentNetProfit * 100) / 100;
    const paid = paymentMode !== 'Pending';
    const points = Math.floor(total / 100);
    data.sales.push({
      id: 'willow-sale-' + data.sales.length, kind: 'service',
      localDate: date, dateISO: dt.toISOString(), timeLabel: time, clientName: c.name, clientPhone: '',
      selectedClientId: c.id, staffId: staff.id, staffName: staff.name, linkedAppointmentId: visit.id,
      items: [{ serviceId: service.id, name: service.name, price: total, qty: 1, staffId: staff.id }],
      subtotal: total, total, profit, paymentMode, productCost: e.productCost, commissionAmount: e.currentCommissionAmt,
      stockDebits: service.materials.map(m => ({ productId: m.productId, qty: m.quantity })),
      discountPercent: 0, taxAmount: 0, loyaltyEarned: paid ? points : 0, pendingLoyaltyEarned: paid ? 0 : points,
    });
    c.visits++;
    c.totalSpend += total;
    c.totalProfit += profit;
    if (paid) c.points += points;
    c.lastVisitISO = dt.toISOString();
  };
  let guestIndex = 0;
  for (let offset = -30; offset <= 0; offset++) {
    if (offset < 0 && offset % 7 === 0) continue;
    for (const s of data.staff) data.attendance.push({
      id: 'shift-' + s.id + '-' + offset, staffId: s.id, dateISO: localDayKey(at(offset)), status: 'present',
    });
    const schedule = offset === 0 ? [1, 11, 28, 15, 51, 12, 3, 6, 30, 1, 15, 73, 9] : days[(offset + 32) % days.length];
    schedule.forEach((number, i) => {
      const method = offset === 0 && i >= 9 ? null : offset === -1 && i === 4 ? 'Pending'
        : ['UPI', 'Card', 'UPI', 'Cash', 'UPI'][(32 + offset + i) % 5];
      add(offset, times[i], number, guestIndex++ % clients.length, method);
    });
  }
  add(1, '10:30', 1, 1);
  add(1, '11:00', 11, 12);
  add(1, '12:30', 28, 19);
  data.sales.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  data.sales.forEach((sale, i) => { sale.billNo = 'W-' + (1001 + i); });
  data.clientMemberships = data.membershipPlans.map((plan, i) => ({
    id: 'willow-membership-' + i, clientName: clients[i].name, phone: '', planId: plan.id,
    planName: plan.name, discountPercent: plan.discountPercent, paid: plan.price,
    startsISO: iso(-35), endsISO: iso(plan.validityDays - 35), status: 'active',
  }));
  data.clientPackages = [{ id: 'willow-credit', clientName: clients[2].name, planId: 'pack-glow5000',
    name: 'Prepaid service credit', initialValue: 6000, balance: 2200, paid: 5000, startsISO: iso(-46), endsISO: iso(134), status: 'active' }];
  data.giftCards = [{ id: 'willow-gift', code: 'WILLOWGIFT', issuedTo: clients[4].name,
    amount: 1500, balance: 1500, issuedISO: iso(-32), expiresISO: iso(58), status: 'active' }];
  data.purchases = data.products.slice(0, 6).map((p, i) => ({
    id: 'delivery-' + i, productName: p.name, productId: p.id, qty: p.packSize * 2, unitCost: p.costPerUnit, totalCost: p.packCost * 2,
    supplier: i % 2 ? 'Bloom Wholesale' : 'Northline Supplies', dateISO: iso(-i * 4), localDate: localDayKey(at(-i * 4)), paymentMode: 'UPI',
  }));
  data.payouts = [{ id: 'willow-advance', staffId: 'staff-1', staffName: people[0], monthKey: localDayKey(reference).slice(0, 7),
    amount: 650, dateISO: iso(0), localDate: localDayKey(reference), paymentMode: 'UPI', note: 'Commission advance' }];
  data.activityLog = data.sales.slice(-12).reverse().map(s => ({
    id: 'event-' + s.id, kind: 'sale', text: s.billNo + ' · ' + s.clientName + ' · ' + s.paymentMode,
    amount: s.total, ts: s.dateISO, dateISO: s.dateISO,
  }));
  return data;
}
