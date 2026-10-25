# T-113 · Generate booking QR codes locally (no third-party API, works offline)

> PRIORITY: P2 · EPIC: E1 (audit item #8d) · DEPENDS: — · SIZE: M
> ⚠️ **APPROVAL REQUIRED before start** — see Decision box. Present it to the
> founder first (rule 04 §1.4); do not begin the recipe until approved.
> Founding source: EDGE-CASES "Known defects" P2/P3; ROADMAP Phase 1 Epic 1.8

## Why (plain language — the salon owner's stake)
The Day Close screen builds a "book again" QR using a free website API
(`api.qrserver.com`). That leaks the salon's NAME to a third-party server and
fails without internet — at exactly the moment (day close, maybe offline) the
owner shows a client the booking link. The QR should be generated inside the app.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `api.qrserver.com` URL construction in the Day Close booking-QR feature
  (grep `qrserver` in `src/components/DailyBusinessTab.jsx`).
- The booking link itself is constructed locally (the URL is ours; only the QR
  IMAGE comes from the API).

## Rules you must NOT break
- New npm packages require founder approval with a plain-language justification
  (EDGE-CASES "Multiple-AI collaboration") — hence this card's approval gate.
- Bundle budget law: initial ≤380KB gz, lazy chunk ≤180KB gz — QR code must be
  lazy-loaded with the Day Close tab (it's already a lazy tab) and must not
  blow the chunk budget (run test:budget, paste table).
- The QR must render with ZERO network (P0 law).

## Decision box (present to the founder — plain language)
The app needs a small QR-drawing engine. Options:
- **A (recommended): add the tiny, dependency-free `qrcode` generator as a new
  package** (~30–40KB minified, only loaded inside the Day Close chunk). One
  line to install, battle-tested, works offline forever.
- **B: hand-write a QR encoder module** (zero new dependencies, ~300–400 lines
  of tricky bit-math we must test heavily — slower, riskier, ours to maintain).
- **C: keep the third-party API** (rejected: privacy leak + breaks offline —
  listed only for completeness).
**Worst case (A):** the Day Close lazy chunk grows but stays under budget;
if it ever exceeds budget we switch to B. Approve A/B/C? Default ask: A.

## Recipe (AFTER founder approval — follow in order)
1. Failing-first tests: (a) node — QR payload builder returns the booking URL
   exactly (no salon-name query params to third parties); (b) vitest — Day
   Close renders an <img>/canvas QR WITHOUT any network request (intercept
   fetch — must be zero calls); (c) property — encoder round-trips URLs up to
   500 chars without throwing (if option A, smoke-level only).
2. Implement per approved option; lazy-import the encoder inside Day Close
   only (never the initial bundle).
3. Remove every `api.qrserver.com` reference (grep to zero).

## Prove it (definition of done — paste receipts)
1. Tests failing-first → passing (paste). 2. `npm test` → exit 0.
3. `npm run build` → clean. 4. `npm run test:budget` → green, paste the Day
   Close chunk row. 5. `npm run test:ui` → green.
6. Browser smoke: DevTools offline → Day Close → QR renders; scan it with a
   phone → opens the booking link.

## Stop conditions
- Founder hasn't approved (this card's whole point).
- Budget blows with option A → report with the numbers (option B discussion).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(dayclose): offline local QR generation [T-113]` → board DONE →
  MEMORY (record the founder's A/B/C choice) → EDGE-CASES (mark trap fixed).
