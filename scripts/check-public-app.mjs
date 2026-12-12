// Exercise the README walkthrough with a disposable profile and no remote services.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { mergeWithDefaultSalonData, STORAGE_KEY } from '../src/utils/storage.js';
import { defaultSalonData } from '../src/data/defaultSalonData.js';

const dist = resolve('dist');
const origin = 'https://preview.example.test';
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const headers = Object.fromEntries(config.headers.find(rule => rule.source === '/(.*)').headers
  .map(({ key, value }) => [key, value]));
const browser = await chromium.launch({ channel: process.env.SALON_BROWSER || 'chrome' });

try {
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({
      viewport: { width, height: 820 }, deviceScaleFactor: 2, hasTouch: width < 500,
      serviceWorkers: 'block', reducedMotion: 'reduce',
    });
    const errors = [];
    context.on('weberror', event => errors.push(event.error().message));
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      const file = resolve(dist, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
      if (url.origin !== origin || !file.startsWith(dist + sep)) {
        errors.push('Unexpected request to ' + url.origin);
        return route.abort();
      }
      await route.fulfill({ path: file, headers });
    });
    const page = await context.newPage();
    if (width === 390) {
      await page.addInitScript(({ key, data }) => {
        localStorage.setItem(key, JSON.stringify(data));
        localStorage.setItem('salon_theme', 'light');
      }, { key: STORAGE_KEY, data: { ...defaultSalonData, invoiceSeq: 27 } });
    }
    page.setDefaultTimeout(8000);
    await page.goto(origin);
    const start = page.getByRole('button', { name: 'View pricing', exact: true });
    await start.waitFor();
    assert.match(await page.title(), /^Salon Studio Pro/);
    assert.ok(!(await page.title()).includes(defaultSalonData.salonInfo.name));
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(await fits());
    const stored = () => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
    const before = await stored();
    const practice = page.getByRole('button', { name: 'Practice checkout', exact: true });
    await practice.click();
    const guide = page.getByRole('dialog', { name: /Practice day/ });
    const button = name => guide.getByRole('button', { name, exact: true });
    await guide.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const noOverflow = async () => {
      assert.ok(await fits());
      assert.ok(await guide.evaluate(dialog => [dialog, ...dialog.querySelectorAll('div, section, li')]
        .every(el => el.scrollWidth <= el.clientWidth + 1)), 'Practice content at ' + width + 'px');
    };
    await noOverflow();
    assert.match(await guide.innerText(), /₹1,800/);
    if (width === 1280 && process.argv.includes('--capture')) {
      await page.screenshot({ path: 'docs/practice.png', animations: 'disabled' });
    }
    await button('See how this price works').click();
    assert.match(await guide.innerText(), /₹250\.57/);
    await page.getByLabel('Add 15 minutes of waiting time').check();
    assert.match(await guide.innerText(), /₹26\.75/);
    await page.getByLabel('Sample service').selectOption('srv-11');
    assert.match(await guide.innerText(), /Stylist time · 30 min/);
    assert.match(await guide.innerText(), /Chair overhead · 50 min/);
    await noOverflow();
    await button('Visits').click();
    await page.getByLabel('Practice payment').selectOption('Card');
    await button('Check out Mira').click();
    assert.match(await guide.innerText(), /₹2,300/);
    await button('Check stock').click();
    assert.match(await guide.innerText(), /95 ml/);
    await noOverflow();
    await button('Add 5,000 ml pack').click();
    assert.match(await guide.innerText(), /5,095 ml/);
    await button('Team').click();
    await noOverflow();
    assert.match(await guide.innerText(), /₹50\.00 commission/);
    await button('Restart').click();
    assert.match(await guide.innerText(), /₹1,800/);
    await button('Check out Mira').click();
    await button('Exit practice').click();
    await practice.click();
    await button('Check out Mira').waitFor();
    assert.match(await guide.innerText(), /₹1,800/);
    await page.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    assert.equal(await stored(), before);
    console.log('PASS: temporary checkout, pricing, stock, team and storage isolation at ' + width + 'px');
    await start.click();
    const cut = page.getByRole('button', { name: 'Hair Cut', exact: true });
    const search = page.getByRole('textbox', { name: 'Search services' });
    await search.waitFor();
    assert.ok(await fits());
    await page.evaluate(() => document.fonts.ready);
    if (width === 1280 && process.argv.includes('--capture')) {
      await page.screenshot({ path: 'docs/menu.png', animations: 'disabled' });
    }
    await search.fill('Hair Cut');
    await cut.click();
    const details = page.getByRole('dialog');
    await details.waitFor();
    const text = await details.innerText();
    assert.match(text, /Hair Cut/);
    assert.match(text, /₹249/);
    assert.match(text, /₹251/);
    assert.match(text, /₹400/);
    assert.match(text, /500/);
    assert.ok(await fits());
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: signed-out pricing walkthrough at ' + width + 'px');
  }

  const saved = structuredClone(defaultSalonData);
  saved.salonInfo.name = 'Existing workspace';
  saved.staff[0].name = 'Custom staff name';
  saved.services[0].currentMenuPrice = 571;
  const actual = mergeWithDefaultSalonData(saved);
  assert.equal(actual.salonInfo.name, saved.salonInfo.name);
  assert.equal(actual.staff[0].name, saved.staff[0].name);
  assert.equal(actual.services[0].currentMenuPrice, 571);
  console.log('PASS: existing names and prices survive loading into the new defaults');
} finally {
  await browser.close();
}
