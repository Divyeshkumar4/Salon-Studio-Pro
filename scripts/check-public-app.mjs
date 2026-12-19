// Exercise the README walkthrough with a disposable profile and no remote services.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { STORAGE_KEY } from '../src/utils/storage.js';
import { defaultSalonData } from '../src/data/defaultSalonData.js';

const dist = resolve('dist');
const origin = 'https://preview.example.test';
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const headers = Object.fromEntries(config.headers.find(rule => rule.source === '/(.*)').headers
  .map(({ key, value }) => [key, value]));
// Crawlers need the public address and product description before React starts.
const home = 'https://salon-studio-pro.vercel.app/';
const asset = name => readFileSync(resolve(dist, name), 'utf8');
const html = asset('index.html');
assert.match(asset('404.html'), /Page not found/);
assert.doesNotMatch(asset('404.html'), /<script|\son\w+\s*=/i);
assert.ok(!asset('sw.js').includes('404.html'));
assert.ok(html.includes('<link rel="canonical" href="' + home + '"'));
assert.ok(html.includes('<meta property="og:url" content="' + home + '"'));
assert.match(html, /<main[^>]*>[\s\S]*Salon management software[\s\S]*<\/main>/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
assert.deepEqual(schema['@graph'].map(item => [item['@type'], item.name, item.url]),
  ['WebSite', 'WebApplication'].map(type => [type, 'Salon Studio Pro', home]));
assert.equal(asset('robots.txt').trim(), 'User-agent: *\nAllow: /\n\nSitemap: ' + home + 'sitemap.xml');
assert.deepEqual([...asset('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), [home]);
assert.doesNotMatch(asset('sw.js'), /robots\.txt|sitemap\.xml/);
const verification = 'google00790ea79a47e2ad.html';
if (process.env.VERCEL_PROJECT_PRODUCTION_URL === new URL(home).hostname) {
  assert.equal(asset(verification), 'google-site-verification: ' + verification);
} else {
  assert.ok(!existsSync(resolve(dist, verification)), 'Unrelated builds must omit Google ownership proof');
}
assert.ok(!asset('sw.js').includes(verification), 'Google must fetch verification directly from the host');
console.log('PASS: Search Console proof is scoped to the site and excluded from the offline cache.');
assert.ok(!config.rewrites?.some(rule => rule.source === '/(.*)'), 'Missing URLs must return 404');
console.log('PASS: public HTML, canonical URL, site and app metadata, robots and single-page sitemap.');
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
    if (width === 1280) await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(origin + '/?check=price#pricing-example');
    await page.locator('#pricing-example').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.locator('#pricing-example').evaluate(el => Math.abs(el.getBoundingClientRect().top) < 120), 'Shared price link missed its section');
    assert.equal(page.url(), origin + '/?check=price');
    await page.goto(origin);
    const landing = page.locator('.landing');
    await heading('Manage your salon from booking to bill.');
    assert.equal(await stored(), null);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await landing.evaluate(el => el.scrollWidth <= el.clientWidth), 'Landing overflow at ' + width);
    const tour = landing.locator('#tour');
    const answer = tour.locator('.tour-detail');
    assert.match(await tour.innerText(), /₹10,150/);
    assert.match(await landing.locator('.landing-intro').innerText(), /client records, stock and staff pay in one app/);
    assert.match(await tour.locator('.tour-intro').innerText(), /Maya Patel paid ₹2,900[\s\S]*estimated profit is ₹1,696\.35/);
    assert.match(await answer.innerText(), /Full colour[\s\S]*13:00 · Asha Rao[\s\S]*Wash & blow-dry/);
    assert.match(await page.title(), /Salon management software/);
    const task = name => tour.getByRole('tab', { name, exact: true });
    await task('Client visit').press('ArrowRight');
    assert.equal(await task('Billing').getAttribute('aria-selected'), 'true');
    assert.match(await answer.innerText(), /Paid by UPI/);
    await button('Check stock used').click();
    assert.equal(await task('Stock used').getAttribute('aria-selected'), 'true');
    await task('Stock used').press('End');
    assert.match(await answer.innerText(), /₹1,696\.35/);
    assert.match(await answer.innerText(), /₹1,203\.65/);
    for (const [label, evidence, destination] of [
      ['Billing', /Paid by UPI[\s\S]*₹7,900/, 'Today at a glance'],
      ['Commission', /₹290[\s\S]*Asha Rao gets 10%/, 'Team & Pay'],
      ['Stock used', /Permanent hair colour\s+70 g/, 'Money & Stock'],
      ['Client visit', /Maya Patel[\s\S]*Wash & blow-dry/, 'Clients'],
      ['Profit', /Products and supplies\s+₹523\.08/, 'Menu & Pricing'],
    ]) {
      await task(label).click();
      assert.match(await answer.innerText(), evidence);
      if (width === 1280) {
        await tour.locator('.tour-bar a').click();
        await heading(destination);
        await page.goBack();
        await heading('Manage your salon from booking to bill.');
      }
    }
    if (width === 1280) {
      await task('Profit').click();
      const bills = tour.getByRole('group', { name: 'Choose a bill' });
      const last = bills.getByRole('button').last();
      await last.click();
      await task('Stock used').click();
      const list = await bills.boundingBox();
      const row = await last.boundingBox();
      assert.equal(await last.getAttribute('aria-pressed'), 'true');
      assert.ok(row.y >= list.y && row.y + row.height <= list.y + list.height + 1, 'Selected bill was clipped after changing tasks');
    }
    await task('Client visit').click();
    const chooseBill = async (client, service) => {
      if (width < 768) await tour.locator('select').selectOption({ label: client + ' · ' + service });
      else await tour.getByRole('button', { name: new RegExp(client) }).click();
    };
    await chooseBill('Tanvi Joshi', 'Root touch-up');
    assert.equal(await answer.locator('.tour-answer').innerText(), 'Root touch-up');
    assert.match(await answer.locator('dl').innerText(), /Client\s+Tanvi Joshi\s+Booking\s+10:15 · Kabir Sen/);
    assert.match(await tour.locator('.tour-intro').innerText(), /Tanvi Joshi paid ₹1,450[\s\S]*estimated profit is ₹873\.53/);
    await task('Profit').click();
    assert.match(await answer.innerText(), /₹1,450/);
    const sampleService = landing.getByLabel('Sample service');
    assert.equal(await sampleService.locator('option:checked').innerText(), 'Root touch-up');
    await landing.getByLabel('Try a price').fill('1200');
    await tour.locator('.tour-bar a').click();
    await heading('Menu & Pricing');
    await page.getByRole('link', { name: 'Back to tour' }).click();
    await heading('Manage your salon from booking to bill.');
    assert.equal(await task('Profit').getAttribute('aria-selected'), 'true');
    assert.match(await answer.innerText(), /₹1,450/);
    assert.equal(await landing.getByLabel('Try a price').inputValue(), '1200');
    await chooseBill('Maya Patel', 'Full colour');
    assert.equal(await sampleService.locator('option:checked').innerText(), 'Full colour');
    assert.equal(await stored(), null);
    await button('Set up my salon').click();
    await page.getByRole('dialog').getByRole('heading', { name: 'Your salon' }).waitFor();
    await button('Cancel').click();
    if (width < 768) {
      await button('Open menu').click();
      await landing.locator('h1').click();
      await button('Open menu').click();
    }
    await page.getByRole('link', { name: 'Test a price' }).click();
    await page.waitForFunction(() => Math.abs(document.querySelector('#pricing-example').getBoundingClientRect().top) < 2);
    if (width < 768) assert.ok(await landing.getByLabel('Try a price').evaluate(el => el.getBoundingClientRect().bottom < innerHeight), 'Price field is below the phone screen');
    const receipt = landing.locator('#pricing-example dl');
    assert.match(await landing.locator('#pricing-example').innerText(), /₹1\.78[\s\S]*₹2\.99/);
    await landing.getByText('How does TDABC work?').click();
    await landing.getByText(/Time-driven activity-based costing/).waitFor();
    assert.match(await receipt.innerText(), /₹1,696\.35/);
    const price = landing.getByLabel('Try a price');
    await price.fill('₹1,000');
    assert.match(await receipt.innerText(), /Commission · 10%\s+₹100[\s\S]*Est. loss before tax\s+-₹13\.65/);
    assert.match(await answer.innerText(), /₹1,696\.35/);
    await price.fill('12,34');
    assert.equal(await price.getAttribute('aria-invalid'), 'true');
    await price.fill('10,00,001');
    assert.equal(await price.getAttribute('aria-invalid'), 'true');
    await price.fill('-20');
    await landing.getByRole('alert').filter({ hasText: /Enter a price/ }).waitFor();
    assert.equal(await receipt.count(), 0);
    await landing.getByRole('button', { name: /Reset to/ }).click();
    assert.equal(await price.inputValue(), '2900');
    await price.fill('2500.50');
    assert.match(await receipt.innerText(), /₹1,336\.80/);
    await landing.getByLabel('Sample service').selectOption({ label: 'Haircut & finish' });
    assert.equal(await price.inputValue(), '650');
    assert.match(await receipt.innerText(), /₹361\.70/);
    await landing.getByLabel('Sample service').selectOption({ label: 'Full colour' });
    assert.match(await receipt.innerText(), /65 min/);
    assert.match(await receipt.innerText(), /110 min/);
    assert.match(await landing.locator('.lesson-example').innerText(), /45 minutes of processing/);
    await landing.getByLabel('15 min extra waiting').check();
    assert.match(await receipt.innerText(), /65 min[\s\S]*125 min[\s\S]*₹1,669\.60/);
    await landing.getByLabel('15 min extra work').check();
    assert.match(await receipt.innerText(), /80 min[\s\S]*125 min[\s\S]*₹1,624\.73/);
    await landing.getByRole('link', { name: 'Try a different price or duration' }).click();
    assert.ok(await landing.getByLabel('Usual time').isChecked());
    assert.match(await receipt.innerText(), /₹1,696\.35/);
    if (width < 768) await button('Open menu').click();
    await landing.getByRole('link', { name: 'FAQ' }).click();
    await page.waitForFunction(() => document.activeElement.id === 'faq');
    assert.equal(page.url(), origin + '/');
    await landing.getByText('Can I keep billing without internet?').click();
    await landing.getByText(/Cloud sync needs a connection/).waitFor();
    await landing.locator('footer a').click();
    await page.waitForFunction(() => document.querySelector('.landing').scrollTop === 0);
    assert.equal(await stored(), null);
    const demo = page.getByRole('link', { name: 'Explore demo' });
    assert.equal(page.url(), origin + '/');
    await demo.click();
    await heading('Today at a glance');
    await page.goBack();
    await demo.click();
    await heading('Today at a glance');
    assert.match(await page.title(), /^Salon Studio Pro/);
    assert.equal(await stored(), null);
    await checkPage('today');
    const notice = page.getByRole('complementary', { name: 'Sample data' });
    await notice.getByText('Sample data').waitFor();
    assert.match(await notice.innerText(), /Edits reset on reload/);
    assert.ok(await notice.evaluate(el => el.scrollWidth <= el.clientWidth));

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
    if (width === 1280) {
      await checkTheme('dark');
      await page.emulateMedia({ colorScheme: 'light' });
    }
    const paper = await checkTheme('light');
    assert.equal(await page.evaluate(() => localStorage.getItem('salon_theme')), null);
    if (width < 768) {
      await button('Open studio menu').click();
      const drawer = page.getByRole('dialog', { name: 'Studio menu' });
      const links = drawer.locator('button:has(small)');
      assert.equal(await links.count(), 5);
      assert.equal(await drawer.locator('[aria-current=page]').count(), 1);
      assert.ok(await links.evaluateAll(rows => rows.every(row => {
        const label = row.querySelector('span');
        const hint = row.querySelector('small');
        return hint.getBoundingClientRect().top >= label.getBoundingClientRect().top + parseFloat(getComputedStyle(label).lineHeight) - 1 &&
          row.scrollWidth <= row.clientWidth && row.offsetHeight >= 44;
      })), 'Drawer descriptions must sit below their labels');
      await button('Close studio menu').click();
    } else {
      await button('Studio').focus();
      await page.keyboard.press('ArrowDown');
      await page.getByRole('menuitem').first().waitFor();
      await page.keyboard.press('End');
      assert.ok(await page.getByRole('menuitem').last().evaluate(el => el === document.activeElement));
      await page.keyboard.press('Escape');
      assert.ok(await button('Studio').evaluate(el => el === document.activeElement));
    }
    await button('Switch to dark theme').click();
    const graphite = await checkTheme('dark');
    assert.notEqual(graphite, paper);
    await page.reload();
    await heading('Today at a glance');
    assert.equal(await checkTheme('dark'), graphite);
    const week = page.getByRole('button', { name: /^View report for/ });
    assert.equal(await week.count(), 7);
    await week.first().press('Enter');
    await button('All dates').waitFor();
    for (let i = 0; i < 7; i++) {
      const day = week.nth(i);
      const date = await day.locator('time').getAttribute('datetime');
      await day.click();
      assert.equal(await day.getAttribute('aria-pressed'), 'true');
      const dates = await page.locator('.bill-table tbody td:first-child > div:last-child').allTextContents();
      assert.ok(dates.every(text => text === date));
    }
    await button('All dates').click();
    await tab('Overview').click();
    for (const [label, title] of [['Menu','Menu & Pricing'],['Money','Money & Stock'],['Clients','Clients'],['Team','Team & Pay']]) {
      await visit(label, title);
      await checkPage(label.toLowerCase());
      if (width === 390 && (label === 'Clients' || label === 'Team')) {
        await button(label === 'Clients' ? 'Edit / View' : 'Add stylist').tap();
        const editor = page.getByRole('dialog');
        await editor.locator('input').first().tap();
        await editor.getByRole('button', { name: 'Cancel', exact: true }).tap();
        await editor.waitFor({ state: 'hidden' });
        assert.equal(await page.locator('[role=tabpanel]:focus').count(), 0);
      }
      const sections = page.locator('.studio-heading [role="tab"]');
      for (let i = 1; i < await sections.count(); i++) {
        await sections.nth(i).click();
        if (label === 'Team') {
          await checkPage('Team section ' + i);
          if (await page.locator('.pay-ledger').count()) {
            const details = page.getByRole('button', { name: 'Pay details for Asha Rao' });
            await details.click();
            await page.getByText('Commission advance').waitFor();
            await checkPage('Pay details');
            await details.click();
          }
        }
        if (label === 'Clients') {
          const prices = page.locator('.plan-values input[type=number]');
          assert.ok(await prices.evaluateAll(inputs => inputs.every(input => {
            const style = getComputedStyle(input);
            const area = input.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const context = document.createElement('canvas').getContext('2d');
            context.font = style.font;
            return area >= context.measureText(input.value).width + 16;
          })), 'Plan and voucher amounts must be readable at ' + width);
        }
        assert.doesNotMatch(await page.locator('main').innerText(), /NaN|undefined|Invalid Date|Infinity/);
      }
      await sections.first().click();
      if (label === 'Menu') {
        if (width < 500) {
          const editor = page.getByRole('dialog');
          const panel = page.locator('[role=tabpanel]').first();
          assert.equal(await panel.evaluate(el => el.tabIndex), -1);
          for (const [name, margin] of [['Brow threading', 49], ['Full face threading', 57]]) {
            const card = page.locator('.service-card').filter({ has: button(name) });
            assert.ok((await card.innerText()).includes(margin + '% healthy'));
            await button('Edit ' + name).tap();
            assert.ok((await editor.innerText()).includes(margin + '% margin'));
            await button('Cancel').tap();
            await editor.waitFor({ state: 'hidden' });
            assert.equal(await panel.evaluate(el => el.matches(':focus')), false);
          }

          // Simulate Safari's panned visual viewport while the layout stays tall.
          await button('Edit Hydrating hair spa').tap();
          await button('4. Pricing').tap();
          const price = editor.getByLabel(/Your menu price/);
          await price.tap();
          await page.evaluate(() => {
            Object.defineProperties(visualViewport, {
              height: { configurable: true, value: 300 },
              offsetTop: { configurable: true, value: 47 },
            });
            visualViewport.dispatchEvent(new Event('resize'));
          });
          await page.waitForFunction(() => {
            const field = document.activeElement.getBoundingClientRect();
            const sheet = document.querySelector('dialog[open]').getBoundingClientRect();
            return sheet.top >= 47 && sheet.bottom <= 348 && field.top >= sheet.top && field.bottom <= sheet.bottom;
          });
          assert.ok(await price.evaluate(el => el === document.activeElement));
          await page.evaluate(() => {
            delete visualViewport.height;
            delete visualViewport.offsetTop;
            visualViewport.dispatchEvent(new Event('resize'));
          });
          await page.waitForFunction(() => document.querySelector('dialog[open]').getBoundingClientRect().height > 300);
          await button('Close dialog').tap();
          await editor.waitFor({ state: 'hidden' });
          console.log('PASS: service margins, touch dismissal and simulated phone keyboard at ' + width + 'px');
          if (width === 390) {
            // Exercise the actual save handler and audit UI as well as the pricing function.
            await tab('Pricing Tools').tap();
            await page.getByLabel('Combo name').fill('QA cut and wash');
            const profit = page.getByText('Profit kept', { exact: true });
            assert.match(await profit.evaluate(el => el.parentElement.innerText), /₹425/);
            await button('Save Combo to Menu').tap();
            await tab('Rate Card').tap();
            await tab('Margin audit').tap();
            const saved = page.locator('.audit-item').filter({ hasText: 'QA cut and wash' });
            assert.match(await saved.innerText(), /\+₹425 \(55\.2%\)/);
            await page.reload();
            await heading('Today at a glance');
            await visit('Menu', 'Menu & Pricing');
            await button('Edit Brow threading').waitFor();
            assert.equal(await button('Edit QA cut and wash').count(), 0);
            console.log('PASS: combo preview, saved margin audit and demo reset agree at 390px');
          }
        }
        for (let repeat = 0; repeat < 2; repeat++) {
          await page.keyboard.press('/');
          await page.getByPlaceholder('Find services or actions').fill('Client Rate Card');
          await page.keyboard.press('Enter');
          const menu = page.locator('.ratecard-paper');
          await menu.waitFor();
          const ink = await menu.evaluate(el => getComputedStyle(el).color);
          for (const title of ['.ratecard-brand', '.ratecard-cat-name']) {
            assert.equal(await menu.locator(title).first().evaluate(el => getComputedStyle(el).color), ink);
          }
          await checkPage('Client menu');
          await tab('Hair Length Matrix').click();
          assert.equal(await menu.locator('tbody .ratecard-matrix-base').first().innerText(), '₹650');
          assert.ok(await menu.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
          await tab('Margin audit').click();
          const layout = width < 768 ? 'Cards' : 'Table';
          assert.equal(await button(layout).getAttribute('aria-pressed'), 'true');
          await page.locator(width < 768 ? '.audit-cards' : '.audit-table').waitFor();
          await button(width < 768 ? 'Table' : 'Cards').click();
          await page.locator(width < 768 ? '.audit-table' : '.audit-cards').waitFor();
          await page.getByLabel('Search audit services').fill('no-such-service');
          assert.ok(await button('Export CSV').isDisabled());
          assert.ok(await button('Print audit').isDisabled());
          await button('Clear audit search').click();
          assert.ok(await button('Export CSV').isEnabled());
          await tab('Services').click();
        }
        await page.getByRole('textbox', { name: 'Search services' }).fill('Haircut');
        await button('Haircut & finish').click();
        const dialog = page.getByRole('dialog');
        assert.match(await dialog.innerText(), /Haircut & finish/);
        assert.equal(await surface(dialog), graphite);
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.ok(await button('Haircut & finish').evaluate(el => el === document.activeElement));
        await button('Switch to light theme').click();
        await page.locator('html.light').waitFor({ state: 'attached' });
      }
    }
    await visit('Today', 'Today at a glance');
    await tab('New Bill').click();
    const toggle = page.getByRole('button', { name: /^Collected today/ });
    await page.getByRole('button', { name: /^Haircut & finish .*min/i }).first().click();
    const ticket = page.locator('.ticket');
    await ticket.getByText('Haircut & finish', { exact: true }).waitFor();
    const originalBill = await ticket.innerText();
    await toggle.focus();
    const serviceList = page.locator('.catalogue');
    const before = await serviceList.boundingBox();
    await toggle.press('Enter');
    const summary = page.getByRole('dialog', { name: 'Collected today' });
    await summary.waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await serviceList.boundingBox(), before, 'Opening the summary must keep the bill in place');
    const sheet = await summary.getByRole('region', { name: 'Today’s totals' }).boundingBox();
    assert.ok(sheet.x >= 0 && sheet.x + sheet.width <= width + 1 && sheet.y + sheet.height <= 821);
    assert.equal(await summary.locator('.payment-list dt').count(), 3);
    await page.keyboard.press('Escape');
    await summary.waitFor({ state: 'hidden' });
    assert.ok(await toggle.evaluate(el => el === document.activeElement));
    await toggle.click();
    await page.mouse.click(4, 4);
    await summary.waitFor({ state: 'hidden' });
    await toggle.click();
    await checkPage('Today totals');
    await button('View today’s report').click();
    assert.equal(await week.last().getAttribute('aria-pressed'), 'true');
    await tab('New Bill').click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await ticket.innerText(), originalBill, 'The original bill must survive the report shortcut');
    await tab('Reports').click();
    await page.keyboard.press('/');
    await page.getByPlaceholder('Find services or actions').fill('New POS Bill');
    await page.keyboard.press('Enter');
    const discount = page.getByRole('slider', { name: 'Bill discount percentage' });
    assert.ok(await discount.evaluate(el => el.offsetHeight >= 44));
    await discount.press('ArrowRight');
    assert.equal(await discount.inputValue(), '1');
    await discount.press('Home');
    assert.equal(await discount.inputValue(), '0');
    await page.getByRole('button', { name: /Complete Bill/i }).click();
    await page.getByText(/SAMPLE-/).first().waitFor();
    assert.equal(await stored(), null);
    await page.reload();
    await heading('Today at a glance');
    const other = await context.newPage();
    await other.goto(origin);
    await other.getByRole('link', { name: 'Explore demo' }).click();
    await other.getByRole('heading', { name: 'Today at a glance' }).waitFor();
    await button('Set up my salon').click();
    const setup = page.getByRole('dialog');
    assert.equal(await surface(setup), paper);
    await setup.getByRole('heading', { name: 'Your salon' }).waitFor();
    await setup.getByText(/Step 1 of 8/).waitFor();
    await page.keyboard.press('Escape');
    await setup.waitFor({ state: 'hidden' });
    assert.equal(await stored(), null);
    await button('Set up my salon').click();
    await setup.getByLabel('Salon name').fill('   ');
    assert.ok(await button('Continue').isDisabled());
    assert.equal(await button('Create salon').count(), 0);
    await setup.getByLabel('Salon name').fill('Rose Studio');
    const keep = width === 390;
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
      await button('Continue').click();
      await setup.getByRole('heading', { name: 'Hours & space' }).waitFor();
      await setup.getByLabel('Styling chairs').fill('0');
      assert.ok(await button('Continue').isDisabled());
      await setup.getByLabel('Treatment rooms').fill('2');
      await setup.getByLabel('Open days per month').fill('23');
      await button('Continue').click();
      assert.ok(await button('Continue').isDisabled());
      await setup.getByLabel('Monthly overheads').fill(keep ? '12000' : '0');
      await button('Continue').click();
      assert.ok(await button('Continue').isDisabled());
      await setup.getByText('Use an estimate for now').click();
      await button('Continue').click();
      await setup.getByRole('heading', { name: 'Pricing & tax' }).waitFor();
      await button('Continue').click();
      await setup.getByRole('heading', { name: 'Client loyalty' }).waitFor();
      await button('Continue').click();
      if (keep) await setup.getByText(/Keep 16/).click();
      await button('Review salon').click();
      await setup.getByRole('heading', { name: 'Review your salon' }).waitFor();
      await button('Back').click();
      await setup.getByRole('heading', { name: 'Service menu' }).waitFor();
      await button('Review salon').click();
      await button('Edit Overheads').click();
      assert.equal(await setup.getByLabel('Monthly overheads').inputValue(), keep ? '12000' : '0');
      await button('Review salon').click();
      assert.equal(await stored(), null);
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
      assert.equal(salon.capacity.hairStations, 0);
      assert.equal(salon.capacity.treatmentRooms, 2);
      assert.equal(salon.capacity.workingDaysPerMonth, 23);
      assert.deepEqual(salon.expenses.map(expense => expense.amount), keep ? [12000] : []);
      assert.equal(await page.locator('[aria-label="Review math"],[aria-label="Check pricing"]').count(), 0);
      assert.equal(salon.sales.length + salon.staff.length + salon.clients.length, 0);
    }
    assert.equal(await button('Set up my salon').count(), 0);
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
    // Run against an actual workspace, including a bill on the 390px profile.
    const beforeSettings = JSON.parse(await stored());
    await button(width < 768 ? 'Open studio menu' : 'Studio').click();
    await page.getByText('Salon Settings', { exact: false }).first().click();
    const settings = page.getByRole('dialog', { name: 'Salon settings' });
    await settings.getByLabel('Salon name').fill('Ivy & Rose');
    await page.keyboard.press('Escape');
    await button('Keep editing').click();
    assert.equal(await settings.getByLabel('Salon name').inputValue(), 'Ivy & Rose');
    await button('Chairs & Hours').click();
    await settings.getByLabel('Hair chairs').fill('0');
    await settings.getByLabel('Treatment rooms').fill('0');
    await button('Pricing & Tax').click();
    await button('Save Settings').click();
    await settings.getByRole('alert').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.name), 'hairStations');
    assert.equal(JSON.parse(await stored()).salonInfo.name, beforeSettings.salonInfo.name);
    await settings.getByLabel('Treatment rooms').fill('1');
    await settings.getByLabel('Wash stations').fill('0');
    await button('Pricing & Tax').click();
    await settings.getByRole('switch', { name: 'Toggle GST' }).click();
    await settings.getByLabel(/GST rate \(%\)/).fill('12');
    await settings.getByLabel(/Tax-exclusive/).check();
    await button('Loyalty').click();
    await settings.getByLabel(/Value per 1 point/).fill('0.5');
    await button('Save Settings').click();
    await settings.waitFor({ state: 'hidden' });
    await page.reload();
    await heading('New Bill');
    const edited = JSON.parse(await stored());
    assert.equal(edited.salonInfo.name, 'Ivy & Rose');
    assert.equal(edited.salonInfo.loyaltyRupeePerPoint, 0.5);
    assert.equal(edited.salonInfo.taxRatePercent, 12);
    assert.equal(edited.salonInfo.taxInclusive, false);
    assert.deepEqual([edited.capacity.hairStations, edited.capacity.treatmentRooms, edited.capacity.washStations], [0, 1, 0]);
    assert.deepEqual(edited.services, beforeSettings.services);
    assert.deepEqual(edited.sales, beforeSettings.sales);
    console.log('PASS: settings discard protection, hidden field validation, tax, loyalty and saved records at ' + width + 'px');
    assert.deepEqual(errors, []);
    await context.close();
    console.log('PASS: visit tour, bill selection, price and time comparisons, demo, checkout, clean start, second tab and reload at ' + width + 'px');
  }
} finally {
  await browser.close();
}
