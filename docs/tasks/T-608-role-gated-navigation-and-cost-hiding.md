# T-608 · Role-gated navigation & secret-cost hiding across all 5 destinations

> PRIORITY: **P0** · EPIC: Phase 2 E2 (role permissions & route guards) · DEPENDS: T-605, T-607 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 2; ARCHITECTURE §4; REDESIGN-IA-V2 §2

## Why (plain language — the salon owner's stake)
A Receptionist needs to book appointments and generate client bills, and a Stylist needs to see the menu prices — but neither should see your shop rent, product wholesale prices, profit margins, Monthly P&L, or reset your whole database. This card locks every screen, tab, command palette entry, and shortcut to the logged-in user's role.

## What exists today (anchors — VERIFY EACH before editing)
- `src/navigation/destinations.js` — `DESTINATIONS` (`today`, `menu`, `money`, `clients`, `team`), `resolveDestination`, `resolveRoute`.
- `src/App.jsx:1733-1864` — `paletteTabs`, `paletteActions`, keyboard shortcuts `1`–`5`, and destination switch rendering.
- `src/components/Sidebar.jsx`, `src/components/MobileBottomNav.jsx`, `src/components/Navbar.jsx`.
- `src/components/modals/BackupModal.jsx` & `src/components/modals/SettingsModal.jsx` — destructive factory reset & salon pricing defaults.

## Rules you must NOT break
- Guard `G8` checks `DESTINATIONS.length === 5` — keep `DESTINATIONS` intact and export a pure `getVisibleDestinations(role)` / `canAccessRoute(role, dest, subTab)` helper alongside it (do not break `G8`!).
- `owner` and offline solo mode keep 100% full access to all 5 destinations (`Today`, `Menu`, `Money`, `Clients`, `Team`).
- Role matrix (`ROADMAP.md`):
  - `owner`: all 5 destinations + team access + factory reset + salon settings.
  - `manager`: all 5 destinations except billing/ownership/factory-reset & owner invite removal.
  - `receptionist`: `Today` (Bill/Appointments/Day Close tender totals only — no profit column), `Menu` (price-only Services & Rate Card — no Cost/Margin/Tools), `Clients` (Directory/Prepaid — no profit LTV). Never `Money` or `Team` payroll.
  - `stylist`: `Today` (own Appointments + personal day view), `Menu` (price-only Services & Rate Card), `Team` (own Scorecard & Attendance only). Never `Money`, `Clients` full export, or other staff pay.
- No hardcoded hex (`G9`); `0` `window.confirm` (`G8`).

## Recipe (follow in order; do not improvise)
1. Write failing-first Vitest + guard tests:
   - `canAccessRoute('stylist', 'money') === false`; `canAccessRoute('receptionist', 'money') === false`.
   - Render `App` / destinations under mocked `stylist` and `receptionist` role props: assert "Monthly P&L", "Operating Expenses", "Base Cost", "Net Margin", "Factory Reset", and "Backup Export" are NOT rendered in the DOM.
2. Add pure role-permission matrix (`ROLE_CAPABILITIES`, `getDestinationsForRole`, `canAccessRoute`) in `src/navigation/destinations.js`.
3. Gate `Sidebar`, `MobileBottomNav`, `CommandPalette` (`paletteTabs`/`paletteActions`), keyboard shortcuts `1`–`5`, and destination guards in `App.jsx` so unauthorized URLs/shortcuts bounce cleanly to the role's default home.
4. Hide Cost/Margin/Profit columns & "Review & Fix All" in `MenuDestination.jsx` and hide Profit KPIs in `TodayDestination.jsx` / `ClientsDestination.jsx` whenever role lacks `viewCosts`; lock factory reset / JSON export in `BackupModal.jsx` to `owner` (or solo offline mode).

### Decision default
Default: when offline solo (not joined to a multi-user salon), `role = 'owner'` so existing single-owner workflows change 0%.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first role-gating Vitest suite seen failing → passing across all 4 roles (`owner`, `manager`, `receptionist`, `stylist`).
2. `npm test` → exit 0 (`G8`/`G9` intact).
3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Guard `G8` (`DESTINATIONS.length === 5`) breaks → keep `DESTINATIONS` unchanged and filter via new helper.
- Any cost/salary/profit text leaks in rendered `stylist` DOM → STOP and redact before continuing.

## Finish line (rule 04 §3)
- Commit `feat(roles): role-gated destinations, routes & cost-field hiding [T-608]` → board DONE → MEMORY entry.
