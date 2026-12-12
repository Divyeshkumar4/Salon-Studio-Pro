# Salon Studio Pro — Company Vision

> Internal strategy and planning assumptions. For the current product and verified workflows, see the [README](README.md) and [data flow](docs/DATA-FLOW.md). Targets in this document are projections.

**Status**: Locked founder strategy (2026-10-23) · **Owner**: Founder + AI Engineering Pod
**Supersedes**: all prior positioning. **Companion docs**: [ROADMAP](docs/ROADMAP.md) · [ARCHITECTURE](docs/ARCHITECTURE.md) · [TESTING](docs/TESTING.md)

---

## 1. The Destination (2030)

Salon Studio Pro is the **complete operating system a salon runs on** — bookings, clients,
billing, staff, inventory — with one thing no competitor has: a **built-in CFO** that knows
the true, time-driven (TDABC) cost and profit of every service, every chair, every day.

**By 2030**: ~120,000 paying salons across India and the United States, ~$100M+ ARR
(SaaS + payments), the largest salon-profit dataset on earth, and a company worth **$1B+**.

We are not a pricing calculator with extra tabs. We are the suite a salon opens at 9 AM
and closes at 9 PM — and the only one that tells the owner the truth about money.

---

## 2. Where We Stand Today (honest inventory)

**Assets we already own (rare for a company this size):**
- A mathematically rigorous TDABC costing engine — `src/utils/pricingCalculations.js`,
  2,200+ lines, 32 test suites + 4,041 property/fuzz assertions, zero known defects.
  No salon competitor does true service-level unit economics. This is our crown jewel.
- A working offline-first client: localStorage persistence, defensive schema merging,
  cloud sync to Supabase, an outbox with retries/backoff, cross-tab sync, quarantine.
- A day-operations core already in product: sales/billing, clients, appointments
  (DailyBusinessTab), memberships, packages, gift cards, coupons, attendance, purchases
  (GrowTeamTab). "Full suite" means *finishing and deepening* — not starting from zero.
- A salon rate card informed the 74-service starter menu. New workspaces use example identity labels.
- Distribution seeds in two markets: India (founder network, WhatsApp economy) and
  the US (registered product identity).

**Gaps we must close:** multi-user/roles, pro booking calendar, client-facing booking,
reminders, payments, performance hardening (code-splitting, error boundaries),
observability, and the load-tested scale path. All are planned in the
[ROADMAP](docs/ROADMAP.md).

---

## 3. The Market Opportunity

**The category.** Salon & wellness software is a proven, growing, multi-billion-dollar
category. Beauty services themselves are a $500B+ global industry that runs on
appointments — and appointments are software.

| Player | Rough scale (public info) | What they prove | Their gap we exploit |
|---|---|---|---|
| Zenoti | ~$1.5B valuation (2021) | Enterprise spas/salons pay $300+/mo | Expensive, complex; costing is shallow |
| Fresha | $150M+ raised | Freemium + payments monetization works | No true profit/cost intelligence |
| Vagaro | Bootstrapped, large SMB base | SMB salons adopt suites at scale | Marketplace-first, thin finance depth |
| Boulevard | ~$700M valuation | Premium US salons/barbershops pay for polish | US-premium only, enterprise-leaning |
| Booksy | $130M+ raised | Barber/stylist self-serve funnel | Booking-first, weak P&L |
| Vyapar/Khatabook (India) | Tens of millions of SMBs | Indian SMBs pay for business software | Generic accounting, not salon workflows |

**The gap in the gap.** Every suite manages *transactions* (appointments, tickets).
None tells an owner the *truth about profit*: which services lose money at 2 PM on
Tuesday, what a discount really costs, what the chair-hour actually earns. Owners
price by gut and leak 10–20% of revenue to mispricing. We already own the engine
that fixes this. The suite gives that engine a place to live all day.

**Market sizing (planning assumptions, not promises):**
- India: ~5M salons, <5% software penetration today; every year more owners
  smartphone-first. Winnable via WhatsApp distribution at ₹499–₹1,999/mo.
- US: ~270K salons/barbershops, high software spend, 15–20% annual churn creates a
  permanent switching market. Enter at $29–$199/mo with "the suite with a CFO."
- Salon software category: ~$2B (2024) growing 10–13%/yr → ~$3–4B by 2030.
  A 3–5% global share ≈ the destination above.

---

## 4. Strategy: Full Suite, Intelligent Soul

Founder decision (2026-10-23): **build the full management suite, fast**, with the TDABC
profit engine as the differentiator — dual-market India + US, on the evolved
offline-first Supabase architecture.

Three rules make this coherent instead of suicidal:

1. **Every module feeds the profit engine.** Booking, billing, staff, inventory are not
   feature checkboxes — each one *feeds* the TDABC engine (appointments → chair-time
   utilization; bills → realized price vs recommended; attendance → true labor cost).
   A module that doesn't feed the brain doesn't ship.
2. **Suite packaging, intelligence soul.** We market and sell the suite (what owners
   search for), we *keep* owners with the intelligence (what they can't leave).
   Booking gets us in the door; the CFO makes us irreplaceable.
3. **One codebase, two markets.** India and US run the same core with market flags
   (currency, tax mode, reminder channel, payment rails). Divergence requires an ADR.

**Positioning statement:**
> For salon owners who want to run their whole business from one screen, Salon Studio Pro
> is the operating system with a CFO built in — because unlike Fresha, Zenoti, or Vagaro,
> it knows the true cost and profit of every service, and prices your menu to make money.

---

## 5. Product Pillars (every feature maps to exactly one)

| Pillar | Promise | Home (today → future) |
|---|---|---|
| **Win the Day** | Book, bill, and walk out on time | DailyBusinessTab → pro calendar, walk-in flow, POS, reminders |
| **Know Your Profit** | Every price backed by real unit economics | Services/Overview/Formulas → live P&L, price radar, benchmark network |
| **Grow Clients** | Clients come back, spend more, refer | Clients + GrowTeam (memberships/packages/gift cards) → loyalty, campaigns |
| **Grow Team** | Staff know their score; pay matches output | StaffTab + attendance → commissions, productivity scorecards, stylist app |
| **Trust the System** | Works offline, syncs forever, never loses data | storage + sync engine → multi-device, roles, observability |

**Navigation IA v2 (ADR-0010, 2026-10-25)**: the five pillars ARE the app's
five destinations — **Today · Menu · Money · Clients · Team** — one name per
destination in every surface; blueprint in
[docs/REDESIGN-IA-V2.md](docs/REDESIGN-IA-V2.md).

---

## 6. Business Model

| Tier | India (₹/mo) | US ($/mo) | Includes |
|---|---|---|---|
| Starter | Free | Free | Pricing engine + 1 chair billing (the wedge; data-light) |
| Pro | ₹999 | $79 | Full suite, unlimited bills, reminders, 5 staff seats |
| Growth | ₹1,999 | $199 | Multi-branch, advanced analytics, APIs, priority support |
| Fintech (2030) | — | — | Payments take-rate on GMV; working-capital referrals |

**Pricing philosophy**: the free tier is capped by *scale*, never by *math* — the pricing
engine (our soul) is never paywalled, because it is also our acquisition and data moat.
Monetize operations volume, seats, branches — and eventually money movement itself.

**The long game (why $1B is credible)**: vertical SaaS + embedded payments compounds.
SaaS gets us into the salon; payments monetizes the GMV that flows through the suite
(~30–60 bps net on US card volume at scale). Suits with payments attach trade at
premium multiples — that is the crossover that turns a good SaaS into a $1B company.

---

## 7. Dual-Market Playbook (India + US, one core)

| Dimension | India | United States |
|---|---|---|
| Entry product | Mobile-first suite, offline-tolerant, WhatsApp reminders | "Suite with a CFO" vs Zenoti cost / Fresha shallowness |
| Price | ₹499–₹1,999/mo | $29–$199/mo |
| Payments | UPI-first (Razorpay, later) | Stripe from Phase 5 |
| Tax mode | GST-native (inclusive/exclusive) | Sales tax display, 1099-friendly exports |
| Channel | WhatsApp + owner referral + distributor agents | SEO/content, stylist influencers, review sites |
| Compliance | DPDP Act alignment | SOC 2-lite, Stripe PCI scope, state tax display |

**Sequencing within dual-track**: India ships first every phase (design partner
proximity, faster feedback loops); US entry is *gated* — Phase 5 — on payments
readiness + support hours + compliance checklist. One codebase: market flags only.

---

## 8. Moats (why we win, in build order)

1. **TDABC profit engine** (now) — years of encoded domain math, tested to 4,041
   property assertions. Not clonable by a sprint; clonable only by a domain obsession.
2. **Operational data gravity** (Phases 1–3) — once bookings, clients, bills, staff and
   price history live here, leaving means amputating the salon's memory. Suite ≠
   commodity; suite with history = high switching cost.
3. **Offline-first reliability** (now, deepens) — in Indian power/data reality and US
   peak-hour rush alike, "it always works" is a moat competitors architecturally
   abandoned (cloud-first designs).
4. **Benchmark network** (Phase 6) — anonymized cross-salon economics
   ("your bridal markup is 20% under profitable peers in your city") create a
   data network effect nobody can cold-start.
5. **Payments/fintech rails** (Phase 6) — once we see the P&L, we can price risk
   no bank can. Lending/marketplace follows the data, not the other way.

---

## 9. The Billion-Dollar Math (planning model)

| Year | India paying salons | US paying salons | SaaS ARR | Payments net rev | Total ARR | Implied value @ 9–12× |
|---|---|---|---|---|---|---|
| 2027 | 2,500 @ ₹999 | 400 @ $99 | ~$0.9M | ~$0 | ~$0.9M | seed-scale |
| 2028 | 12,000 @ ₹999 | 3,000 @ $139 | ~$6.7M | ~$0.5M | ~$7.2M | Series A/B |
| 2029 | 40,000 @ ₹1,199 | 12,000 @ $179 | ~$33M | ~$4M | ~$37M | Series C |
| 2030 | 90,000 @ ₹1,299 | 30,000 @ $199 | ~$86M | ~$25M | **~$111M** | **$1.0–1.3B** |

**Assumptions (challenge them quarterly)**: ~85% gross retention (suite norm), India
ARPU growth via tier upgrades, US payments attach ≥50% of accounts by 2030,
US GMV through-software ~$25K/mo/salon at ~30 bps net. **Sensitivity**: India-only
ceiling is ~$300–400M — the US bet is *required* for $1B, which is exactly why the
strategy is dual-track. SaaS-only 2030 (~$86M ARR) still clears $1B only at top
multiples — payments attach is the swing factor. Both swing factors are roadmap-gated,
not hoped-for.

**Team plan**: 2026 founder + AI pod → 2027 +2 eng +1 GTM → 2028 ~12 → 2029 ~30 →
2030 ~60. Every hire deferred until the phase that needs them is revenue-funded.

---

## 10. North-Star Metrics

- **WAPS — Weekly Active Profitable Salons**: salons that (a) logged ≥1 bill and
  (b) opened the profit/pricing view ≥1× in the same week. One number = suite habit
  + intelligence habit. Target: ≥60% of paying accounts.
- D30 logo retention ≥85% (suite economics), sync success ≥99.9%, cold-start to
  first bill ≤1 day, NPS ≥50, support tickets/salon/mo ≤0.3.

---

## 11. Risks & Mitigations (uncomfortably honest)

| Risk | Severity | Mitigation |
|---|---|---|
| Full suite = building five products at once | High | Phase gates with kill criteria (ROADMAP); every module must feed the profit engine or it doesn't ship; design-partner loop keeps us honest |
| Dual-market splits focus early | High | One codebase, market flags; US entry gated on payments readiness; India ships first every phase |
| Incumbents copy the pricing engine | Medium | Moat is engine + accumulated benchmark data + switching costs, not engine alone; speed matters (Phases 1–3 fast) |
| Supabase free-tier limits / cost curve | Medium | Graduation ladder with explicit triggers (ARCHITECTURE §8); revenue-gated upgrades |
| Founder bandwidth + AI-pod execution | Medium | Ruthless phase scope; ADR discipline; verification gates make speed safe |
| Offline-first sync edge cases at team scale | High | Sync engine gets property-based tests + chaos drills before any team feature ships (Phase 2 gate) |

---

## 12. Non-Negotiables (the constitution)

1. **The math is never wrong.** `npm test` green (100% of suites) or nothing ships.
2. **User data is never lost.** Local persist before network; quarantine over delete;
   export always available; backup/restore tested every release.
3. **The app works offline.** Any feature that breaks without network doesn't ship.
4. **Every release passes all gates**: math suites + property fuzz + guard suites +
   clean build + bundle budget (see [TESTING](docs/TESTING.md)).
5. **Every architectural bet gets an ADR** ([docs/adr/](docs/adr/)) before code.

---

## 13. Document Map

| Doc | Answers |
|---|---|
| [VISION.md](VISION.md) (this file) | Why and where to |
| [docs/ROADMAP.md](docs/ROADMAP.md) | What gets built when, with exit criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it scales to millions without breaking |
| [docs/TESTING.md](docs/TESTING.md) | How we prove it works |
| [docs/RELEASE.md](docs/RELEASE.md) | How it ships safely |
| [.agents/rules/](.agents/rules/) | Day-to-day engineering law |
| [AGENTS.md](AGENTS.md) | Entry point for every AI/engineer |
