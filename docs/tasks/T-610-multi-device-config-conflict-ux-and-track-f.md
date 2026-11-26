# T-610 · Multi-device config conflict UX & DS v2 component normalization (Track F)

> PRIORITY: P2 · EPIC: Phase 2 E3 & Design Track F · DEPENDS: T-602, T-606, T-608 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 3 ("replace manual protocol with real conflict UX") & Design Track F ("component library normalization completed")

## Why (plain language — the salon owner's stake)
If an Owner and a Manager both edit salon settings (like GST rate or opening hours) from separate devices while offline, we shouldn't silently discard one person's change or tell staff to "wait and sync manually." A calm, plain-language prompt lets them keep the right setting in one tap, while Track F finishes unifying every remaining form/table pattern onto the v2 UI kit.

## What exists today (anchors — VERIFY EACH before editing)
- `src/App.jsx:2273-2339` — `syncConflict` `ModalDialog` (handles login divergence; no field-level settings conflict prompt yet).
- `src/utils/phase2Sync.js` — `mergeConfigObjects` (added in `T-602`).
- `src/components/kit/` — `Button`, `Input` (`Field`/`TextInput`/`SelectInput`), `MoneyText`, `StatusBadge`, `EmptyState`, `ModalDialog`, `ConfirmDialog`.
- `src/components/modals/` — `AddEditExpenseModal.jsx`, `AddEditProductModal.jsx`, `AddEditStaffModal.jsx`, `SettingsModal.jsx`.

## Rules you must NOT break
- Zero hardcoded hex/rgba in JSX (`G9`), zero `window.confirm`/`alert` (`G8`).
- Plain-language conflict labels (e.g. `"Default Margin Target"`, never `"salonInfo.defaultTargetMargin"`).
- Track F normalization must NOT alter math behavior or break existing `UiKitAndDestinations.test.jsx` tests.
- All modals keep Escape-to-close and `44px` touch targets (`rule 03`).

## Recipe (follow in order; do not improvise)
1. Write failing-first Vitest tests in `src/components/__tests__/UiKitAndDestinations.test.jsx`:
   - Field-level config conflict modal renders plain-language setting name, "This device" value vs "Teammate update" value, and resolves cleanly on user choice without losing uncontested settings.
   - Verify remaining legacy modal inputs (`AddEditExpenseModal`, `AddEditProductModal`, `AddEditStaffModal`) use `kit/*` `TextInput`/`SelectInput`/`Button`/`ModalDialog` primitives consistently.
2. Wire `mergeConfigObjects` conflict output in `App.jsx` remote-merge handler to queue `configConflict` banner/modal when two users changed the *same* setting key concurrently.
3. Complete DS v2 kit normalization pass across the remaining modals (`AddEditExpenseModal`, `AddEditProductModal`, `AddEditStaffModal`, `SettingsModal`) and tables (standardized header typography, `.nums-tabular`, `.focus-ring`).

### Decision default
Default: when non-setting arrays diverge, `T-602` tombstones + LWW per-entity resolve silently with zero modal; ONLY simultaneous edits to the same scalar `salonInfo`/`capacity` setting prompt the owner/manager.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first Vitest test for field-level config conflict modal → passing.
2. `npm test` → exit 0. 3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Modal triggers repeatedly on identical state → fix echo guard before finishing.
- Any `G8` / `G9` failure → resolve before finishing.

## Finish line (rule 04 §3)
- Commit `feat(sync,ui): multi-device config conflict UX & DS v2 Track F polish [T-610]` → board DONE → MEMORY entry.
