// Exercise the README walkthrough with a disposable profile and no remote services.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { STORAGE_KEY } from '../src/utils/storage.js';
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

    page.setDefaultTimeout(6000);
    const stored = () => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
    const button = name => page.getByRole('button', { name, exact: true }).first();
    const tab = name => page.getByRole('tab', { name, exact: true }).first();
    const nav = page.getByRole('navigation', { name: width < 768 ? 'Mobile navigation' : 'Primary destinations' });
    const heading = name => page.getByRole('heading', { name, level: 1, exact: true }).waitFor();
    const visit = async (label, title) => {
      await nav.getByRole('button', { name: new RegExp(label) }).first().click();
      await heading(title);
    };
    const checkPage = async label => {
      await page.evaluate(() => document.fonts.ready);
      const panel = page.getByRole('tabpanel').first();
      assert.doesNotMatch(await panel.innerText(), /NaN|undefined|Invalid Date|Infinity|Practice checkout|11 losing services/);
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1), label + ' overflows at ' + width);

      if (width === 1280 && process.argv.includes('--capture') && ['today', 'menu'].includes(label)) {
        await page.screenshot({ path: 'docs/' + (label === 'today' ? 'practice' : label) + '.png', animations: 'disabled' });
      }
    };
    await page.goto(origin);
    await heading('Today at a glance');
    assert.match(await page.title(), /^Salon Studio Pro/);
    assert.equal(await stored(), null);
    await checkPage('today');

    // Check actual painted surfaces. A local CSS variable on the shell once
    // caused navigation, cards and native dialogs to use different palettes.
    // Even with reduced motion Chrome can paint the old toolbar colour for
    // one frame while the sidebar has already switched. Compare settled colours.
    const surface = locator => locator.evaluate(async el => {
      const backgrounds = el.getAnimations().filter(a => a.transitionProperty === 'background-color');
      await Promise.all(backgrounds.map(a => a.finished));
      return getComputedStyle(el).backgroundColor;
    });
    const checkTheme = async theme => {
      await page.locator('html.' + theme).waitFor({ state: 'attached' });
      const bar = await surface(page.locator('.app-topbar'));
      assert.equal(await surface(width < 768 ? nav : page.locator('.studio-shell > aside')), bar);
      assert.equal(await surface(page.locator('.studio-totals').first()), bar);
      return bar;
    };
    const paper = await checkTheme('light');
    await button('Switch to dark theme').click();
    const graphite = await checkTheme('dark');
    assert.notEqual(graphite, paper);
    for (const [label, title] of [['Menu','Menu & Pricing'],['Money','Money & Stock'],['Clients','Clients'],['Team','Team & Pay']]) {
      await visit(label, title);
      await checkPage(label.toLowerCase());
      const sections = page.locator('.studio-heading [role="tab"]');
      for (let i = 1; i < await sections.count(); i++) {
        await sections.nth(i).click();
        assert.doesNotMatch(await page.locator('main').innerText(), /NaN|undefined|Invalid Date|Infinity/);
      }
      await sections.first().click();
      if (label === 'Menu') {
        await page.getByRole('textbox', { name: 'Search services' }).fill('Haircut');
        await button('Haircut & finish').click();
        const dialog = page.getByRole('dialog');
        assert.match(await dialog.innerText(), /Haircut & finish/);
        assert.equal(await surface(dialog), graphite);
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        await button('Switch to light theme').click();
        await page.locator('html.light').waitFor({ state: 'attached' });
      }
    }
    await visit('Today', 'Today at a glance');
    await tab('New Bill').click();
    await page.getByRole('button', { name: /^Haircut & finish .*min/i }).first().click();
    await page.getByRole('button', { name: /Complete Bill/i }).click();
    await page.getByText(/SAMPLE-/).first().waitFor();
    assert.equal(await stored(), null);
    await page.reload();
    await heading('Today at a glance');
    const other = await context.newPage();
    await other.goto(origin);
    await other.getByRole('heading', { name: 'Today at a glance' }).waitFor();
    await button('Start my salon').click();
    const setup = page.getByRole('dialog');
    assert.equal(await surface(setup), paper);
    await setup.getByLabel('Salon name').fill('   ');
    assert.ok(await button('Create salon').isDisabled());
    await setup.getByLabel('Salon name').fill('Rose Studio');
    const keep = width === 390;
    if (keep) await setup.getByText(/Keep 16/).click();
    if (width === 1280) {
      const input = setup.locator('input[type=file]');
      const restore = data => input.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
      await restore({ sales: [] });
      await setup.getByRole('alert').waitFor();
      assert.equal(await stored(), null);
      const saved = structuredClone(defaultSalonData);
      saved.salonInfo.name = 'Existing workspace';
      saved.staff[0].name = 'Custom staff name';
      saved.services[0].currentMenuPrice = 571;
      await restore({ salonData: saved });
    } else {
      if (width === 320) {
        await page.evaluate(key => {
          const write = Storage.prototype.setItem;
          Storage.prototype.setItem = function(k, value) {
            if (k === key) {
              Storage.prototype.setItem = write;
              throw new DOMException('Storage full', 'QuotaExceededError');
            }
            return write.call(this, k, value);
          };
        }, STORAGE_KEY);
        await button('Create salon').click();
        await setup.getByRole('alert').waitFor();
        assert.equal(await stored(), null);
      }
      await button('Create salon').click();
    }
    await heading('New Bill');
    await other.getByRole('heading', { name: 'New Bill', level: 1 }).waitFor({ timeout: 6000 });
    await other.close();
    await page.reload();
    await heading('New Bill');
    const salon = JSON.parse(await stored());
    if (width === 1280) {
      assert.equal(salon.salonInfo.name, 'Existing workspace');
      assert.equal(salon.staff[0].name, 'Custom staff name');
      assert.equal(salon.services[0].currentMenuPrice, 571);
    } else {
      assert.equal(salon.salonInfo.name, 'Rose Studio');
      assert.equal(salon.services.length, keep ? 16 : 0);
      assert.equal(salon.sales.length + salon.staff.length + salon.clients.length, 0);
    }
    assert.equal(await button('Start my salon').count(), 0);
    if (keep) {
      // An owner working alone has no team commission to assign.
      await page.getByRole('button', { name: /^Haircut & finish .*min/i }).first().click();
      await page.getByRole('button', { name: /Complete Bill/i }).click();
      await page.getByText(/^Saved INV-/).first().waitFor();
      await page.reload();
      await heading('New Bill');
      const [bill] = JSON.parse(await stored()).sales;
      assert.equal(bill.total, 650);
      assert.equal(bill.commissionAmount, 0);
      assert.match(bill.billNo, /^INV-/);
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: first visit, checkout, clean start, second tab and reload at ' + width + 'px');
  }
} finally {
  await browser.close();
}
