# How a service becomes a sale

## First visit and saved salons

Without a saved record, [the sample generator](../src/data/sampleSalon.js) builds Willow & Co. from dated appointments, service recipes and fictional client names. Prices and stock costs are illustrative. No phone numbers are provided. The same screens and calculations serve both types of salon.

While the sample is open, edits stay in memory, the invoice allocator is bypassed, and cloud writes and register broadcasts are disabled. Display preferences can still be saved. Reloading recreates the sample. Signing in leaves the sample before cloud hydration. A damaged local record opens recovery instead.

**Set up my salon** keeps draft choices in memory until confirmation and checks for an existing device record again before writing. Browsers that support Web Locks serialize setup and checkout. Open sample tabs switch to the saved salon on a storage event. The original catalogue remains available to existing workspaces and through the explicit factory reset.

The examples draw on [Indian salon menu categories](https://www.enrichbeauty.com/stores/surat/lal-bungalow), [published hair services](https://www.gvhair.com/prices), [Square's explanation of processing time](https://squareup.com/help/us/en/article/6756-add-gap-times-to-your-square-appointments-services) and [Fresha's stock controls](https://www.fresha.com/help-center/knowledge-base/inventory/101332-track-and-manage-your-stock). The rupee amounts, timings and stock levels are illustrative. Enter the salon's own costs and supplier quantities before quoting customers.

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

The worker checks that the start page matches its build and the static files have the expected types before taking over. It keeps the previous build’s hashed files so an open register can still load a tool. The [update check](../src/services/appUpdates.js) runs on launch, on return to the tab, on reconnection and every 15 minutes while visible. An untouched launch can reload once during its first 15 seconds. A busy tab offers a refresh after the owner finishes their work. Updating app files never clears site data.

## Optional owner backup

A new local checkout works with no environment file. To try cloud backup in an isolated project, use the following steps.

1. Create an empty Supabase test project. Review and run the SQL inside `SUPABASE_TABLE_SETUP_SQL` in [supabaseStorage.js](../src/utils/supabaseStorage.js) once in its SQL editor. It sets up `public.user_salons`, owner policies and limited grants. Leave the Phase 2 scripts unapplied.
2. Set the test site's URL and permitted authentication redirects to the exact local origin you use. Use only synthetic accounts and records.
3. Copy [the example](../.env.example) to `.env.local`. Fill `VITE_SUPABASE_URL` with the hosted project URL and `VITE_SUPABASE_ANON_KEY` with its publishable key. Restart Vite. These values are visible in browser code.
4. Verify owner isolation and backup recovery before relying on sync. Keep a private JSON export before switching devices.

[Cloud configuration](../src/utils/cloudConfig.js) retains public connection settings for the original hosted app only on its exact HTTPS origin. A local checkout or preview without settings stays device-only. See [security and data handling](../SECURITY.md).
