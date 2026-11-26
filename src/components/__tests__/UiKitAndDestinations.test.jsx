// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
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

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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
    expect(screen.getByRole('heading', { level: 1, name: /Today's salon pulse/i })).toBeTruthy();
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

  it('displays non-zero stylist cost per chair minute on Team cards', () => {
    render(
      <ToastProvider>
        <TeamDestination salonData={defaultSalonData} />
      </ToastProvider>
    );
    const rateCells = screen.getAllByText(/Cost per chair min/i);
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
    expect(screen.getByText('Recognized service profit')).toBeTruthy();
    expect(screen.getByText(/Deposits count toward cash drawer only/i)).toBeTruthy();
    expect(screen.getAllByText(/prepaid liability/i).length).toBeGreaterThanOrEqual(1);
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

  it('passes silentToast when selling a membership in ClientsDestination so only one toast shows', () => {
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
    expect(onAssign).toHaveBeenCalledTimes(1);
    expect(onCreateSale).toHaveBeenCalledWith(expect.any(Object), { silentToast: true });
    expect(screen.getByText(/Membership assigned & bill recorded/i)).toBeTruthy();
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
    const waxSvc = defaultSalonData.services.find((s) => /Cream Wax Under Arms/i.test(s.name));
    const expectedTarget = starterPlan.items.find((it) => it.serviceId === waxSvc?.id)?.targetPrice;
    expect(expectedTarget).toBeGreaterThan(waxSvc.currentMenuPrice);

    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Menu/i })[0]);
    const fixBtn = await screen.findByRole('button', { name: /Review & Fix All \(45\)/i });

    const searchInput = screen.getByLabelText('Search services');
    fireEvent.change(searchInput, { target: { value: 'Cream Wax Under Arms' } });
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
