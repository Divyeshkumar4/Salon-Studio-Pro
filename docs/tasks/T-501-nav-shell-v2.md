# T-501 · Navigation shell v2 — five destinations, one naming law

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-201 · SIZE: L
> Founding source: AUDIT-2026-10-25-UIUX (NAV-1…NAV-11) + REDESIGN-IA-V2 §2

## Why (plain language — the salon owner's stake)
The same screen is called 2–4 different names depending on where you look
(sidebar, phone bar, search palette, page title). Users get lost, and help
becomes impossible ("go to Chemical Inventory" vs "Products" vs "Inventory").
One vocabulary in every surface = the app finally feels like one product.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/Sidebar.jsx:26–49` — group labels + 10 tab items (`label: 'Executive Dashboard'` … `'Business Growth Tools'`, `shortcut: '1'…'0'`).
- `src/components/MobileBottomNav.jsx:59–137` — 5 bottom items with DIFFERENT aria-labels (`'Daily Register & POS'`, `'Services price matrix'`, `'More salon tools…'`).
- `src/components/mobile/MobileSalonDock.jsx` — second mobile nav component (dual-nav drift, NAV-7).
- `src/App.jsx:1546–1555` — palette tab list with a THIRD naming scheme (`'Dashboard'`, `'Services Matrix'`, `'Grow & Team'`…).
- `src/App.jsx:1671–1683` — `tabKeyMap` number shortcuts 1–0 for ten tabs.
- `src/App.jsx:1775–1920` — `activeTab === '<id>'` lazy renders for the 10 tab ids.
- Breadcrumb + badge fusion: Sidebar renders loss badge (`11`) adjacent to shortcut digit (`1`) → a11y tree reads `111` (NAV-8).

## Rules you must NOT break
- Keep `React.lazy` code-splitting + budgets (initial ≤380KB gz, lazy ≤180KB).
- Keep all 10 legacy tab ids ROUTABLE (redirect map old→new for one release) — deep links and muscle memory must not 404.
- No hardcoded hex in any new/edited JSX — v2 tokens only (rule 03).
- Do NOT delete tab features — this card moves navigation ONLY; screen contents are rebuilt by T-502…T-507 (interim: old screens render inside new destinations).
- Print CSS (`.no-print`) must survive.
- Keyboard: no naked single-key actions without guards (App.jsx:1600–1616 guards stay).

## Recipe (follow in order; do not improvise)
1. Write the failing guard test first (see Prove it #1) and SEE it fail.
2. Create `src/navigation/destinations.js` — the ONE source: 5 destinations (today/menu/money/clients/team) with name, icon, old-tab-ids absorbed, badge definition; export `resolveDestination(oldTabId)`.
3. Sidebar.jsx → renders destinations from that module (groups die; collapsed icon mode stays); badge OR shortcut never both rendered adjacently (kills `111`).
4. MobileBottomNav.jsx → 5 items from the same module; merge-or-delete MobileSalonDock (one mobile nav survives; verify no other importer).
5. App.jsx palette list (1546–1555) + `tabKeyMap` (1–5 = destinations, 6–0 freed) read the module; breadcrumb + page H1 use destination names.
6. Route old tab ids → destinations via `resolveDestination` (keep `activeTab` state shape; introduce `activeDestination` derived).
7. Account menu: sync pill + theme + shortcuts + settings + backup collapse into ONE popover from the top bar (Navbar); remove duplicate toolbar buttons (POS-2/Duplicate Quick Quote/theme toggles, DES-5).

### Decision default
Default: keep `activeTab` internal ids unchanged this card (pure nav reskin + redirect); per-destination screen REBUILD is T-502+. Escalate to founder only if a legacy route cannot redirect cleanly.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first test: extend `src/utils/test-guards.js` G-suite — assert `destinations.js` exists, exposes exactly 5 destinations, Sidebar/MobileBottomNav/palette labels all resolve from it, and `resolveDestination('products') === 'money'` etc.; seen failing → passing.
2. `npm test` → exit 0, paste verdict lines.
3. `npm run build` → clean, paste the "built in" line.
4. `npm run test:budget` → green (nav change can shift chunk graph).
5. `npm run test:ui` → green.
6. Browser smoke: at 1280px and 390px — sidebar/bottom bar/palette/breadcrumb all show the FIVE names identically; old anchors (`#services`-style ids if any) land on the right destination; 0 console errors (error trap in console).

## Stop conditions (never improvise past these)
- Any anchor above no longer matches (staleness law, rule 04 §2.4).
- A screen cannot be housed in any destination without feature loss → STOP, log to MEMORY (blueprint gap), founder decides.
- 2 failed attempts on one step / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(nav): five-destination shell v2, one naming law [T-501]` → board STATUS → DONE (date+hash) → MEMORY entry → new traps → EDGE-CASES.md.
