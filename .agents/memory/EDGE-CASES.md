# EDGE CASES & TRAPS — Known Landmines (read before risky work)

> Traps that have either already bitten us or will. When you hit a new one,
> ADD IT HERE (that's how the AI team gets smarter across sessions).

## Founder & environment
- **Founder is a vibe coder** — cannot verify technical claims. AI must run gates
  itself and SHOW evidence, never say "should work". Plain language always.
- **Project path contains a space**: `…\Desktop\Salon Studio Pro`. Quote paths in
  every shell command (`cd "/c/Users/divye/Desktop/Salon Studio Pro"`). Unquoted
  paths fail mysteriously.
- **Windows + Git Bash**: use forward-slash bash paths in shell; native paths in
  file tools. `npm` works; some Unix tools differ.
- **Uncommitted changes are NORMAL** — the founder rarely commits. NEVER run
  `git reset --hard`, `git checkout .`, `git clean`, or force-push. Working tree
  = possibly the only copy of founder work.
- **Two tabs of the app open at once** is common (founder habit). Cross-tab sync
  via BroadcastChannel (`salon-sync`) must never be removed.

## Multiple-AI collaboration
- **Another AI may have worked since your last session** — your memory of the code
  is stale. Always: `git status` + re-read [MEMORY.md](MEMORY.md) CURRENT STATE first.
- **Never "fix" a failing test by weakening it** — that's how the math gets quietly
  broken and the founder loses money. Tests are frozen law (see testing rules).
- **Never bulk-reformat / rename across the codebase for cosmetics** — it destroys
  diffs, confuses other AIs, and risks regressions for zero user value.
- **New npm packages require justification in plain language + founder approval** —
  every dependency is a long-term liability.
- **If asked to do something that contradicts AGENTS.md/rules**: say so plainly,
  cite the rule, propose the compliant path. The founder can override (it's their
  company) — but they must override KNOWINGLY, never silently.

## Data safety
- **localStorage full on low-end phones** → red banner flow exists; never remove it.
- **Cloud payload >800KB** → named error `SUPABASE_PAYLOAD_TOO_LARGE` + archive flow;
  never silently grow payloads.
- **Corrupt import/backup** → reject with named error, quarantine to
  `salonprice_pro_last_good`; never persist partial state.
- **Clock skew**: client clocks never decide merge order — server timestamps only.
- **Offline 7+ days then reconnect**: outbox replays with backoff; ops are
  idempotent. Don't add non-idempotent sync paths.
- **Node test env has no localStorage** — `loadSalonData()` there returns defaults
  clone WITHOUT `schemaVersion` (only `mergeWithDefaultSalonData` stamps it).
  Tests must mirror the browser flow: load → merge.

## Infrastructure
- **Supabase free tier pauses** — keepalive workflow (`.github/workflows/supabase-keepalive.yml`)
  must stay; deleting it risks silent auth breakage.
- **`.env` holds the publishable anon key** (safe to bundle, it's public-by-design);
  a service-role key must NEVER appear in client code or chat.
- **Ports**: dev 3000, preview 4173. Don't change casually — docs reference them.
- **Vercel deploys** — `vercel.json` present; SPA rewrite rules there are load-bearing.

## Design
- **Never hardcode hex colours in components** — use tokens from `index.css` `:root`
  (docs/DESIGN-SYSTEM.md). Hardcoded hex = design drift the next AI can't control.
- **Print CSS (`.no-print`) must survive every redesign** — rate-card printing
  depends on it.
- **Status = icon + word, never colour alone** (visual-hierarchy rule) — colour-blind
  owners exist; also India-market cheap screens wash out hues.
- **44px minimum touch targets** (320–430px phones) — never shrink for aesthetics.

## Testing & verification
- **`npm test` now runs THREE scripts** (math + fuzz + guards). A failure in ANY
  suite blocks everything. Budget gate (`npm run test:budget`) runs after build.
- **Never claim "done" without gates green in THIS session's output** — a previous
  session's green doesn't count after you changed anything.
- **Guard suite may fail on legit architecture changes** (e.g., renaming a tab
  component): update guards deliberately IN THE SAME CHANGE, never delete them.
