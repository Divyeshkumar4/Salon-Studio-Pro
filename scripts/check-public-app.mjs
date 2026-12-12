// Exercise the README walkthrough with a disposable profile and no remote services.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { mergeWithDefaultSalonData } from '../src/utils/storage.js';
import { defaultSalonData } from '../src/data/defaultSalonData.js';

const dist = resolve('dist');
const origin = 'https://preview.example.test';
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const headers = Object.fromEntries(config.headers.find(rule => rule.source === '/(.*)').headers
  .map(({ key, value }) => [key, value]));
const browser = await chromium.launch({ channel: process.env.SALON_BROWSER || 'chrome' });

try {
  for (const width of [1280, 390]) {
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
    page.setDefaultTimeout(8000);
    await page.goto(origin);
    const start = page.getByRole('button', { name: 'View pricing', exact: true });
    await start.waitFor();
    assert.match(await page.title(), /^Salon Studio Pro/);
    assert.ok(!(await page.title()).includes(defaultSalonData.salonInfo.name));
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(await fits());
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
