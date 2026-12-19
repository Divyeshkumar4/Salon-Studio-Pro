# Salon Studio Pro

[Open Salon Studio Pro](https://salon-studio-pro.vercel.app/) · [Try the sample salon](https://salon-studio-pro.vercel.app/#demo) · [Run locally](#run-locally) · [Data and privacy](SECURITY.md) · [Test guide](docs/VERIFICATION.md)

Salon Studio Pro is salon management software for independent stylists and salon teams. Manage appointments, turn bookings into bills and track client visits, stock and staff commissions. Check what each service earns after supplies, staff time and salon expenses before you change a price. After the first online setup, checkout also works offline.

I started with eight months of accounts from a local salon and a costing model in Google Sheets. One question shaped the app. When a stylist applies hair colour and then moves to another client, how much of the original appointment should count as labour?

![Willow & Co. showing nine sample payments, seven days of sales and four upcoming appointments](docs/practice.png)

## Two ways to measure time

Open **Menu** and choose **Full colour**. In the sample salon, the appointment takes **110 minutes**. The stylist spends **65 minutes** working directly with the client. The chair stays occupied for the remaining 45 minutes while the colour develops.

The [pricing model](src/utils/pricingCalculations.js) allocates overheads to the full appointment and labour to hands-on time. Change either duration in the preview to see the effect on cost.

## What does a ₹650 haircut earn?

For **Haircut & finish**, a 40-minute service, the sample salon estimates **₹361.70 in profit before tax**.

| Item | Amount |
| --- | ---: |
| Products and disposables | ₹32.32 |
| Stylist labour | ₹119.66 |
| Chair overheads | ₹71.32 |
| Commission at 10% | ₹65.00 |
| **Total estimated cost** | **₹288.30** |
| **Menu price less estimated cost** | **₹361.70** |

The owner chooses the price. Estimates depend on product quantities, pay, commission and how much of the salon’s available time is booked. A profitable haircut alone does not guarantee a profitable month.

![The sample menu compares service duration, cost, selling price and estimated profit](docs/menu.png)

## Try a sale

Open the [live app](https://salon-studio-pro.vercel.app/) in a private window and choose **Explore demo**. Look for **Willow & Co.** and the **Sample data** banner. The demo uses fictional clients and bills. No account is required.

1. Open **Today**. Nine payments total ₹10,150.
2. Choose **New Bill**, select **Haircut & finish** and complete the bill at ₹650.
3. Find the receipt in **Reports** and check product stock in **Money**. Reload to reset the sample.

A browser with a saved salon opens that salon instead. Choose **Set up my salon** for a new workspace. Enter the details for your receipts, hours and work spaces, then add one monthly total or list your bills separately. Add yourself or your team, or use an estimated hourly cost. Review pricing, GST and loyalty before adding your own services or choosing from 16 starter services.

Keep the page open until you choose **Create salon**. Your draft stays in this tab and closing the page loses it. Use **Edit** on the review page to change an answer. Later, open **Studio → Salon Settings** for receipt details, hours, pricing and loyalty. Change expenses in Money, staff in Team and services in Menu. If your menu includes the earlier **Hair Cut** entry, your existing catalogue is still in place.

## Working with real records

- **Device storage.** A saved salon lives in the current browser profile. Signing out leaves that copy in place. Before changing devices, use **Studio → Backup & Recovery → Download JSON**. Store the file privately. Clearing site data can erase records.
- **Offline checkout.** Open the app online first and let the offline files install. If **Update ready** appears during a sale, finish the bill before choosing **Refresh app**.
- **Optional cloud backup.** An owner can sync a workspace through Supabase. Two disconnected devices can make conflicting edits. Use one active register while offline. Shared team billing is experimental.

Read [how a sale is saved](docs/DATA-FLOW.md) and [security and data handling](SECURITY.md) before entering customer information.

## Run locally

Use Node.js 24 and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). No cloud credentials are needed. On Windows, double-click `Start App.bat` in the app folder. It opens the workspace and reuses an existing server for this checkout.

For an offline trial, run `npm run build` and `npm run preview`. Visit [localhost:4173](http://localhost:4173/) online first. The preview, development server and hosted app each have separate browser storage.

## Development and verification

The interface uses React, Vite and Tailwind CSS. [Service calculations](src/utils/pricingCalculations.js) are separate from [record storage](src/services/dataAccess.js). Supabase provides optional authentication and PostgreSQL storage.

Run `npm test` for pricing, generated cases, application checks and sync behaviour. The [verification guide](docs/VERIFICATION.md) covers browser tests, offline checkout and database checks. See [Contributing](CONTRIBUTING.md) for review expectations.

## Project ownership

I designed the costing model and salon workflows and used AI tools to help implement, test and document the app.

© 2026 [Divyeshkumar Patel](https://github.com/Divyeshkumar4). All rights reserved in my original work. I have not granted an open-source licence. Please request permission before redistributing or selling the project. GitHub’s terms and third-party licences still apply.
