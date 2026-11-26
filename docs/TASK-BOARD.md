# TASK BOARD — the single work queue (STATUS lives HERE only)

> **Phase 1 "Trust & Craft" is active** (ROADMAP v2, ADR-0008). This board is
> its full decomposition into 43 task cards (ADR-0009 + ADR-0010) — one card =
> one AI session. Card files live in [`docs/tasks/`](./tasks/); how to execute
> them is law in [rule 04](../.agents/rules/04-task-execution.md).

## 👋 Founder — you never need to brief technically

Paste this into ANY AI tool to get the next piece of work done safely:

> Read AGENTS.md and .agents/memory/MEMORY.md first. Follow rule 02 (session
> protocol) and rule 04 (task execution). Do the top READY task from
> docs/TASK-BOARD.md — read its card file fully first. Run all verification
> gates, paste the proof, update the board and memory, and commit.

For a specific task, say: "Do task T-105 from the task board." For emergencies,
use [PLAYBOOKS.md](./PLAYBOOKS.md).

## 🤖 AI — rules of this board

- Execute per [rule 04](../.agents/rules/04-task-execution.md): pre-flight →
  one card → gates with receipts → commit `[T-NNN]` → update this board +
  MEMORY. READY = dependencies all DONE. Never start a BLOCKED/APPROVAL card.
- **Status values**: `READY` · `IN PROGRESS` (only with a WIP note in MEMORY) ·
  `BLOCKED` (reason + date) · `STALE` (code no longer matches card anchors) ·
  `APPROVAL` (waiting on founder decision) · `DONE` (date + commit hash).
- **You may** flip your own card's status and fix card recipes with evidence.
  **You may NOT** reorder the queue, change scope, or add phases — that's
  ROADMAP change control (ADR + founder).
- When every Epic 1–4 card is DONE: Phase 1 exit criteria review (ROADMAP), then
  decompose Phase 2 into cards (first task of Phase 2, per the template).

## ▶ NEXT UP (Phase 1 closed 2026-11-26 — Phase 2 prep is next)

| # | Task | Why it's next |
|---|------|---------------|
| 1 | **Founder physical-phone check** | Only remaining manual Phase 1 sign-off: founder tests Graphite dark + Paper light on a real budget Android phone in daylight and at night |
| 2 | **Phase 2 decomposition** | First task of Phase 2 (ROADMAP): write Phase 2 cards (`salons`, `salon_members`, roles, server-issued bill numbers, 1,000-scenario sync gate) using `docs/tasks/_TEMPLATE.md` |
| 3 | **Phase 2 schema design (on paper)** | Draft additive SQL migration & RLS policies for founder approval BEFORE touching live Supabase (`Shiv Unisex` protection) |

> **Phase 1 closeout status (2026-11-26):** 40 cards `DONE`, 2 cards `SUPERSEDED` (`T-302`/`T-303` absorbed by `T-508`), 1 card `DEFERRED` by founder choice (`T-113` Option C), `0` `READY` / `0` `IN PROGRESS` / `0` `BLOCKED` cards remaining.

---

## Epic 1 — Data-trust repairs (P0/P1 burn-down; test-first law on every card)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-101](./tasks/T-101-sequence-cloud-saves.md) | Sequence cloud saves (single-flight) | P1 | — | M | **DONE** (2026-10-25 · `481354c`) |
| [T-102](./tasks/T-102-restore-two-tab-sync.md) | Restore two-tab sync + LWW merge | **P0** | — | L | **DONE** (2026-10-25 · `f4691be`) |
| [T-103](./tasks/T-103-login-hydration-freshness.md) | Login freshness compare + conflict prompt | **P0** | T-101 | L | **DONE** (2026-11-26 · `aba5626` + 120-scenario `S6.1` closeout) |
| [T-104](./tasks/T-104-quarantine-restore-ui.md) | Settings → Recover saved copy | **P0** | — | M | **DONE** (2026-11-26 · `aba5626` + envelope unwrap & pre-restore backup closeout) |
| [T-105](./tasks/T-105-empty-is-not-missing.md) | Empty ≠ missing (demo resurrection) | P1 | — | S | **DONE** (2026-11-26 · `aba5626`) |
| [T-106](./tasks/T-106-file-import-guard.md) | Import confirm + snapshot + undo | P1 | — | M | **DONE** (2026-11-26 · `aba5626` + `IMPORT_UNDO_KEY` & 10s Undo toast closeout) |
| [T-107](./tasks/T-107-margin-commission-engine-guard.md) | ≥95% margin+commission engine guard | P1 | — | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-108](./tasks/T-108-prepaid-liability-engine.md) | Prepaid liability engine | P1 | — | L | **DONE** (2026-11-26 · `aba5626`) |
| [T-109](./tasks/T-109-prepaid-liability-reports.md) | Prepaid truth in Day Close + P&L | P1 | T-108 | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-110](./tasks/T-110-ids-and-month-keys.md) | Collision-proof IDs + local month keys | P1 | — | S | **DONE** (2026-11-26 · `aba5626`) |
| [T-111](./tasks/T-111-bounds-and-labels.md) | Stock bounds, cloud caps, honest labels | P1 | — | S | **DONE** (2026-11-26 · `aba5626` + Vitest bounds/label regression) |
| [T-112](./tasks/T-112-fallbacks-and-purity.md) | Real counts + pure updaters | P2 | — | S | **DONE** (2026-11-26 · `aba5626`) |
| [T-113](./tasks/T-113-local-qr-generation.md) | Local QR generation (offline, private) | P2 | founder A/B/C | S | **DEFERRED** (2026-11-26 · founder chose Option C; `api.qrserver.com` removed with legacy `GrowTeamTab.jsx`) |

## Epic 2 — Design System v2 "Graphite/Paper" (ADR-0007; DESIGN-SYSTEM §8 order)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-201](./tasks/T-201-token-alias-pass.md) | Token alias pass (instant reskin) | P1 | — | S | **DONE** (2026-11-26 · `aba5626`) |
| [T-202](./tasks/T-202-purge-hex-chunk-a.md) | Hex purge A — chrome + shared modals | P1 | T-201 | M | **DONE** (2026-11-26 · `aba5626` + G9 zero-hex verified) |
| [T-203](./tasks/T-203-purge-hex-chunk-b.md) | Hex purge B — services cluster | P1 | T-201 | M | **DONE** (2026-11-26 · legacy cluster pruned, active services on v2 tokens, 0 hex) |
| [T-204](./tasks/T-204-purge-hex-chunk-c.md) | Hex purge C — operations cluster | P1 | T-201 | M | **DONE** (2026-11-26 · legacy cluster pruned, active destinations on v2 tokens, 0 hex) |
| [T-205](./tasks/T-205-light-mode-rebuild.md) | Light mode = clean dual-token system | P1 | T-202/03/04 | L | **DONE** (2026-11-26 · single `.light` block verified by G9 + 3-viewport Light QA) |
| [T-206](./tasks/T-206-ci-hex-guard.md) | CI guard: no new hex in JSX | P1 | T-202/03/04, T-207 | S | **DONE** (2026-11-26 · `scripts/design-hex-baseline.json` + G9 live in `test-guards.js`) |
| [T-207](./tasks/T-207-print-and-confetti-templates.md) | Shared print template + token confetti | P2 | T-201 | M | **DONE** (2026-11-26 · `src/design/tokens.js` + `src/utils/printTemplate.js`) |
| [T-208](./tasks/T-208-per-tab-v2-polish.md) | Per-tab v2 polish (repeatable) | P2 | T-205 | S×5 | **DONE** (2026-11-26 · verified across all 5 v2 destinations) |

**T-208 instances** (v2 destinations, ADR-0010): Today ✔ · Menu ✔ · Money ✔ · Clients ✔ · Team ✔ (legacy 10-tab list superseded by Epic 5).

## Epic 3 — UX flow debt

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-301](./tasks/T-301-fixall-preview-undo.md) | Fix-All preview + confirm + undo; kill F-key | P1 | — | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-302](./tasks/T-302-service-editor-split-1.md) | Service editor split, stage 1 | P2 | — | L | **SUPERSEDED** by T-508 (2026-11-26 · `ServiceEditorDrawer.jsx` live, `AddEditServiceModal.jsx` deleted) |
| [T-303](./tasks/T-303-service-editor-split-2.md) | Service editor split, stage 2 + lazy | P2 | T-302 | M | **SUPERSEDED** by T-508 (2026-11-26 · lazy `ServiceEditorDrawer` chunk 6.55KB gz) |
| [T-304](./tasks/T-304-visible-list-caps.md) | "Showing N of M · Load more" everywhere | P2 | — | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-305](./tasks/T-305-consistency-pass.md) | Esc stack, nav naming, mobile overlay, 1% slider | P2 | — | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-306](./tasks/T-306-storage-full-recovery.md) | One-click free-space from quota banner | P2 | — | M | **DONE** (2026-11-26 · `aba5626`) |

## Epic 4 — Backend hygiene

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-401](./tasks/T-401-complete-seam-migration.md) | App.jsx persistence via seam only | P1 | — | S | **DONE** (2026-11-26 · `aba5626` + all `src/components/**` enforced in G8) |
| [T-402](./tasks/T-402-outbox-drain.md) | Outbox drain (backoff/payload/dedupe) | P1 | T-101 | L | **DONE** (2026-11-26 · `aba5626` + 120-op storm `S6.3` & Settings/Backup dead-letter UI) |
| [T-403](./tasks/T-403-server-updated-at.md) | Server-clock `updated_at` referee | P1 | T-101 | M | **DONE** (2026-11-26 · `aba5626` + ±24h skew proof `S6.2`) |
| [T-404](./tasks/T-404-hot-table-helpers-truth.md) | Hot-table helpers: fix + park | P2 | — | S | **DONE** (2026-11-26 · `aba5626`) |

## Epic 5 — App Redesign IA v2 (ADR-0010; blueprint [REDESIGN-IA-V2](REDESIGN-IA-V2.md); register [AUDIT-2026-10-25-UIUX](AUDIT-2026-10-25-UIUX.md))

> Founder-mandated 2026-10-25. Every card: rebuild on v2 tokens (purge this
> screen's hex), pattern-library components only, `.nums-tabular` money,
> device/theme screenshot proof (T-510 gate).

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-501](./tasks/T-501-nav-shell-v2.md) | Navigation shell v2: five destinations, one naming law, account menu, route redirects, single mobile nav | **P1** | T-201 | L | **DONE** (2026-11-26 · `aba5626` + legacy `MobileSalonDock.jsx` pruned) |
| [T-502](./tasks/T-502-today-destination.md) | Today destination: money-hero cockpit + POS 3-tap bill + one Day Close + reports | **P1** | T-501 | L | **DONE** (2026-11-26 · `aba5626` + `printTemplate` + 3-viewport Dark/Light QA) |
| [T-503](./tasks/T-503-menu-destination.md) | Menu destination: services table v2 (loss sort, row-level safe price) + Tools + Share | **P1** | T-501 | L | **DONE** (2026-11-26 · `aba5626` + 3-viewport Dark/Light QA) |
| [T-504](./tasks/T-504-money-destination.md) | Money destination: P&L home + expenses + ONE stock ledger (merge ×3) + armed factory reset | **P1** | T-501 | M | **DONE** (2026-11-26 · `aba5626` + `printTemplate` + 3-viewport Dark/Light QA) |
| [T-505](./tasks/T-505-clients-destination.md) | Clients destination: CRM + client 360 + prepaid/loyalty with SOLD ledgers + liability card | **P1** | T-501 | L | **DONE** (2026-11-26 · `aba5626` + 3-viewport Dark/Light QA) |
| [T-506](./tasks/T-506-team-destination.md) | Team destination: productivity-per-rupee scorecards + attendance + payouts | P2 | T-501 | M | **DONE** (2026-11-26 · `aba5626` + `printTemplate` + 3-viewport Dark/Light QA) |
| [T-507](./tasks/T-507-global-overlays-v2.md) | Global overlays v2: Quick Quote overlay (quote→bill), palette v2, shortcuts re-doc | P2 | T-501 | S | **DONE** (2026-11-26 · `aba5626`) |
| [T-508](./tasks/T-508-staged-service-editor.md) | Staged service editor (Identity→Timing→Cost→Price, live profit footer) — absorbs T-302/303 | **P1** | T-501 | L | **DONE** (2026-11-26 · `aba5626` + `AddEditServiceModal.jsx` deleted + live QA) |
| [T-509](./tasks/T-509-pattern-library.md) | Pattern library: one confirm system, buttons/inputs/empty states, 12px type floor, tabular money, Esc/stacking law | **P1** | T-501 | M | **DONE** (2026-11-26 · `aba5626`) |
| [T-510](./tasks/T-510-device-theme-qa-gate.md) | Device/theme QA gate: 390/768/1280 × dark/light per destination (repeatable proof card) | **P1** | T-502…T-506 | S×5 | **DONE** (2026-11-26 · 30/30 matrix PASS, `0` console errors, `0` horizontal overflow) |
| [T-511](./tasks/T-511-truth-in-copy.md) | Truth-in-copy pass: kill Supabase leak, "zero data loss", "encrypted", Multi-Device protocol copy, P&L zero framing, ₹0 payout states | P2 | — | S | **DONE** (2026-11-26 · `aba5626` + enforced by G8) |
| [T-512](./tasks/T-512-engine-math-seam.md) | Route ALL billing math through pricingCalculations.js (kill component drift: DailyBusinessTab:348/384/397 et al.) | **P1** | — | M | **DONE** (2026-11-26 · `aba5626` + enforced by G8) |

**T-510 instances** (`390×844` / `768×1024` / `1280×720` × Dark Graphite & Light Paper): Today ✔ · Menu ✔ · Money ✔ · Clients ✔ · Team ✔.

**Sequencing law (ADR-0010)**: T-103…T-113 stay first (trust before beauty);
T-201 before all Epic 5; destination rebuilds purge their own hex so
T-202/203/204 become residue sweeps; **T-205 + T-208 run only after their
target destination lands**; T-302/303 retire when T-508 is DONE (flip to
SUPERSEDED here with hash).

---

## Card lifecycle & maintenance law (ADR-0009)

1. **Status only changes here** — cards stay evergreen (priority/deps/recipe).
2. DONE requires: gate receipts + failing-first test + commit `[T-NNN]` + MEMORY
   entry (rule 04 §5 — no exceptions, founder included).
3. **Staleness**: code drifted from a card's anchors → mark STALE with one line
   here + OPEN ITEM in MEMORY; the founder decides rewrite vs. verify-and-close.
4. **New cards**: mid-phase discoveries become cards via the
   [template](./tasks/_TEMPLATE.md) with the next ID in the epic; scope beyond
   the phase needs the ROADMAP change-control path.
5. **Next phase**: decomposing Phase 2 into cards is Phase 2's first task
   (template + ROADMAP Phase 2 epics + EDGE-CASES as sources).
6. This board, the template, every card's required sections, rule 04, and
   PLAYBOOKS are protected by **guard suite G7** — the build fails if the
   execution system is deleted or hollowed out.
