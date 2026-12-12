// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { defaultSalonData } from '../../data/defaultSalonData.js';
import { buildBillText, todayKey } from '../../utils/salesAnalytics.js';
import { openPrintDocument } from '../../utils/printTemplate.js';
import { downloadCSV } from '../../utils/opsExtended.js';
import { saveSalonData, STORAGE_KEY } from '../../services/dataAccess.js';
import App from '../../App.jsx';
import { ToastProvider } from '../Toast';
import TodayDestination from '../destinations/TodayDestination';
import MoneyDestination from '../destinations/MoneyDestination';

vi.mock('../../utils/printTemplate.js', () => ({ openPrintDocument: vi.fn() }));
vi.mock('../../utils/opsExtended.js', async (original) => ({ ...(await original()), downloadCSV: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const data = {
  ...defaultSalonData,
  sales: [{
    id: 'sample', kind: 'service', localDate: todayKey(), clientName: 'Sample client',
    total: 1000, taxAmount: 100, giftAmount: 400, packageRedeemed: 200, paymentMode: 'Pending',
    items: [{ serviceId: 'sample-cut', name: 'Cut', qty: 1, price: 1000 }],
  }],
};

it('prints a provisional receipt honestly and finds its final invoice by the old reference', () => {
  const sale = { ...data.sales[0], billNo: 'OFF-ABCD123-0001' };
  const page = row => <ToastProvider><TodayDestination salonData={{ ...data, sales: [row] }} initialSubTab="reports" /></ToastProvider>;
  const view = render(page(sale));
  expect(buildBillText({ sale })).toContain('Invoice number pending');
  expect(buildBillText({ sale })).not.toContain('Tax Invoice');
  fireEvent.click(screen.getByRole('button', { name: 'Print' }));
  expect(openPrintDocument.mock.calls[0][0].bodyHtml).toContain('invoice number pending');
  const finalSale = { ...sale, billNo: 'INV-10000', provisionalBillNo: sale.billNo };
  view.rerender(page(finalSale));
  const search = screen.getByRole('searchbox', { name: /find a bill/i });
  fireEvent.change(search, { target: { value: '00009-missing' } });
  expect(screen.queryByText(finalSale.billNo)).toBeNull();
  fireEvent.change(search, { target: { value: sale.billNo.toLowerCase() } });
  expect(screen.getByText(finalSale.billNo)).toBeTruthy();
  expect(buildBillText({ sale: finalSale })).toContain('Original receipt: ' + sale.billNo);
  fireEvent.click(screen.getByRole('button', { name: 'Print' }));
  const html = openPrintDocument.mock.calls[1][0].bodyHtml;
  expect(html).toContain(finalSale.billNo);
  expect(html).toContain(sale.billNo);
});

it('prints the outstanding split-tender balance and keeps the full bill total visible', () => {
  render(<ToastProvider><TodayDestination salonData={data} initialSubTab="reports" /></ToastProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Print' }));
  const { bodyHtml } = openPrintDocument.mock.calls[0][0];
  expect(bodyHtml).toContain('Balance due: ₹400');
  expect(bodyHtml).toContain('Bill total: ₹1000');
});

it('reconciles Today and the printed P&L on a pending bill with prepaid tenders', () => {
  const { unmount } = render(<ToastProvider><TodayDestination salonData={data} initialSubTab="close" /></ToastProvider>);
  expect(screen.getByText('Collected total').nextElementSibling.textContent).toContain('₹0');
  unmount();
  render(<ToastProvider><MoneyDestination salonData={data} /></ToastProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Print' }));
  const { bodyHtml } = openPrintDocument.mock.calls[0][0];
  expect(bodyHtml).toContain('Service revenue (1 bills)</td><td class="r">₹900');
  expect(bodyHtml).toContain('Total cash collected (0 payments)</td><td class="r">₹0');
});

it('archives the exact confirmed rows only after a successful CSV download', () => {
  const paid = { id: 'old-paid', clientName: 'Paid customer', total: 200, localDate: '2020-01-02', paymentMode: 'Cash' };
  const due = { ...paid, id: 'old-due', clientName: 'Pending customer', paymentMode: 'Pending' };
  const missingDate = { ...paid, id: 'undated', localDate: '' };
  const onArchive = vi.fn();
  render(<ToastProvider><TodayDestination salonData={{ ...data, sales: [paid, due, missingDate] }} initialSubTab="reports" onArchiveOldSales={onArchive} /></ToastProvider>);
  const chooseArchive = () => fireEvent.click(screen.getByRole('button', { name: /Archive 1 older bill/ }));
  const confirm = () => fireEvent.click(screen.getByRole('button', { name: 'Export CSV & Archive' }));
  downloadCSV.mockReturnValueOnce(false).mockReturnValueOnce(true);
  chooseArchive();
  confirm();
  expect(onArchive).not.toHaveBeenCalled();
  chooseArchive();
  confirm();
  expect(onArchive).toHaveBeenCalledWith([paid]);
  expect(downloadCSV.mock.calls[1][1]).toContain('Paid customer');
  expect(downloadCSV.mock.calls[1][1]).not.toContain('Pending customer');
});

it('returns loyalty credits to pending and settles them again only once', async () => {
  localStorage.clear();
  const client = { id: 'qa', name: 'Member', visits: 1, points: 17 };
  const sale = { id: 'purchase', billNo: 'INV-0123', localDate: todayKey(), clientName: 'Member', selectedClientId: 'qa',
    total: 500, paymentMode: 'Cash', loyaltyEarned: 10 };
  saveSalonData({ ...defaultSalonData, clients: [client], sales: [sale] });
  render(<App />);
  fireEvent.click(await screen.findByRole('tab', { name: 'Reports' }));
  const mode = await screen.findByRole('combobox', { name: 'Payment mode' });
  const update = value => {
    fireEvent.change(mode, { target: { value } });
    fireEvent(window, new Event('pagehide'));
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  };
  const unpaid = update('Pending');
  expect(unpaid.clients[0].points).toBe(7);
  expect(unpaid.sales[0]).toMatchObject({ loyaltyEarned: 0, pendingLoyaltyEarned: 10 });
  expect(update('UPI').clients[0].points).toBe(17);
  expect(update('Cash').clients[0].points).toBe(17);
  localStorage.clear();
});

it('collects last month’s pending balance today and keeps the service in last month’s revenue', async () => {
  const billDay = '2021-05-31';
  window.localStorage.clear();
  saveSalonData({ ...data, sales: [{ ...data.sales[0], localDate: billDay }] });
  const { unmount } = render(<App />);
  fireEvent.click(await screen.findByText('Reports', { selector: 'button, button span' }));
  fireEvent.change(await screen.findByRole('combobox', { name: 'Payment mode' }), { target: { value: 'Cash' } });
  fireEvent.click(screen.getByText('Day Close', { selector: 'button, button span' }));
  expect(screen.getByText('Collected total').nextElementSibling.textContent).toBe('₹400');
  expect(screen.getByText('Expected physical cash in drawer').nextElementSibling.textContent).toBe('₹400');
  fireEvent.change(screen.getByLabelText('Close date'), { target: { value: billDay } });
  expect(screen.getByText('Collected total').nextElementSibling.textContent).toBe('₹0');
  const readSaved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
  await waitFor(() => expect(readSaved().sales[0].paymentReceivedDate).toBe(todayKey()));
  const saved = readSaved();
  expect(Date.parse(saved.sales[0].paymentReceivedAt)).toBeGreaterThan(0);
  unmount();
  render(<ToastProvider><MoneyDestination salonData={saved} /></ToastProvider>);
  fireEvent.click(screen.getByRole('button', { name: /^Print$/ }));
  const { bodyHtml } = openPrintDocument.mock.calls[0][0];
  expect(bodyHtml).toContain('Service revenue (0 bills)</td><td class="r">₹0');
  expect(bodyHtml).toContain('Total cash collected (1 payment)</td><td class="r">₹400');
  fireEvent.change(screen.getByLabelText('Select accounting month'), { target: { value: '2021-05' } });
  fireEvent.click(screen.getByRole('button', { name: /^Print$/ }));
  expect(openPrintDocument.mock.calls[1][0].bodyHtml).toContain('Service revenue (1 bills)</td><td class="r">₹900');
  expect(openPrintDocument.mock.calls[1][0].bodyHtml).toContain('Total cash collected (0 payments)</td><td class="r">₹0');
  window.localStorage.clear();
});
