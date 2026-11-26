# T-607 · Team email invites & member role management UI (TeamDestination + AuthModal)

> PRIORITY: P1 · EPIC: Phase 2 E2 (team access & invites) · DEPENDS: T-603, T-605 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 2; ADR-0011 (2A email invites)

## Why (plain language — the salon owner's stake)
Right now, adding a stylist in the `Team` screen only adds their name for commission math — they cannot actually log into the salon from their own phone or tablet. Email invites let you invite your Manager, Receptionist, or Stylists by email with one role pick, and revoke access instantly if someone leaves.

## What exists today (anchors — VERIFY EACH before editing)
- `src/components/destinations/TeamDestination.jsx` — staff scorecards, pay structures, attendance & payouts (owner view).
- `src/components/modals/AuthModal.jsx` — email/password sign-in, sign-up, password reset UI (`ModalDialog`, v2 tokens).
- `src/components/kit/` — `Button`, `TextInput`, `SelectInput`, `StatusBadge`, `ConfirmDialog`, `ModalDialog`.
- `supabase/phase2-tenancy.sql` — `salon_members`, `salon_invites`, `accept_salon_invite(p_token_hash)`.

## Rules you must NOT break
- Tokens only — ZERO hardcoded hex/rgba in JSX (`G9` guard enforces this).
- No `window.confirm` or `window.alert` (`G8` guard enforces `ConfirmDialog`).
- Only `owner` may create/revoke invites or change a member's role (`ADR-0011`).
- Keep `TeamDestination` lazy-loaded and under 180KB gz chunk budget (`ADR-0005`).
- Plain-language role descriptions next to every role selector (so the founder never guesses what "Receptionist" vs "Manager" can see).

## Recipe (follow in order; do not improvise)
1. Write failing-first Vitest component tests in `src/components/__tests__/UiKitAndDestinations.test.jsx`:
   - Owner sees "Invite Team Member" form (email + role selector + optional linked stylist profile) and active member roster with role badge and "Remove access" `ConfirmDialog`.
   - Non-owner (`manager`, `receptionist`, `stylist`) does NOT see invite/remove controls.
   - `AuthModal` detects invite token parameter (`?invite=...`) or pasteable invite code and surfaces plain-language "Join <Salon>" flow.
2. Add invite CRUD + token hashing (`crypto.subtle.digest` SHA-256) + `acceptSalonInvite` helpers in `supabaseStorage.js`, exported via `src/services/dataAccess.js`.
3. Add Team Access panel inside `TeamDestination.jsx` (owner-only) using `src/components/kit/*` primitives (`44px` targets, `.focus-ring`, icon+word `StatusBadge`).
4. Extend `AuthModal.jsx` to support accepting a pending salon email invite after sign-in/sign-up.

### Decision default
Default: invite links expire after 7 days; copyable share link (`copyTextToClipboard`) shown alongside email invite so the owner can paste it straight into WhatsApp if the staff member missed their email!

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first Vitest tests for owner invite UI, non-owner hiding, and invite acceptance → passing.
2. `npm test` → exit 0 (`G8` & `G9` hex guard green).
3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Any hardcoded hex/rgba added in JSX (`G9` fails) → use `var(--...)` tokens immediately.
- Invite flow leaks owner credentials or bypasses `dataAccess.js` → STOP.

## Finish line (rule 04 §3)
- Commit `feat(team): owner email invite flow, member roles & invite acceptance [T-607]` → board DONE → MEMORY entry.
