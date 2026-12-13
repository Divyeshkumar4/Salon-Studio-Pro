// Run after npm run build. Pass a directory containing a separate Playwright
// installation as argv[2]. Disposable Chrome profiles, no external requests.
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
import { defaultSalonData } from '../src/data/defaultSalonData.js';
import { STORAGE_KEY } from '../src/utils/storage.js';

const require = createRequire(resolve(process.argv[2] || '.', 'package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const root = resolve('dist');
const origin = 'http://127.0.0.1:4318';
const errors = [];
const gift = { id: 'gift', code: 'QA-GIFT', balance: 50, amount: 50, status: 'active' };
const initial = { ...defaultSalonData, giftCards: [gift], membershipPlans: [
  { id: 'plan', name: 'Club', price: 500, validityDays: 90, discountPercent: 10 },
] };

async function profile(width = 1280) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height: 840 }, hasTouch: width < 500 });
  context.setDefaultTimeout(8000);
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    const file = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    if (url.origin !== origin || !file.startsWith(root + sep)) return route.abort();
    await route.fulfill({ path: file });
  });
  await context.addInitScript(({ key, seed }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed));
    // Make both cashiers operate on stale screens. No event may rescue a lost write.
    window.addEventListener('storage', e => e.stopImmediatePropagation(), true);
    window.BroadcastChannel = undefined;
  }, { key: STORAGE_KEY, seed: initial });
  return context;
}

async function checkoutPage(context, name, useGift = false) {
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin);
  await page.getByRole('button', { name: /^Hair Cut .*min/i }).first().click();
  await page.getByRole('textbox', { name: 'Client name', exact: true }).fill(name);
  if (useGift) {
    await page.getByRole('button', { name: /Add coupon code/i }).click();
    await page.getByLabel('Gift card code').fill(gift.code);
    await page.getByText(/Applied ₹50/).first().waitFor();
  }
  return page;
}

const complete = page => page.getByRole('button', { name: /Complete Bill/i }).click();
const snapshot = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
const saved = page => page.getByText(/^Saved INV-/).first().innerText();

try {
  const a = await profile();
  const b = await profile(390);
  const pages = await Promise.all([checkoutPage(a, 'One'), checkoutPage(a, 'Two'), checkoutPage(b, 'Three')]);
  await Promise.all([a.setOffline(true), b.setOffline(true)]);
  await Promise.all(pages.map(complete));
  const labels = await Promise.all(pages.map(saved));
  assert.equal(new Set(labels).size, 3, 'Each completed sale must receive a different receipt number');
  const receipts = (await snapshot(pages[0])).sales;
  assert.equal(receipts.length, 2, 'Both committed sales must survive even without cross-tab events: ' + labels.join(', '));
  assert.equal(new Set(receipts.map(s => s.id)).size, 2);
  assert.equal(receipts[0].billNo.replace(/0001$/, '0002'), receipts[1].billNo);
  assert.equal(await pages[2].evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  await a.setOffline(false);
  await pages[1].close();
  await pages[0].reload();
  await pages[0].getByRole('tab', { name: 'Reports' }).click();
  for (const sale of receipts) await pages[0].getByText(sale.billNo, { exact: true }).first().waitFor();
  console.log('PASS: offline checkout on two devices and two tabs with no peer events, reload and Reports.', labels);
  await b.close();

  const page = pages[0];
  await page.keyboard.press('Control+k');
  const search = page.getByRole('textbox', { name: /Search destinations/ });
  await search.fill('Backup & Recovery');
  await search.press('Enter');
  const backup = page.getByRole('dialog', { name: 'Backup & recovery', exact: true });
  await backup.locator('input[type=file]').setInputFiles({
    name: 'earlier.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(initial)),
  });
  await page.getByRole('dialog', { name: 'Restore from backup file?' }).getByRole('button', { name: 'Restore Backup' }).click();
  await backup.waitFor({ state: 'hidden' });
  assert.equal((await snapshot(page)).sales.length, 0);
  await page.close();
  const restored = await checkoutPage(a, 'After restore');
  await complete(restored);
  assert.ok((await saved(restored)).includes(receipts[0].billNo.replace(/0001$/, '0003')));
  console.log('PASS: importing an older backup preserves the register counter.');
  await a.close();

  const c = await profile();
  const rivals = await Promise.all([checkoutPage(c, 'Left', true), checkoutPage(c, 'Right', true)]);
  await Promise.all(rivals.map(complete));
  await Promise.all(rivals.map(p => p.getByText(/^(Saved INV-|Check the gift card again)/).first().waitFor()));
  const after = await snapshot(rivals[0]);
  assert.equal(after.sales.length, 1);
  assert.equal(after.giftCards[0].balance, 0);
  assert.equal(after.sales[0].giftAmount, 50);
  console.log('PASS: two tabs tried to redeem one gift card, only one was charged.');
  await c.close();

  const d = await profile();
  const full = await checkoutPage(d, 'Low storage');
  await full.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, value) {
      if (k === key) throw new DOMException('Test storage full', 'QuotaExceededError');
      return original.call(this, k, value);
    };
  }, STORAGE_KEY);
  await complete(full);
  await full.getByText(/Bill was not saved/).first().waitFor();
  await full.getByRole('button', { name: 'Device save failed' }).waitFor();
  assert.equal((await snapshot(full)).sales.length, 0);
  assert.equal(await full.getByText(/^Saved INV-/).count(), 0);
  assert.equal(await full.getByRole('textbox', { name: 'Client name', exact: true }).inputValue(), 'Low storage');
  console.log('PASS: storage failure preserves the cart and never confirms a sale.');
  await d.close();

  const e = await profile();
  const member = await e.newPage();
  member.on('pageerror', error => errors.push(error.message));
  await member.goto(origin);
  const nav = member.getByRole('navigation', { name: 'Primary destinations' });
  await nav.getByRole('button', { name: /Clients/ }).click();
  await member.getByRole('tab', { name: 'Memberships' }).click();
  await member.getByLabel(/Client name/i).first().fill('QA Member');
  await member.getByRole('button', { name: /Activate membership/i }).click();
  await member.getByText(/Membership assigned & bill recorded/).first().waitFor();
  const purchased = await snapshot(member);
  assert.equal(purchased.clientMemberships.length, 1);
  assert.equal(purchased.sales.length, 1);
  assert.equal(purchased.sales[0].linkedPrepaidId, purchased.clientMemberships[0].id);
  await nav.getByRole('button', { name: /Today/ }).click();
  await member.getByRole('tab', { name: 'Reports' }).click();
  await member.getByRole('button', { name: 'Void', exact: true }).click();
  await member.getByRole('button', { name: 'Confirm Void' }).click();
  await member.waitForFunction(key => JSON.parse(localStorage.getItem(key)).sales.length === 0, STORAGE_KEY);
  assert.equal((await snapshot(member)).clientMemberships[0].status, 'void');
  console.log('PASS: paid membership and receipt saved together, and voiding disabled the unused benefit.');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
