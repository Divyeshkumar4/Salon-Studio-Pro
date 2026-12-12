# Roadmap v2 — From Pricing Tool to the Profit-First Salon OS

> Companion to [VISION.md](../VISION.md). Each phase has **entry conditions, epics,
> guardrails, and measurable exit criteria**. A phase that misses its exit criteria
> twice in a row triggers its **pivot/kill review** — we do not zombie-walk phases.
>
> **v2 (2026-10-24)**: restructured after the four-expert audit (code, QA, market,
> design) — see [ADR-0008](./adr/0008-roadmap-v2-trust-first.md). A new Phase 1
> ("Trust & Craft") now precedes team features; old phases 1–5 are now 2–6. Design
> System v2 (Linear-derived) per [ADR-0007](./adr/0007-design-system-v2-linear.md).

**Planning assumptions** include weekly releases, an architecture decision record for significant changes, a trial with the design partner and an India-first rollout. US entry is gated at Phase 5. See the [README](../README.md) for current capabilities.

---

## How this roadmap executes (AI task system — ADR-0009)

This file is the **WHAT and WHEN contract** (phases, epics, exit criteria,
change control). The **HOW** is decomposed into **task cards** — one file per
task in [`docs/tasks/`](./tasks/), status-tracked on the [`TASK-BOARD`](./TASK-BOARD.md),
executed per [rule 04](../.agents/rules/04-task-execution.md):

- **One card = one AI session.** Cards are written so the smallest model on the
  team can execute them literally (verified file anchors, ordered recipe,
  stop conditions, machine-checkable proof) — no architectural judgment needed.
- **A phase is only worked once its cards exist.** Phase 1 is fully decomposed
  (43 cards, T-101…T-512: 13 data-trust, 8 design-v2, 6 UX-debt, 4
  backend-hygiene, 12 redesign IA-v2 per ADR-0010). Decomposing the next phase
  is the FIRST task of that phase (template:
  [`docs/tasks/_TEMPLATE.md`](./tasks/_TEMPLATE.md)).
- **Founder interface**: "do the next task from the task board" — one sentence,
  any AI tool, no technical briefing. Emergencies: [`PLAYBOOKS.md`](./PLAYBOOKS.md).
- Card-level changes (status, recipe clarifications, new cards within an epic)
  are AI-editable with evidence (rule 04). Epic/phase/scope changes still
  require an ADR + founder sign-off (change control below).

**Market playbook refresh (2026-10 research, feeds Phases 3+):**
- **Positioning (category-of-one):** "the only salon software that knows what you
  actually earn per service." No competitor — Fresha, Mangomint, Zenoti,
  GlossGenius, Vagaro, Booksy — computes true cost-based profit; Zenoti's demand
  pricing is a ~$2.5k/mo enterprise add-on.
- **Pricing wedge:** India ₹999–1,999/mo FLAT all-inclusive (competitors
  nickel-and-dime: MioSalon charges ₹2–3.5k/mo just for WhatsApp add-ons); US entry
  $19–29 + a $49–99 "Profit" tier — undercuts Mangomint's new $120/location model.
- **Timing:** Fresha killed its free tier (early 2025) — price-sensitive solos are
  actively shopping; "reports that never reconcile" is the top cross-competitor
  complaint (our ledger ties every rupee to a bill); zero-booking-commission is a
  wedge vs Fresha's 20% marketplace cut.
- **India table-stakes order (Phase 3):** real calendar → GST invoice auto-sent on
  WhatsApp → UPI collection (QR/link) → WhatsApp reminders → booking link.

---

## Phase 0 — BEDROCK (Weeks 1–4) · *make speed safe*

> **STATUS: COMPLETE (2026-10-23).** Telemetry hooks consciously deferred to
> Phase 4 (their observability home) and PWA service-worker to Phase 4 — both are
> infrastructure that rides with those phases, not blockers. Details in
> [MEMORY.md](../.agents/memory/MEMORY.md).

**Goal**: harden the foundation so the app cannot break while we move fast.
Zero new user-facing features. *(Delivered: lazy tabs + budgets, error boundary,
data-access seam, guard suite, governance docs.)*

---

## Phase 1 — TRUST & CRAFT (Weeks 5–12) · *deserve the trust before we ask for a team*

> Founded on the 2026-10-24 audit. Constitutional non-negotiable #2 ("user data is
> never lost") is currently aspirational: two P0 data-loss defects exist. We fix
> trust, retire the rejected design system, and pay down UX debt BEFORE multi-user
> amplifies every defect across a whole salon's staff.

**Epic 1 — Data-trust repairs (P0/P1, in priority order; every fix ships with a
regression test written FIRST — see Quality track). Fully decomposed into cards
T-101…T-113 on the [TASK-BOARD](TASK-BOARD.md) — items below map 1:1 to cards:**
1. **Two-tab sync is dead** — `salon-sync` BroadcastChannel posts but no tab
   listens; two open tabs (a documented founder habit) silently overwrite each
   other. Restore listener + last-write-wins per-entity merge + `storage` event
   fallback; property-test concurrent tabs.
2. **Login can erase a day's bills** — cloud hydration replaces newer local data
   with older cloud data (stamp compare is always-null on fresh load), and the
   quarantine copy (`salonprice_pro_last_good`) has NO restore UI. Fix: real
   freshness compare (local edit-stamp vs cloud `updated_at`), conflict prompt
   when both changed, and a Settings → "Recover saved copy" path.
3. **"Clear menu" resurrects the demo salon** — `cloneArrayOrDefault` treats an
   empty array as missing and reloads 74 factory services (also staff/products/
   expenses; silently changes blended labor rates and pricing). Empty ≠ missing.
4. **File import replaces everything instantly** — no confirm, no pre-import
   snapshot (cloud restore HAS the guard; file import doesn't). Add the same
   two-tap arm + auto-snapshot.
5. **Margin+commission ≥95% silently prices at 20× cost** through Fix-All (engine
   divisor floor 0.05; UI clamps don't apply to imported data). Engine-level
   guard + visible warning (QuickPriceEstimator already flags it — reuse).
6. **Prepaid packages double-count profit** — selling a ₹5,000 package books
   ₹5,000 same-day "profit", then each redemption books full service profit
   again; Day Close and Monthly P&L overstate earnings. Correct accounting:
   package/membership sales are liability conversions, profit recognized at
   redemption; P&L shows a separate prepaid-liability line (it already tracks
   outstanding balances — wire them together).
7. **Debounced cloud saves can interleave** — a hung older save can land after a
   newer one and regress the cloud copy (compounds #2). Sequence saves
   (single-flight + version check before write).
8. **Smaller traps** (audit P2/P3): UTC month keys wrong 00:00–05:30 IST on the
   1st (use `todayKey`); single-keypress "F" rewrites all prices with no
   confirm/undo; "No Rounding (exact paise)" actually rounds to whole rupees
   (label or behavior must match founder intent FC-05); outbox enqueues ops that
   are never drained and carry no payload; `Date.now()` IDs can collide (use
   `uniqueBillId`); voiding a bill force-revives expired gift cards/packages;
   cloud loads skip array-size caps that imports enforce; stock quantity accepts
   1e12; `api.qrserver.com` leaks salon name + fails offline (generate QR
   locally); save-flight `updated_at` must come from the server clock, not client.

**Epic 2 — Design System v2 "Graphite/Paper" (ADR-0007; cards T-201…T-208)**: alias tokens → purge
~494 hardcoded hex across 29 files → rebuild light mode as a true dual-token
system (kill the 412 `html.light` override rules) → per-tab polish with QA
screenshots → CI guard: new hardcoded hex in JSX fails. Money numbers become ink;
indigo `#5e6ad2` for actions only; verified two-mode semantic family (spec:
[DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)).

**Epic 3 — UX flow debt** (cards T-301…T-306):
- **Undo for destructive/bulk actions**: bulk price fixes (Fix-All) get a
  preview-diff confirm + one-Click Undo toast (10s); delete/void get undo where
  feasible; retire the naked "F" hotkey arm.
- **Service editor surgery**: split the 2,060-line AddEditServiceModal into staged
  sections (Identity → Timing → Pricing → Recipe → Matrix) with modal-in-modal
  removed; lazy-load big modals (ADR-0005 pattern).
- **Visible caps**: every silently-truncated list (stock 60, ledger 30, gifts 20–30)
  shows "showing N of M" + Load more; clients grid paginates.
- **Consistency**: Escape closes all modals; one naming scheme across Sidebar /
  Navbar / palette / mobile nav; Quick Quote becomes an overlay on mobile (not a
  page-push); discount slider steps by 1%.
- **Storage-full recovery**: one-click "free space" (archive old bills) from the
  red banner itself.

**Epic 4 — Backend hygiene (groundwork for Phase 2; cards T-401…T-404)**: complete the
`dataAccess.js` seam migration (App.jsx still imports storage directly);
outbox drain with backoff + payload + dedupe (replaces the force-push
reconnect); server-side `updated_at`; wire or formally deprecate the dead
Phase-2 hot-table helpers until their phase.

**Epic 5 — App Redesign IA v2 (ADR-0010; blueprint:
[REDESIGN-IA-V2.md](REDESIGN-IA-V2.md); evidence:
[AUDIT-2026-10-25-UIUX.md](AUDIT-2026-10-25-UIUX.md); cards T-501…T-512)**:
the founder-mandated full redesign — the app's navigation collapses from
10 tabs + a 9-section drawer into **five destinations (Today / Menu / Money /
Clients / Team)** mapped to the VISION pillars, one name per destination in
every surface, a money-hero landing cockpit, a staged service editor with
live profit preview, ONE day close, ONE stock ledger, P&L as the Money home,
a global pattern library (one confirm system, `.nums-tabular` money, 12px
type floor), and a 390/768/1280 × dark/light QA gate per destination.
Sequencing law (avoids paying twice per screen): data-trust P0/P1 cards stay
first; T-201 alias now; **destination rebuilds (T-502…T-507) purge their own
hex on v2 tokens**, T-202/203/204 sweep the residue; **T-205 + T-208 polish
execute against the NEW screens only**; T-302/303 are absorbed by T-508.

**Exit criteria (engineering & QA verified 2026-11-26; awaiting founder's real-phone check before Phase 2 kickoff)**
- [x] Audit P0/P1 list: 100% closed, each with a written-first regression test
  (bug list lives in EDGE-CASES.md "Known defects — Phase 1 burn-down"; `T-113`
  local QR deferred per founder Option C, `api.qrserver.com` removed with
  legacy `GrowTeamTab.jsx`)
- [x] Two-tab + login-conflict property suites green (`150` two-tab + `120`
  login-hydration = `270 ≥ 200` scenarios combined in `test-sync.js`)
- [ ] Design v2: zero hardcoded hex in JSX (`G9` guard live in CI), light mode
  QA'd on every destination (`390×844` / `768×1024` / `1280×720` dark+light),
  **pending founder sign-off on the re-skinned app on a real budget Android
  phone in daylight AND at night**
- [x] Import/restore (`T-104`, `T-106`) and Fix-All (`T-301`) flows: confirm +
  snapshot + 10s undo verified in Vitest & `test-sync.js`
- [x] IA v2 (ADR-0010): five destinations live with one naming scheme across
  every surface; register P1 items (NAV-1…5, DASH-1, SVC-1/2, POS-1/3,
  MON-1, TRU-1/6) closed; every destination verified across `390/768/1280 × dark/light`
  with `0` console errors & `0` horizontal overflow
- [x] All existing gates stay green: `npm test` + `test:ui` + build + budget

---

## Phase 2 — ONE SALON, WHOLE TEAM (Weeks 13–18)

> **STATUS: KICKOFF PREP IN PROGRESS (`2026-11-26`)** — design & decisions locked in
> [ADR-0011](./adr/0011-phase2-tenancy-cost-split-sync-v2.md); draft additive
> schema on paper in [`supabase/phase2-tenancy.sql`](../supabase/phase2-tenancy.sql)
> (unexecuted pending staging dry-run); decomposed into cards **T-601…T-611** on
> [TASK-BOARD](TASK-BOARD.md). Phase 1 manual real-phone daylight/night check
> remains tracked for founder sign-off in parallel.

**Goal**: a salon is a team, not a login. Multi-user with roles — the prerequisite
for everything suite-scale (staff apps, commissions, US multi-location).

**Epics**
1. Tenancy model: `salons` + `salon_members (user_id, salon_id, role)`; all rows
   gain `salon_id`; RLS v2 via membership function (USING + WITH CHECK). Additive,
   versioned migration from today's single-row `user_salons` (auto-migrate, zero
   user action). Server-allocated bill numbers (ends offline `invoiceSeq`
   collisions).
2. Roles: Owner (all), Manager (all minus billing/bank), Stylist (own calendar,
   own scorecard, sees prices not costs), Receptionist (calendar + billing, no
   costs). Role-gated UI + route guards; role-escape tests assert stylists
   cannot read cost fields.
3. Sync engine v2 **contract tests**: same-document conflicts (LWW-per-entity),
   cross-device edit races, outbox replay after 7-day offline — the 1,000-scenario
   property suite is the phase's risk gate and ships BEFORE any team UI. Wire
   `unionById` or delete it; replace the "bill sequentially on secondary devices"
   manual protocol with real conflict UX.
4. Realtime: Supabase realtime subscription for same-account/same-salon devices
   (a second device sees new bills without manual force-sync).
5. Per-role dashboards: stylist sees their day + productivity; owner sees money.

**Guardrails**: schema migrations additive-only + `schemaVersion` bump rule; every
new table ships with RLS contract tests; migration dry-run on salon-zero first;
Supabase Pro tier before public team invites.

**Exit criteria**
- [ ] 10 pilot salons running 3+ concurrent users for 2 weeks, zero data-loss reports
- [ ] Conflict property suite ≥1,000 scenarios green
- [ ] Role escape tests: stylist cannot read cost fields (asserted, not assumed)
- [ ] Realtime: bill created on device A visible on device B <5s (same salon)

---

## Phase 3 — WIN THE DAY (Weeks 19–30) · *the suite core*

**Goal**: the salon opens Salon Studio Pro at 9 AM and closes it at 9 PM. This is
where "full suite fast" is won — scoped to the India table-stakes order from the
market playbook.

**Epics**
1. **Onboarding wizard** (first-run): salon name → city → chairs/stations → start
   from preset menu or import/photo → first bill. No new owner ever meets a
   pre-populated demo salon again; "demo data" becomes an explicit choice.
2. **Pro calendar**: day/week grid with chair-occupancy view, drag-reschedule,
   edit (today: delete+rebook), recurring appointments, blocking (lunch/holiday),
   walk-in fast-flow (3 taps to a chair), waitlist, no-show tracking. Existing
   appointments model extended, not replaced.
3. **Client-facing booking page**: per-salon shareable link (WhatsApp-first,
   SEO-able later) — services, durations, stylist pick, slot choose → creates
   appointment in-app via async sync (offline-tolerant by design).
4. **Reminders**: WhatsApp (India) / SMS-email (US) via edge functions + async
   queue; templates; confirm/cancel reply handling (opt-in, per-tenant
   rate-capped). Bundled, not add-on-priced — it's a wedge vs MioSalon's ₹2–3.5k.
5. **POS depth**: split payments (Cash+UPI), partial refunds, bill-edit window,
   change rounding, 58mm thermal receipt format, **GST tax-invoice format** (HSN,
   sequential numbering, filing-ready) auto-sent on WhatsApp, **UPI QR on the
   invoice** (local generation — no third-party QR endpoint).
6. **Daily close** (deepen existing): one-tap day summary + auto-WhatsApp to
   owner at 9 PM (revenue, bills, utilization, staff output) — the habit loop
   that makes WAPS real.
7. **Language pack (Hindi first)** for billing + appointments screens (front-desk
   reality in tier-2/3 India; i18n-ready strings, English default).
8. *(Stretch, opt-in)* On-device no-show risk flags + demand hints from local
   history (AI feasibility #1–2 from market research; no network needed).

**Guardrails**: billing math through `pricingCalculations.js` only; every screen
works offline (queued sends); reminders per-tenant rate-capped; bookings land via
the same conflict-safe sync as everything else.

**Exit criteria**
- [ ] 100 salons run their entire day in-app for 4 consecutive weeks
- [ ] Booking→bill journey ≤90 seconds median for walk-in
- [ ] Reminder delivery ≥95% within scheduled window (measured)
- [ ] D30 retention of new salons ≥70%; onboarding → first bill ≤1 day cold-start
- [ ] Load test: 10× pilot traffic on booking endpoints, p95 <300ms

---

## Phase 4 — SCALE PATH (Weeks 31–42) · *millions become a load tier, not a hope*

**Goal**: graduate the backend along the [capacity ladder](ARCHITECTURE.md#8-capacity-ladder).
No new user-facing features — load, observability, drills, PWA.

**Epics**
1. Delta sync: per-entity HOT tables wired (schema exists:
   `supabase/phase2-hot-tables.sql`), cursor-based pulls, outbox→ack protocol.
2. Quotas & rate limits per tenant/API key; graceful 429 contract client-side.
3. Observability: SLO dashboards (sync 99.9%, p95 <300ms, TTI <2s on 3G), error
   budgets, alerting, per-tenant anomaly caps; client telemetry hooks (deferred
   from Phase 0) go live — anonymous, no PII, opt-out.
4. Load & chaos: k6 at 100× traffic each release; offline/quota/corrupt-import
   drills in staging.
5. Read replica for analytics; nightly aggregate rollups (nothing OLAP in the
   request path).
6. PWA service worker: app-shell precache, true install, offline landing (moves
   here from its old 2/3 deferral).

**Exit criteria**
- [ ] k6: 10,000 simulated salons steady-state, p95 sync <300ms, error <0.1%
- [ ] Chaos drills: kill sync API 10 min → zero data loss, clean outbox replay
- [ ] SLO dashboards live with 2 weeks clean data; error budget policy adopted
- [ ] Cost per salon/month at 10k salons ≤ ₹40

---

## Phase 5 — GROW (Months 11–16) · *deepen the suite + US gates open*

**Epics**: staff commissions & payroll-lite exports; attendance→pay bridge;
inventory depth (purchase → consume → low-stock alerts auto-feeding product costs
to TDABC — the brain gets richer); configurable loyalty rules (today hardcoded in
`opsExtended.js`); multi-branch (owner-level rollup); **US launch**: Stripe
payments (real charges on bills), booking-site SEO package, SOC 2-lite public
checklist, US support hours; pricing tiers per market playbook (US $19–29 entry +
$49–99 Profit tier).

**Exit criteria**
- [ ] 1,000 paying salons (India) · first 50 US salons, D60 retention ≥70%
- [ ] Payments live in US (attach ≥30% of new accounts by end of phase)
- [ ] Multi-branch pilot: 10 two-branch salons operating
- [ ] Revenue covers infra bill ≥10×

---

## Phase 6 — NETWORK & MONEY (Months 17–30) · *the moat compounds*

**Epics**: anonymized **benchmark network** (opt-in, k-anonymity ≥50/cohort) +
"Price Radar" (your price vs profitable peers); dynamic-pricing suggestions
(elasticity-aware — our on-device AI foundation from Phase 3 feeds it); India
payments (Razorpay/UPI native); working-capital lending referrals underwritten on
our P&L data (partner banks/NBFCs; we never hold the balance sheet); supplier
marketplace seed.

**Exit criteria**
- [ ] ≥30% of accounts opt into benchmarks; Price Radar drives ≥1 pricing
  change/mo in ≥25% of opted-in salons
- [ ] Payments net revenue ≥ SaaS revenue trendline (the crossover)
- [ ] Lending referrals: default rates demonstrating our data beats bureau-only

---

## Cross-phase track — DESIGN SYSTEM v2

Law: [rule 03](../.agents/rules/03-design-system.md), spec:
[DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) (v2, Linear-derived — ADR-0007).
- **E (Phase 1)**: alias→purge→light-rebuild→per-tab polish (Epic 2 above).
- **F (Phase 2)**: new team/role surfaces born on v2 tokens only; component
  library normalization (buttons/inputs/badges/tables) completed.
- **G (Phase 3)**: calendar + POS get motion-craft passes (drag, settle, toast
  moments) with the restraint law; visual QA screenshots in every release note.

## Cross-phase track — QUALITY METHODOLOGY

What changes in how we prove things (extends [TESTING.md](TESTING.md)):
1. **Bug→test-first law (from Phase 1 on)**: no P0/P1 fix merges without a
   failing-test-first reproduction; EDGE-CASES.md burn-down list is the tracker.
2. **Property tests beyond math**: two-tab sync, login conflict, and (Phase 2)
   full 1,000-scenario conflict fuzz get the same rigor as the 4,041-check math
   fuzz.
3. **Role-escape tests** (Phase 2): permissions are asserted, never assumed.
4. **Visual QA**: per-tab before/after screenshots ship in release notes during
   any design migration; light+dark both photographed.
5. **CI hard gates grow**: hardcoded-hex-in-JSX guard (Phase 1), i18n key
   completeness check (Phase 3), k6 budget gate (Phase 4).
6. **Release drills** ([RELEASE.md](RELEASE.md)) gain: two-tab drill, import
   wrong-file drill, offline-7-days drill — run every release from Phase 1 on.

---

## What we deliberately do NOT build (yet)

Desktop-native apps · multi-country beyond India/US before 2029 · white-label
reseller mode · open marketplace APIs · AI phone voice agents (needs cloud
telephony; revisit as an integration at Phase 6 — Zenoti proves demand, we don't
own the stack) · client marketplace/discovery with booking commissions (Fresha's
20% model is resented; we never take a cut of bookings). Each has a one-line
reason in the ADR backlog: focus. Revisit quarterly at phase reviews.

---

## Change control

Roadmap changes require: (1) a written ADR, (2) founder sign-off, (3) an update to
this file and [VISION.md](../VISION.md) cross-links in the same commit. The roadmap
is a contract with the team, not a wishlist. v2 was approved by the founder on
2026-10-24 (ADR-0007 + ADR-0008).

Task-level execution is governed by [ADR-0009](./adr/0009-executable-task-system.md):
card status/recipes evolve on the [TASK-BOARD](TASK-BOARD.md) with gate evidence;
epic/phase/scope changes still follow the ADR path above. Guard suite G7 keeps the
task system intact in CI.
