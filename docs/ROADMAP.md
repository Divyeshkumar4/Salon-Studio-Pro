# Roadmap — From Pricing Tool to the Profit-First Salon OS

> Companion to [VISION.md](../VISION.md). Each phase has **entry conditions, epics,
> guardrails, and measurable exit criteria**. A phase that misses its exit criteria
> twice in a row triggers its **pivot/kill review** — we do not zombie-walk phases.

**Operating cadence**: weekly release train (Thursday), ADR for every architectural
bet, Shiv Unisex Salon = salon-zero design partner (every feature dogfooded there
before public release), India ships first every phase, US entry gated at Phase 4.

---

## Phase 0 — BEDROCK (Weeks 1–4) · *make speed safe*

> **STATUS: COMPLETE (2026-10-23).** Telemetry hooks consciously deferred to
> Phase 3 (their observability home) and PWA service-worker to Phase 2/3 —
> both are infrastructure that rides with those phases, not blockers. Details in
> [MEMORY.md](../.agents/memory/MEMORY.md).

**Goal**: harden the foundation so the app cannot break while we move fast for the
next 24 months. Zero new user-facing features.

**Epics**
1. **Reliability floor**: React error boundary at root (crash → "your data is safe"
   screen with one-click backup export, never a white screen).
2. **Code-splitting**: all 10 tabs lazy-loaded; biggest modals follow; bundle budget
   enforced in CI (`npm run test:budget`) — initial JS ≤380KB gz, lazy chunk ≤180KB gz.
3. **Data-access seam**: `src/services/dataAccess.js` becomes the only sanctioned
   gateway to localStorage/Supabase (ADR-0006). New code must use it; legacy imports
   migrate opportunistically. This is the socket we'll plug the future API layer into.
4. **Governance**: this vision/roadmap/architecture/testing doc set, ADR system,
   rewritten `.agents/rules/`, guard test suite (`src/utils/test-guards.js`) wired
   into `npm test`.
5. **Telemetry hooks (client-safe, privacy-first)**: anonymous error/counter
   scaffolding behind a flag — no PII, no salon data, off by default until Phase 3
   observability lands.

**Exit criteria (all mandatory)**
- [x] `npm test` = math suites + property fuzz + guard suites, 100% green in CI
  *(32 suites/307 asserts + 4,041 fuzz + 23 guards; CI runs test → test:ui → build → budget)*
- [x] `npm run build` clean; `npm run test:budget` green in CI on every PR
  *(initial payload 224KB gz vs 380KB budget; entry 99KB vs 200KB)*
- [x] Error boundary proven: seeded crash renders safe fallback + backup download
  *(Vitest throws a child render crash at it: fallback + both CTAs asserted)*
- [x] Tab switch on slow-3G loads first-visit tab chunk <300KB gz; repeat <50ms
  *(largest tab chunk 16.2KB gz, cached after first visit; browser smoke-verified)*
- [x] Zero direct `localStorage`/supabase imports in code added after this phase
  *(rule 01 + guard suite; legacy imports migrate opportunistically — open item)*

---

## Phase 1 — ONE SALON, WHOLE TEAM (Weeks 5–10)

**Goal**: a salon is a team, not a login. Multi-user with roles — the prerequisite for
everything suite-scale (staff apps, commissions, US multi-location).

**Epics**
1. Tenancy model: `salons` + `salon_members (user_id, salon_id, role)`; all rows gain
   `salon_id`; RLS v2 via membership function (both USING and WITH CHECK — see
   [security rules](../.agents/rules/security-data-safety.md)). Migration path from
   today's single-row `user_salons` (auto-migrate, zero user action).
2. Roles: Owner (all), Manager (all minus billing/bank), Stylist (own calendar,
   own scorecard, sees service prices not costs), Receptionist (calendar + billing,
   no costs). Role-gated UI + route guards.
3. Sync engine v2 **contract tests**: same-document conflicts (LWW-per-entity),
   cross-device edit race, outbox replay after 7-day offline — all property-tested
   before any team UI ships. This is the riskiest engine change in company history;
   it gets fuzz like the math engine.
4. Per-role dashboards: stylist sees their day + productivity; owner sees money.

**Guardrails**: schema migrations are additive-only + versioned (`schemaVersion`
bump rule); every new table ships with RLS contract tests; data migration dry-run
on salon-zero first.

**Exit criteria**
- [ ] 10 pilot salons running 3+ concurrent users for 2 weeks, zero data-loss reports
- [ ] Conflict property suite: ≥1,000-scenario fuzz green (mirrors math-fuzz rigor)
- [ ] Role escape tests: stylist role cannot read cost fields (asserted, not assumed)
- [ ] Supabase Pro tier active before public team invites (capacity trigger hit)

---

## Phase 2 — WIN THE DAY (Weeks 11–20) · *the suite core*

**Goal**: the salon opens Salon Studio Pro at 9 AM and closes it at 9 PM. Booking,
billing, and reminders become best-in-class — this is where "full suite fast" is won.

**Epics**
1. **Pro calendar**: day/week views, drag-reschedule, recurring appointments,
   waitlist, no-show tracking, walk-in fast-flow (3 taps to a chair). Existing
   appointments model extended, not replaced.
2. **Client-facing booking page** (public, SEO-able, per-salon URL): services,
   durations, stylist pick, slot choose → creates appointment in-app. India-first
   UX (WhatsApp share), US-ready (own domain mapping).
3. **Reminders**: WhatsApp (India) / SMS-email (US) via edge functions + async
   queue; reminder templates; confirm/cancel reply handling (opt-in, rate-limited).
4. **POS billing flow**: bill → services+products+packages mix → discounts (with
   live margin-impact warning — our soul in the billing screen) → payment record
   (cash/UPI/card-manual) → thermal-printer-friendly invoice + WhatsApp share.
   GST (India) and sales-tax (US) modes.
5. **Daily close**: one-tap day summary (revenue, bills, utilization, staff output)
   — the habit loop that makes WAPS real.

**Guardrails**: billing math goes through `pricingCalculations.js` only; reminders
queue is per-tenant rate-capped; every screen works offline (queued sends).

**Exit criteria**
- [ ] 100 salons run their entire day in-app for 4 consecutive weeks
- [ ] Booking→bill journey ≤90 seconds median for walk-in
- [ ] Reminder delivery ≥95% within scheduled window (measured, not claimed)
- [ ] D30 retention of new salons ≥70% (suite habit forming)
- [ ] Load test: 10× pilot traffic on booking endpoints, p95 <300ms

---

## Phase 3 — SCALE PATH (Weeks 21–32) · *millions become a load tier, not a hope*

**Goal**: graduate the backend along the [capacity ladder](ARCHITECTURE.md#8-capacity-ladder)
so growth never outruns the platform. No new features — this phase is load, obs, drills.

**Epics**
1. Delta sync: per-entity HOT tables wired (schema already exists:
   `supabase/phase2-hot-tables.sql`), cursor-based pulls, outbox → ack protocol,
   per-field conflict resolution where needed.
2. Quotas & rate limits per tenant + per API key; graceful 429 contract client-side.
3. Observability: SLO dashboards (sync availability 99.9%, p95 sync <300ms, app-shell
   TTI <2s on 3G), error budgets, alerting, per-tenant anomaly caps (a salon
   hammering sync is a client bug — throttle + flag, never ban silently).
4. Load & chaos: k6 suites ([perf/](../perf/README.md)) run at 100× current traffic
   each release; offline drills, quota-full drills, corrupt-import drills in staging.
5. Read replica for analytics queries; nightly aggregate rollups (nothing OLAP in
   the request path).

**Exit criteria**
- [ ] k6: 10,000 simulated salons steady-state, p95 sync <300ms, error <0.1%
- [ ] Chaos drills pass: kill sync API 10 min → zero data loss, clean outbox replay
- [ ] SLO dashboards live with 2 weeks of clean data; error budget policy adopted
- [ ] Cost per salon/month at 10k salons ≤ ₹40 (architecture is economically scalable)

---

## Phase 4 — GROW (Months 9–14) · *deepen the suite + US gates open*

**Epics**: staff commissions & payroll-lite exports; attendance→pay bridge;
inventory depth (purchase → consume → low-stock alerts with product-cost auto-feed
to TDABC — the brain gets richer); loyalty points; multi-branch (owner-level rollup);
**US launch**: Stripe payments (real charges on bills), booking-site SEO package,
SOC 2-lite security checklist public, US support hours.

**Exit criteria**
- [ ] 1,000 paying salons (India) · first 50 US salons onboarded and retained D60 ≥70%
- [ ] Payments live in US (attach ≥30% of new accounts by end of phase)
- [ ] Multi-branch pilot: 10 two-branch salons operating
- [ ] Revenue covers infra bill ≥10× (unit economics proven)

---

## Phase 5 — NETWORK & MONEY (Months 15–30) · *the moat compounds*

**Epics**: anonymized **benchmark network** (opt-in, k-anonymity ≥50 per cohort
before any insight ships) + "Price Radar" (your price vs profitable peers);
dynamic-pricing suggestions (elasticity-aware); India payments (Razorpay/UPI);
working-capital lending referrals underwritten on our P&L data (partner banks/NBFCs,
we never hold the balance sheet); supplier marketplace seed.

**Exit criteria**
- [ ] ≥30% of accounts opt into benchmarks; Price Radar drives ≥1 pricing change/mo
  in ≥25% of opted-in salons
- [ ] Payments net revenue ≥ SaaS revenue trendline (the crossover)
- [ ] Lending referrals: default rates demonstrating our data beats bureau-only

---

## Cross-phase track — DESIGN SYSTEM (Atelier Obsidian → top-5 polish)

Runs alongside the phases (law: [rule 03](../.agents/rules/03-design-system.md),
spec: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)):
- **A (done, Phase 0)**: token completion + `.focus-ring` / `.nums-tabular` utilities.
- **B (during Phase 1)**: component normalization onto tokens (buttons, inputs,
  badges, tables) — zero visual breakage, gates green.
- **C (during Phase 2)**: per-tab polish vs DESIGN-SYSTEM §6 checklists + light-mode
  audit + visual QA screenshots in release notes.

---

## What we deliberately do NOT build (yet)

Desktop-native apps · multi-country beyond India/US before 2029 · white-label
reseller mode · open marketplace APIs · AI phone voice agents. Each has a one-line
reason in the ADR backlog: focus. Revisit quarterly at phase reviews.

---

## Change control

Roadmap changes require: (1) a written ADR, (2) founder sign-off, (3) an update to
this file and [VISION.md](../VISION.md) cross-links in the same commit. The roadmap
is a contract with the team, not a wishlist.
