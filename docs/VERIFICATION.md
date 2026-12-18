# Verification

Use Node.js 24 and a clean installation from `npm ci`. The browser checks use Google Chrome and temporary profiles. Close any other test process using port 4318 before running the invoice fixture.

| Command | What it checks |
| --- | --- |
| `npm audit --audit-level=high` | Asks the npm registry about known dependency advisories. Requires internet access. |
| `npm test` | Pricing examples, generated cases, application structure, browser policy and sync behaviour |
| `npm run test:ui` | React components, account recovery, checkout and navigation |
| `npm run test:database` | Owner policies, experimental roles and invoice replay in a disposable database |
| `npm run build` | Repeats the core tests and creates the production build in `dist/` |
| `npm run test:budget` | Compressed entry, initial, lazy and total JavaScript sizes |
| `npm run test:public` | Client visit, billing, stock, commission and profit tour, bill selection, sample price and time comparisons, sample sale, five destinations, setup in two tabs and reload at 320, 390 and 1,280 pixels |
| `npm run test:registers` | Competing tabs, backup rollback, gift redemption and a failed save |
| `npm run test:offline` | Cold startup without a network, checkout, reload and receipt lookup |

Build before running the budget and browser checks. To refresh the two README screenshots from a fresh test profile, run `node scripts/check-public-app.mjs --capture` after the build. Review both images before committing them.

The [verification workflow](../.github/workflows/verify-math.yml) also builds with a loopback-only cloud fixture and checks retries against a [local service](../scripts/check-invoice-sync.mjs). It does not require a live salon account.

## Check what will ship

The standard checks compare the README figures with the sample salon and require exactly three regular files in `public/`. The build emits the icon, web manifest and theme script individually. Keep backups, reports and local configuration outside the project. If a file appears unexpectedly, stop and review it before continuing.

A passing build checks the app output only. Review the files staged in Git separately, including documentation and images. Anything pushed to a public repository can be copied, even if it never appears on the live site.

## Before a release

1. In a separate browser profile, create a salon with the editable menu, enter a test bill, export a backup and restore it into another empty profile. Compare the receipt number, totals and stock.
2. Open the production build online. After the service worker installs, close all tabs, disconnect and reopen it. Confirm a new sale survives reload and appears in Reports.
3. With two disposable accounts in staging, verify sign-in, recovery and owner isolation. Edit both copies while disconnected. Check the conflict prompt before accepting either version.
4. On a physical phone, check text, touch targets and the checkout keyboard in both themes. A simulated mobile viewport covers layout only.

Record which steps passed and which environments were unavailable. Local test results cannot establish production email delivery or live database permissions.
