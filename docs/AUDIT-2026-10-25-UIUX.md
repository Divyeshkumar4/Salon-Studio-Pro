# UI/UX & Methodology Audit — 2026-10-25 (Session 8)

> **Full-app audit ordered by the founder**: every tab, every sub-tab, every
> modal, every button, all device classes (390px phone / 1280px desktop /
> light + dark), plus methodology sweeps. Evidence = live browser walkthrough
> (DOM snapshots + screenshots, 0 console errors) + code sweeps with file:line.
> This register feeds **Epic 5 — App Redesign IA v2** ([ADR-0010](./adr/0010-app-redesign-ia-v2.md),
> cards T-501…T-510 on the [TASK-BOARD](./TASK-BOARD.md)).
>
> Severity: **P0** data loss · **P1** wrong money / broken or structurally
> harmful UX · **P2** UX defect with workaround · **P3** polish.
> Items marked **KNOWN-#** extend the EDGE-CASES Phase-1 burn-down (T-1xx cards).

---

## 1. The headline (plain language for the founder)

The app's **math and safety bones are strong** (0 console errors in a full
walkthrough; finalize has double-click + negative-profit guards; shortcuts
don't fire while typing). What is broken is **structure and storytelling**:

1. **The home screen doesn't tell me today's money.** The landing Dashboard
   leads with catalog health and an *expense* number; today's collections /
   profit / break-even progress live a tab away. A "profit-first OS" must open
   with today's profit.
2. **Everything has 2–4 different names.** The same destination is "Services &
   Pricing" (sidebar), "Services price matrix" (mobile), "Services Matrix"
   (command palette), inside a page titled "Service Catalog & Margin Engine".
   Users can't build a mental map — this IS the "scrambled" feeling.
3. **Features are filed in the wrong rooms.** Monthly P&L and Day Close live
   inside "Client Retention & Team" (a 9-section junk drawer); stock exists in
   3 places; Day Close exists in 2; pricing tools are split across 2 tabs.
4. **The profit story is computed but not shown** where decisions happen: the
   combo builder shows client savings, never salon profit; the service editor
   is a 20+-field endless form with no live profit preview; the discount
   simulator opens red-alarming at 0%.

---

## 2. Navigation & information architecture (structural — the redesign core)

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| NAV-1 | P1 | **4+ naming schemes for the same destinations** across sidebar / mobile bottom nav / command palette / breadcrumbs / in-page H1. Users cannot transfer learning between surfaces. | Sidebar.jsx:28–49 (`Executive Dashboard`, `Chemical Inventory`, `Financial Proofs`) vs MobileBottomNav.jsx:67–137 (`Executive Dashboard`, `Daily Register & POS`, `Services price matrix`) vs App.jsx:1546–1555 palette (`Dashboard`, `Daily Business`, `Services Matrix`, `Expenses & Overheads`, `Staff & Payroll`, `Products`, `Grow & Team`, `Rate Card`, `Formulas`, `Business Tools`) vs in-page H1s (`Service Catalog & Margin Engine`, `Business Strategy & Yield Engineering`, `Client Retention, Team Operations & Register Close`) |
| NAV-2 | P1 | **"Grow & Team" is a junk drawer**: 9 sub-tabs mixing CRM, retention sales, payroll, attendance, stock purchasing, monthly P&L, follow-ups, and day-close — three different jobs in one tab. | GrowTeamTab sub-tab list (live DOM): Memberships, Prepaid Packages, Gift Cards, Coupons & Loyalty, Team Duty & Payouts, Stock Orders, Monthly P&L, Follow-ups & Dues, Day Close & Cash |
| NAV-3 | P1 | **Day Close exists twice** (Daily Business + Grow "Day Close & Cash") — two registers to reconcile, unclear which is authoritative. | DailyBusinessTab Day Close + GrowTeamTab "Day Close & Cash" section |
| NAV-4 | P1 | **Stock exists three times**: Products tab ("Chemical Inventory"), Grow "Stock Orders", POS "Dispensary Stock" — three edits to keep one truth. | ProductsTab.jsx, GrowTeamTab (Stock Orders), DailyBusinessTab (Dispensary Stock) |
| NAV-5 | P1 | **Monthly P&L buried inside a client-retention tab** — the single most important owner report is 2 levels deep in the wrong room. | GrowTeamTab "Monthly P&L" sub-tab |
| NAV-6 | P2 | **Formulas as a standalone tab is an accountant's appendix** (5/10 in walkthrough); proofs belong inside service detail + a short "How pricing works" page. | FormulasTab.jsx (1,466 lines) |
| NAV-7 | P2 | **Two mobile nav components** (MobileBottomNav + MobileSalonDock) — overlapping responsibilities, drift risk. | src/components/MobileBottomNav.jsx + src/components/mobile/MobileSalonDock.jsx |
| NAV-8 | P3 | Sidebar **loss badge fuses with the shortcut digit** ("11" + "1" renders as `111` in a11y tree). | Live DOM read at 390px: "OperationsExecutive Dashboard111" |
| NAV-9 | P3 | Breadcrumb spacing defect ("ExecutiveDashboard") on the landing tab. | Live screenshot 2026-10-25 |
| NAV-10 | P2 | Daily Business uses a **5th nav pattern** (custom pressed-buttons Bill/Reports/CRM/Appointments/Stock instead of the tablist pattern other tabs use). | DailyBusinessTab section buttons (live DOM) |
| NAV-11 | P2 | Appointments are a **plain form + list — no calendar grid** (known vision gap; Phase 3 pro-calendar, but Today redesign must reserve the home for it). | DailyBusinessTab Appointments section |

## 3. Dashboard & profit storytelling

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| DASH-1 | P1 | **Landing tab has zero "today" content** — no today's collections/profit/bills/appointments. First money number shown is fixed cost ₹7,323/day. OverviewTab has no "today" string at all. | grep OverviewTab.jsx: no Today/today matches; live walkthrough |
| DASH-2 | P2 | Break-even card's **ticket-tier selector defaults to "Mean ₹803"** — jargon + a computed average as default instead of the owner's real mix. | Live DOM: buttons Everyday ₹150 / Salon Mix ₹698 / Mean ₹803 [pressed] |
| DASH-3 | P3 | Health card **redundantly encodes** the same tri-state three ways (donut + 3 pills + stacked bar). | Live screenshot |
| DASH-4 | P2 | 10–11px micro-labels throughout (`text-[10px]`, `text-[11px]`) — below comfortable readability on budget phones; even OCR misread ₹3,477 as ₹4,477 in our walkthrough. | Screenshot analysis + class sweep |
| DASH-5 | P2 | Gold CTA "Review 27 Underpriced Services" **hijacks the one-CTA law** (competing actions + two secondary CTAs above the fold). | Live screenshot |
| DASH-6 | P2 | Legend text **renders fused** ("Fullmarginprotected") — tracking/word-spacing defect in legend chips. | 390px screenshot |
| DASH-7 | P3 | Empty/new-salon state unknown — dashboard ships with 74 demo services and presents computed demo economics as if they were the owner's. | Fresh-load walkthrough (demo data active) |

## 4. Services, pricing tools & the Edit Service page

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| SVC-1 | P1 | **Edit Service is one endless form** (2,060-line modal, 20+ fields, recipe builder, TDABC calculator, price override, margin presets — no staging, no progress, no section nav). KNOWN-19 (T-302/303) — confirmed live at both 1280px and as top hex offender (56 literals). | AddEditServiceModal.jsx; live walkthrough |
| SVC-2 | P1 | **No live profit preview while editing** — the owner changes duration/recipe/margin and cannot see the new safe price + profit until save. | Live walkthrough of Edit Hair Cut |
| SVC-3 | P2 | Services list shows profit as **chip language** (dots + colored chips); health filters DO exist (All/Healthy/Narrow/Below Cost — correcting the visual-analysis claim) but there is **no sort-by-loss** and no "apply safe price" from the row (must open editor). | Live DOM snapshot Services tab |
| SVC-4 | P2 | **Hair-length pricing lives in 2 places** (Business Tools → Hair Length & Density sub-tool AND per-service matrix in the editor) — source of truth unclear. | BusinessToolsTab + HairLengthMatrixModal |
| SVC-5 | P2 | **Combo builder shows client savings, never salon profit** — a profit-first app hiding profit at the pricing moment. | BusinessToolsTab Combo Package Builder (walkthrough) |
| SVC-6 | P2 | **Target Planner is a one-shot calculator** — no wiring to real bills, no progress tracking vs target; would an owner return weekly? No. | BusinessToolsTab Monthly Target Planner |
| SVC-7 | P3 | Discount simulator opens at 0% showing a red alert ("profit falls by ₹0") — alarming empty state. | BusinessToolsTab walkthrough |
| SVC-8 | P2 | Quick Quote works but **cannot convert a quote into a bill/appointment** (dead-end quote). | QuickPriceEstimator walkthrough |
| SVC-9 | P3 | Rate Card tab is the strongest surface (7.5/10 — live preview + print) but shares the 4th naming variant and lives under "Strategy & Tools". | MenuCardTab walkthrough |

## 5. POS / Daily Business

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| POS-1 | P1 | **Bill builder lists every service as a flat wall of "Add X to bill" buttons** (74 demo services; search exists but no category grouping/keyboard flow) — front desk needs 3 taps, not a scan. | DailyBusinessTab live DOM: 36+ sequential add-buttons in first slice |
| POS-2 | P2 | **Forked bill creation**: navbar "New Client Bill" button vs inline builder — two entry points to one action. | Live DOM + screenshot |
| POS-3 | P1 | **Manual sync instructions shown to users**: "Multi-Device Protocol: process bills sequentially and confirm Synced ✓…" — exposing an engineering workaround as user law (compounds until Phase-2 realtime; hide + automate). | DailyBusinessTab.jsx:665 |
| POS-4 | P2 | Owner analytics (break-even trajectory, register KPIs) sit **above the bill builder** — cashier view polluted with owner metrics. | Live walkthrough |
| POS-5 | P2 | Truncated placeholder ("10-Digit Mobile (for Whats…") and 10px helper text in the builder. | Screenshot analysis |
| POS-6 | P2 | Reports section: 7-day trend, tender breakdown, top services, stylist leaderboard, ledger — good bones; "Today Only" toggle ambiguous; ledger cap KNOWN-20. | Live DOM |
| POS-7 | — | **Positive**: finalize has saving-state disable + double-tap confirm for negative-profit bills; "Fix 11" floating action noted as KNOWN-8 family. | DailyBusinessTab.jsx:865–866 |
| POS-8 | P2 | Client CRM inside POS = search + lapsed-threshold input only — no client 360 (history/balances) at the point of sale. | Live DOM Client CRM section |

## 6. Money correctness & methodology (code-level)

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| MON-1 | P1 | **Component math drift**: ~240 `Math.*` money operations in components; discount/GST-backout/commission math re-implemented in DailyBusinessTab instead of calling the engine — violates invariant #3 ("all pricing/costing math lives exclusively in pricingCalculations.js"). | DailyBusinessTab.jsx:348 (discount), :384 (GST backout), :397 (commission split) |
| MON-2 | P1 | **UTC month/date keys at 9 sites** (wrong month 00:00–05:30 IST). KNOWN-7 extends beyond GrowTeam: MenuCardTab.jsx:399 (dateTag), salesAnalytics.js:12, opsExtended.js:285,288 (+2 harmless filename/log uses). | grep toISOString().slice |
| MON-3 | P1 | **`Date.now()` IDs at 10 entity sites** (client-, mem-, cm-, gc-, cpn-, po-, pack-, cp-) — same-ms collisions. KNOWN-10; full list captured. | App.jsx:842,1149,1215,1232,1248,1267,1297,1312,1329 |
| MON-4 | P2 | P&L shows **−₹1,90,400 net cash flow on a zero-activity month** with no framing (it's just fixed commitments; reads like a loss bug). | GrowTeamTab Monthly P&L live text |
| MON-5 | P2 | Prepaid liability skeleton exists (₹0 rows) while plan cards show active plans — **confusing zero state** until T-108/109 land. | Monthly P&L "Prepaid Client Service Liabilities" |
| MON-6 | P3 | Payroll cards: 5 demo stylists all "Total Payout: ₹0" + Print Payroll Slip buttons — meaningless zero state. | Team Duty & Payouts live DOM |
| MON-7 | P1 | (KNOWN-5/6 unchanged): ≥95% margin+commission 20× price via Fix-All; prepaid double-count — engine-level, cards T-107/T-108/109. | EDGE-CASES burn-down |

## 7. Trust surfaces (settings, auth, backup)

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| TRU-1 | P1 | **"Reset to Master Catalog (Example Studio Salon Factory Preset)"** sits unguarded in Backup & Restore next to import/export — a whole-catalog destructive replace in the same visual tier as a backup download. (Clear Menu elsewhere HAS a styled confirm; MenuPresets uses native confirm; BackupModal reset needs the same arm+confirm + snapshot.) | BackupModal live DOM button list |
| TRU-2 | P2 | Backup modal copy claims restore "with **zero data loss**" (false until T-106 lands) and "**encrypted** cloud sync" (overstated). | BackupModal live text |
| TRU-3 | P3 | **Supabase brand leak** in owner-facing auth UI ("Salon Studio Pro Cloud — Supabase"). | AuthModal.jsx:207 |
| TRU-4 | P2 | **Native `window.confirm` in MenuPresetsModal** (×2, incl. "clear all services") — third confirmation pattern alongside ConfirmDeleteModal and inline double-tap. | MenuPresetsModal.jsx:71,278 |
| TRU-5 | P2 | **12 ad-hoc `salonprice_tools_*` localStorage keys** written by BusinessToolsTab — tool UI state lives outside the sanctioned data blob: never syncs, never backs up, bypasses the dataAccess seam. | Live localStorage dump; writer = BusinessToolsTab.jsx |
| TRU-6 | P1 | Auth flow shows **no data-merge warning at login** (hydration overwrite is KNOWN-1/T-103; the UI must also SAY what will happen to local data). | AuthModal walkthrough |
| TRU-7 | P2 | Settings = hub of stacked sub-modals (Config → occupancy wizard → presets → hair matrix) — modal-in-modal KNOWN-19 family; plus a dangerous "re-calibrate ALL services on save" checkbox buried mid-form (Salon Configuration). | Settings walkthrough |

## 8. Design system, a11y & devices

| ID | Sev | Finding | Evidence |
|----|-----|---------|----------|
| DES-1 | P2 | **471 hardcoded hex literals in JSX** (top: AddEditServiceModal 56, GrowTeamTab 33, SettingsModal 31, FormulasTab 31). KNOWN-17 — refreshed count for T-202/203/204 chunking. | grep sweep 2026-10-25 |
| DES-2 | P2 | **392 `html.light` override rules** in index.css. KNOWN-18 — refreshed for T-205. | grep sweep |
| DES-3 | P2 | **`.nums-tabular` adoption = 0 files** (26 files use ad-hoc `font-mono` instead) — the v2 money-numerals law is entirely unimplemented. | grep sweep |
| DES-4 | P2 | **Light mode**: professionally passable BUT dark-island cards remain + gold-on-light contrast nears failure on badges. KNOWN-18 extension with specifics. | Live light screenshot + analysis |
| DES-5 | P3 | Mobile 390px: **genuinely adapted** (bottom tab bar, single column, no horizontal overflow, only 2 sub-32px controls) BUT duplicate Quick Quote affordance + **two theme toggles** in the top toolbar, and edge-clipped sidebar icons. | 390px walkthrough |
| DES-6 | P3 | Icon-only buttons without aria-labels exist (5+ sites found in sampled grep; full pass folded into T-509). | grep sample |
| DES-7 | P2 | Gold accent fatigue / v1 identity (KNOWN family; v2 Graphite/Paper migration handles — sequencing fixed by ADR-0010 so we don't polish screens we're about to restructure). | All screenshots |
| DES-8 | — | **Positives**: 0 console errors across the entire walkthrough; toasts capped at 4 (Toast.jsx:32); shortcuts suppress while typing AND while any modal open (App.jsx:1600–1616); print CSS (.no-print) widely adopted (18 files). | Error trap + code |

## 9. Per-screen verdicts (live walkthrough scores)

| Screen | Verdict | One-line |
|---|---|---|
| Executive Dashboard | 5.5/10 | Strong analytics, wrong story — no today-hero, dense, gold-loud |
| Daily Business & POS | 6/10 | Real POS capability, forked CTA + owner/cashier mixing + manual-sync copy |
| Services & Pricing | 6/10 | Best data, weakest presentation — chips, no loss-sort, endless editor |
| Operating Expenses | 6.5/10 | Good KPI trio; jargon, cluttered filters, table below fold |
| Stylist Compensation | 6/10 | Shows cost, never productivity-per-rupee |
| Chemical Inventory | 6/10 | Cost-per-use story works; stock triplicated app-wide |
| Grow & Team | 4/10 (IA) | Junk drawer — 9 sections, 3 jobs, P&L+DayClose misfiled |
| Client Rate Card | 7.5/10 | Strongest tab — live preview + professional print |
| Financial Proofs | 5/10 | Honest math, appendix format — should be contextual |
| Business Growth Tools | 5.5/10 | 4 sub-tools, two differentiated, half-wired, alarming empty states |
| Edit Service modal | 4/10 | The founder-named pain: 20+ fields, one endless form, no profit preview |
| Settings/Backup/Auth | 5/10 | Hub-of-modals stacking; truth-stretching copy; unguarded factory reset |
| Mobile (390px) | B+ | Real adaptation; toolbar duplication + fused-text bug |
| Light mode | B− | Passable paper; dark islands + gold contrast |

## 10. Device & coverage matrix (what was checked)

- **Desktop 1280×720 dark**: all 10 main tabs; Business Tools ×4 sub-tabs; Grow ×9 sub-tabs; POS ×5 sections; Edit Service; Settings hub; Salon Configuration; Backup; Auth; Quick Quote; command palette (partial — item list from source).
- **Mobile 390×844 dark**: dashboard, services, bottom nav, fused-text capture, touch-target audit, overflow check.
- **Light mode 1280×720**: dashboard (+ theme round-trip).
- **Runtime**: window error/rejection trap across the whole session → **0 errors**; localStorage inventory → 13 keys (1 data blob + 12 tool-state fragments).

## 11. What is explicitly NOT broken (protect during redesign)

Engine suites (32/307 + 4,041 fuzz green), offline-first persistence + quarantine, two-tab sync (T-102), single-flight saves (T-101), finalize guards, toast capping, shortcut guards, print CSS, Rate Card preview pattern, profit-health filters on Services.

---

**Dispositions**: P1 structural items → Epic 5 cards (T-501…T-510). P1 code
items MON-1/2/3 → fold into T-110/T-511-adjacent existing cards (MON-1 gets a
new card T-512). P2/P3 register items are fixed inside the destination rebuild
cards; this register is the completion checklist for Epic 5 acceptance.
