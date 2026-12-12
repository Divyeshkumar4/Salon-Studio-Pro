// Run a dedicated loopback build from a temporary directory. The real browser
// SDK reads a synthetic session and sends requests only to this test fixture.
// Arguments: Playwright directory, temp build with VITE_SUPABASE_URL set to
// http://127.0.0.1:4318 and VITE_SUPABASE_ANON_KEY set to local-invoice-fixture.
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
import { STORAGE_KEY } from '../src/utils/storage.js';
import { defaultSalonData } from '../src/data/defaultSalonData.js';

const { chromium } = createRequire(resolve(process.argv[2] || '.', 'package.json'))('playwright');
const root = resolve(process.argv[3]);
const origin = 'http://127.0.0.1:4318';
const salonId = '00000000-0000-0000-0000-000000000123';
const user = { id: '00000000-0000-0000-0000-000000000321', email: 'qa@example.invalid',
  app_metadata: { billing_salon_id: salonId }, role: 'authenticated', aud: 'authenticated' };
const session = { access_token: 'local-fixture', refresh_token: 'local-fixture', token_type: 'bearer',
  expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user };
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let record = { salon_data: defaultSalonData, user_mode: 'pro', updated_at: new Date().toISOString() };
const attempts = [];
const errors = [];
let offline = false;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 840 }, hasTouch: true });
  context.setDefaultTimeout(10000);
  await context.addInitScript(s => localStorage.setItem('sb-127-auth-token', JSON.stringify(s)), session);
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith('/rest/v1/')) {
      if (offline) return route.abort();
      if (url.pathname.endsWith('/user_salons')) {
        if (request.method() === 'GET') return route.fulfill({ json: [record] });
        record = request.postDataJSON();
        const ack = { updated_at: record.updated_at };
        return route.fulfill({ json: request.headers().accept.includes('object') ? ack : [ack] });
      }
      if (url.pathname.endsWith('/allocate_salon_bill_no')) {
        attempts.push(request.postDataJSON());
        // Simulate a lost response after allocation. Replay must use the same sale ID.
        if (attempts.length === 1) return route.fulfill({ status: 400, json: { message: 'fixture interruption' } });
        return route.fulfill({ json: { bill_no: 'INV-0042', seq_num: 42 } });
      }
      errors.push(url.pathname);
      return route.abort();
    }
    if (url.pathname.endsWith('/auth/v1/user')) return route.fulfill({ json: user });
    const file = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root + sep)) return route.abort();
    return route.fulfill({ path: file });
  });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(origin);
  await page.getByRole('button', { name: /^Hair Cut .*min/i }).first().click();
  await page.waitForFunction(() => localStorage.getItem('salonprice_pro_last_cloud_sync'));
  offline = true;
  await context.setOffline(true);
  await page.getByRole('button', { name: /Complete Bill/i }).click();
  await page.getByText(/^Saved OFF-/).first().waitFor();
  const original = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).sales[0], STORAGE_KEY);
  assert.equal(attempts.length, 0);
  assert.equal(original.invoiceSalonId, salonId);
  offline = false;
  await context.setOffline(false);
  await page.getByText('Saved INV-0042').first().waitFor();
  assert.deepEqual(attempts, Array(2).fill({ p_salon_id: salonId, p_client_bill_id: original.id }));
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).sales[0]?.billNo === 'INV-0042', STORAGE_KEY);
  await page.waitForResponse(r => r.url().includes('user_salons') && r.request().method() === 'PATCH' &&
    r.request().postDataJSON().salon_data.sales[0]?.billNo === 'INV-0042');
  assert.equal(record.salon_data.sales.length, 1);
  assert.equal(record.salon_data.sales[0].provisionalBillNo, original.billNo);
  await page.reload();
  await page.getByRole('tab', { name: 'Reports' }).click();
  await page.getByRole('searchbox', { name: /Find a bill/ }).fill(original.billNo);
  await page.getByText('INV-0042', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.deepEqual(errors, []);
  console.log('PASS: Chrome and Supabase SDK, offline receipt, lost reply, same-sale retry, final number, backup, reload and original-reference search.');
} finally {
  await browser.close();
}
