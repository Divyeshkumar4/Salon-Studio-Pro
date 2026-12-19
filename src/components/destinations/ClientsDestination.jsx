import useSection from '../kit/useSection';
import SectionTabs from '../kit/SectionTabs';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Crown,
  Wallet,
  Gift,
  Ticket,
  BellRing,
  Search,
  MessageCircle,
  Check,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import {
  getClientList,
  getLapsedClients,
  getAppointmentsForDate,
  buildWhatsAppLink,
  todayKey,
  saleDateKey,
  uniqueBillId,
  toFinite,
} from '../../utils/salesAnalytics';
import {
  packageOutstanding,
  giftExpiryISO,
  giftExpiryStatus,
  giftBalance,
  membershipEndsISO,
  pendingTotalFor,
  localDayKey,
  makeCode,
  makeUniqueId,
  computeBillTax,
  getLoyaltyConfig,
  loyaltyEarnedFor,
  normalizePhoneKey,
  activeMembershipFor,
  phoneError,
  findCoupon,
  pluralize,
  toNum,
} from '../../utils/opsExtended';
import { getEffectiveTaxRate } from '../../utils/pricingCalculations';
import {
  Button,
  MoneyText,
  formatMoney,
  StatusBadge,
  TextInput,
  SelectInput,
  ModalDialog,
  EmptyState,
} from '../kit';
import ConfirmDeleteButton from '../ConfirmDeleteButton';
import { useToast } from '../Toast';

const SUBTABS = [
  { id: 'directory', label: 'Directory', Icon: Users },
  { id: 'memberships', label: 'Memberships', Icon: Crown },
  { id: 'packages', label: 'Packages', Icon: Wallet },
  { id: 'gifts', label: 'Gift Cards', Icon: Gift },
  { id: 'coupons', label: 'Coupons', Icon: Ticket },
  { id: 'loyalty', label: 'Loyalty', Icon: Sparkles },
  { id: 'followups', label: 'Follow-ups', Icon: BellRing },
];

const PAGE_SIZE = 24;

export default function ClientsDestination({
  salonData,
  onSectionChange,
  searchTarget,
  initialSubTab = 'directory',
  onCreateSale,
  onSaveClient,
  onDeleteClient,
  onMergeClients,
  onSaveMembershipPlan,
  onDeleteMembershipPlan,
  onAssignMembership,
  onDeleteClientMembership,
  onIssueGiftCard,
  onDeleteGiftCard,
  onSaveCoupon,
  onDeleteCoupon,
  onSavePackagePlan,
  onDeletePackagePlan,
  onSellPackage,
  onDeleteClientPackage,
  onUpdateSalePayment,
  onSaveSettings,
}) {
  const { error: toastError, success: toastSuccess } = useToast();
  const salonInfo = salonData?.salonInfo || {};
  const curr = salonInfo.currency || '₹';
  const money = value => formatMoney(value, curr);
  const sales = useMemo(() => (Array.isArray(salonData?.sales) ? salonData.sales : []), [salonData?.sales]);
  const membershipPlans = useMemo(
    () => (Array.isArray(salonData?.membershipPlans) ? salonData.membershipPlans : []),
    [salonData?.membershipPlans]
  );
  const clientMemberships = useMemo(
    () => (Array.isArray(salonData?.clientMemberships) ? salonData.clientMemberships : []),
    [salonData?.clientMemberships]
  );
  const packagePlans = useMemo(
    () => (Array.isArray(salonData?.packagePlans) ? salonData.packagePlans : []),
    [salonData?.packagePlans]
  );
  const clientPackages = useMemo(
    () => (Array.isArray(salonData?.clientPackages) ? salonData.clientPackages : []),
    [salonData?.clientPackages]
  );
  const giftCards = useMemo(
    () => (Array.isArray(salonData?.giftCards) ? salonData.giftCards : []),
    [salonData?.giftCards]
  );
  const coupons = useMemo(
    () => (Array.isArray(salonData?.coupons) ? salonData.coupons : []),
    [salonData?.coupons]
  );

  const [sub, setSub] = useSection(initialSubTab, onSectionChange, 'directory');
  const [search, setSearch] = useState('');
  const [visibleClients, setVisibleClients] = useState(PAGE_SIZE);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientNameDraft, setClientNameDraft] = useState('');
  const [clientPhoneDraft, setClientPhoneDraft] = useState('');
  const [clientNoteDraft, setClientNoteDraft] = useState('');
  const [clientAllowSharedPhone, setClientAllowSharedPhone] = useState(false);

  const lCfgInit = getLoyaltyConfig(salonInfo);
  const [loyEnabled, setLoyEnabled] = useState(lCfgInit.enabled);
  const [loyPerRs, setLoyPerRs] = useState(lCfgInit.pointsPerRs);
  const [loyRsPerPt, setLoyRsPerPt] = useState(lCfgInit.rupeePerPoint);
  const [loyMaxPct, setLoyMaxPct] = useState(lCfgInit.maxRedeemPercent);
  const [loyMinPts, setLoyMinPts] = useState(lCfgInit.minPoints);

  useEffect(() => {
    const cfg = getLoyaltyConfig(salonInfo);
    setLoyEnabled(cfg.enabled);
    setLoyPerRs(cfg.pointsPerRs);
    setLoyRsPerPt(cfg.rupeePerPoint);
    setLoyMaxPct(cfg.maxRedeemPercent);
    setLoyMinPts(cfg.minPoints);
  }, [salonInfo]);

  // Form states for Memberships / Packages / Gifts / Coupons
  const [mPlanName, setMPlanName] = useState('');
  const [mPlanPrice, setMPlanPrice] = useState(999);
  const [mPlanDisc, setMPlanDisc] = useState(15);
  const [mPlanDays, setMPlanDays] = useState(90);
  const [sellMemPlanId, setSellMemPlanId] = useState(() => membershipPlans[0]?.id || '');
  const [sellMemClient, setSellMemClient] = useState('');
  const [sellMemPhone, setSellMemPhone] = useState('');
  const [sellMemPayMode, setSellMemPayMode] = useState('UPI');

  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState(5000);
  const [pValue, setPValue] = useState(6000);
  const [pDays, setPDays] = useState(180);
  const [sellPackId, setSellPackId] = useState(() => packagePlans[0]?.id || '');
  const selectedPackage = packagePlans.find(plan => plan.id === sellPackId) || packagePlans[0];
  const [sellPackClient, setSellPackClient] = useState('');
  const [sellPackPhone, setSellPackPhone] = useState('');
  const [sellPackPayMode, setSellPackPayMode] = useState('UPI');

  useEffect(() => {
    if (!membershipPlans.some((p) => p.id === sellMemPlanId)) {
      setSellMemPlanId(membershipPlans[0]?.id || '');
    }
  }, [membershipPlans, sellMemPlanId]);

  useEffect(() => {
    if (!packagePlans.some((p) => p.id === sellPackId)) {
      setSellPackId(packagePlans[0]?.id || '');
    }
  }, [packagePlans, sellPackId]);

  const [giftTo, setGiftTo] = useState('');
  const [giftPhone, setGiftPhone] = useState('');
  const [giftAmt, setGiftAmt] = useState(1000);
  const [giftDays, setGiftDays] = useState(365);
  const [giftPayMode, setGiftPayMode] = useState('UPI');
  const [giftComplimentary, setGiftComplimentary] = useState(false);
  const [collectModeByBill, setCollectModeByBill] = useState({});

  const [cpnCode, setCpnCode] = useState('');
  const [cpnPercent, setCpnPercent] = useState(15);
  const [cpnMinBill, setCpnMinBill] = useState(500);

  const [lapseDays, setLapseDays] = useState(30);
  const [visibleLapsed, setVisibleLapsed] = useState(15);

  const clientDirectory = useMemo(() => getClientList(salonData), [salonData]);
  useEffect(() => {
    if (searchTarget?.type !== 'client') return;
    setSearch(searchTarget.record.phone || searchTarget.record.name);
    setVisibleClients(PAGE_SIZE);
  }, [searchTarget]);
  const phoneIssue = phoneError(clientPhoneDraft);
  const phoneKey = normalizePhoneKey(clientPhoneDraft);
  const conflict = selectedClient && !phoneIssue && phoneKey &&
    clientDirectory.find(c => c.id !== selectedClient.id && normalizePhoneKey(c.phone) === phoneKey);
  const invalidLoyalty = !(loyPerRs >= 1 && loyPerRs <= 10000 && loyRsPerPt >= 0.1 && loyRsPerPt <= 1000 &&
    loyMaxPct >= 1 && loyMaxPct <= 100 && loyMinPts >= 0 && loyMinPts <= 100000);
  const previewPoints = loyaltyEarnedFor(1000, { loyaltyPointsPerRs: loyPerRs });
  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clientDirectory;
    return clientDirectory.filter((c) =>
      `${c.name} ${c.phone} ${c.notes || ''}`.toLowerCase().includes(q)
    );
  }, [clientDirectory, search]);

  const duplicateClientGroups = useMemo(() => {
    const byPhone = new Map();
    for (const c of clientDirectory) {
      const p = normalizePhoneKey(c?.phone);
      if (p.length < 7) continue;
      if (!byPhone.has(p)) byPhone.set(p, []);
      byPhone.get(p).push(c);
    }
    return Array.from(byPhone.values()).filter((g) => g.length > 1);
  }, [clientDirectory]);

  const packLiability = useMemo(() => packageOutstanding(clientPackages), [clientPackages]);
  const giftLiability = useMemo(
    () => giftCards.reduce((sum, g) => sum + giftBalance(g), 0),
    [giftCards]
  );

  const pendingBills = useMemo(
    () =>
      [...sales]
        .reverse()
        .filter((s) => s?.voided !== true && s?.kind !== 'void' && String(s?.paymentMode || '').toLowerCase() === 'pending'),
    [sales]
  );
  const pendingTotal = useMemo(() => pendingTotalFor(sales), [sales]);
  const lapsedClients = useMemo(
    () => getLapsedClients(salonData, lapseDays),
    [salonData, lapseDays]
  );
  const tomorrowKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return todayKey(d);
  }, []);
  const tomorrowAppts = useMemo(
    () =>
      getAppointmentsForDate(salonData, tomorrowKey).filter((a) => a.status === 'booked'),
    [salonData, tomorrowKey]
  );

  // Handlers
  const handleAddMembershipPlan = (e) => {
    e.preventDefault();
    if (!mPlanName.trim()) {
      toastError('Enter a membership tier name first.');
      return;
    }
    if (membershipPlans.some(p => p.name?.trim().toLowerCase() === mPlanName.trim().toLowerCase())) {
      toastError('This membership tier already exists.');
      return;
    }
    if (!onSaveMembershipPlan) return;
    onSaveMembershipPlan({
      id: makeUniqueId('mem'),
      name: mPlanName.trim(),
      price: Math.max(0, Number(mPlanPrice) || 0),
      discountPercent: Math.max(1, Math.min(50, Number(mPlanDisc) || 10)),
      validityDays: Math.max(7, Number(mPlanDays) || 90),
    });
    setMPlanName('');
    toastSuccess('Membership plan added.');
  };

  const savingPrepaid = React.useRef(false);
  const recordPrepaid = async (sale, prepaid) => {
    if (savingPrepaid.current) return false;
    savingPrepaid.current = true;
    try {
      await onCreateSale(sale, { silentToast: true, prepaid });
      return true;
    } catch (error) {
      toastError(error.message || 'The sale could not be saved. Please retry.');
      return false;
    } finally { savingPrepaid.current = false; }
  };

  const handleSellMembership = async (e) => {
    e.preventDefault();
    const plan = membershipPlans.find((p) => p.id === sellMemPlanId) || membershipPlans[0];
    if (!plan) {
      toastError('Create a membership plan first before assigning it to a client.');
      return;
    }
    if (!sellMemClient.trim()) {
      toastError('Enter the client name to assign this membership.');
      return;
    }
    const now = new Date();
    const name = sellMemClient.trim();
    const phone = sellMemPhone.trim();
    if (phoneError(phone)) return;
    const matches = clientDirectory.filter(c => phone
      ? normalizePhoneKey(c.phone) === normalizePhoneKey(phone)
      : c.name?.trim().toLowerCase() === name.toLowerCase());
    const owners = matches.filter(c => c.name?.trim().toLowerCase() === name.toLowerCase());
    const owner = owners[0];
    if (owners.length > 1 || (phone && matches.length && !owner)) {
      toastError('Check the saved client name and phone before assigning a membership.');
      return;
    }
    const clientPhone = phone || owner?.phone || '';
    if (activeMembershipFor(clientMemberships, { name, phone: clientPhone })) {
      toastError('This client already has an active membership.');
      return;
    }
    const memId = makeUniqueId('cm');
    const membership = {
      id: memId,
      clientName: sellMemClient.trim(),
      phone: clientPhone,
      planId: plan.id,
      planName: plan.name,
      discountPercent: plan.discountPercent,
      paid: toNum(plan.price, 0),
      startsISO: now.toISOString(),
      endsISO: membershipEndsISO(now.toISOString(), plan.validityDays),
      status: 'active',
    };
    const basePrice = Math.round(toNum(plan.price, 0));
    const memTax = computeBillTax(basePrice, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive);
    const memBilledTotal = salonInfo.taxInclusive !== false ? basePrice : basePrice + memTax;
    const recordedBill = memBilledTotal > 0 && onCreateSale;
    if (recordedBill) {
      if (!await recordPrepaid({
        id: uniqueBillId(),
        kind: 'prepaid-sale',
        linkedPrepaidType: 'membership',
        linkedPrepaidId: memId,
        dateISO: now.toISOString(),
        localDate: todayKey(now),
        clientName: sellMemClient.trim(),
        clientPhone,
        selectedClientId: owner?.id,
        items: [{ serviceId: `mem-${plan.id}`, kind: 'prepaid', name: `Membership: ${plan.name}`, price: basePrice, qty: 1 }],
        subtotal: basePrice,
        discountPercent: 0,
        total: memBilledTotal,
        taxAmount: memTax,
        taxInclusive: salonInfo.taxInclusive !== false,
        profit: 0,
        paymentMode: sellMemPayMode || 'UPI',
        staffId: 'blended',
        staffName: 'Team',
      }, membership)) return;
    } else onAssignMembership?.(membership);
    setSellMemClient('');
    setSellMemPhone('');
    toastSuccess(recordedBill ? 'Membership assigned & bill recorded.' : 'Membership assigned.');
  };

  const handleAddPackPlan = (e) => {
    e.preventDefault();
    if (!pName.trim()) {
      toastError('Enter a prepaid package title first.');
      return;
    }
    if (!onSavePackagePlan) return;
    const price = Math.max(1, Math.round(toNum(pPrice, 0)));
    const value = Math.max(price, Math.round(toNum(pValue, price)));
    onSavePackagePlan({
      id: makeCode('pack'),
      name: pName.trim(),
      price,
      value,
      validityDays: Math.max(7, toNum(pDays, 180)),
      description: '',
    });
    setPName('');
    toastSuccess('Prepaid package created.');
  };

  const handleSellPackage = async (e) => {
    e.preventDefault();
    const plan = selectedPackage;
    if (!plan) {
      toastError('Create a prepaid package plan first before selling it.');
      return;
    }
    if (!sellPackClient.trim()) {
      toastError('Enter the client name to sell this prepaid package.');
      return;
    }
    const now = new Date();
    const cpId = makeCode('cp');
    const packWorth = toNum(plan.value, plan.price);
    const pack = {
      id: cpId,
      clientName: sellPackClient.trim(),
      phone: sellPackPhone.trim(),
      planId: plan.id,
      name: plan.name,
      paid: toNum(plan.price, 0),
      initialValue: packWorth,
      balance: packWorth,
      startsISO: now.toISOString(),
      endsISO: membershipEndsISO(now.toISOString(), plan.validityDays),
      status: 'active',
    };
    const basePackPrice = Math.round(toNum(plan.price, 0));
    const packTax = computeBillTax(basePackPrice, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive);
    const packBilledTotal = salonInfo.taxInclusive !== false ? basePackPrice : basePackPrice + packTax;
    if (onCreateSale) {
      if (!await recordPrepaid({
        id: uniqueBillId(),
        kind: 'prepaid-sale',
        linkedPrepaidType: 'package',
        linkedPrepaidId: cpId,
        dateISO: now.toISOString(),
        localDate: todayKey(now),
        clientName: sellPackClient.trim(),
        clientPhone: sellPackPhone.trim(),
        items: [
          {
            serviceId: `package-${plan.id}`,
            kind: 'prepaid',
            name: `Package: ${plan.name} (worth ${money(packWorth)})`,
            price: basePackPrice,
            qty: 1,
          },
        ],
        subtotal: basePackPrice,
        discountPercent: 0,
        total: packBilledTotal,
        taxAmount: packTax,
        taxInclusive: salonInfo.taxInclusive !== false,
        profit: 0,
        paymentMode: sellPackPayMode || 'UPI',
        staffId: 'blended',
        staffName: 'Team',
      }, pack)) return;
    } else onSellPackage?.(pack);
    setSellPackClient('');
    setSellPackPhone('');
    toastSuccess(onCreateSale ? 'Prepaid package sold & bill recorded.' : 'Prepaid package sold.');
  };

  const handleIssueGift = async (e) => {
    e.preventDefault();
    const amt = Math.max(50, Math.round(Number(giftAmt) || 0));
    if (!giftTo.trim()) {
      toastError('Enter recipient name for the gift voucher.');
      return;
    }
    if (!onIssueGiftCard) return;
    const now = new Date();
    const code = makeCode('GIFT');
    const gcId = makeUniqueId('gc');
    const gift = {
      id: gcId,
      code,
      issuedTo: giftTo.trim(),
      phone: giftPhone.trim(),
      amount: amt,
      balance: amt,
      issuedISO: now.toISOString(),
      expiresISO: giftExpiryISO(now, giftDays),
    };
    if (!giftComplimentary && onCreateSale) {
      const gTax = computeBillTax(amt, getEffectiveTaxRate(salonInfo), salonInfo.taxInclusive);
      const gTotal = salonInfo.taxInclusive !== false ? amt : amt + gTax;
      if (!await recordPrepaid({
        id: uniqueBillId(),
        kind: 'prepaid-sale',
        linkedPrepaidType: 'giftCard',
        linkedPrepaidId: gcId,
        dateISO: now.toISOString(),
        localDate: todayKey(now),
        clientName: giftTo.trim(),
        clientPhone: giftPhone.trim(),
        items: [{ serviceId: `gift-${gcId}`, kind: 'prepaid', name: `Gift Card ${code}`, price: amt, qty: 1 }],
        subtotal: amt,
        discountPercent: 0,
        total: gTotal,
        taxAmount: gTax,
        taxInclusive: salonInfo.taxInclusive !== false,
        profit: 0,
        paymentMode: giftPayMode || 'UPI',
        staffId: 'blended',
        staffName: 'Team',
      }, gift)) return;
    } else onIssueGiftCard(gift);
    setGiftTo('');
    setGiftPhone('');
    setGiftComplimentary(false);
    toastSuccess(`Gift card ${code} issued${!giftComplimentary && onCreateSale ? ' & sale recorded.' : '.'}`);
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    const code = cpnCode.trim().toUpperCase();
    if (!code) {
      toastError('Enter a promo code before saving (e.g. WELCOME15).');
      return;
    }
    if (findCoupon(coupons, code)) {
      toastError('This promo code already exists. Choose another code.');
      return;
    }
    if (!onSaveCoupon) return;
    onSaveCoupon({
      id: makeUniqueId('cpn'),
      code,
      percent: Math.max(1, Math.min(60, Number(cpnPercent) || 10)),
      minBill: Math.max(0, Number(cpnMinBill) || 0),
      active: true,
    });
    setCpnCode('');
    toastSuccess(`Coupon ${code} saved.`);
  };

  return (
    <div className="destination space-y-5">
      <section className="studio-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
              Clients
            </h1>
          </div>
          {pendingTotal > 0 && (
            <Button variant="secondary" size="sm" onClick={() => setSub('followups')}>
              <MoneyText value={pendingTotal} currency={curr} className="font-semibold" />
              <span>pending dues</span>
            </Button>
          )}
        </div>

        <dl className="studio-stats">
          <div><dt>Client profiles</dt><dd>{clientDirectory.length}</dd></div>
          <div><dt>Memberships</dt><dd>{clientMemberships.length}</dd></div>
          <div><dt>Prepaid & gift balances</dt><dd><MoneyText value={packLiability + giftLiability} currency={curr} /></dd></div>
        </dl>

        <SectionTabs label="Client management tabs" items={SUBTABS} value={sub} onChange={setSub} />
      </section>

      {/* 1. CLIENT DIRECTORY (Showing N of M) */}
      {sub === 'directory' && (
        <div className="pro-card overflow-hidden">
          {duplicateClientGroups.length > 0 && onMergeClients && (
            <div className="px-4 py-3 bg-[var(--warning-soft)] border-b border-[var(--warning-line)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-primary)]">
                Found <strong>{duplicateClientGroups.length}</strong> duplicate phone profile
                {duplicateClientGroups.length === 1 ? '' : 's'} — merging rolls visits, points, and notes into one record.
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  duplicateClientGroups.forEach((group) => {
                    const sorted = [...group].sort((a, b) => (Number(b.visits) || 0) - (Number(a.visits) || 0));
                    if (sorted[0]?.id) {
                      onMergeClients(sorted[0].id, sorted.slice(1).map((x) => x.id).filter(Boolean));
                    }
                  });
                  toastSuccess('Merged duplicate client profiles.');
                }}
              >
                Merge Duplicates ({duplicateClientGroups.length})
              </Button>
            </div>
          )}
          <div className="client-tools p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clients"
                aria-label="Search clients"
                className="w-full min-h-[44px] pl-9 pr-3 text-sm rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs text-[var(--text-secondary)]">
                Showing {Math.min(visibleClients, filteredClients.length)} of {filteredClients.length} clients
              </span>
              {onSaveClient && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedClient({ id: '', name: '', phone: '', notes: '', points: 0, visits: 0, totalSpend: 0, _isNew: true });
                    setClientNameDraft('');
                    setClientPhoneDraft('');
                    setClientNoteDraft('');
                    setClientAllowSharedPhone(false);
                  }}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Client</span>
                </Button>
              )}
            </div>
          </div>

          {filteredClients.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title={search.trim() ? 'No matching clients' : 'No client profiles yet'}
                description={search.trim() ? 'Try a shorter name or clear the search.' : 'Create a profile here or include a client name on a bill.'}
              />
            </div>
          ) : (
            <>
              <div className="mobile-table-scroll">
                <table className="directory-table w-full text-left text-xs border-collapse">
                  <thead className="bg-[var(--bg-surface-2)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">Client</th>
                      <th scope="col" className="px-4 py-3 font-medium">Visits</th>
                      <th scope="col" className="px-4 py-3 font-medium">Total spent</th>
                      <th scope="col" className="px-4 py-3 font-medium">Loyalty pts</th>
                      <th scope="col" className="px-4 py-3 font-medium">Last visit</th>
                      <th scope="col" className="px-4 py-3 font-medium text-right">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredClients.slice(0, visibleClients).map((c) => (
                      <tr key={c.key || c.id} className="hover:bg-[var(--bg-surface-2)]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="client-initials" aria-hidden="true">{(c.name || '?').split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</span>
                            <div>
                              <div className="text-sm font-medium text-[var(--text-primary)]">{c.name}</div>
                              {c.phone && <div className="text-xs text-[var(--text-muted)]">{c.phone}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 nums-tabular font-medium text-[var(--text-primary)]">
                          {c.visits || 0}
                        </td>
                        <td className="px-4 py-3">
                          <MoneyText value={c.totalSpend || 0} currency={curr} className="font-semibold" />
                        </td>
                        <td className="px-4 py-3 nums-tabular text-[var(--text-secondary)]">
                          {Math.round(toFinite(c.points, 0))} pts
                        </td>
                        <td className="px-4 py-3 text-[var(--text-muted)]">
                          {c.lastVisitDate || (c.lastVisitISO ? localDayKey(new Date(c.lastVisitISO)) : '') || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setSelectedClient(c);
                                setClientNameDraft(c.name || '');
                                setClientPhoneDraft(c.phone || '');
                                setClientNoteDraft(c.notes || '');
                                setClientAllowSharedPhone(false);
                              }}
                            >
                              Edit / View
                            </Button>
                            {onDeleteClient && c.id && (
                              <ConfirmDeleteButton
                                onConfirm={() => {
                                  onDeleteClient(c.id);
                                  toastSuccess('Client profile removed.');
                                }}
                                label="Remove"
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredClients.length > visibleClients && (
                <div className="p-3 border-t border-[var(--border-subtle)] flex justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setVisibleClients((v) => v + PAGE_SIZE)}
                  >
                    Load more clients
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 2. MEMBERSHIPS */}
      {sub === 'memberships' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form onSubmit={handleAddMembershipPlan} className="pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Create membership tier</h2>
            <TextInput
              label="Tier name"
              required
              value={mPlanName}
              onChange={(e) => setMPlanName(e.target.value)}
              placeholder="e.g. Gold Annual Club"
            />
            <div className="plan-values">
              <TextInput label="Fee" prefix={curr} type="number" value={mPlanPrice} onChange={(e) => setMPlanPrice(e.target.value)} />
              <TextInput label="Discount %" suffix="%" type="number" value={mPlanDisc} onChange={(e) => setMPlanDisc(e.target.value)} />
              <TextInput label="Valid days" type="number" value={mPlanDays} onChange={(e) => setMPlanDays(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" size="sm">Create Plan</Button>

            {membershipPlans.length > 0 && (
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                {membershipPlans.map((p) => (
                  <div key={p.id} className="pro-panel p-2.5 flex items-center justify-between text-xs">
                    <span>
                      <strong className="text-[var(--text-primary)]">{p.name}</strong> · {p.discountPercent}% off · {money(p.price)}
                    </span>
                    <ConfirmDeleteButton onConfirm={() => onDeleteMembershipPlan?.(p.id)} label="Delete" />
                  </div>
                ))}
              </div>
            )}
          </form>

          <form onSubmit={handleSellMembership} className="pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Assign membership to client</h2>
            <SelectInput label="Membership plan" disabled={!membershipPlans.length} value={sellMemPlanId} onChange={(e) => setSellMemPlanId(e.target.value)}>
              {membershipPlans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.discountPercent}% off)</option>
              ))}
            </SelectInput>
            <div className="plan-values">
              <TextInput label="Client name" required value={sellMemClient} onChange={(e) => setSellMemClient(e.target.value)} />
              <TextInput label="Phone" type="tel" error={phoneError(sellMemPhone)} value={sellMemPhone} onChange={(e) => setSellMemPhone(e.target.value)} />
              <SelectInput label="Payment mode" value={sellMemPayMode} onChange={(e) => setSellMemPayMode(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </SelectInput>
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={membershipPlans.length === 0}>
              Activate Membership
            </Button>
            {membershipPlans.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Create a membership tier before assigning one to a client.
              </p>
            )}

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Sold memberships ({clientMemberships.length})
              </div>
              {clientMemberships.map((m) => (
                <div key={m.id} className="pro-panel p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-[var(--text-primary)]">{m.clientName}</strong> · {m.planName} ({m.discountPercent}%)
                    <div className="text-[var(--text-muted)]">{m.status === 'void' ? 'Voided' : `Valid thru ${localDayKey(m.endsISO) || '—'}`}</div>
                  </div>
                  <ConfirmDeleteButton onConfirm={() => onDeleteClientMembership?.(m.id)} label="Remove" />
                </div>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* 3. PREPAID PACKAGES (Plans + Sold Ledger!) */}
      {sub === 'packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form onSubmit={handleAddPackPlan} className="pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Create prepaid package wallet</h2>
            <TextInput label="Package title" required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Pay 5,000, get 6,000" />
            <div className="plan-values">
              <TextInput label="Client pays" prefix={curr} type="number" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              <TextInput label="Wallet credit" prefix={curr} type="number" value={pValue} onChange={(e) => setPValue(e.target.value)} />
              <TextInput label="Days valid" type="number" value={pDays} onChange={(e) => setPDays(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" size="sm">Create Package Plan</Button>

            {packagePlans.length > 0 && (
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                {packagePlans.map((p) => (
                  <div key={p.id} className="pro-panel p-2.5 flex items-center justify-between text-xs">
                    <span>
                      <strong className="text-[var(--text-primary)]">{p.name}</strong> · Pay {money(p.price)} for {money(p.value)}
                    </span>
                    <ConfirmDeleteButton onConfirm={() => onDeletePackagePlan?.(p.id)} label="Delete" />
                  </div>
                ))}
              </div>
            )}
          </form>

          <form onSubmit={handleSellPackage} className="pro-card p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Sell a package</h2>
              <StatusBadge tone="info" label={`${money(packLiability)} outstanding`} />
            </div>
            <SelectInput label="Package plan" disabled={!packagePlans.length} value={sellPackId} onChange={(e) => setSellPackId(e.target.value)}
              hint={selectedPackage && `Client pays ${money(selectedPackage.price)} for ${money(selectedPackage.value)} in credit.`}>
              {packagePlans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({money(p.price)} → {money(p.value)})</option>
              ))}
            </SelectInput>
            <div className="plan-values">
              <TextInput label="Client name" required value={sellPackClient} onChange={(e) => setSellPackClient(e.target.value)} />
              <TextInput label="Phone" type="tel" value={sellPackPhone} onChange={(e) => setSellPackPhone(e.target.value)} />
              <SelectInput label="Payment mode" value={sellPackPayMode} onChange={(e) => setSellPackPayMode(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </SelectInput>
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={packagePlans.length === 0}>Sell Prepaid Package</Button>
            {packagePlans.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Create a prepaid package before selling one to a client.
              </p>
            )}

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2 max-h-60 overflow-y-auto">
              {clientPackages.map((cp) => (
                <div key={cp.id} className="pro-panel p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-[var(--text-primary)]">{cp.clientName}</strong> · {cp.name}
                    <div className="text-[var(--text-muted)]">
                      Balance: <MoneyText value={cp.balance} currency={curr} className="font-semibold" /> · {cp.status === 'void' ? 'Voided' : `Expires ${localDayKey(cp.endsISO) || '—'}`}
                    </div>
                  </div>
                  <ConfirmDeleteButton onConfirm={() => onDeleteClientPackage?.(cp.id)} label="Delete" />
                </div>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* 4. GIFT CARDS */}
      {sub === 'gifts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleIssueGift} className="lg:col-span-5 pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Issue gift voucher</h2>
            <TextInput label="Recipient name" required value={giftTo} onChange={(e) => setGiftTo(e.target.value)} />
            <TextInput label="Phone (optional)" type="tel" value={giftPhone} onChange={(e) => setGiftPhone(e.target.value)} />
            <div className="plan-values">
              <TextInput label="Gift value" prefix={curr} type="number" min="50" value={giftAmt} onChange={(e) => setGiftAmt(e.target.value)} />
              <TextInput label="Expiry days" type="number" min="30" value={giftDays} onChange={(e) => setGiftDays(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
              <SelectInput label="Payment mode" value={giftPayMode} onChange={(e) => setGiftPayMode(e.target.value)} disabled={giftComplimentary}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </SelectInput>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] min-h-[42px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftComplimentary}
                  onChange={(e) => setGiftComplimentary(e.target.checked)}
                />
                <span>Complimentary promo voucher ({money(0)} collected)</span>
              </label>
            </div>
            <Button type="submit" variant="primary" className="w-full">Generate Gift Card</Button>
          </form>

          <div className="lg:col-span-7 pro-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Issued gift cards ({giftCards.length})</h2>
              <StatusBadge tone="info" label={`${money(giftLiability)} due`} />
            </div>
            {giftCards.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No gift cards issued yet.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {[...giftCards].reverse().map((g) => {
                  const exp = giftExpiryStatus(g);
                  return (
                    <div key={g.id} className="pro-panel p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono font-semibold text-[var(--text-primary)]">{g.code}</span> — {g.issuedTo}
                        <div className="text-[var(--text-muted)]">
                          Balance <MoneyText value={giftBalance(g)} currency={curr} className="font-semibold" /> of {money(g.amount)} · {g.status === 'void' ? 'Voided' : exp.label || 'No expiry'}
                        </div>
                      </div>
                      <ConfirmDeleteButton onConfirm={() => onDeleteGiftCard?.(g.id)} label="Remove" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. COUPONS */}
      {sub === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleAddCoupon} className="lg:col-span-5 pro-card p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Create promo code</h2>
            <TextInput label="Code" required value={cpnCode} onChange={(e) => setCpnCode(e.target.value.toUpperCase())} placeholder="WELCOME15" />
            <div className="grid grid-cols-2 gap-2.5">
              <TextInput label="Discount %" suffix="%" type="number" min="1" max="60" value={cpnPercent} onChange={(e) => setCpnPercent(e.target.value)} />
              <TextInput label="Minimum bill" prefix={curr} type="number" min="0" value={cpnMinBill} onChange={(e) => setCpnMinBill(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" className="w-full">Save Promo Code</Button>
          </form>

          <div className="lg:col-span-7 pro-card p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Active promo codes ({coupons.length})</h2>
            <div className="space-y-2">
              {coupons.map((c) => (
                <div key={c.id} className="pro-panel p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{c.code}</span> — {c.percent}% off{' '}
                    <span className="text-[var(--text-muted)] ml-2">(min bill {money(c.minBill)})</span>
                  </div>
                  <ConfirmDeleteButton onConfirm={() => onDeleteCoupon?.(c.id)} label="Delete" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5.5 LOYALTY SETTINGS (Issue #3) */}
      {sub === 'loyalty' && (
        <div className="pro-card p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Loyalty points program
                </h2>
                <StatusBadge
                  tone={loyEnabled ? 'healthy' : 'neutral'}
                  label={loyEnabled ? 'On' : 'Off'}
                />
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Switch loyalty points On or Off and configure how much clients earn per visit and how much each point is worth.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={loyEnabled}
              aria-label="Enable Loyalty Points Program"
              onClick={() => {
                const next = !(salonInfo.loyaltyEnabled !== false);
                setLoyEnabled(next);
                onSaveSettings?.({
                  salonInfo: {
                    loyaltyEnabled: next,
                  },
                });
                toastSuccess(next ? 'Loyalty points enabled.' : 'Loyalty points turned off.');
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-ring ${
                loyEnabled ? 'bg-[var(--brand)]' : 'bg-[var(--bg-surface-3)]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-[var(--text-on-brand)] transition-transform ${
                  loyEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {loyEnabled && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!onSaveSettings || invalidLoyalty) return;
                onSaveSettings({
                  salonInfo: {
                    ...salonInfo,
                    loyaltyEnabled: Boolean(loyEnabled),
                    loyaltyPointsPerRs: Math.max(1, Math.min(10000, Number(loyPerRs) || 100)),
                    loyaltyRupeePerPoint: Math.max(0.1, Math.min(1000, Number(loyRsPerPt) || 1)),
                    loyaltyMaxRedeemPercent: Math.max(1, Math.min(100, Number(loyMaxPct) || 20)),
                    loyaltyMinPoints: Math.max(0, Math.min(100000, Math.floor(Number(loyMinPts) || 0))),
                  },
                });
                toastSuccess('Loyalty point rules saved.');
              }}
              className="pt-3 border-t border-[var(--border-subtle)] space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <TextInput
                  label={`Spend ${curr} for 1 point`}
                  prefix={curr}
                  type="number"
                  min="1"
                  max="10000"
                  value={loyPerRs}
                  onChange={(e) => setLoyPerRs(e.target.value)}
                />
                <TextInput
                  label={`1 point value (${curr})`}
                  prefix={curr}
                  type="number"
                  min="0.1"
                  max="1000"
                  step="any"
                  value={loyRsPerPt}
                  onChange={(e) => setLoyRsPerPt(e.target.value)}
                />
                <TextInput
                  label="Max bill % redeemable"
                  suffix="%"
                  type="number"
                  min="1"
                  max="100"
                  value={loyMaxPct}
                  onChange={(e) => setLoyMaxPct(e.target.value)}
                />
                <TextInput
                  label="Min points to redeem"
                  type="number"
                  min="0"
                  max="100000"
                  value={loyMinPts}
                  onChange={(e) => setLoyMinPts(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  {invalidLoyalty ? (
                    <span role="alert">Enter positive earn and point values, a maximum of 1–100%, and a nonnegative minimum.</span>
                  ) : <>
                    Preview: {money(1000)} paid bill earns <strong>{previewPoints} pts</strong>{' '}
                    (worth <strong>{money(previewPoints * loyRsPerPt)}</strong>, max {loyMaxPct}% off any bill).
                  </>}
                </p>
                <Button type="submit" variant="primary" size="sm" disabled={invalidLoyalty}>
                  Save Loyalty Rules
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 6. FOLLOW-UPS */}
      {sub === 'followups' && (
        <div className="space-y-5">
          {pendingBills.length > 0 && (
            <div className="pro-card p-5 space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Pending dues ({pendingBills.length} {pluralize(pendingBills.length, 'bill')} · <MoneyText value={pendingTotal} currency={curr} />)
              </h2>
              <div className="space-y-2">
                {pendingBills.map((b) => {
                  const tot = Math.max(0, toNum(b?.total, 0));
                  const g = Math.max(0, Math.min(tot, toNum(b?.giftAmount, 0)));
                  const p = Math.max(0, Math.min(tot - g, toNum(b?.packageRedeemed, 0)));
                  const netOwed = Math.max(0, tot - g - p);
                  const chosenMode = collectModeByBill[b.id] || 'UPI';
                  return (
                    <div key={b.id} className="pro-panel p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <strong className="text-[var(--text-primary)]">{b.clientName || 'Walk-in'}</strong> · {saleDateKey(b)}
                        {(g > 0 || p > 0) && (
                          <span className="text-[var(--text-muted)] ml-1.5">
                            (Bill {money(tot)} − prepaid {money(g + p)})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <MoneyText value={netOwed} currency={curr} className="font-semibold" />
                        <select
                          aria-label="Collection mode"
                          value={chosenMode}
                          onChange={(e) => setCollectModeByBill((prev) => ({ ...prev, [b.id]: e.target.value }))}
                          className="min-h-[34px] px-2 rounded text-xs"
                        >
                          <option value="UPI">UPI</option>
                          <option value="Cash">Cash</option>
                          <option value="Card">Card</option>
                        </select>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            onUpdateSalePayment?.(b.id, chosenMode);
                            toastSuccess(`Marked ${b.clientName || 'bill'} paid via ${chosenMode}.`);
                          }}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Paid</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pro-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Lapsed clients (Showing {Math.min(visibleLapsed, lapsedClients.length)} of {lapsedClients.length})
              </h2>
              <SelectInput
                aria-label="Lapsed client time window"
                value={lapseDays}
                onChange={(e) => setLapseDays(Number(e.target.value))}
                className="w-40"
              >
                <option value={21}>Not seen in 21+ days</option>
                <option value={30}>Not seen in 30+ days</option>
                <option value={60}>Not seen in 60+ days</option>
              </SelectInput>
            </div>
            {lapsedClients.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No lapsed clients found for this window.</p>
            ) : (
              <div className="space-y-2">
                {lapsedClients.slice(0, visibleLapsed).map((c) => (
                  <div key={c.key || c.name} className="pro-panel p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-[var(--text-primary)]">{c.name}</strong> · Last seen {c.lastVisitDate} ({c.daysSince}d ago)
                    </div>
                    {c.phone && (
                      <a
                        href={buildWhatsAppLink(
                          c.phone,
                          `Hi ${c.name}, we miss seeing you at ${salonInfo.name || 'our salon'}! Reply to book your next visit.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-secondary min-h-[36px] px-3 text-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Send WhatsApp</span>
                      </a>
                    )}
                  </div>
                ))}
                {lapsedClients.length > visibleLapsed && (
                  <Button variant="secondary" size="sm" onClick={() => setVisibleLapsed((v) => v + 15)}>
                    Show more lapsed clients
                  </Button>
                )}
              </div>
            )}
          </div>

          {tomorrowAppts.length > 0 && (
            <div className="pro-card p-5 space-y-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Tomorrow&apos;s appointments ({tomorrowAppts.length})
              </h2>
              {tomorrowAppts.map((a) => (
                <div key={a.id} className="pro-panel p-3 text-xs flex justify-between">
                  <span>{a.time} — {a.clientName} ({a.serviceName})</span>
                  {a.clientPhone && (
                    <a
                      href={buildWhatsAppLink(a.clientPhone, `Reminder: ${a.serviceName} tomorrow at ${a.time} with ${salonInfo.name || 'us'}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--brand-text)] hover:underline"
                    >
                      Remind
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Client 360 Note & Edit Modal */}
      <ModalDialog
        isOpen={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?._isNew ? 'Add client profile' : clientNameDraft || selectedClient?.name || 'Client profile'}
        subtitle={clientPhoneDraft || selectedClient?.phone || 'Walk-in record'}
        icon={Users}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelectedClient(null)}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!!phoneIssue || (!!conflict && !clientAllowSharedPhone)}
              onClick={() => {
                const cleanName = clientNameDraft.trim();
                if (!cleanName) {
                  toastError('Enter a client name.');
                  return;
                }
                if (selectedClient && onSaveClient) {
                  onSaveClient({
                    id: selectedClient.id || makeUniqueId('client'),
                    name: cleanName,
                    phone: clientPhoneDraft.trim(),
                    notes: clientNoteDraft,
                  });
                }
                setSelectedClient(null);
                toastSuccess(selectedClient?._isNew ? 'Client added.' : 'Client profile updated.');
              }}
            >
              {selectedClient?._isNew ? 'Add Client' : 'Save Profile'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          {!selectedClient?._isNew && (
            <div className="grid grid-cols-3 gap-2.5 pro-panel p-3">
              <div>
                <div className="text-[var(--text-muted)]">Visits</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{selectedClient?.visits || 0}</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Lifetime spend</div>
                <MoneyText value={selectedClient?.totalSpend || 0} currency={curr} className="text-sm font-semibold" />
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Points</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{Math.round(toFinite(selectedClient?.points, 0))} pts</div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <TextInput
              label="Client name"
              required
              value={clientNameDraft}
              onChange={(e) => setClientNameDraft(e.target.value)}
              placeholder="Full name"
            />
            <TextInput
              label="Phone"
              type="tel"
              error={phoneIssue}
              value={clientPhoneDraft}
              onChange={e => { setClientPhoneDraft(e.target.value); setClientAllowSharedPhone(false); }}
              placeholder="10-digit mobile"
            />
          </div>
          {conflict && <p role="alert" className="text-sm text-[var(--warning)]">
            This number belongs to {conflict.name}. Keep a separate profile or cancel and edit the existing profile.
          </p>}
          {(selectedClient?._isNew || conflict) && (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={clientAllowSharedPhone}
                onChange={(e) => setClientAllowSharedPhone(e.target.checked)}
              />
              <span>Keep separate profile even if phone is shared with a family member</span>
            </label>
          )}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Hair color formula / preferences
            </label>
            <textarea
              rows={3}
              value={clientNoteDraft}
              onChange={(e) => setClientNoteDraft(e.target.value)}
              placeholder="e.g. Igora 5-0 + 6% dev 45g, allergic to strong fragrance"
              className="w-full p-3 text-sm rounded-lg"
            />
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
