# TASK BOARD — the single work queue (STATUS lives HERE only)

> **Phase 1 "Trust & Craft" is active** (ROADMAP v2, ADR-0008). This board is
> its full decomposition into 31 task cards (ADR-0009) — one card = one AI
> session. Card files live in [`docs/tasks/`](./tasks/); how to execute them is
> law in [rule 04](../.agents/rules/04-task-execution.md).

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
| 1 | **T-102** two-tab sync | P0 data loss, no dependencies — the single scariest live bug |
| 2 | **T-101** sequence cloud saves | P1, unblocks T-103/T-402/T-403 |
| 3 | **T-103** login hydration | P0 data loss (needs T-101) |
| 4 | **T-104** quarantine restore UI | P0 companion — makes the safety net reachable |
| 5 | **T-105** empty ≠ missing | P1 wrong-data, small, high trust value |
| 6 | **T-106** file-import safety | P1 data loss guard |
| 7 | **T-107** ≥95% engine guard | P1 money bug |
| 8 | **T-108** prepaid engine | P1 money bug (biggest math work — start early) |
| 9 | **T-109** prepaid reports | needs T-108 |
| 10 | **T-110** IDs + month keys | P1 data correctness |
| 11 | **T-111** bounds + labels | P1 polish-of-truth |
| 12 | **T-112** fallback counts + purity | P2 |
| 13 | **T-113** local QR | APPROVAL needed — ask the founder whenever convenient |
| 14+ | Epic 2 chain: **T-201 → T-202 → T-203 → T-204 → T-205 → T-207 → T-206**, then T-208 ×10 instances | design v2 migration (T-202/203/204 may run in any order once T-201 lands) |
| then | Epic 3: **T-301 → T-302 → T-303**; T-304, T-305, T-306 any order | UX debt |
| then | Epic 4: **T-401** anytime it's convenient; **T-402, T-403** need T-101; **T-404** free | backend hygiene |

**Strong models** may interleave READY cards (e.g. T-201 while pondering T-108)
with full cycle per card; **small models**: strictly one card, top of this list.

---

## Epic 1 — Data-trust repairs (P0/P1 burn-down; test-first law on every card)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-101](./tasks/T-101-sequence-cloud-saves.md) | Sequence cloud saves (single-flight) | P1 | — | M | READY |
| [T-102](./tasks/T-102-restore-two-tab-sync.md) | Restore two-tab sync + LWW merge | **P0** | — | L | READY |
| [T-103](./tasks/T-103-login-hydration-freshness.md) | Login freshness compare + conflict prompt | **P0** | T-101 | L | READY |
| [T-104](./tasks/T-104-quarantine-restore-ui.md) | Settings → Recover saved copy | **P0** | — | M | READY |
| [T-105](./tasks/T-105-empty-is-not-missing.md) | Empty ≠ missing (demo resurrection) | P1 | — | S | READY |
| [T-106](./tasks/T-106-file-import-guard.md) | Import confirm + snapshot + undo | P1 | — | M | READY |
| [T-107](./tasks/T-107-margin-commission-engine-guard.md) | ≥95% margin+commission engine guard | P1 | — | M | READY |
| [T-108](./tasks/T-108-prepaid-liability-engine.md) | Prepaid liability engine | P1 | — | L | READY |
| [T-109](./tasks/T-109-prepaid-liability-reports.md) | Prepaid truth in Day Close + P&L | P1 | T-108 | M | READY |
| [T-110](./tasks/T-110-ids-and-month-keys.md) | Collision-proof IDs + local month keys | P1 | — | S | READY |
| [T-111](./tasks/T-111-bounds-and-labels.md) | Stock bounds, cloud caps, honest labels | P1 | — | S | READY |
| [T-112](./tasks/T-112-fallbacks-and-purity.md) | Real counts + pure updaters | P2 | — | S | READY |
| [T-113](./tasks/T-113-local-qr-generation.md) | Local QR generation (offline, private) | P2 | founder A/B/C | S | **APPROVAL** (2026-10-25: awaiting A/B/C choice) |

## Epic 2 — Design System v2 "Graphite/Paper" (ADR-0007; DESIGN-SYSTEM §8 order)

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-201](./tasks/T-201-token-alias-pass.md) | Token alias pass (instant reskin) | P1 | — | S | READY |
| [T-202](./tasks/T-202-purge-hex-chunk-a.md) | Hex purge A — chrome + shared modals | P1 | T-201 | M | READY |
| [T-203](./tasks/T-203-purge-hex-chunk-b.md) | Hex purge B — services cluster | P1 | T-201 | M | READY |
| [T-204](./tasks/T-204-purge-hex-chunk-c.md) | Hex purge C — operations cluster | P1 | T-201 | M | READY |
| [T-205](./tasks/T-205-light-mode-rebuild.md) | Light mode = clean dual-token system | P1 | T-202/03/04 | L | READY |
| [T-206](./tasks/T-206-ci-hex-guard.md) | CI guard: no new hex in JSX | P1 | T-202/03/04, T-207 | S | READY |
| [T-207](./tasks/T-207-print-and-confetti-templates.md) | Shared print template + token confetti | P2 | T-201 | M | READY |
| [T-208](./tasks/T-208-per-tab-v2-polish.md) | Per-tab v2 polish (repeatable) | P2 | T-205 | S×10 | READY — instances below |

**T-208 instances** (one per session): Overview ☐ · Services ☐ · Expenses ☐ ·
Staff ☐ · Products ☐ · Formulas ☐ · MenuCard ☐ · BusinessTools ☐ ·
DailyBusiness ☐ · GrowTeam ☐ — flip to ✔ with commit hash when each lands.

## Epic 3 — UX flow debt

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-301](./tasks/T-301-fixall-preview-undo.md) | Fix-All preview + confirm + undo; kill F-key | P1 | — | M | READY |
| [T-302](./tasks/T-302-service-editor-split-1.md) | Service editor split, stage 1 | P2 | — | L | READY |
| [T-303](./tasks/T-303-service-editor-split-2.md) | Service editor split, stage 2 + lazy | P2 | T-302 | M | READY |
| [T-304](./tasks/T-304-visible-list-caps.md) | "Showing N of M · Load more" everywhere | P2 | — | M | READY |
| [T-305](./tasks/T-305-consistency-pass.md) | Esc stack, nav naming, mobile overlay, 1% slider | P2 | — | M | READY |
| [T-306](./tasks/T-306-storage-full-recovery.md) | One-click free-space from quota banner | P2 | — | M | READY |

## Epic 4 — Backend hygiene

| Card | Title | Pri | Depends | Size | STATUS |
|------|-------|-----|---------|------|--------|
| [T-401](./tasks/T-401-complete-seam-migration.md) | App.jsx persistence via seam only | P1 | — | S | READY |
| [T-402](./tasks/T-402-outbox-drain.md) | Outbox drain (backoff/payload/dedupe) | P1 | T-101 | L | READY |
| [T-403](./tasks/T-403-server-updated-at.md) | Server-clock `updated_at` referee | P1 | T-101 | M | READY |
| [T-404](./tasks/T-404-hot-table-helpers-truth.md) | Hot-table helpers: fix + park | P2 | — | S | READY |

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
