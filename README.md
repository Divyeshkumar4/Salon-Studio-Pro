# Salon Studio Pro

[Open Salon Studio Pro](https://salon-studio-pro.vercel.app/)

A ₹500 haircut takes 35 minutes. After products, stylist time, overhead and commission, how much does the salon keep? Salon Studio Pro puts that calculation alongside the menu, checkout and daily sales report.

The workspace is designed for an owner-operated salon. It starts with 74 services, 20 products, 13 monthly expenses and four staff roles. Prices and costs are examples in Indian rupees. No account is needed.

## Try a checkout

On **Today**, select **Practice checkout**. If you already use the app, open **How Pricing Works** in the Studio menu and choose **Visits**.

1. Three clients have paid ₹1,800 in total. Select **Check out Mira** to add a ₹500 haircut.
2. Open **Check stock**. The haircut used 15 ml of shampoo, bringing the balance from 110 ml to 95 ml. Try adding a pack.
3. Open **Team** to check the commission, then **Pricing** to see how much the salon earned. Select **Root Touch-Up** to compare chair time with hands-on work.

![A practice checkout with three paid visits and a haircut ready to bill](docs/practice.png)

**Exit practice** discards the exercise. Nothing is charged, synced or added to the register. Outside practice, edits and bills are saved in the browser. Use fictional details when exploring and review the sample costs, offers and settings before using the workspace for real bookings.

## Check a service price

1. Open **Menu → Services** and search for **Hair Cut**.
2. Select the service name to see the cost breakdown. The list price is ₹500. The starter settings put the cost at about ₹249, leaving an estimated ₹251.
3. Change the chair duration in the preview. Compare the new overhead with the original, then choose **Close** to leave the menu unchanged.

![The service menu showing prices, estimated costs and the services priced below cost](docs/menu.png)

The distinction between **chair time** and **hands-on time** matters during colour treatments. While colour develops, the chair is occupied even if the stylist can help another client. The [pricing calculation](src/utils/pricingCalculations.js) charges overhead for the full appointment and labour for the time the stylist works.

For the haircut example, the margin model uses the following figures before tax.

| Component | Amount |
| --- | ---: |
| Products and disposables | ₹32.32 |
| Stylist time | ₹104.70 |
| Chair overhead | ₹62.41 |
| Base cost | **₹199.43** |
| Commission at the ₹500 menu price | ₹50.00 |
| Estimated profit at that price | **₹250.57** |

A 40% target margin and 10% commission leave 50% of the price to cover the base cost. Dividing the unrounded base cost by 0.50 gives ₹398.85. The menu rounds the suggested price to ₹400. The current ₹500 price stays in place until someone edits it.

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

To try offline startup, run `npm run build` followed by `npm run preview`. Visit [localhost:4173](http://localhost:4173/) online first and let the service worker install. Development and preview use different browser storage because they run on different ports.

## Data and limits

The app saves to browser storage first. Signing out leaves the device copy in place. Clearing site data can erase it. Use **Studio → Backup & Recovery → Download JSON** before switching browsers or devices. The file includes private records. Store it securely.

Signed-in owners can sync a whole workspace. Independent devices can make conflicting changes while offline. Shared team billing is still experimental. See [Security and data handling](SECURITY.md) before using real records.

## Development

The app uses React, Vite and Tailwind CSS. Supabase provides optional authentication and PostgreSQL storage. The project grew from a salon rate card and the practical question of what each appointment costs. The project owner set the workflows and pricing assumptions. AI assistants helped with implementation, tests and documentation.

Run `npm test` for calculations, generated cases, application checks and sync behaviour. The [test guide](docs/VERIFICATION.md) covers interface tests, database isolation and the offline checkout drill. See [Contributing](CONTRIBUTING.md) for change and review guidelines.
