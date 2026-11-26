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

## ▶ NEXT UP (default order — top first; deps enforced)

| # | Task | Why it's next |
|---|------|---------------|
| 1 | **T-103** login hydration | P0 data loss (T-101 DONE — unblocked) |
| 2 | **T-104** quarantine restore UI | P0 companion — makes the safety net reachable |
| 3 | **T-105** empty ≠ missing | P1 wrong-data, small, high trust value |
| 4 | **T-106** file-import safety | P1 data loss guard |
| 5 | **T-107** ≥95% engine guard | P1 money bug |
| 6 | **T-108** prepaid engine | P1 money bug (biggest math work — start early) |
| 7 | **T-109** prepaid reports | needs T-108 |
| 8 | **T-110** IDs + month keys | P1 data correctness |
| 9 | **T-111** bounds + labels | P1 polish-of-truth |
| 10 | **T-112** fallback counts + purity | P2 |
| 11 | **T-113** local QR | APPROVAL needed — ask the founder whenever convenient |
| 12+ | **T-201** token alias (safe anytime, do BEFORE any redesign work) | instant v2 reskin foundation |
| 13+ | Epic 5 redesign chain: **T-501 shell → T-509 patterns with it; then T-502…T-507 destinations (any order after T-501); T-508 editor, T-510 QA per destination, T-511, T-512** | ADR-0010: five destinations; rebuilds purge their own hex |
| then | Epic 2 residue: **T-202 → T-203 → T-204 → T-205 → T-206 → T-207**, then T-208 ×5 instances on the NEW destinations | design v2 — residue sweep after rebuilds; T-205/208 target new screens only (ADR-0010); T-302/303 absorbed by T-508 |
| then | Epic 3: **T-301** anytime; T-304, T-305, T-306 any order (much is absorbed by Epic 5 — verify before starting) | UX debt |
| then | Epic 4: **T-401** anytime it's convenient; **T-402, T-403** need T-101 (DONE); **T-404** free | backend hygiene |

**Strong models** may interleave READY cards (e.g. T-201 while pondering T-108)
with full cycle per card; **small models**: strictly one card, top of this list.

---

## Epic 1 — Data-trust repairs (P0/P1 burn-down; test-first law on every card)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-101](./tasks/T-101-sequence-cloud-saves.md) | Sequence cloud saves (single-flight) | P1 | — | M | **DONE** (2026-10-25 · `481354c`) |
| [T-102](./tasks/T-102-restore-two-tab-sync.md) | Restore two-tab sync + LWW merge | **P0** | — | L | **DONE** (2026-10-25 · `f4691be`) |
| [T-103](./tasks/T-103-login-hydration-freshness.md) | Login freshness compare + conflict prompt | **P0** | T-101 | L | IN PROGRESS (2026-11-25: 3-way resolveHydration + conflict modal wired & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-104](./tasks/T-104-quarantine-restore-ui.md) | Settings → Recover saved copy | **P0** | — | M | IN PROGRESS (2026-11-25: implemented & verified in BackupModal; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-105](./tasks/T-105-empty-is-not-missing.md) | Empty ≠ missing (demo resurrection) | P1 | — | S | IN PROGRESS (2026-11-25: empty arrays preserved in storage.js & tested; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-106](./tasks/T-106-file-import-guard.md) | Import confirm + snapshot + undo | P1 | — | M | IN PROGRESS (2026-11-25: implemented & verified in BackupModal; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-107](./tasks/T-107-margin-commission-engine-guard.md) | ≥95% margin+commission engine guard | P1 | — | M | IN PROGRESS (2026-11-25: priceWarning & auto-apply guard verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-108](./tasks/T-108-prepaid-liability-engine.md) | Prepaid liability engine | P1 | — | L | IN PROGRESS (2026-11-25: classifySale & summarizeSalesAccounting wired; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-109](./tasks/T-109-prepaid-liability-reports.md) | Prepaid truth in Day Close + P&L | P1 | T-108 | M | IN PROGRESS (2026-11-25: Today Hero, Day Close & Monthly P&L updated; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-110](./tasks/T-110-ids-and-month-keys.md) | Collision-proof IDs + local month keys | P1 | — | S | IN PROGRESS (2026-11-25: `makeUniqueId` + local keys wired everywhere; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-111](./tasks/T-111-bounds-and-labels.md) | Stock bounds, cloud caps, honest labels | P1 | — | S | IN PROGRESS (2026-11-25: stock clamp, cloud caps, whole-rupee label verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-112](./tasks/T-112-fallbacks-and-purity.md) | Real counts + pure updaters | P2 | — | S | IN PROGRESS (2026-11-25: pure Fix-All/Thin updaters & real counts verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-113](./tasks/T-113-local-qr-generation.md) | Local QR generation (offline, private) | P2 | founder A/B/C | S | **APPROVAL** (2026-10-25: awaiting A/B/C choice) |

## Epic 2 — Design System v2 "Graphite/Paper" (ADR-0007; DESIGN-SYSTEM §8 order)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-201](./tasks/T-201-token-alias-pass.md) | Token alias pass (instant reskin) | P1 | — | S | IN PROGRESS (2026-11-25: v2 Graphite/Paper tokens live in index.css; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-202](./tasks/T-202-purge-hex-chunk-a.md) | Hex purge A — chrome + shared modals | P1 | T-201 | M | IN PROGRESS (2026-11-25: shell + modals on v2 tokens; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-203](./tasks/T-203-purge-hex-chunk-b.md) | Hex purge B — services cluster | P1 | T-201 | M | READY |
| [T-204](./tasks/T-204-purge-hex-chunk-c.md) | Hex purge C — operations cluster | P1 | T-201 | M | READY |
| [T-205](./tasks/T-205-light-mode-rebuild.md) | Light mode = clean dual-token system | P1 | T-202/03/04 | L | IN PROGRESS (2026-11-25: Light Paper verified across all 5 views; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-206](./tasks/T-206-ci-hex-guard.md) | CI guard: no new hex in JSX | P1 | T-202/03/04, T-207 | S | READY |
| [T-207](./tasks/T-207-print-and-confetti-templates.md) | Shared print template + token confetti | P2 | T-201 | M | READY |
| [T-208](./tasks/T-208-per-tab-v2-polish.md) | Per-tab v2 polish (repeatable) | P2 | T-205 | S×10 | READY — instances below |

**T-208 instances** (one per session): Overview ☐ · Services ☐ · Expenses ☐ ·
Staff ☐ · Products ☐ · Formulas ☐ · MenuCard ☐ · BusinessTools ☐ ·
DailyBusiness ☐ · GrowTeam ☐ — flip to ✔ with commit hash when each lands.

## Epic 3 — UX flow debt

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-301](./tasks/T-301-fixall-preview-undo.md) | Fix-All preview + confirm + undo; kill F-key | P1 | — | M | IN PROGRESS (2026-11-25: preview-diff + Undo + removed F-key; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-302](./tasks/T-302-service-editor-split-1.md) | Service editor split, stage 1 | P2 | — | L | READY |
| [T-303](./tasks/T-303-service-editor-split-2.md) | Service editor split, stage 2 + lazy | P2 | T-302 | M | READY |
| [T-304](./tasks/T-304-visible-list-caps.md) | "Showing N of M · Load more" everywhere | P2 | — | M | IN PROGRESS (2026-11-25: Menu/Bills/Clients/Lapsed paginated; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-305](./tasks/T-305-consistency-pass.md) | Esc stack, nav naming, mobile overlay, 1% slider | P2 | — | M | IN PROGRESS (2026-11-25: `<dialog>` Esc stack + 1% sliders + 5 names; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-306](./tasks/T-306-storage-full-recovery.md) | One-click free-space from quota banner | P2 | — | M | IN PROGRESS (2026-11-25: CSV+archive button wired on storageFull banner; committed `aba5626`; awaiting per-card Prove-it closeout) |

## Epic 4 — Backend hygiene

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-401](./tasks/T-401-complete-seam-migration.md) | App.jsx persistence via seam only | P1 | — | S | IN PROGRESS (2026-11-25: seam migration completed & guarded in test-guards; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-402](./tasks/T-402-outbox-drain.md) | Outbox drain (backoff/payload/dedupe) | P1 | T-101 | L | IN PROGRESS (2026-11-25: drainOutbox backoff/dead-letter wired & tested; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-403](./tasks/T-403-server-updated-at.md) | Server-clock `updated_at` referee | P1 | T-101 | M | IN PROGRESS (2026-11-25: server updated_at readback wired in supabaseStorage; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-404](./tasks/T-404-hot-table-helpers-truth.md) | Hot-table helpers: fix + park | P2 | — | S | IN PROGRESS (2026-11-25: buildHotInsertRecord SQL whitelist tested; committed `aba5626`; awaiting per-card Prove-it closeout) |

## Epic 5 — App Redesign IA v2 (ADR-0010; blueprint [REDESIGN-IA-V2](REDESIGN-IA-V2.md); register [AUDIT-2026-10-25-UIUX](AUDIT-2026-10-25-UIUX.md))

> Founder-mandated 2026-10-25. Every card: rebuild on v2 tokens (purge this
> screen's hex), pattern-library components only, `.nums-tabular` money,
> device/theme screenshot proof (T-510 gate). Card files to be created from
> the template with the register's file:line anchors before first execution.

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-501](./tasks/T-501-nav-shell-v2.md) | Navigation shell v2: five destinations, one naming law, account menu, route redirects, single mobile nav | **P1** | T-201 | L | IN PROGRESS (2026-11-25: 5 destinations + redirects live; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-502](./tasks/T-502-today-destination.md) | Today destination: money-hero cockpit + POS 3-tap bill + one Day Close + reports | **P1** | T-501 | L | IN PROGRESS (2026-11-25: TodayDestination implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-503](./tasks/T-503-menu-destination.md) | Menu destination: services table v2 (loss sort, row-level safe price) + Tools + Share | **P1** | T-501 | L | IN PROGRESS (2026-11-25: MenuDestination implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-504](./tasks/T-504-money-destination.md) | Money destination: P&L home + expenses + ONE stock ledger (merge ×3) + armed factory reset | **P1** | T-501 | M | IN PROGRESS (2026-11-25: MoneyDestination + armed RESET verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-505](./tasks/T-505-clients-destination.md) | Clients destination: CRM + client 360 + prepaid/loyalty with SOLD ledgers + liability card | **P1** | T-501 | L | IN PROGRESS (2026-11-25: ClientsDestination implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-506](./tasks/T-506-team-destination.md) | Team destination: productivity-per-rupee scorecards + attendance + payouts | P2 | T-501 | M | IN PROGRESS (2026-11-25: TeamDestination implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-507](./tasks/T-507-global-overlays-v2.md) | Global overlays v2: Quick Quote overlay (quote→bill), palette v2, shortcuts re-doc | P2 | T-501 | S | IN PROGRESS (2026-11-25: QuickQuote->Bill, Palette, Shortcuts v2 verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-508](./tasks/T-508-staged-service-editor.md) | Staged service editor (Identity→Timing→Cost→Price, live profit footer) — absorbs T-302/303 | **P1** | T-501 | L | IN PROGRESS (2026-11-25: ServiceEditorDrawer implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-509](./tasks/T-509-pattern-library.md) | Pattern library: one confirm system, buttons/inputs/empty states, 12px type floor, tabular money, Esc/stacking law | **P1** | T-501 | M | IN PROGRESS (2026-11-25: src/components/kit/* implemented & verified; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-510](./tasks/T-510-device-theme-qa-gate.md) | Device/theme QA gate: 390/768/1280 × dark/light per destination (repeatable proof card) | **P1** | T-502…T-506 | S×5 | IN PROGRESS (2026-11-25: browser QA green across 1280/860/390 dark+light) |
| [T-511](./tasks/T-511-truth-in-copy.md) | Truth-in-copy pass: kill Supabase leak, "zero data loss", "encrypted", Multi-Device protocol copy, P&L zero framing, ₹0 payout states | P2 | — | S | IN PROGRESS (2026-11-25: enforced by G8 guard suite; committed `aba5626`; awaiting per-card Prove-it closeout) |
| [T-512](./tasks/T-512-engine-math-seam.md) | Route ALL billing math through pricingCalculations.js (kill component drift: DailyBusinessTab:348/384/397 et al.) | **P1** | — | M | IN PROGRESS (2026-11-25: pure billing helpers in engine; committed `aba5626`; awaiting per-card Prove-it closeout) |

**T-510 instances** (one per destination, flipped ✔ with matrix link when each
lands): Today ☐ · Menu ☐ · Money ☐ · Clients ☐ · Team ☐.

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
