# How a service becomes a sale

## Practice is separate from the register

The [practice day](../src/data/practiceDay.js) starts with six fictional appointments. Three are already paid. The guide uses the same pricing and stock functions as checkout, with its own opening stock, reorder points and an example processing interval for the root touch-up. React holds the exercise in memory. It never calls the invoice allocator, writes a sale or receives the owner's records. Restarting or closing the guide discards its state.

The examples draw on [Indian salon menu categories](https://www.enrichbeauty.com/stores/surat/lal-bungalow), [Square's explanation of processing time](https://squareup.com/help/us/en/article/6756-add-gap-times-to-your-square-appointments-services) and [Fresha's stock controls](https://www.fresha.com/help-center/knowledge-base/inventory/101332-track-and-manage-your-stock). The rupee amounts, timings and stock levels are illustrative. Enter the salon's own costs and supplier quantities before quoting customers.

## Prices are estimates

The [starter menu](../src/data/menuPresets.js) supplies service durations, product quantities and prices. [Salon settings](../src/data/defaultSalonData.js) provide working hours, paid time, overheads and commission assumptions. The [pricing engine](../src/utils/pricingCalculations.js) combines them whenever a service changes.

The margin model divides the base cost by the share of revenue left after the target margin and commission. A price suggestion depends on the salon's utilisation and pay assumptions. A lower utilisation spreads the same fixed costs over fewer occupied minutes. On a slow month, a service can therefore cost more even if the supplier's price is unchanged.

## Saving a bill

1. **Today** collects the chosen services, discounts and payment information. The [checkout code](../src/App.jsx) prepares the sale and associated stock or benefit changes.
2. The browser reserves a receipt number in its register series. Where Web Locks are available, tabs can coordinate checkout. A failed save can leave a gap in the sequence.
3. [Device storage](../src/utils/storage.js) holds the workspace under `salonprice_pro_data_v1`. A failed save should leave the cart available for retry. Reports read the stored sales.
4. With cloud backup enabled, [the sync hook](../src/services/useSalonCloudSync.js) compares the device and account copies. A conflict can require the owner to choose which copy to retain. The [cloud adapter](../src/utils/supabaseStorage.js) checks the 800 KiB payload limit before uploading.

Two offline devices cannot coordinate stock, gift balances or simultaneous edits. Prefer one active register for an owner workspace. The experimental team schema and shared invoice allocator in [supabase](../supabase/) require separate staging and migration work.

## Offline startup

The [build plugin](../scripts/offline-build.js) generates a versioned list of scripts, styles, fonts and shell assets. The [service worker](../scripts/offline-worker.js) installs them after an online visit. Opening the production build offline requires that installation to finish. Browser storage holds the records, so cached files alone cannot recover sales.

## Optional owner backup

A new local checkout works with no environment file. To try cloud backup in an isolated project, use the following steps.

1. Create an empty Supabase test project. Review and run the SQL inside `SUPABASE_TABLE_SETUP_SQL` in [supabaseStorage.js](../src/utils/supabaseStorage.js) once in its SQL editor. It sets up `public.user_salons`, owner policies and limited grants. Leave the Phase 2 scripts unapplied.
2. Set the test site's URL and permitted authentication redirects to the exact local origin you use. Use only synthetic accounts and records.
3. Copy [the example](../.env.example) to `.env.local`. Fill `VITE_SUPABASE_URL` with the hosted project URL and `VITE_SUPABASE_ANON_KEY` with its publishable key. Restart Vite. These values are visible in browser code.
4. Verify owner isolation and backup recovery before relying on sync. Keep a private JSON export before switching devices.

[Cloud configuration](../src/utils/cloudConfig.js) retains public connection settings for the original hosted app only on its exact HTTPS origin. A local checkout or preview without settings stays device-only. See [security and data handling](../SECURITY.md).
