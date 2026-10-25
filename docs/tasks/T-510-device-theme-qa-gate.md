# T-510 · Device & theme QA gate — every destination, every screen class (repeatable)

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-502…T-506 · SIZE: S×5 (one instance per destination)
> Founding source: AUDIT-2026-10-25-UIUX (§10 device matrix method) + REDESIGN-IA-V2 §5

## Why (plain language — the salon owner's stake)
India runs this app on budget phones in daylight; the US will run it on
laptops. Every redesigned screen must be PROVEN at phone/tablet/desktop sizes
in both dark and light — photographed, not assumed. This card is the proof
machine, run once per destination.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- Method proven in the 2026-10-25 audit: dev server + in-app browser,
  `setViewportSize` (390×844 / 768×1024 / 1280×720), theme toggle, screenshot
  per view, error trap `window.__uiErrors`, overflow check
  (`scrollWidth > clientWidth`), tiny-control count (<32px).
- `docs/RELEASE.md` — manual drills (offline/backup/crash/slow-device) that this gate complements.
- Known bar: 0 console errors across a full walkthrough (session 8) — that's the floor.

## Rules you must NOT break
- Read-only for app code: this card changes NO components (defects found → file to the owning card or a new register row; only trivially-safe fixes may ride if already scoped).
- Screenshots archived under `.zcode/` session artifacts or `docs/releases/` per RELEASE.md conventions — never into `src/`.
- Gate is BLOCKING: a destination's Epic-5 card is not DONE until its T-510 instance passes (board law note).

## Recipe (follow in order; do not improvise)
1. Boot `npm run dev`; open the destination at 1280×720 dark.
2. Walk EVERY view class in the destination (home + each section + primary modal/drawer + empty state): screenshot each.
3. Repeat at 390×844 (bottom bar, sheets, touch targets) and 768×1024.
4. Toggle light theme; re-shoot home + densest screen; check gold-on-light contrast and dark-island leftovers (DES-4).
5. Collect: `window.__uiErrors` (must be 0), horizontal overflow (must be false per width), controls <32px (list them), `.nums-tabular` on money (spot-check), icon-only buttons aria-labeled (spot-check).
6. Verdict per view: PASS / defect→register row (AUDIT doc §additions) / blocker→owning card.
7. Paste the matrix into the session MEMORY entry; flip this instance ✔ on the board.

### Decision default
Default: defects ≤3 P3s may pass with register rows; any P1/P2 visual defect blocks the destination card. Escalate only if founder accepts a known-p3 list.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: N/A (read-only proof card) — instead paste the FULL matrix (view × viewport × theme = PASS/defect) in the session entry.
2. `npm test` exit 0 after any docs updates (paste verdicts). 3. `npm run build` unchanged-clean (paste) when docs touched.
4. Evidence: screenshot set archived + linked; error trap 0; overflow false ×3 widths.

## Stop conditions (never improvise past these)
- A defect requires code change → STOP editing; file to owning card (this card proves, it doesn't fix).
- Dev server/browser tooling fails → record, resume next session; do not mark instance ✔ without the matrix.
- Context <30% before starting walkthrough → defer instance.

## Finish line (rule 04 §3)
- Commit `docs(qa): T-510 <destination> device/theme matrix [T-510]` → board instance ✔ → MEMORY entry with matrix.
