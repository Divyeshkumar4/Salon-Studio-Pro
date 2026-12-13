# Salon Studio Pro

[Open Salon Studio Pro](https://salon-studio-pro.vercel.app/)

What does a salon keep from a ₹650 haircut? Salon Studio Pro connects pricing with the appointment book, checkout, stock and payroll so an owner can follow a service from the chair to the daily report.

## Explore Willow & Co.

A first visit opens a fictional four-person salon. No account is needed. The menu has 16 services, from a fringe trim to a keratin treatment. Appointments and bills use dates relative to the day you open the app.

![Willow & Co. overview with daily collections, seven days of sales and appointments](docs/practice.png)

1. Open **Today → Overview**. Nine payments total ₹10,150. Four more visits are booked.
2. In **New Bill**, add **Haircut & finish** and complete a walk-in sale. Open **Reports** to find the receipt and **Money** to review product stock.
3. Check a returning client's history in **Clients** and compare the stylists' sales and attendance in **Team**.

Sample edits disappear on reload. **Start my salon** creates a separate browser record. Choose a blank menu, keep the 16 services with their product costs, or restore a backup. Sample clients, stock levels, staff and sales stay behind. Add your own costs and staff before relying on the estimates. An existing device record opens automatically. If you see the older **Hair Cut** service, your original catalogue and prices are still in place. To explore Willow & Co. without touching them, use a private browsing window.

## Check a service price

Search for **Haircut & finish** in **Menu → Services** and select its name. The 40-minute appointment costs an estimated ₹288.30 including commission. Change the duration in the preview to see how the cost changes.

![Service prices, estimated costs and margins in the sample salon](docs/menu.png)

The distinction between **chair time** and **hands-on time** matters during colour treatments. While colour develops, the chair is occupied even if the stylist can help another client. The [pricing calculation](src/utils/pricingCalculations.js) charges overhead for the full appointment and labour for the time the stylist works.

For the haircut example, the margin model uses the following figures before tax.

| Component | Amount |
| --- | ---: |
| Products and disposables | ₹32.32 |
| Stylist time | ₹119.66 |
| Chair overhead | ₹71.32 |
| Base cost | **₹223.30** |
| Commission at the ₹650 menu price | ₹65.00 |
| Estimated profit at that price | **₹361.70** |

With 35% reserved for the target margin and 10% for commission, 55% remains to cover the base cost. Dividing the base cost by 0.55 gives about ₹406. The suggested price rounds to ₹410. The actual menu price stays at ₹650 until edited.

## Run a day at the salon

- **Today** handles appointments, walk-in bills, receipts, reports and closing the day.
- **Menu** compares costs with prices, previews changes and prepares a printable rate card.
- **Money** brings together stock, overheads and monthly profit estimates.
- **Clients** tracks visits, memberships, packages and gift cards.
- **Team** records attendance, commissions and payouts.

## Run locally

Use Node.js 24 and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Local use needs no cloud credentials. For optional Supabase setup and data flow, see [Architecture](docs/DATA-FLOW.md).

On Windows, double-click `start-app.bat` to open the local workspace. Opening it again reuses the server at [localhost:3000](http://localhost:3000/). Keep using the same browser profile and address to see the same records. Changes to the local copy only reach the live site after publication.

The live app checks for updates online. A fresh launch can switch versions automatically. If **Update ready** appears while you are working, finish your bill or edits and choose **Refresh app**. Avoid clearing browser data for an update. Doing so can erase locally saved salon records.

To try offline startup, run `npm run build` followed by `npm run preview`. Visit [localhost:4173](http://localhost:4173/) online first and let the service worker install. Development and preview use different browser storage because they run on different ports.

## Data and limits

Once you create your salon, the app saves to browser storage first. Signing out leaves the device copy in place. Clearing site data can erase it. Use **Studio → Backup & Recovery → Download JSON** before switching browsers or devices. The file includes private records. Store it securely.

Signed-in owners can sync a whole workspace. Independent devices can make conflicting changes while offline. Shared team billing is still experimental. See [Security and data handling](SECURITY.md) before using real records.

## Development

The app uses React, Vite and Tailwind CSS. Supabase provides optional authentication and PostgreSQL storage. The project grew from a salon rate card and the practical question of what each appointment costs. The project owner set the workflows and pricing assumptions. AI assistants helped with implementation, tests and documentation.

Run `npm test` for calculations, generated cases, application checks and sync behaviour. The [test guide](docs/VERIFICATION.md) covers interface tests, database isolation and the offline checkout drill. See [Contributing](CONTRIBUTING.md) for change and review guidelines.
