# App Redesign — IA v2 Blueprint (the "Every Screen, Every Button" Plan)

> **Status**: Proposed & founder-mandated 2026-10-25 (session 8 audit,
> [ADR-0010](./adr/0010-app-redesign-ia-v2.md)). This is the target
> information architecture and per-screen design law for the whole app.
> Bug evidence: [AUDIT-2026-10-25-UIUX.md](./AUDIT-2026-10-25-UIUX.md).
> Design language: **v2 "Graphite/Paper"** ([DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md), ADR-0007).
> Execution: cards T-501…T-510 on the [TASK-BOARD](./TASK-BOARD.md).

---

## 1. The one problem we're solving

The app grew as **10 flat tabs + a 9-section drawer**, each screen naming
itself a different thing in every navigation surface, with money reports filed
under "client retention" and the same stock edited in three rooms. Result: the
founder's own words — *"scrambled everything randomly, feels very hard to use
and navigate."*

IA v2 replaces the tab list with **five destinations mapped 1:1 to the five
product pillars** in [VISION §5](../VISION.md), each with one name, one hero
answer, one dominant CTA — on every device, in every surface.

## 2. Navigation model v2

### 2.1 The five destinations (and ONLY five)

| # | Destination | Pillar | What lives here (absorbs today's…) | Never here |
|---|---|---|---|---|
| 1 | **Today** | Win the Day | Day cockpit (money hero), POS bill builder, appointments, day close & cash, reports. ← Overview + Daily Business + Grow's "Day Close & Cash" | Catalog config |
| 2 | **Menu** | Know Your Profit | Services matrix, service editor & proofs, pricing tools (combos, hair-length, discount simulator, target planner), client rate card & sharing. ← Services + Rate Card + Business Tools + Formulas (demoted to drill-down) | Bills, staff |
| 3 | **Money** | Know Your Profit | Monthly P&L (home screen), expenses & overheads, products & ONE stock ledger (purchases + dispensary merged). ← Grow's "Monthly P&L" + "Stock Orders" + Expenses + Products tabs | Client-facing anything |
| 4 | **Clients** | Grow Clients | CRM (client 360), memberships, prepaid packages, gift cards, coupons & loyalty, follow-ups & win-back. ← Grow's retention sections | Payroll |
| 5 | **Team** | Grow Team | Staff & pay structures, attendance & duty, payouts & payroll slips. ← Staff tab + Grow's "Team Duty & Payouts" | P&L |

Utility (not destinations): **Account menu** (sign-in/sync status, backup &
restore, settings, theme, shortcuts) — one gear, one place. **Quick Quote**
stays a global overlay (Q). **Command palette** stays (⌘K) and learns the five
names only.

### 2.2 One name, everywhere (naming law)

Each destination has exactly one name + one icon. Sidebar = bottom bar =
palette = breadcrumb = page H1 = marketing copy. No synonyms, no subtitle
poetry in H1s. In-page H1 = destination name; personality lives in the data,
not the chrome.

| Destination | Name | Icon | H1 pattern |
|---|---|---|---|
| 1 | Today | sun | "Today — <date>" |
| 2 | Menu | book | "Menu & Pricing" |
| 3 | Money | wallet | "Money — <month>" |
| 4 | Clients | users | "Clients" |
| 5 | Team | badge | "Team" |

### 2.3 Surfaces

- **Desktop ≥1024px**: left rail = 5 destinations (+ collapsed icon mode), top
  bar = global search/palette trigger + Quick Quote + sync status pill +
  account menu. Nothing else in the top bar (today's 7-button toolbar dies).
- **Tablet 768–1023px**: same rail, collapsible to icons.
- **Mobile <768px**: bottom bar = 5 destinations (fits exactly; "More" dies),
  top bar = salon name + palette trigger + sync pill. ONE bottom-nav component
  (MobileSalonDock merges into MobileBottomNav or dies — one survives).
- **Badges**: each destination may show exactly ONE badge, always the same
  meaning (Today: unsynced-bill count; Menu: below-cost count; Clients:
  follow-ups due; Team: unmarked attendance today; Money: none). Shortcut
  digits (1–5) never render next to badges (kills the "111" fusion, NAV-8).

### 2.4 Route map (old → new)

| Today (v1) | → | v2 home |
|---|---|---|
| Overview tab | → | Today → cockpit (catalog-health widget moves to Menu) |
| Daily Business: Bill | → | Today → Bill |
| Daily Business: Reports | → | Today → Reports |
| Daily Business: CRM | → | Clients |
| Daily Business: Appointments | → | Today → Appointments |
| Daily Business: Dispensary Stock | → | Money → Stock |
| Services tab | → | Menu → Services |
| Formulas tab | → | Menu → any service → "Why this price" + Menu → "How pricing works" (short page) |
| Rate Card tab | → | Menu → Share |
| Business Tools (4 tools) | → | Menu → Tools |
| Expenses tab | → | Money → Expenses |
| Products tab | → | Money → Products |
| Grow: Memberships/Packages/Gifts/Coupons/Follow-ups | → | Clients (four sections + follow-ups) |
| Grow: Team Duty & Payouts | → | Team |
| Grow: Stock Orders | → | Money → Stock (purchases) |
| Grow: Monthly P&L | → | Money (home) |
| Grow: Day Close & Cash | → | Today → Day Close (the only one) |

Old routes redirect (tab ids stay valid for one release) so muscle memory and
docs don't break on day one.

## 3. Per-destination screen specs

> Law for every screen (rule: visual-hierarchy + ADR-0007): **one hero
> answer** (the number that decides the owner's next action), **one anchor
> card** (the context that makes the hero trustworthy), **one dominant CTA**.
> Money always ink + `.nums-tabular`. Status always icon+word. 44px targets.
> Empty states teach; loading states never lie.

### 3.1 Today — the day cockpit (new landing)

```
┌ TODAY — Sun 25 Oct ───────────────  [New Bill ▶] ┐   hero row
│ ₹4,250 collected · ₹1,890 retained profit        │   (money hero, ink,
│ ▓▓▓▓▓▓░░░░ 43% of ₹9,821 break-even              │    big type)
├──────────────┬──────────────┬─────────────────────┤
│ Next: 11:30  │ Chairs 2/4   │ Sync ✓ · offline?   │   status strip
│ Riya — color │ busy now     │ (real status pill,  │
├──────────────┴──────────────┴─────────────────────┤   no protocol copy)
│ Tabs: Bill · Appointments · Reports · Day Close   │   segmented control
└───────────────────────────────────────────────────┘
```
- **Hero = today's money** (collected + retained + break-even progress bar)
  — fixes DASH-1. Catalog-health widget moves to Menu.
- **Bill (the most important flow in the app)**: search-first, 3 taps to a
  paid walk-in — ① type/search service (category chips, keyboard-first,
  qty steppers) ② client optional (phone lookup / walk-in default) ③
  tender → finalize. Cart = right rail (desktop) / bottom sheet (mobile).
  Owner analytics leave this view (POS-4). Manual-sync copy deleted; the
  sync pill shows truth (POS-3). Quote → "Convert to bill" (SVC-8).
- **Appointments**: day timeline list (calendar grid is Phase 3 — the layout
  reserves a week strip for it).
- **Day Close**: ONE day close (NAV-3). Reconciliation, tender counts vs
  bills, voids audit, WhatsApp summary share, auto at 21:00 hint. "Close the
  day" is the dominant CTA after 20:00, muted before.
- **Reports**: register ledger, 7-day trend, tender mix, top services,
  stylist leaderboard — with "showing N of M" everywhere (T-304 law).

### 3.2 Menu — pricing command center

- **Services (home)**: dense TABLE by default (cards optional), columns:
  Service · Category · Duration · Cost · Price · **Margin ₹/%** · Status
  (icon+word). Sort by margin/loss with one click; filter chips keep
  Healthy/Narrow/Below-Cost; **row-level "Set safe price"** with inline
  preview + undo (Fix-All becomes a preview-diff sheet, not a naked key,
  T-301). Showing-N-of-M + virtualized above ~100 rows.
- **Service editor (staged)** — replaces the 2,060-line endless form
  (SVC-1/2, absorbs T-302/303): a 4-step staged drawer, desktop side-sheet /
  mobile full-screen, with a **sticky live-preview footer** (cost → safe
  price → margin at your price) that recalculates on every keystroke:
  1. **Identity** (name, category, description, gender, single/combo)
  2. **Timing & people** (chair minutes, hands-on minutes, stylist tier)
  3. **Cost** (recipe builder + quick-presets; product picker from Money→Products)
  4. **Price** (target margin slider, rounding, hair-length matrix inline,
     override with honest warning)
  Save = one button; "Why this price" proof link on every row (Formulas dies
  as a tab, NAV-6).
- **Tools**: the four strategy tools (combos — rebuilt to show **salon
  profit per combo**, SVC-5; hair-length — the ONLY place for the global
  matrix, SVC-4; discount simulator — neutral empty state, SVC-7; target
  planner — wired to real bills with progress ring, SVC-6).
- **Share**: rate card (keep the live-preview pattern — best in class today)
  + local QR (T-113) + WhatsApp share + print.

### 3.3 Money — the truth tab

- **Home = Monthly P&L** (NAV-5): collections, retained profit, overheads,
  payroll, **prepaid liability line** (T-108/109), net cash — with an
  explanatory framing chip when activity is zero ("fixed commitments only —
  no bills logged yet", MON-4). Export CSV / print stay.
- **Expenses**: keep the KPI trio; plain-language the jargon ("allocation"
  → "how we spread rent across services"); editing history shows a
  "changes future pricing only" note.
- **Products & Stock**: ONE stock ledger — products, per-use cost, stock
  qty, reorder level, low-stock alerts feeding a Money badge; purchases
  (old Stock Orders) enter here and update stock + costs.

### 3.4 Clients — retention home

- **Home = client list** (search by name/phone, visit count, lifetime
  value, last-visit, lapsed chip). Client 360 drawer: history, balances,
  memberships, packages, gift cards, notes.
- **Prepaid & loyalty** section: memberships / packages / gift cards /
  coupons each as: plan cards + **SOLD ledger with balances & expiry**
  (the missing half-life of today's tools) + redemption from the bill flow
  + one **liability summary card** (total owed to clients — feeds P&L).
- **Follow-ups**: dues, tomorrow's chairs, win-back list (keep).

### 3.5 Team — the scorecard tab

- Staff cards with **productivity-per-rupee**: revenue, retained profit,
  utilization, attendance % — "who is my most profitable stylist?" answered
  at a glance (the 6/10 → 9/10 jump).
- Attendance = month grid, one tap per day; payouts computed live with
  commission breakdown; payroll slip print stays; zero-state explains
  itself (MON-6).

### 3.6 Utility surfaces

- **Account menu** (avatar): sign-in/sync, backup & restore (with honest
  copy — TRU-2 — and an ARMED factory-reset: type-to-confirm + auto
  snapshot, TRU-1), settings (re-grouped: Salon · Pricing defaults · Tax ·
  Devices · Data), theme, shortcuts. Max one modal deep; drawers
  preferred; the settings hub-of-modals dies (TRU-7).
- **Auth**: founder-plain merge explainer at login ("your phone's newer
  data wins — nothing is lost", wired to T-103), no vendor brand (TRU-3).

## 4. Global pattern library (built once in T-509, used everywhere)

1. **Buttons**: primary (indigo v2, one per screen), secondary (outline),
  ghost, danger (armed). Icon-only always aria-label + ≥44px.
2. **Inputs**: label always visible (no placeholder-as-label), inline
  validation with plain-language errors, ₹ prefixed, `.nums-tabular`.
3. **Confirmations**: ONE system — styled confirm for destructive (red),
  type-to-confirm for wholesale (clear menu / factory reset), double-tap
  for finalize; `window.confirm` banned (TRU-4).
4. **Undo**: destructive + bulk actions get 10s undo toasts (T-301 law).
5. **Empty states**: illustration-lite, one sentence of value + one CTA
  ("No members yet — memberships bring regulars back. Create one →").
6. **Money display**: ink color, tabular numerals, ₹ Indian grouping,
  paise only when exact mode on.
7. **Status**: icon + word (● Healthy / ▲ Narrow / ■ Below Cost) never
  color alone.
8. **Modals/Drawers**: Esc always closes top-most; backdrop click = cancel
  on non-destructive only; body scroll lock; focus trap; no modal-in-modal
  (open-adjacent instead).
9. **Toasts**: max 4 (already true), success/error variants, action slot.
10. **Type scale**: floor 12px for labels, 11px only for dense table meta;
    kills the 10px micro-labels (DASH-4) and the fused-text chip bug
    (DASH-6).

## 5. Device & theme contract (T-510 acceptance)

Every destination ships: 390px / 768px / 1280px, dark + light, with
screenshot QA in the release notes (both modes photographed — already a
ROADMAP quality-track law). Mobile = thumb-first: bottom bar, sheets not
modals, 44px everything, no horizontal scroll (already true — keep it true).

## 6. Sequencing (why this order)

1. **P0/P1 data-trust first** (T-103…T-113 stay top of the board — trust
   before beauty; several are prerequisites: T-106/107/108 make the Money
   screens honest).
2. **T-201 token alias** (instant v2 reskin, safe now).
3. **Epic 5 structure** (T-501 shell → T-502…T-507 destinations) — screens
   are REBUILT on v2 tokens as they move (the 471-hex purge happens inside
   each rebuild; T-202/203/204 chunk-purge only what remains).
4. **T-508 staged editor** (any time after T-501).
5. **T-509 pattern library** lands with T-501 (it's the shell's kit).
6. **T-510 device QA** gates each destination card's DONE.
7. **T-205 light-mode rebuild + T-208 per-tab polish** execute against the
   NEW screens (never polish a screen scheduled for demolition).

## 7. Non-goals (explicit)

No new features ride the redesign (calendar grid, WhatsApp automations,
payments stay phased); no data-model changes (Phase 2 owns tenancy); no
renaming of user-visible concepts beyond the five destinations + utility
names approved here.
