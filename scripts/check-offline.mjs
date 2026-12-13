import { defaultSalonData } from '../src/data/defaultSalonData.js';
// Real HTTP server and browser cache. No request interception or external API.
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { STORAGE_KEY } from '../src/utils/storage.js';

const { chromium } = createRequire(resolve(process.argv[2] || '.', 'package.json'))('playwright');
const dist = resolve('dist');
// Simulate consecutive deployments on one origin, with actual browser workers.
const original = (await readFile(resolve(dist, 'index.html'), 'utf8'))
  .match(/name="salon-build" content="([a-f0-9]{24})"/)?.[1];
assert.ok(original, 'Missing offline build marker');
let release = original;
let incomplete = false;
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const file = resolve(dist, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(dist + sep)) return res.writeHead(403).end();
  try {
    let bytes = await readFile(file);
    if (url.pathname === '/sw.js' || (url.pathname === '/index.html' && !incomplete) || url.pathname === '/') {
      bytes = Buffer.from(bytes.toString().replace(original, release));
    }
    res.writeHead(200, { 'Content-Type': mime[extname(file)], 'Content-Encoding': 'gzip', 'Cache-Control': 'no-store' }).end(gzipSync(bytes));
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ channel: process.env.SALON_BROWSER || 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 760 }, isMobile: true, hasTouch: true });
  context.setDefaultTimeout(9000);
  const errors = [];
  context.on('weberror', event => errors.push(event.error().message));
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 400, downloadThroughput: 500000 / 8, uploadThroughput: 250000 / 8,
  });
  // Exercise a returning salon with the original catalogue, even on a cold boot.
  await page.addInitScript(([key, salon]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(salon));
  }, [STORAGE_KEY, defaultSalonData]);
  const start = Date.now();
  await page.goto(origin, { waitUntil: 'commit' });
  const service = page.getByRole('button', { name: /^Hair Cut .*min/i }).first();
  await service.click({ timeout: 35000 });
  console.log('First service selected under CPU x4 and 500 kbps in ' + (Date.now() - start) + ' ms');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const ready = await page.evaluate(async () => Promise.race([
    navigator.serviceWorker.ready.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 9000)),
  ]));
  assert.ok(ready, 'App has no offline installation after an online visit');
  await page.close();
  // No HTTP cache, no network and no tab left alive. Even lazy destinations
  // never opened during the online visit must work.
  await context.setOffline(true);
  const cold = await context.newPage();
  await cold.goto(origin);
  await cold.getByRole('button', { name: /^Hair Cut .*min/i }).first().click();
  await cold.getByRole('textbox', { name: 'Client name', exact: true }).fill('Offline test');
  await cold.getByRole('button', { name: /Complete Bill/i }).click();
  await cold.getByText(/^Saved INV-/).first().waitFor();
  const bill = await cold.evaluate(k => JSON.parse(localStorage.getItem(k)).sales[0], STORAGE_KEY);
  await cold.reload();
  await cold.getByRole('tab', { name: 'Reports' }).click();
  await cold.getByText(bill.billNo, { exact: true }).first().waitFor();
  const nav = cold.getByRole('navigation', { name: 'Mobile navigation' });
  for (const [tab, heading] of [['Menu','Menu & Pricing'],['Money','Money & Stock'],['Clients','Clients'],['Team','Team & Pay']]) {
    await nav.getByRole('button', { name: new RegExp(tab) }).click();
    await cold.getByRole('heading', { level: 1, name: new RegExp(heading) }).first().waitFor();
    assert.equal(await cold.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  }
  const cached = await cold.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find(key => key.startsWith('salon-app-')));
    return (await cache.keys()).map(r => r.url);
  });
  assert.ok(cached.length > 6);
  for (const ref of cached) {
    const url = new URL(ref);
    assert.equal(url.origin, origin);
    assert.equal(url.search, '');
    assert.match(url.pathname, /^\/(index\.html|theme-init\.js|icon\.svg|manifest\.webmanifest|assets\/[\w.-]+\.(js|css|woff2))$/);
  }
  assert.deepEqual(errors, []);
  console.log('PASS: cold offline open, new sale, reload, Reports, all five mobile destinations and static-only cache.');

  await nav.getByRole('button', { name: /Today/ }).click();
  await cold.getByRole('button', { name: /^Hair Cut .*min/i }).first().click();
  const client = cold.getByRole('textbox', { name: 'Client name', exact: true });
  await client.fill('Unfinished bill');
  const records = p => p.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
  const before = await records(cold);
  const version = p => p.locator('meta[name=salon-build]').getAttribute('content');
  // A deploy in progress can return HTML for a different build.
  incomplete = true;
  release = 'b'.repeat(24);
  await cold.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    window.installResult = new Promise(resolve => {
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker.addEventListener('statechange', () => {
          if (['installed', 'redundant'].includes(worker.state)) resolve(worker.state);
        });
      }, { once: true });
    });
  });
  await context.setOffline(false);
  const failed = await cold.evaluate(() => Promise.race([
    window.installResult, new Promise(resolve => setTimeout(() => resolve('timeout'), 9000)),
  ]));
  assert.equal(failed, 'redundant', 'Do not activate an incomplete deployment');
  assert.equal(await version(cold), original);
  assert.equal(await client.inputValue(), 'Unfinished bill');
  console.log('PASS: mixed deployment rejected, current checkout still usable.');

  incomplete = false;
  release = 'c'.repeat(24);
  const fresh = await context.newPage();
  await fresh.goto(origin);
  await fresh.locator(`meta[name=salon-build][content="${release}"]`).waitFor({ state: 'attached' });
  await fresh.getByRole('heading', { name: 'New Bill' }).waitFor();
  assert.ok(await records(fresh) === before, 'Updating a fresh tab changed stored data');
  await cold.getByRole('button', { name: 'Refresh app' }).click();
  await cold.getByRole('button', { name: 'Keep working' }).click();
  assert.equal(await version(cold), original);
  assert.equal(await client.inputValue(), 'Unfinished bill');
  await cold.getByRole('button', { name: /Complete Bill/i }).click();
  await cold.getByText(/^Saved INV-/).first().waitFor();
  const checkout = JSON.parse(await records(cold));
  assert.equal(checkout.sales.length, JSON.parse(before).sales.length + 1);
  // Cross-tab merges can change activity order. Check all entries, then
  // isolate the refresh itself and require byte-identical storage.
  await fresh.close();
  const saved = await records(cold);
  const byId = (a, b) => a.id.localeCompare(b.id);
  const merged = JSON.parse(saved);
  merged.activityLog.sort(byId);
  checkout.activityLog.sort(byId);
  assert.deepEqual(merged, checkout);
  await context.setOffline(true);
  await cold.getByRole('button', { name: 'Refresh app' }).click();
  await cold.getByRole('button', { name: 'Refresh now' }).click();
  await cold.locator(`meta[name=salon-build][content="${release}"]`).waitFor({ state: 'attached' });
  await cold.getByRole('heading', { name: 'New Bill' }).waitFor();
  assert.ok(await records(cold) === saved, 'Offline refresh changed stored data');
  assert.deepEqual(errors, []);
  console.log('PASS: fresh tab updated, busy tab kept its bill, offline refresh kept saved records.');
} finally {
  await browser.close();
  server.close();
}
