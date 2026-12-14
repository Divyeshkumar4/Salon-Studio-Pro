// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import {
  DESTINATIONS,
  resolveDestination,
  resolveRoute,
} from '../../navigation/destinations.js';
import {
  applyBillDiscount,
  backOutInclusiveTax,
  splitStylistCommission,
  calculateSalonAnalytics,
  calculatePortfolioPricePlan,
} from '../../utils/pricingCalculations.js';
import App from '../../App.jsx';
import { defaultSalonData } from '../../data/defaultSalonData.js';
import { createSampleSalon, newSalon } from '../../data/sampleSalon.js';
import { STORAGE_KEY } from '../../utils/storage.js';
import { MENU_PRESETS } from '../../data/menuPresets.js';
import { ToastProvider } from '../Toast';
import { ConfirmDialog, MoneyText, StatusBadge } from '../kit';
import ShortcutsModal from '../modals/ShortcutsModal';
import HowItWorksModal from '../modals/HowItWorksModal';
import HairLengthMatrixModal from '../modals/HairLengthMatrixModal';
import ServiceEditorDrawer from '../modals/ServiceEditorDrawer';
import BackupModal from '../modals/BackupModal';
import SettingsModal from '../modals/SettingsModal';
import TodayDestination from '../destinations/TodayDestination';
import MenuDestination from '../destinations/MenuDestination';
import MoneyDestination from '../destinations/MoneyDestination';
import ClientsDestination from '../destinations/ClientsDestination';
import TeamDestination from '../destinations/TeamDestination';
import Navbar from '../Navbar';
import AddEditProductModal from '../modals/AddEditProductModal';
import {
  LAST_GOOD_KEY,
  OUTBOX_KEY,
  saveLastGoodSnapshot,
  loadOutbox,
  enqueueOp,
  drainOutbox,
  OUTBOX_MAX_RETRIES,
} from '../../services/dataAccess.js';
import { buildPrintDocumentHtml } from '../../utils/printTemplate.js';
import { confettiPalette } from '../../design/tokens.js';
import { todayKey } from '../../utils/salesAnalytics.js';
import AddEditStaffModal from '../modals/AddEditStaffModal';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Sample salon', () => {
  it('keeps the five menus linked to staff and products without seeding actual records', () => {
    expect(Object.keys(MENU_PRESETS)).toHaveLength(5);
    expect(defaultSalonData.services).toHaveLength(74);
    const staff = new Set(defaultSalonData.staff.map(s => s.id));
    const products = new Set(defaultSalonData.products.map(p => p.id));
    for (const preset of Object.values(MENU_PRESETS)) {
      const ids = new Set(preset.services.map(s => s.id));
      expect(ids.size).toBe(preset.services.length);
      for (const s of preset.services) {
        expect(s.description.trim().length).toBeGreaterThan(10);
        expect(staff.has(s.preferredStaffId)).toBe(true);
        expect(s.materials.every(m => products.has(m.productId) && m.quantity > 0)).toBe(true);
        expect((s.comboServiceIds || []).every(id => ids.has(id))).toBe(true);
      }
    }
    for (const field of ['appointments', 'clients', 'sales', 'purchases', 'activityLog', 'payouts']) {
      expect(defaultSalonData[field]).toEqual([]);
    }
    expect(defaultSalonData.products.every(p => p.stockQty == null)).toBe(true);
  });

  it('keeps a compact, profitable menu and linked visits at month boundaries', () => {
    const original = JSON.stringify(defaultSalonData);
    for (const date of [new Date(2028, 1, 29), new Date(2027, 0, 1)]) {
      const salon = createSampleSalon(date);
      expect(calculateSalonAnalytics(salon).healthyCount).toBe(16);
      expect(calculatePortfolioPricePlan(salon).fixableCount).toBe(0);
      const ids = new Set(salon.appointments.map(a => a.id));
      expect(ids.size).toBe(salon.appointments.length);
      expect(salon.sales.every(s => ids.has(s.linkedAppointmentId))).toBe(true);
      expect(salon.sales.filter(s => s.localDate === todayKey(date))).toHaveLength(9);
      expect(salon.clients.reduce((n, c) => n + c.visits, 0)).toBe(salon.sales.length);
      for (const staff of salon.staff) {
        const visits = salon.appointments.filter(a => a.staffId === staff.id);
        let end = 0;
        for (const visit of visits) {
          const start = Date.parse(visit.dateISO + 'T' + visit.time);
          expect(start).toBeGreaterThanOrEqual(end);
          end = start + visit.durationMinutes * 60000;
        }
      }
    }
    expect(JSON.stringify(defaultSalonData)).toBe(original);
  });

  it('only carries the chosen menu and its ingredients into a new salon', () => {
    for (const keep of [true, false]) {
      const data = newSalon(' My studio ', keep);
      expect(data.salonInfo.name).toBe('My studio');
      expect(data.services.length).toBe(keep ? 16 : 0);
      expect(data.products.every(p => p.stockQty == null)).toBe(true);
      for (const key of ['staff', 'expenses', 'sales', 'clients', 'appointments', 'activityLog', 'payouts', 'attendance', 'purchases', 'giftCards', 'clientPackages', 'clientMemberships']) {
        expect(data[key]).toEqual([]);
      }
    }
  });

  it('explains current prices and works with an empty menu', () => {
    const { rerender } = render(<HowItWorksModal isOpen salonData={createSampleSalon()} onClose={() => {}} />);
    fireEvent.click(screen.getByLabelText(/15 minutes of waiting/));
    expect(screen.getByText(/Extra chair cost/)).toBeTruthy();
    rerender(<HowItWorksModal isOpen salonData={newSalon('My salon')} onClose={() => {}} />);
    expect(screen.getByText(/Add a service to see/)).toBeTruthy();
  });
});

describe('v2 destinations & route resolution', () => {
  it('exposes the 5 canonical destinations and maps legacy routes cleanly', () => {
    expect(DESTINATIONS.map((d) => d.id)).toEqual([
      'today',
      'menu',
      'money',
      'clients',
      'team',
    ]);
    expect(resolveDestination('overview')).toBe('today');
    expect(resolveDestination('daily')).toBe('today');
    expect(resolveDestination('services')).toBe('menu');
    expect(resolveDestination('menucard')).toBe('menu');
    expect(resolveDestination('expenses')).toBe('money');
    expect(resolveDestination('grow')).toBe('clients');
    expect(resolveDestination('staff')).toBe('team');
    expect(resolveRoute('menucard')).toEqual({ destination: 'menu', subTab: 'ratecard' });
    expect(resolveRoute('staff')).toEqual({ destination: 'team', subTab: 'payroll' });
    expect(resolveRoute('tools')).toEqual({ destination: 'menu', subTab: 'tools' });
  });
});

describe('modals without hook-order crashes', () => {
  it('toggles ShortcutsModal closed -> open -> closed without throwing', () => {
    const onClose = vi.fn();
    const { rerender } = render(<ShortcutsModal isOpen={false} onClose={onClose} />);
    rerender(<ShortcutsModal isOpen={true} onClose={onClose} />);
    expect(screen.getByRole('heading', { name: /Keyboard shortcuts/i })).toBeTruthy();
    rerender(<ShortcutsModal isOpen={false} onClose={onClose} />);
  });

  it('toggles HowItWorksModal closed -> open -> closed without throwing', () => {
    const onClose = vi.fn();
    const { rerender } = render(<HowItWorksModal isOpen={false} onClose={onClose} currency="₹" />);
    rerender(<HowItWorksModal isOpen={true} onClose={onClose} currency="₹" />);
    expect(screen.getByText(/How service pricing works/i)).toBeTruthy();
    rerender(<HowItWorksModal isOpen={false} onClose={onClose} currency="₹" />);
  });
});

describe('ConfirmDialog armed phrase guard & UI kit formatting', () => {
  it('blocks confirmation until typed RESET matches', () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={() => {}}
        onConfirm={onConfirm}
        title="Reset everything?"
        requirePhrase="RESET"
        confirmLabel="Reset Now"
      />
    );
    const btn = screen.getByRole('button', { name: /Reset Now/i });
    expect(btn.disabled).toBe(true);
    const input = screen.getByPlaceholderText('RESET');
    fireEvent.change(input, { target: { value: 'reset' } });
    expect(btn.disabled).toBe(false);
    fireEvent.click(btn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders tabular ink MoneyText and icon+word StatusBadge', () => {
    render(
      <div>
        <MoneyText value={1250} currency="₹" />
        <StatusBadge tone="healthy" label="Healthy" />
      </div>
    );
    expect(screen.getByText('₹1,250')).toBeTruthy();
    expect(screen.getByText('Healthy')).toBeTruthy();
  });
});

describe('POS billing math parity helpers', () => {
  it('computes discount, GST back-out, and pro-rated commission cleanly', () => {
    const disc = applyBillDiscount(1000, 10);
    expect(disc.afterDiscount).toBe(900);
    const tax = backOutInclusiveTax(900, 18, true);
    expect(Math.round(tax.netRevenue + tax.taxAmount)).toBe(900);
    const split = splitStylistCommission(
      [{ svc: defaultSalonData.services[0], qty: 1, unitPrice: 1000 }],
      tax.netRevenue,
      1000,
      8,
      defaultSalonData
    );
    expect(Number.isFinite(split.estimatedProfit)).toBe(true);
  });
});

describe('five workspace destinations render safely', () => {
  it('mounts Today, Menu, Money, Clients, and Team without throwing or showing NaN', () => {
    const analytics = calculateSalonAnalytics(defaultSalonData);
    const { container } = render(
      <ToastProvider>
        <TodayDestination salonData={defaultSalonData} analytics={analytics} />
        <MenuDestination salonData={defaultSalonData} analytics={analytics} />
        <MoneyDestination salonData={defaultSalonData} analytics={analytics} />
        <ClientsDestination salonData={defaultSalonData} />
        <TeamDestination salonData={defaultSalonData} />
      </ToastProvider>
    );
    expect(screen.getByText(/Menu & Pricing/i)).toBeTruthy();
    expect(screen.getByText(/Money & Stock/i)).toBeTruthy();
    expect(screen.getByText(/Team & Pay/i)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: /^New Bill$/i })).toBeTruthy();
    expect(container.textContent).not.toContain('NaN%');
  });

  it('saves a Combo to Menu cleanly without throwing (serviceName fix)', () => {
    const analytics = calculateSalonAnalytics(defaultSalonData);
    const onApplyCombo = vi.fn();
    render(
      <ToastProvider>
        <MenuDestination
          salonData={defaultSalonData}
          analytics={analytics}
          initialSubTab="tools"
          onApplyComboAsService={onApplyCombo}
        />
      </ToastProvider>
    );
    const saveBtn = screen.getByRole('button', { name: /Save Combo to Menu/i });
    fireEvent.click(saveBtn);
    expect(onApplyCombo).toHaveBeenCalledTimes(1);
    const saved = onApplyCombo.mock.calls[0][0];
    expect(saved.name).toContain('Combo');
    expect(saved.handsOnMinutes).toBeGreaterThan(0);
  });

  it('displays non-zero stylist cost per hands-on minute in Team', () => {
    render(
      <ToastProvider>
        <TeamDestination salonData={defaultSalonData} />
      </ToastProvider>
    );
    const rateCells = screen.getAllByText(/Cost per hands-on min/i);
    expect(rateCells.length).toBeGreaterThan(0);
    expect(rateCells[0].parentElement.textContent).not.toContain('₹0.00');
  });

  it('renders 4 hair length matrix comparison rows in HairLengthMatrixModal', () => {
    const hairColor = defaultSalonData.services.find((s) => /color|spa|keratin/i.test(s.name)) || defaultSalonData.services[0];
    render(
      <HairLengthMatrixModal
        isOpen={true}
        onClose={() => {}}
        service={hairColor}
        salonData={defaultSalonData}
      />
    );
    expect(screen.getByText('Normal density')).toBeTruthy();
    expect(screen.getByText('Thick / Heavy density')).toBeTruthy();
    expect(screen.getAllByText(/Medium/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/Extra Long/i).length).toBeGreaterThanOrEqual(2);
  });

  it('shows starter recipe banner & populates materials inside ServiceEditorDrawer', () => {
    render(
      <ServiceEditorDrawer
        isOpen={true}
        onClose={() => {}}
        onSave={() => {}}
        serviceToEdit={null}
        salonData={defaultSalonData}
      />
    );
    const nameInput = screen.getByLabelText(/Service name/i);
    fireEvent.change(nameInput, { target: { value: 'Global Hair Color' } });
    fireEvent.click(screen.getByRole('button', { name: /3\. Products/i }));
    expect(screen.getByText(/Typical Indian salon usage/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Auto-fill starter recipe/i }));
    expect(screen.getAllByLabelText('Quantity used').length).toBeGreaterThanOrEqual(1);
  });

  it('separates unearned prepaid package profit from Day Close recognized profit (T-109)', () => {
    const now = new Date();
    const todayIso = now.toISOString();
    const localDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const testData = {
      ...defaultSalonData,
      sales: [
        {
          id: 'pre-1',
          kind: 'prepaid-sale',
          dateISO: todayIso,
          localDate: localDay,
          total: 5000,
          profit: 5000,
          paymentMode: 'UPI',
          items: [{ serviceId: 'package-1', name: 'VIP Pack', price: 5000, qty: 1 }],
        },
      ],
    };
    const analytics = calculateSalonAnalytics(testData);
    render(
      <ToastProvider>
        <TodayDestination salonData={testData} analytics={analytics} initialSubTab="close" />
      </ToastProvider>
    );
    expect(screen.getByText('Recognized service profit').nextElementSibling.textContent).toBe('₹0');
    expect(screen.getByText('Expected physical cash in drawer').nextElementSibling.textContent).toBe('₹0');
    expect(screen.getByText(/Prepaid & Gift Liability/i).parentElement.textContent).toContain('₹5,000');
    expect(screen.getByText('Collected total').nextElementSibling.textContent).toBe('₹5,000');
  });

  it('copies bill summary with clipboard fallback feedback and routes bill creation without double toast', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onCreateSale = vi.fn(() => 'INV-0099');
    const analytics = calculateSalonAnalytics(defaultSalonData);
    render(
      <ToastProvider>
        <TodayDestination
          salonData={defaultSalonData}
          analytics={analytics}
          onCreateSale={onCreateSale}
        />
      </ToastProvider>
    );
    const firstSvc = defaultSalonData.services[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(firstSvc.name, 'i') }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Bill/i }));
    expect(onCreateSale).toHaveBeenCalledTimes(1);
    const copyBtn = screen.getByRole('button', { name: /Copy text/i });
    fireEvent.click(copyBtn);
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/Bill receipt copied to clipboard/i)).toBeTruthy();
    });
  });

  it('saves paid membership and bill together, with only one success toast', async () => {
    const onAssign = vi.fn();
    const onCreateSale = vi.fn(() => 'INV-0100');
    const dataWithPlan = {
      ...defaultSalonData,
      membershipPlans: [{ id: 'mem-1', name: 'VIP Club', price: 999, discountPercent: 15, validityDays: 90 }],
    };
    render(
      <ToastProvider>
        <ClientsDestination
          salonData={dataWithPlan}
          initialSubTab="memberships"
          onAssignMembership={onAssign}
          onCreateSale={onCreateSale}
        />
      </ToastProvider>
    );
    const clientInputs = screen.getAllByLabelText(/Client name/i);
    fireEvent.change(clientInputs[0], { target: { value: 'Neha Verma' } });
    fireEvent.click(screen.getByRole('button', { name: /Activate Membership/i }));
    expect(onAssign).not.toHaveBeenCalled();
    const [sale, options] = onCreateSale.mock.calls[0];
    expect(options.silentToast).toBe(true);
    expect(options.prepaid).toMatchObject({ id: sale.linkedPrepaidId, clientName: 'Neha Verma', paid: 999 });
    expect(await screen.findByText(/Membership assigned & bill recorded/i)).toBeTruthy();
  });

  it('validates staged ServiceEditorDrawer across steps and saves complete service payload', () => {
    const onSave = vi.fn();
    render(
      <ServiceEditorDrawer
        isOpen={true}
        onClose={() => {}}
        onSave={onSave}
        serviceToEdit={null}
        salonData={defaultSalonData}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /4\. Pricing/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Service/i }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/Enter a service name/i);
    fireEvent.change(screen.getByLabelText(/Service name/i), { target: { value: 'Signature Keratin' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Service/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].name).toBe('Signature Keratin');
  });

  it('Review & Fix All updates all fixable services (including thin/nudge when lossCount=0) and Undo restores them', async () => {
    window.localStorage?.clear?.();
    const starterPlan = calculatePortfolioPricePlan(defaultSalonData);
    const waxSvc = defaultSalonData.services.find((s) => s.id === 'srv-59');
    expect(waxSvc.name).toBe('Cream Wax · Underarms');
    const expectedTarget = starterPlan.items.find((it) => it.serviceId === waxSvc?.id)?.targetPrice;
    expect(expectedTarget).toBeGreaterThan(waxSvc.currentMenuPrice);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSalonData));
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Menu/i })[0]);
    const fixBtn = await screen.findByRole('button', { name: /Review & Fix All \(45\)/i });

    const searchInput = screen.getByLabelText('Search services');
    fireEvent.change(searchInput, { target: { value: waxSvc.name } });
    expect(screen.getByText(`₹${waxSvc.currentMenuPrice}`)).toBeTruthy();

    fireEvent.click(fixBtn);
    const confirmBtn = screen.getByRole('button', { name: /Apply 45 Price Updates/i });
    fireEvent.click(confirmBtn);

    await vi.waitFor(() => {
      expect(screen.getByText(/Updated 45 service prices\./i)).toBeTruthy();
      expect(screen.queryByRole('button', { name: /Review & Fix All/i })).toBeNull();
      expect(screen.getByText(`₹${expectedTarget}`)).toBeTruthy();
      expect(screen.queryByText(`₹${waxSvc.currentMenuPrice}`)).toBeNull();
    });

    fireEvent.click(screen.getByRole('button', { name: /Undo all/i }));
    await vi.waitFor(() => {
      expect(screen.getByRole('button', { name: /Review & Fix All \(45\)/i })).toBeTruthy();
      expect(screen.getByText(`₹${waxSvc.currentMenuPrice}`)).toBeTruthy();
    });
  });

  it('applies non-loss below-target updates even when lossCount is already 0', () => {
    const planFull = calculatePortfolioPricePlan(defaultSalonData);
    const noLossServices = defaultSalonData.services.map((s) => {
      const eco = calculateSalonAnalytics({ ...defaultSalonData, services: [s] });
      const item = planFull.items.find((it) => it.serviceId === s.id);
      if (eco.lossCount > 0 && item) return { ...s, currentMenuPrice: item.targetPrice };
      return s;
    });
    const seed = { ...defaultSalonData, services: noLossServices };
    const remainingPlan = calculatePortfolioPricePlan(seed);
    expect(remainingPlan.lossCount).toBe(0);
    expect(remainingPlan.fixableCount).toBeGreaterThan(0);

    function Harness() {
      const [data, setData] = useState(seed);
      const analytics = calculateSalonAnalytics(data);
      return (
        <ToastProvider>
          <MenuDestination
            salonData={data}
            analytics={analytics}
            onApplyPortfolioPlan={({ silentToast } = {}) => {
              const plan = calculatePortfolioPricePlan(data);
              const targets = new Map(plan.items.map((it) => [it.serviceId, it.targetPrice]));
              setData((prev) => ({
                ...prev,
                services: prev.services.map((s) =>
                  targets.has(s.id) ? { ...s, currentMenuPrice: targets.get(s.id) } : s
                ),
              }));
              return { appliedCount: targets.size, skippedCount: 0, silentToast };
            }}
            onRestoreServicesSnapshot={(snap) => setData((prev) => ({ ...prev, services: snap }))}
          />
        </ToastProvider>
      );
    }

    render(<Harness />);
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`Review & Fix All \\(${remainingPlan.fixableCount}\\)`) })
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`Apply ${remainingPlan.fixableCount} Price Updates`) })
    );
    expect(
      screen.getByText(new RegExp(`Updated ${remainingPlan.fixableCount} service prices\\.`))
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Review & Fix All/i })).toBeNull();
  });
});

describe('Phase 1 closeout trust, recovery, bounds, and design token guards', () => {
  it('T-104: BackupModal unwraps login quarantine counts, backs up live state on recovery, and flags corrupt quarantine', () => {
    window.localStorage.clear();
    const quarantinedSalon = {
      ...defaultSalonData,
      services: [defaultSalonData.services[0]],
      sales: [{ id: 'q-bill-1', total: 500 }],
    };
    saveLastGoodSnapshot(window.localStorage, quarantinedSalon, {
      quarantinedAt: '2026-11-26T10:00:00.000Z',
    });

    const onRestore = vi.fn();
    const { rerender } = render(
      <ToastProvider>
        <BackupModal
          isOpen={true}
          onClose={() => {}}
          salonData={defaultSalonData}
          onRestoreData={onRestore}
        />
      </ToastProvider>
    );
    expect(screen.getByText(/1 services, 1 bills preserved/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Recover Snapshot/i }));
    const confirmBtns = screen.getAllByRole('button', { name: /Recover Snapshot/i });
    fireEvent.click(confirmBtns[confirmBtns.length - 1]);
    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(onRestore.mock.calls[0][0].services.length).toBe(1);

    // Live 74-service snapshot must now sit inside LAST_GOOD_KEY so recovery is reversible
    const swapped = JSON.parse(window.localStorage.getItem(LAST_GOOD_KEY));
    expect(swapped.salonData.services.length).toBe(74);

    // Corrupt quarantine key must show named rejection banner
    window.localStorage.setItem(LAST_GOOD_KEY, '{corrupt');
    rerender(
      <ToastProvider>
        <BackupModal isOpen={false} onClose={() => {}} salonData={defaultSalonData} />
      </ToastProvider>
    );
    rerender(
      <ToastProvider>
        <BackupModal isOpen={true} onClose={() => {}} salonData={defaultSalonData} />
      </ToastProvider>
    );
    expect(screen.getByText(/QUARANTINE_CORRUPT/i)).toBeTruthy();
  });

  it('T-106: BackupModal gates JSON import behind confirm and offers 10s Undo toast restoring previous state', async () => {
    window.localStorage.clear();
    const onRestore = vi.fn();
    const { container } = render(
      <ToastProvider>
        <BackupModal
          isOpen={true}
          onClose={() => {}}
          salonData={defaultSalonData}
          onRestoreData={onRestore}
        />
      </ToastProvider>
    );

    const payload = JSON.stringify({
      ...defaultSalonData,
      salonInfo: defaultSalonData.salonInfo,
      services: [defaultSalonData.services[0], defaultSalonData.services[1]],
      sales: [],
    });
    const file = new File([payload], 'salon-backup.json', { type: 'application/json' });
    const fileInput = container.querySelector('input[type="file"]');
    fireEvent.change(fileInput, { target: { files: [file] } });

    const confirmBtn = await screen.findByRole('button', { name: /Restore Backup/i });
    fireEvent.click(confirmBtn);
    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(onRestore.mock.calls[0][0].services.length).toBe(2);

    const undoBtn = await screen.findByRole('button', { name: /^Undo$/i });
    fireEvent.click(undoBtn);
    expect(onRestore).toHaveBeenCalledTimes(2);
    expect(onRestore.mock.calls[1][0].services.length).toBe(74);
  });

  it('T-402 & T-111: SettingsModal shows dead-letter outbox warning and honest whole-rupee rounding label', async () => {
    window.localStorage.clear();
    enqueueOp(window.localStorage, {
      opId: 'dead-1',
      table: 'user_sales',
      row: { id: 'b1' },
      userId: 'u1',
    });
    let t = 10000;
    for (let i = 0; i < OUTBOX_MAX_RETRIES; i++) {
      await drainOutbox(window.localStorage, async () => { throw new Error('timeout'); }, { now: t });
      t += 60000;
    }

    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        salonData={defaultSalonData}
        onSaveSettings={() => {}}
      />
    );
    expect(screen.getByText(/1 offline sync change parked after max retries/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Dismiss$/i }));
    expect(loadOutbox(window.localStorage).length).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: /Pricing & Tax/i }));
    expect(screen.getByText(/Whole rupees \(no paise\)/i)).toBeTruthy();
  });

  it('T-111: MoneyDestination caps shelf stock input at 1,000,000 with visible warning toast', () => {
    const onUpdateProductStock = vi.fn();
    const analytics = calculateSalonAnalytics(defaultSalonData);
    render(
      <ToastProvider>
        <MoneyDestination
          salonData={defaultSalonData}
          analytics={analytics}
          initialSubTab="stock"
          onUpdateProductStock={onUpdateProductStock}
        />
      </ToastProvider>
    );
    const firstProduct = defaultSalonData.products[0];
    const stockInput = screen.getByLabelText(new RegExp(`Shelf stock for ${firstProduct.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
    fireEvent.change(stockInput, { target: { value: '99999999' } });
    expect(onUpdateProductStock).toHaveBeenCalledWith(firstProduct.id, { stockQty: 1000000 });
    expect(screen.getByText(/Shelf stock capped at 10,00,000/i)).toBeTruthy();
  });

  it('T-207: Shared printTemplate escapes titles and confettiPalette exposes v2 indigo/semantic colors', () => {
    const html = buildPrintDocumentHtml({
      title: '<script>alert(1)</script>',
      bodyHtml: '<p>Receipt</p>',
      compact: true,
    });
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(confettiPalette()).toEqual(['#5e6ad2', '#4cb782', '#f7f8f8']);
  });
});

describe('Founder Audit fixes — Attendance blocking, Payout settlement, Loyalty toggle, Client CRM conflict, Currency Break-even, Team Splits', () => {
  it('Issue #1: blocks billing when stylist is marked Leave or Absent today', () => {
    const today = todayKey();
    const firstSt = defaultSalonData.staff[0];
    const allLeaveSalon = {
      ...defaultSalonData,
      attendance: defaultSalonData.staff.map((st) => ({
        id: `att-${st.id}`,
        staffId: st.id,
        dateISO: today,
        status: st.id === firstSt.id ? 'leave' : 'absent',
      })),
    };
    const onCreateSale = vi.fn();
    const analytics = calculateSalonAnalytics(allLeaveSalon);
    render(
      <ToastProvider>
        <TodayDestination
          salonData={allLeaveSalon}
          analytics={analytics}
          onCreateSale={onCreateSale}
        />
      </ToastProvider>
    );
    expect(screen.getByText(/All staff are marked Leave or Absent today/i)).toBeTruthy();
    const opt = screen.getByRole('option', { name: new RegExp(`${firstSt.name}.*On Leave`, 'i') });
    expect(opt.disabled).toBe(true);

    const firstSvc = defaultSalonData.services[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(firstSvc.name, 'i') }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Bill/i }));
    expect(onCreateSale).not.toHaveBeenCalled();
  });

  it('Issue #2: TeamDestination records Partial -> Paid payroll settlement and supports Undo', () => {
    const onSavePayout = vi.fn();
    const onDeletePayout = vi.fn();
    const today = todayKey();
    const monthStr = today.slice(0, 7);
    const st0 = defaultSalonData.staff[0];
    const teamSalon = {
      ...defaultSalonData,
      attendance: [{ id: 'a1', staffId: st0.id, dateISO: today, status: 'present' }],
      payouts: [],
    };
    const { rerender } = render(
      <ToastProvider>
        <TeamDestination
          salonData={teamSalon}
          initialSubTab="payroll"
          onSavePayout={onSavePayout}
          onDeletePayout={onDeletePayout}
        />
      </ToastProvider>
    );
    const markBtns = screen.getAllByRole('button', { name: /Mark Paid/i });
    expect(markBtns.length).toBeGreaterThan(0);
    fireEvent.click(markBtns[0]);
    const amtInput = screen.getByLabelText(/Amount to pay/i);
    fireEvent.change(amtInput, { target: { value: '500' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Payment/i }));
    expect(onSavePayout).toHaveBeenCalledTimes(1);
    expect(onSavePayout.mock.calls[0][0].amount).toBe(500);
    expect(onSavePayout.mock.calls[0][0].staffId).toBe(st0.id);

    // Rerender with recorded payout equal to earned amount -> Unpaid becomes Paid
    const fullEarned = Math.round((st0.monthlyBaseSalary / (defaultSalonData.capacity.workingDaysPerMonth || 26)));
    rerender(
      <ToastProvider>
        <TeamDestination
          salonData={{
            ...teamSalon,
            payouts: [{ id: 'pay-1', staffId: st0.id, staffName: st0.name, monthKey: monthStr, amount: fullEarned, paymentMode: 'UPI', localDate: today }],
          }}
          initialSubTab="payroll"
          onSavePayout={onSavePayout}
          onDeletePayout={onDeletePayout}
        />
      </ToastProvider>
    );
    expect(screen.getAllByText(/^Paid$/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: /1 paid/i })).toBeTruthy();
  });

  it('Issue #3: SettingsModal and ClientsDestination Loyalty tab toggle On/Off and configure point rupee value', () => {
    const onSaveSettings = vi.fn();
    render(
      <ToastProvider>
        <ClientsDestination
          salonData={defaultSalonData}
          initialSubTab="loyalty"
          onSaveSettings={onSaveSettings}
        />
      </ToastProvider>
    );
    const toggle = screen.getByRole('switch', { name: /Enable Loyalty Points Program/i });
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(toggle);
    expect(onSaveSettings).toHaveBeenCalledWith(
      expect.objectContaining({ salonInfo: expect.objectContaining({ loyaltyEnabled: false }) })
    );

    const onSettingsSave = vi.fn();
    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        salonData={defaultSalonData}
        onSaveSettings={onSettingsSave}
      />
    );
    // Loyalty must appear ONLY inside its single dedicated Loyalty tab in Studio Settings
    const settingsDialog = screen.getByRole('dialog');
    fireEvent.click(within(settingsDialog).getByRole('button', { name: /^Pricing & Tax$/i }));
    expect(within(settingsDialog).queryByRole('switch', { name: /Toggle Loyalty points/i })).toBeNull();
    fireEvent.click(within(settingsDialog).getByRole('button', { name: /^Chairs & Hours$/i }));
    expect(within(settingsDialog).queryByRole('switch', { name: /Toggle Loyalty points/i })).toBeNull();

    fireEvent.click(within(settingsDialog).getByRole('button', { name: /^Loyalty$/i }));
    const valInput = screen.getByLabelText(/Value per 1 point/i);
    expect(valInput.getAttribute('step')).toBe('any');
    fireEvent.change(valInput, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Settings/i }));
    expect(onSettingsSave).toHaveBeenCalledWith(
      expect.objectContaining({ salonInfo: expect.objectContaining({ loyaltyRupeePerPoint: 2, loyaltyEnabled: true }) })
    );
  });

  it('Issue #4: POS shows existing clients and detects Phone-Name conflicts before billing', () => {
    const onCreateSale = vi.fn(() => 'INV-0201');
    const crmSalon = {
      ...defaultSalonData,
      clients: [{ id: 'cli-priya', name: 'Priya Sharma', phone: '9876543210', visits: 6, totalSpend: 8000, points: 50 }],
    };
    const analytics = calculateSalonAnalytics(crmSalon);
    render(
      <ToastProvider>
        <TodayDestination
          salonData={crmSalon}
          analytics={analytics}
          onCreateSale={onCreateSale}
        />
      </ToastProvider>
    );
    const firstSvc = defaultSalonData.services[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(firstSvc.name, 'i') }));

    const nameInput = screen.getByLabelText(/Client name/i);
    const phoneInput = screen.getByLabelText(/Phone \(optional\)/i);
    fireEvent.change(nameInput, { target: { value: 'Ananya' } });
    fireEvent.change(phoneInput, { target: { value: '+91 98765 43210' } });

    expect(screen.getByText(/Phone number belongs to "Priya Sharma"/i)).toBeTruthy();
    // Blocked until operator chooses how to resolve conflict
    fireEvent.click(screen.getByRole('button', { name: /Complete Bill/i }));
    expect(onCreateSale).not.toHaveBeenCalled();

    // Choose "Bill as separate person" -> allowed with resolution flag
    fireEvent.click(screen.getByRole('button', { name: /Bill as separate person/i }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Bill/i }));
    expect(onCreateSale).toHaveBeenCalledTimes(1);
    expect(onCreateSale.mock.calls[0][0].clientResolution).toBe('separate');
  });

  it('Issue #5 & #6: Displays Daily Break-Even in Currency (₹) and attaches Team Split staffSplits to bill', () => {
    const analytics = calculateSalonAnalytics(defaultSalonData);
    const onCreateSale = vi.fn(() => 'INV-0202');
    render(
      <ToastProvider>
        <TodayDestination
          salonData={defaultSalonData}
          analytics={analytics}
          onCreateSale={onCreateSale}
        />
      </ToastProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /^Collected today/ }));
    expect(screen.getByText(/^Daily break-even$/i)).toBeTruthy();
    expect(screen.queryByText(/Daily break-even pace:.*clients/i)).toBeNull();
    expect(screen.getByRole('progressbar', { name: 'Daily break-even progress' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close totals' }));

    const firstSvc = defaultSalonData.services[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(firstSvc.name, 'i') }));
    // Team Split is active when blended is selected; uncheck 3rd & 4th stylists so first 2 split 50/50
    const s2 = defaultSalonData.staff[2];
    const s3 = defaultSalonData.staff[3];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(s2.name, 'i') }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(s3.name, 'i') }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Bill/i }));
    expect(onCreateSale).toHaveBeenCalledTimes(1);
    const saved = onCreateSale.mock.calls[0][0];
    expect(Array.isArray(saved.staffSplits)).toBe(true);
    expect(saved.staffSplits.length).toBe(2);
    expect(saved.staffSplits.reduce((a, b) => a + b.sharePercent, 0)).toBeCloseTo(100, 0);
  });

  it('Allows commission-only stylist (₹0 monthly base salary + commission %) in AddEditStaffModal', () => {
    const onSave = vi.fn();
    render(
      <AddEditStaffModal
        isOpen={true}
        onClose={() => {}}
        onSave={onSave}
        capacity={defaultSalonData.capacity}
      />
    );
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Commission Stylist' } });
    fireEvent.change(screen.getByLabelText(/Monthly base salary/i), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/Service commission \(%\)/i), { target: { value: '45' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Stylist/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].monthlyBaseSalary).toBe(0);
    expect(onSave.mock.calls[0][0].commissionPercent).toBe(45);
  });

  it('Session 18b Fixes: Single Break-Even target (no 4 buttons), Navbar shortcut fits cleanly, Profit Planner lives inside Money & Stock', () => {
    const analytics = calculateSalonAnalytics(defaultSalonData);
    render(
      <ToastProvider>
        <TodayDestination salonData={defaultSalonData} analytics={analytics} />
        <MenuDestination salonData={defaultSalonData} analytics={analytics} initialSubTab="tools" />
        <MoneyDestination salonData={defaultSalonData} analytics={analytics} initialSubTab="planner" />
        <Navbar salonName="Sample Salon" isLight={false} onToggleTheme={() => {}} />
      </ToastProvider>
    );

    // 1. No 4 break-even scenario buttons on Today hero bar
    expect(screen.queryByRole('button', { name: /Salon Mix/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Menu Average/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Everyday Cuts/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Chemical & Treatments/i })).toBeNull();

    // 2. Profit Planner lives inside MoneyDestination, NOT MenuDestination
    expect(screen.getByText(/Monthly profit goal planner/i)).toBeTruthy();
    expect(resolveRoute('planner')).toEqual({ destination: 'money', subTab: 'planner' });

    // 3. Navbar Studio dropdown Keyboard Shortcuts subtitle is short & single-line
    fireEvent.click(screen.getByRole('button', { name: /^Studio$/i }));
    const menu = screen.getByRole('menu', { name: /Studio settings and tools/i });
    expect(within(menu).getByText('Keys 1–5, search & theme')).toBeTruthy();
  });

  it('Preserves existing shelf stockQty and reorderLevel when editing product packCost in AddEditProductModal', () => {
    const onSave = vi.fn();
    render(
      <AddEditProductModal
        isOpen={true}
        onClose={() => {}}
        onSave={onSave}
        productToEdit={{
          id: 'prod-stock-1',
          name: 'Argan Serum',
          brand: 'Loreal',
          category: 'Hair Care',
          packSize: 100,
          unit: 'ml',
          packCost: 800,
          wastagePercent: 5,
          stockQty: 24,
          reorderLevel: 5,
        }}
      />
    );
    fireEvent.change(screen.getByLabelText(/Wholesale cost/i), { target: { value: '950' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Product/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0].packCost).toBe(950);
    expect(onSave.mock.calls[0][0].stockQty).toBe(24);
    expect(onSave.mock.calls[0][0].reorderLevel).toBe(5);
  });

  it('Updates Today Salon Pulse keep-rate live from today service bills instead of freezing at 75%', () => {
    const analytics = calculateSalonAnalytics(defaultSalonData);
    const todayDate = new Date();
    const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;

    const { rerender } = render(
      <ToastProvider>
        <TodayDestination
          salonData={defaultSalonData}
          analytics={analytics}
        />
      </ToastProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /^Collected today/ }));
    expect(screen.getByText(/menu mix kept after products & commission/i)).toBeTruthy();

    const withTodayLowMarginBill = {
      ...defaultSalonData,
      sales: [
        {
          id: 'sale-pulse-1',
          billNo: 'INV-9001',
          kind: 'service',
          localDate: todayStr,
          dateISO: todayDate.toISOString(),
          total: 1000,
          subtotal: 1000,
          productCost: 250,
          commissionAmount: 200,
          profit: 400,
          paymentMode: 'UPI',
        },
      ],
    };
    rerender(
      <ToastProvider>
        <TodayDestination
          salonData={withTodayLowMarginBill}
          analytics={analytics}
        />
      </ToastProvider>
    );
    expect(screen.getByText(/55% kept today after products & commission/i)).toBeTruthy();
  });
});

describe('Workspace interactions', () => {
  it('requires fresh loss confirmation after editing a bill, even if the quantity is restored', () => {
    const sale = vi.fn();
    const service = { ...defaultSalonData.services[0], currentMenuPrice: 1 };
    const data = { ...defaultSalonData, services: [service] };
    render(<ToastProvider><TodayDestination salonData={data}
      analytics={calculateSalonAnalytics(data)} onCreateSale={sale} /></ToastProvider>);
    const click = name => fireEvent.click(screen.getByRole('button', { name }));
    click(new RegExp(service.name, 'i'));
    click(/Complete Bill/);
    expect(screen.getByRole('button', { name: /Loss or zero total/ })).toBeTruthy();
    click('Increase quantity');
    expect(screen.queryByRole('button', { name: /Loss or zero total/ })).toBeNull();
    click('Decrease quantity');
    click(/Complete Bill/);
    expect(sale).not.toHaveBeenCalled();
    click(/Loss or zero total/);
    expect(sale).toHaveBeenCalledTimes(1);
  });

  it('keeps all services reachable in card view and recovers from an empty search', () => {
    render(<ToastProvider><MenuDestination salonData={defaultSalonData}
      analytics={calculateSalonAnalytics(defaultSalonData)} /></ToastProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Card view' }));
    expect(screen.getByText('Showing 25 of 74 services')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }));
    expect(screen.getByText('Showing 50 of 74 services')).toBeTruthy();
    const search = screen.getByLabelText('Search services');
    fireEvent.change(search, { target: { value: 'no-such-service' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(search.value).toBe('');
    expect(screen.getByText('Showing 25 of 74 services')).toBeTruthy();
  });

  it('supports keyboard navigation between sections and keeps focus on the active tab', () => {
    const data = createSampleSalon();
    render(<ToastProvider><MoneyDestination salonData={data}
      analytics={calculateSalonAnalytics(data)} /></ToastProvider>);
    const tabs = screen.getAllByRole('tab');
    for (const [key, target] of [['ArrowLeft', 3], ['ArrowRight', 0], ['End', 3], ['Home', 0]]) {
      fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key });
      expect(document.activeElement).toBe(tabs[target]);
      expect(screen.getByRole('tab', { selected: true })).toBe(tabs[target]);
      expect(tabs.filter(tab => tab.tabIndex === 0)).toEqual([tabs[target]]);
    }
  });

  it('requires a fresh quantity and cost for each delivery and preserves stock when an input is cleared', () => {
    const data = createSampleSalon();
    const save = vi.fn();
    const update = vi.fn();
    const { container } = render(<ToastProvider><MoneyDestination salonData={data}
      analytics={calculateSalonAnalytics(data)} initialSubTab="stock"
      onSavePurchase={save} onUpdateProductStock={update} /></ToastProvider>);
    const order = container.querySelector('.stock-order');
    order.open = true;
    const qty = within(order).getByLabelText(/Quantity \(/);
    const cost = within(order).getByLabelText(/Total invoice cost/);
    const submit = within(order).getByRole('button', { name: 'Save Order' });
    expect(submit.disabled).toBe(true);
    fireEvent.change(qty, { target: { value: '20' } });
    expect(submit.disabled).toBe(true);
    fireEvent.change(cost, { target: { value: '100' } });
    fireEvent.click(submit);
    expect(save).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ qty: 20, unitCost: 5, totalCost: 100 }));
    expect([qty.value, cost.value, submit.disabled]).toEqual(['', '', true]);
    fireEvent.click(screen.getByRole('button', { name: /Low stock \(/ }));
    const shelf = screen.getByLabelText(/Shelf stock for/);
    const initial = shelf.value;
    fireEvent.focus(shelf);
    fireEvent.change(shelf, { target: { value: '' } });
    expect(shelf.value).toBe('');
    fireEvent.blur(shelf);
    expect(update).not.toHaveBeenCalled();
    expect(shelf.value).toBe(initial);
  });
});

describe('Checkout and service controls', () => {
  it('keeps excluded stylists out of an even split and warns only for an unassigned line', () => {
    const data = createSampleSalon();
    const save = vi.fn(() => 'SAMPLE-01');
    render(<ToastProvider><TodayDestination salonData={data}
      analytics={calculateSalonAnalytics(data)} onCreateSale={save} /></ToastProvider>);
    const split = screen.getByRole('group', { name: 'Stylists sharing commission' });
    const people = within(split).getAllByRole('button');
    expect(people).toHaveLength(4);
    fireEvent.click(people[2]);
    fireEvent.click(people[3]);
    fireEvent.change(within(split).getAllByRole('spinbutton')[0], { target: { value: '70' } });
    expect(screen.getByText(/Shares total 120%/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Split evenly' }));
    expect(within(split).getAllByRole('spinbutton').map(input => input.value)).toEqual(['50', '50']);
    fireEvent.click(people[0]);
    fireEvent.click(people[1]);
    expect(screen.queryByText(/Select a stylist or assign/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Haircut & finish .*min/i }));
    const complete = screen.getByRole('button', { name: /Complete Bill/ });
    expect(complete.disabled).toBe(true);
    expect(screen.getByText(/Select a stylist or assign/)).toBeTruthy();
    fireEvent.click(people[0]);
    fireEvent.click(people[1]);
    fireEvent.click(complete);
    expect(save.mock.calls[0][0].staffSplits.map(s => s.staffId)).toEqual(data.staff.slice(0, 2).map(s => s.id));
  });

  it('lets the owner change a preselected hair service without snapping back', () => {
    const data = createSampleSalon();
    render(<ToastProvider><HairLengthMatrixModal isOpen salonData={data} service={data.services[0]} /></ToastProvider>);
    const picker = screen.getByLabelText('Select hair service');
    const next = picker.options[1].value;
    fireEvent.change(picker, { target: { value: next } });
    expect(picker.value).toBe(next);
  });
});

describe('Daily receipts and payroll', () => {
  it('keeps earlier receipts, pending balances and prepaid sales separate from service profit', () => {
    const today = todayKey();
    const salon = newSalon('Test studio');
    salon.sales = [
      { id: 'past', kind: 'service', localDate: '2020-01-01', paymentReceivedDate: today,
        total: 800, giftAmount: 300, paymentMode: 'Cash', profit: 60 },
      { id: 'owed', kind: 'service', localDate: today, total: 700, paymentMode: 'Pending', profit: 120 },
      { id: 'plan', kind: 'package-sale', localDate: today, total: 200, paymentMode: 'UPI', profit: 200 },
      { id: 'void', voided: true, localDate: today, total: 900, paymentMode: 'Card' },
    ];
    render(<ToastProvider><TodayDestination salonData={salon} analytics={calculateSalonAnalytics(salon)} /></ToastProvider>);
    const toggle = screen.getByRole('button', { name: /Collected today/ });
    expect(toggle.textContent).toContain('₹700');
    fireEvent.click(toggle);
    const totals = within(screen.getByRole('region', { name: 'Today’s totals' }));
    expect(totals.getByText('Cash').parentElement.textContent).toContain('₹500');
    expect(totals.getByText('UPI').parentElement.textContent).toContain('₹200');
    expect(totals.queryByText('Card')).toBeNull();
    expect(totals.getByText('Still unpaid').parentElement.textContent).toContain('₹700');
    expect(totals.getByText('Total billed').parentElement.textContent).toContain('₹900');
    expect(totals.getByText('Service profit').parentElement.textContent).toContain('₹120');
    expect(totals.getByText(/earlier bills/)).toBeTruthy();
    expect(totals.getByText(/Add a service to estimate/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Collected today' }), { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Today’s totals' })).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('fills only unmarked attendance and opens payroll for the selected month', () => {
    const onMarkAttendance = vi.fn();
    const dateISO = '2026-01-10';
    const salon = { ...defaultSalonData, attendance: ['leave', 'half', 'absent'].map((status, i) =>
      ({ staffId: defaultSalonData.staff[i].id, dateISO, status })) };
    render(<ToastProvider><TeamDestination salonData={salon} initialSubTab="attendance"
      onMarkAttendance={onMarkAttendance} /></ToastProvider>);
    fireEvent.change(screen.getByLabelText('Attendance date'), { target: { value: dateISO } });
    fireEvent.click(screen.getByRole('button', { name: 'Mark remaining present' }));
    expect(onMarkAttendance).toHaveBeenCalledWith([{ staffId: salon.staff[3].id, dateISO, status: 'present' }]);
    fireEvent.click(screen.getByRole('tab', { name: 'Payroll' }));
    expect(screen.getByLabelText('Payroll month').value).toBe('2026-01');
    expect(screen.getByText('0.5 / 26')).toBeTruthy();
  });

  it('shows the screenshot totals and blocks a stale payment if the balance changes', () => {
    const salon = createSampleSalon(new Date(2026, 11, 13, 12));
    const onSavePayout = vi.fn();
    const panel = data => <ToastProvider><TeamDestination salonData={data} initialSubTab="payroll"
      onSavePayout={onSavePayout} /></ToastProvider>;
    const { rerender } = render(panel(salon));
    fireEvent.change(screen.getByLabelText('Payroll month'), { target: { value: '2026-12' } });
    expect(screen.getByText('₹57,927')).toBeTruthy();
    expect(screen.getByText('₹57,277')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mark paid for Asha Rao' }));
    const amount = screen.getByLabelText(/Amount to pay/);
    expect(amount.value).toBe('20474');
    fireEvent.change(amount, { target: { value: '21000' } });
    expect(screen.getByText(/Includes an advance/).textContent).toContain('₹526');
    rerender(panel({ ...salon, payouts: [{ ...salon.payouts[0], amount: 1000 }] }));
    expect(screen.getByRole('alert').textContent).toContain('Payroll changed');
    const confirm = screen.getByRole('button', { name: 'Confirm Payment' });
    expect(confirm.disabled).toBe(true);
    fireEvent.submit(amount.closest('form'));
    expect(onSavePayout).not.toHaveBeenCalled();
  });
});
