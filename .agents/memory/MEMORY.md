# MEMORY — The Project Brain (every AI reads this FIRST, appends LAST)

> **Purpose**: The founder works through multiple AI assistants. This file is how
> those AIs share one memory. **READ AT SESSION START. APPEND AT SESSION END.**
> Format defined in [SESSION-TEMPLATE.md](SESSION-TEMPLATE.md). Never delete
> history — append only. If this file and a chat's context disagree, THIS FILE WINS
> (chats forget; files don't).

---

## 🚀 NEXT SESSION STARTS HERE

**Session 34 · 13 December 2026** — Owner approved the combined private main release. Check GitHub deployments for the final commit before assuming release status.

**13 December 2026 · Session 33** — Local launcher and offline update work alongside Session 32. Stay in Documents / Salon Studio Pro - Main. No release authorised.

**13 December 2026 · Session 32** — Local UI work in Documents / Salon Studio Pro - Main, based on eba7eb2. No push or deployment requested.

**13 December 2026 | Session 31 | Private main recovery**

Use **Documents / Salon Studio Pro - Main** on the owner's PC. Check the private origin, branch and status before editing. All earlier instructions naming Desktop, the old Documents folder or a pending push are historical. The release notes and checks are back in `.agents`. Do not reapply the saved patch. Check GitHub and Vercel for deployment status on the exact commit.

**13 December 2026 · Session 30 · Documents is the working project**

Use the original Documents project. The app matches the supplied update. This session could not write .agents or move the Desktop folders. The current checks and notes live under maintainers. Keep the Desktop checkouts inactive and preserve local-recovery/Salon-20261213.zip privately. Nothing was published.

**13 December 2026 — Session 29 update for Documents**

Use only the original Documents / Salon Studio Pro private project. Earlier Desktop instructions below are historical. Keep the existing .env, repository history and local records. The owner has requested a single working folder. Verify the transfer before removing any redundant copies. Production 9749253 was Ready on Vercel, with four checks passed on PR 3. Fetch and reconcile private main before any future release. Do not push the old Documents branch over the remote history.

**13 December 2026 — Session 28 local changes**

The UI work is in the private Desktop salon-onboarding working tree at 6ff7dee. GitHub DNS failed during fetch. The source matched the local public snapshot before editing. Preserve the working tree and earlier handoff notes. No release or public export.

**12 December 2026 - Session 27 release handoff**

Private main 9749253 deployed. Public main 2774d0a matches the reviewed tree 86ad92e. Both post-merge workflows passed. Local Desktop salon-onboarding 6ff7dee predates the squash merge. Fetch authenticated private main before further work. Keep the user's other working tree and uncommitted notes intact. An existing local salon takes priority over Willow & Co. For a first visit use a separate browser profile. Close all old app tabs to allow an offline update. Do not clear site data.

**12 December 2026 — Session 26 release handoff**

Production runs private main 77cecfe, the reviewed public snapshot is 6a04929 and the local Desktop practice-checkout branch is 91828c0 before the squash merge. Future work should fetch authenticated private main before editing. Preserve the original Documents working tree and local handoff notes. Both repositories passed their post-merge workflows. Earlier release notes below are historical.

**12 December 2026 — Session 25 release handoff**

Production runs private main e147f3f. Public source is [Salon-Studio-Pro-Public](https://github.com/Divyeshkumar4/Salon-Studio-Pro-Public) at 3825b67. These repositories have independent histories. The Desktop development checkout at c940da0 contains the equivalent changes before the squash merge. Both local private checkouts need a normal authenticated fetch before future changes. Preserve all local notes, including the original Documents checkout. Earlier release instructions below are historical.

**12 December 2026 · Session 23 local review**

The development branch `docs/public-workspace` is in the separate Desktop checkout under `Salon-Studio-Pro`. The original Documents checkout and its uncommitted handoff were left intact. The Session 22 note below described the earlier state. Keep the development history private. Use the reviewed source export for any separate public repository. No release was performed during this review.

**12 December 2026 · Session 22 release handoff**

Open the project in **Documents → Salon Studio Pro**. The similarly named Desktop folder is empty. The [live app](https://salon-studio-pro.vercel.app) runs `f5fb29c`. The local and remote main branches matched that commit at handoff. This local note was added afterward. Check the working tree and current deployment first. The old November push instructions are obsolete.

**What passed**

- [GitHub verification](https://github.com/Divyeshkumar4/Salon-Studio-Pro/actions/runs/48935427866), Vercel production and Supabase Preview all passed. The [release audit](../../docs/AUDIT-2026-12-12.md) records the test results, live changes and limitations.
- The first release exposed two problems. The final release restored the existing public Supabase connection for the exact production origin and stopped untouched tabs from overwriting newer bills. Two-tab checkout passed on the hosted runner. All 22 offline files and the production project settings were checked. An isolated replay of those files opened sign-in and password recovery, saved a test sale and reloaded Reports.
- Production owner grants, owner policies and login redirects were already tightened and verified. No salon records were changed. The performance advisor had zero warnings. The security advisor had one remaining paid-plan warning for leaked password screening.

**Next work in order**

1. Before opening registration beyond the project team, check whether the founder already has a verified sending domain and email provider. The default sender limits delivery to the project team. Use an approved sender and a separate test account for confirmation, sign-in and password recovery. One authorized reset email already arrived. Its link is test-only. No password changed. Do not resend that email or ask for passwords, tokens or secret keys in chat.
2. Verify sign-in, backup, restore and conflicting edits across two devices with disposable records in a separate test environment. No separate Supabase test project was available at handoff. Keep real salon data out of trials. On a physical Android phone when available, check both themes in daylight and at night, offline reopening, checkout, receipt lookup and reconnect.
3. Shared team billing remains off. For team work, compare [T-603](../../docs/tasks/T-603-sql-contract-tests-and-cost-split-guard.md) with the existing role split, privacy tests and `npm run test:database` before scheduling remaining tasks. The team migration is a draft. Preserve a fresh owner backup and complete a staging trial before considering any live rollout.
4. The prior publication approval covered the completed release. No further deployment is pending. No paid plan or sender was configured. Automatic review blocked deletion of local temporary test folders. Test database processes were stopped.

For urgent data recovery, see [Playbooks](../../docs/PLAYBOOKS.md).

**Guardrails while working**: `npm test` → `npm run build` → `npm run test:budget`
(+ `npm run test:ui` for components) before ANY "done", with PASTED receipts.
Docs-only edits still run `npm test` (guards G6/G7/G9 assert document & design contracts).
Design: v2 tokens only (rule 03); CI hex guard `G9` is LIVE (`0` hardcoded hex/rgba in `src/components/**/*.jsx`).

---

## CURRENT STATE (update every session)

Session 34 packages Sessions 32 and 33 together for the authorised private main push.

Session 33 verified the launcher at localhost:3000 with a separate preview running and tested the update path in Chrome. Live behaviour changes after deployment only.

Session 32 reviewed all five destinations and improved shared controls in both themes. The changes are local and use the existing business rules.

Session 31 supersedes the folder and release notes below. Recovered work is based on private main 9749253. The founder requested publication on private main. No public export or database changes.

Session 30 verified the local app and both Desktop archives. The original local main is still f5fb29c with an unstaged update. No remote branch was changed. The release information below is historical.

The Documents update combines the prior releases, local interface work and Node 24 build safeguards. No new production release has been requested.

Earlier Session 22 note

The deployed owner release is `f5fb29c`. See the handoff above for the outstanding checks. The list below records the earlier project state for comparison.

Session 28 is locally verified and unpublished. Session 27 remains the last recorded deployment.

The optional practice checkout and updated starter menu are live. The public and private repositories have separate histories. Practice uses isolated in-memory fixtures, while edits outside the guide persist as usual. The public README shows the cost model, a screenshot and a link to the app. Saved salon names and rates remain local to existing workspaces or their configured owner accounts.

Private pull request #2 merged into main as 77cecfe. Post-merge workflow 85 passed. The list below records the earlier project state for comparison.

### Historical project baseline from November 2026

- **Phase**: ROADMAP **v2 Phase 1 CLOSED (`2026-11-26`, pending only founder real-Android daylight/night check) · Phase 2 "One Salon, Whole Team" ACTIVE (`T-601`–`T-611`)**. [TASK-BOARD](../../docs/TASK-BOARD.md): Phase 2 = `2 DONE (T-601 · 561e22d, T-602 · 1d129e5)` · `1 READY (T-603)` · `8 BLOCKED on deps (T-604…T-611)` | Phase 1 = `40 DONE` · `2 SUPERSEDED (T-302/T-303)` · `1 DEFERRED (T-113 Option C)`.
- **App health**: ALL gates green THIS session (`2026-11-26`, session 19, `1d129e5`) — `npm test` (`33` math suites / `356` assertions · `6240/6240` property checks · `37/37` guards · `40/40` sync checks incl. `1,200`-scenario Phase 2 risk gate), `npm run test:ui` (`2 files / 34 passed`), `npm run build` (`563ms`), and `npm run test:budget` (`82.6/200KB` entry, `206/380KB` initial, `270/900KB` total, `10` lazy chunks max `14.0/180KB`).
- **Working-tree state**: local commits ahead of `origin/main` (`5a9da31`): `561e22d` → `95ae325` → `1d129e5` + Session 19 board/memory record.
- **Design**: **v2 "Graphite/Paper"** (Linear-derived, `#5e6ad2` indigo action accent, `--text-on-brand: #ffffff`, ink `.nums-tabular` money numbers — FC-17, ADR-0007) live across `index.html`, `src/index.css` (1 `.light` root block), `src/design/tokens.js`, `src/utils/printTemplate.js`, `src/components/kit/*`, shared modals, `MenuCardTab`, and all 5 v2 destinations (`Today / Menu / Money / Clients / Team`, ADR-0010). `0` hardcoded hex/rgba in `src/components/**/*.jsx` enforced by `G9`.

## OPEN ITEMS (numbered — AI picks up, does not re-derive)

Session 34 supersedes the earlier release hold. No public snapshot publication. Continue physical phone verification separately.

Session 33 is local. Verify the production version and ordinary refresh after an authorised release. Never clear browser records to force an app update.

Session 32 verified responsive sizes in Chrome. Physical iOS Safari and budget Android daylight and night checks are still open. No live sync or release work included.

31. The old history and maintainer paths in items 29 and 30 are reconciled. Keep old folders as archives. Physical Android daylight and night review remains open.

30. Recheck the npm advisory service when available. In a workspace with write access, reconcile the maintainer files with .agents before release and preserve all newer notes. Review the private remote history before publishing. Desktop removal remains pending permissions and approval for any deletion.

29. Keep the original Documents project as the only active private checkout. Reconcile remote history before publishing. Stage all related changes, including new CSS and SectionTabs, before running node .agents/check-release.mjs.

28. Reconcile the Desktop working tree with current private main when GitHub is reachable. Check the updated register and dialogs on physical phones before release.

Public source and the live practice checkout were verified on 12 December after both merges. Future changes to private main do not update the separate public repository. Review each export before publishing it. Physical phone and multi-account staging checks remain separate. Older items below are historical, subject to the latest release handoff.

1. **`T-603` (P0 SQL & Cost-Split Guard — READY)**: contract-test `supabase/phase2-tenancy.sql` RLS + implement `partitionSalonPayloadForTeam` secret-cost redaction guard.
2. **Founder physical-phone daylight & night sign-off** on a real budget Android phone (`ROADMAP.md` Phase 1 exit criterion #3) — remaining Phase 1 manual check running in parallel per `1A`.
3. **Commit/push status**: local `main` ahead of `origin/main` (`5a9da31`) with `561e22d`, `95ae325`, `1d129e5`, and Session 19 board/memory update — push when founder requests.
4. **Deferred infra**: Supabase Pro tier upgrade before public team invites (`ROADMAP.md` Phase 2 guardrail); HOT tables delta sync & PWA service worker → Phase 4; local invoice QR → Phase 3 (`T-113` Option C).

---

## SESSION LOG (newest first — append your entry at the TOP of this list)

### 2026-12-13 · Session 34 · Private main release
- **Tool** Codex · **Human** Founder
- **Request** Owner authorised pushing all Session 32 and 33 work to private main. Base eba7eb2.
- **Changed** Phase 2 release notes. Desktop and phone controls, menus, billing and navigation improvements. Start-App reopens the local workspace. Live updates preserve open bills and allow a refresh when ready. No schema migration, new dependencies or pricing changes.
- **Tests** Local release drills used disposable records. No live account edits.
~~~text
npm test
Maintainer checks passed: 8
35 suites passed (383 assertions)
PASSED property/fuzz 6240/6240
🛡️ GUARD VERDICT: 31 passed, 0 failed
🛡️ SYNC VERDICT: 52 passed, 0 failed
npm run build
✓ built in 656ms
npm run test:budget
  initial total  : 217KB  / 380KB
✅ BUNDLE BUDGETS PASS
npm run test:ui
      Tests  85 passed (85)
npm run test:public
PASS: first visit, checkout, clean start, second tab and reload at 1280px
PASS: first visit, checkout, clean start, second tab and reload at 390px
PASS: first visit, checkout, clean start, second tab and reload at 320px
npm run test:offline
PASS: cold offline open, new sale, reload, Reports, all five mobile destinations and static-only cache.
PASS: mixed deployment rejected, current checkout still usable.
PASS: fresh tab updated, busy tab kept its bill, offline refresh kept saved records.
npm run test:registers
PASS: offline checkout on two devices and two tabs with no peer events, reload and Reports. [
PASS: importing an older backup preserves the register counter.
PASS: two tabs tried to redeem one gift card, only one was charged.
PASS: storage failure preserves the cart and never confirms a sale.
PASS: paid membership and receipt saved together, and voiding disabled the unused benefit.
npm run test:database
PASS: owner policy upgrade, repeat run, account ownership and per-statement identity check.
PASS: owner data and six operational tables isolated by account, anonymous access disabled.
PASS: PostgreSQL verified six roles, private records, full owner recovery, retained original, stale counter recovery and replay of invoices 10000 and 10001.
PASS: seeded render crash offered byte-identical backup.
PASS: byte-identical restore into empty browser.
~~~
- **Traps found** Restoring a new workspace with no schema marker adds schemaVersion 3. Current version fixture restored byte for byte.
- **Next** Check final preview, production, Actions and deployed worker for this commit. Keep public distribution separate. Physical phone checks remain open.

### 2026-12-13 · Session 33 · Windows startup and live app updates
- **Tool** Codex · **Human** Founder
- **Request** Repair the Start-App lock error and remove the need to clear site data to see a published update. Trust the System, Phase 2.
- **Changed** Reproduced the project lock with the existing preview on port 5192. The launcher uses localhost:3000 with its own Vite cache, reopens that address for this project, and leaves unrelated servers alone. ADR-0012 documents verified worker activation, retaining the previous static files, refresh on an untouched launch and a confirmation for an active register. Updated hosting headers, public export and guidance. No changes to records or pricing.
- **Tests** Chrome with isolated local fixtures including a simulated previous worker, mixed release, second tab, unfinished checkout, and offline refresh.

~~~text
npm test
Maintainer checks passed: 8
35 suites passed (383 assertions)
PASSED property/fuzz 6240/6240
🛡️ GUARD VERDICT: 31 passed, 0 failed
🛡️ SYNC VERDICT: 52 passed, 0 failed
npm run build
✓ built in 759ms
npm run test:budget
  initial total  : 217KB  / 380KB
  all JS total   : 284KB  / 900KB
  lazy chunks    : 11 (largest: TodayDestination-CabpAQS6.js 16.0KB / 180KB)
✅ BUNDLE BUDGETS PASS
npm run test:ui
 Test Files  8 passed (8)
      Tests  85 passed (85)
npm run test:public
PASS: first visit, checkout, clean start, second tab and reload at 1280px
PASS: first visit, checkout, clean start, second tab and reload at 390px
PASS: first visit, checkout, clean start, second tab and reload at 320px
npm run test:offline
PASS: cold offline open, new sale, reload, Reports, all five mobile destinations and static-only cache.
PASS: mixed deployment rejected, current checkout still usable.
PASS: fresh tab updated, busy tab kept its bill, offline refresh kept saved records.
npm run test:registers
PASS: offline checkout on two devices and two tabs with no peer events, reload and Reports.
PASS: importing an older backup preserves the register counter.
PASS: two tabs tried to redeem one gift card, only one was charged.
PASS: storage failure preserves the cart and never confirms a sale.
PASS: paid membership and receipt saved together, and voiding disabled the unused benefit.
start-app.bat (twice, browser auto-open suppressed for the test)
Salon Studio Pro is ready at http://localhost:3000/
Salon Studio Pro is already running. Reopening http://localhost:3000/
Chrome and launcher drills
PASS: Start-App sample checkout 1
PASS: unrelated localhost:3000 server left alone.
PASS: previous worker upgraded with its old tab open. Normal offline reload used the new build and the old tab could still load its previous file.
~~~

- **Next** Preserve Session 32 and 33 staged work. Publication requires explicit approval. After deployment an older page may need an ordinary refresh once the new files finish installing.
- **Traps found** A separate preview can block the CLI. A working register can stay open during an update. Compare all activity entries across tabs because merging may change their order. Require identical saved bytes across the isolated refresh.

### 2026-12-13 · Session 32 · Mobile and desktop controls
- **Tool** Codex · **Human** Founder
- **Request** Review the screenshots and the wider workspace for layout, interaction and accessibility problems on phones and desktop.
- **Changed** Phase 2 design track, Win the Day and Trust the System. Unified navigation and command search, changed the browser icon to the existing scissors mark, improved focus return, mobile sheets, pickers and sliders. Aligned the service and audit layouts, fixed the rate card shortcut, retained the selected team on equal split, clarified the daily target and discounts and made client plan numbers readable on narrow phones. No dependencies, pricing engine, storage or database changes.
- **Tests** Chrome profiles with fictional records only. Inspected all 22 sections, both themes, widths from 320 to 1440, keyboard and touch paths. Checked service sorting in both directions, three print views, filtered CSV, empty states, offline checkout, recovery and register conflicts. Receipts below.
- **Next** Physical phone checks and any publication remain separate. No live account or production changes.
- **Traps found** See EDGE-CASES for stale section names, selection changes and clipped numeric fields.

```text
npm test
Maintainer checks passed: 8
35 suites passed (383 assertions)
PASSED property/fuzz 6240/6240
🛡️ GUARD VERDICT: 31 passed, 0 failed
🛡️ SYNC VERDICT: 52 passed, 0 failed
npm run build
✓ built in 698ms
npm run test:budget
initial total  : 217KB  / 380KB
all JS total   : 284KB  / 900KB
lazy chunks    : 11 (largest: TodayDestination-C1McNaxR.js 16.0KB / 180KB)
✅ BUNDLE BUDGETS PASS
npm run test:ui
Test Files  8 passed (8)
Tests  85 passed (85)
npm run test:public
PASS: first visit, checkout, clean start, second tab and reload at 1280px
PASS: first visit, checkout, clean start, second tab and reload at 390px
PASS: first visit, checkout, clean start, second tab and reload at 320px
npm run test:offline
PASS: cold offline open, new sale, reload, Reports, all five mobile destinations and static-only cache.
npm run test:registers
PASS: offline checkout on two devices and two tabs with no peer events, reload and Reports.
PASS: importing an older backup preserves the register counter.
PASS: two tabs tried to redeem one gift card, only one was charged.
PASS: storage failure preserves the cart and never confirms a sale.
PASS: paid membership and receipt saved together, and voiding disabled the unused benefit.
```

### 2026-12-13 | Session 31 | Recover the working project
- **Tool** Codex with the founder.
- **Request** Preserve local changes and publish the recovered UI on private main.
- **Changed** Compared verified snapshots of three private folders and one public checkout. Desktop 6ff7dee and private main 9749253 have identical committed trees. Reconstructed 9047897 from the saved patch in a separate index. All app sources, scripts and screenshots match Documents. Reunited Session 30 notes with .agents and retained a single release check. Originals and local settings remain private.
- **Tests** Disposable profiles and databases only. All three widths (1280, 390, 320), checkout, storage failure, gift cards, offline start and sale, database isolation and local invoice retry passed.
- **Release follow-up** Preview and production for 69fb9de succeeded. The GitHub Chrome run saw the old toolbar beside the new sidebar during a theme switch. Reproduced on six of six switches with reduced motion. After the CSS background transitions finished all six matched. Wait for that event in the test and retain all colour comparisons. This follow-up changes checks and notes only.
- **Next** Verify the private preview and production for the recovered commit. Do not publish the public snapshot without separate approval.

```text
npm test
Maintainer checks passed: 8
35 suites passed (383 assertions)
PASSED property/fuzz 6240/6240
🛡️ GUARD VERDICT: 31 passed, 0 failed
🛡️ SYNC VERDICT: 52 passed, 0 failed
npm run build
✓ built in 620ms
npm run test:budget
✅ BUNDLE BUDGETS PASS
npm run test:ui
Test Files  8 passed (8)
Tests  83 passed (83)
npm audit --audit-level=high
found 0 vulnerabilities
```

### 2026-12-13 · Session 30 · Consolidate Desktop work in Documents
- **Tool** Codex · **Human** Founder
- **Request** Apply the supplied update to the original, run all checks and consolidate Desktop work.
- **Changed** Verified the exact patch separately. Applied its app, docs and tests in Documents, with maintainer files relocated because .agents is read-only. Preserved the original settings, history and handoff. Archived both Desktop histories, their 222 and 112 source files and the supplied public ZIP. Restored both histories for verification, including the public stash. All 334 source file hashes matched. No data migration or release.
- **Tests** The original project passed the local checks below. A clean offline installation of the exact patch and a separate 115-file public export also built successfully. The registry was unreachable.

```text
npm test
Maintainer checks passed: 8
35 suites passed (383 assertions)
PASSED property/fuzz 6240/6240
🛡️ GUARD VERDICT: 31 passed, 0 failed
🛡️ SYNC VERDICT: 52 passed, 0 failed
npm run build
✓ built in 1.05s
npm run test:budget
  initial total  : 216KB  / 380KB
  all JS total   : 283KB  / 900KB
  lazy chunks    : 11 (largest: TodayDestination-COJ0pWxk.js 15.8KB / 180KB)
✅ BUNDLE BUDGETS PASS
npm run test:ui
 Test Files  8 passed (8)
      Tests  83 passed (83)
npm run test:database
PASS: owner policy upgrade, repeat run, account ownership and per-statement identity check.
PASS: owner data and six operational tables isolated by account, anonymous access disabled.
PASS: PostgreSQL verified six roles, private records, full owner recovery, retained original, stale counter recovery and replay of invoices 10000 and 10001.
npm run test:public
PASS: first visit, checkout, clean start, second tab and reload at 1280px
PASS: first visit, checkout, clean start, second tab and reload at 390px
PASS: first visit, checkout, clean start, second tab and reload at 320px
npm run test:registers
PASS: offline checkout on two devices and two tabs with no peer events, reload and Reports. [
PASS: importing an older backup preserves the register counter.
PASS: two tabs tried to redeem one gift card, only one was charged.
PASS: storage failure preserves the cart and never confirms a sale.
PASS: paid membership and receipt saved together, and voiding disabled the unused benefit.
npm run test:offline
First service selected under CPU x4 and 500 kbps in 7317 ms
PASS: cold offline open, new sale, reload, Reports, all five mobile destinations and static-only cache.
node scripts/check-invoice-sync.mjs . <loopback-build>
PASS: Chrome and Supabase SDK, offline receipt, lost reply, same-sale retry, final number, backup, reload and original-reference search.
node .agents/check-release.mjs (isolated exact patch)
Verified release tree 9047897fb7552d827d4a49fdb083ef5ea58c7c9d. No changes were published.
npm audit --audit-level=high (twice, unavailable)
npm warn audit request to https://registry.npmjs.org/-/npm/v1/security/advisories/bulk failed, reason: getaddrinfo ENOTFOUND registry.npmjs.org
```

- **Next** Open item 30.
- **Traps found** The older Documents history predates the private squash merges. The public copy has a saved change outside the current branch. Its two files match the update.

### 2026-12-13 — Session 29 — Documents consolidation and preview build checks
- **Tool** Codex. **Human** Founder.
- **Request** Keep the original Documents project and investigate repeated Vercel emails.
- **Changed** Prepared one update against the actual Documents files including local notes. Pinned Node 24.x, checked CI and lockfile alignment, tested release preparation with Vercel metadata, protected the public export against missing source files and resolved font licences relative to installed packages. No release, migrations or notification changes.
- **Tests** Clean verification build passed 35 suites (383 assertions), property/fuzz 6240/6240, guards 31 passed, 0 failed, sync 52 passed, 0 failed. Bundle budgets passed with 216 KB initial, 283 KB JS, 15.8 KB largest lazy chunk. UI tests passed 83/83 in eight files. Chrome public, register, offline, database, local invoice retry and separate export builds passed.
- **Next** Verify the full update is applied in the Documents working tree and reconcile the private main history before any authorised publication. Preserve the Desktop source until the transfer is verified.
- **Traps found** Vercel preview 8b016f9 had three missing practice exports. Earlier e879354 rejected platform metadata. The completed previews and production 9749253 passed. Avoid file-by-file deployment commits.

### 2026-12-13 — Session 28 — Desktop and mobile workspace
- **Tool** Codex. **Human** Founder.
- **Request** Make both themes consistent across pages and inside tools, improve mobile and desktop workflows, and fix issues found along the way.
- **Changed** Shared palette, page sections, navigation, setup and dialogs. Reworked checkout, service search, rate cards and stock entry. Stacked lists on phones. Updated the design guide, screenshots and browser tests. No migration or pricing formula changes.
- **Tests** npm test passed 35 suites (383 assertions), property/fuzz 6240/6240, guards 30 passed, 0 failed, sync 52 passed, 0 failed. npm run build passed. npm run test:budget passed with 216 KB initial, 283 KB total JS and 15.8 KB largest lazy chunk. npm run test:ui passed 83/83 in eight files. Public walkthrough, registers, offline and database passed. Chrome review across 320–1440 px and print preview.
- **Next** Fetch private main, reconcile the local changes and retest before a separately approved release. Physical phone verification remains open.
- **Traps found** Shell-scoped colours diverged from dialogs, card pagination was missing, blank stock fields could change counts, delivery defaults could be saved, and a changed bill could retain a warning.

### 2026-12-12 - Session 27 - Salon onboarding, daily overview and register checks

- **Tool** Codex. **Human** Project owner. Approved changing first-visit defaults and replacing the practice version on both sites after tests.
- **Changed** All five destinations, first-visit Willow & Co., 16 services, 180 fictional clients, 344 linked bills, four staff, stock, bookings, loyalty, offers, setup and backup restore. Saved salon data and pricing calculations preserved. Cloud writes and invoice allocation are disabled in sample mode. Pricing guide uses the current menu. Solo checkout no longer needs team selection. Reviewed screenshots, README, data flow and verification guide.
- **Receipts** npm test / 35 suites passed (383 assertions) / PASSED property/fuzz 6240/6240 / GUARD VERDICT: 30 passed, 0 failed / SYNC VERDICT: 52 passed, 0 failed. npm run build / ✓ built in 887ms. npm run test:budget / BUNDLE BUDGETS PASS (216 KB initial, 283 KB JS). npm run test:ui / Tests 79 passed (79). npm audit / found 0 vulnerabilities.
- **Checks** Public export reviewed and verified using a clean install. Chrome 320, 390, 1280 passed. Quota, corrupt import, upload and restore of downloaded JSON into a separate disposable profile, offline boot, simultaneous gift redemption, register recovery, invoice replay and database isolation passed. A repeat register drill initially saw one sale instead of two. Extended lock across browser storage task boundaries. Ten consecutive simultaneous trials retained both bills in both tabs, then all browser drills and GitHub workflows passed. Does not establish atomicity on browsers without Web Locks. No physical phone or live owner-email recovery tested.
- **Release** [Public review](https://github.com/Divyeshkumar4/Salon-Studio-Pro-Public/pull/2) and [deployment review](https://github.com/Divyeshkumar4/Salon-Studio-Pro/pull/3) merged. Both main checks succeeded. Production active at 9749253. Verified the live five destinations and setup without saving user data. Public archive refreshed.

### 2026-12-12 — Session 26 — Practice checkout and sample data

- **Tool** Codex. **Human** Project owner.
- **Request** Research the sample data and onboarding experience, then test and publish both updates.
- **Changed** Optional in-memory practice guide, six fictional appointments, four roles, turnover and profit, pricing scenarios, stock and commissions. Reviewed 74 service entries, five presets, 20 product labels, 13 expenses, four staff roles, offers, onboarding messages, verification guide, README and screenshots. No saved data changes or migrations. Reused the pricing and stock functions. [Public review](https://github.com/Divyeshkumar4/Salon-Studio-Pro-Public/pull/1) and [private review](https://github.com/Divyeshkumar4/Salon-Studio-Pro/pull/2) merged after successful checks. Public main matches the tested 111-file tree.
- **Tests** npm test returned "Maintainer checks passed: 8", "35 suites passed (383 assertions)", "PASSED property/fuzz 6240/6240", "GUARD VERDICT: 30 passed, 0 failed", "SYNC VERDICT: 52 passed, 0 failed". npm run build returned "built in 904ms". npm run test:budget returned "initial total  : 212KB  / 380KB" and "BUNDLE BUDGETS PASS". npm run test:ui returned "78 passed (78)". Browser checks at 320, 390 and 1280px, register, offline, invoice replay, database, dependency audit and public export checks passed. Live checkout moved INR 1800 to 2300, shampoo to 95 ml and estimated haircut profit to INR 250.57. Exit left the register empty. Reopening restored INR 1800. No physical device was used.
- **Next** Keep the guide accessible through How Pricing Works for existing workspaces. Review exports before syncing future changes to the public repository.
- **Traps found** Two styling services were missing from the monsoon preset. Check each bundle's references. Even label edits can change name-based suggested product costs. All 74 final service estimates matched the previous release.

### 2026-12-12 — Session 25 — Public source and production release

- **Tool** Codex. **Human** Project owner.
- **Request** Complete publication and verify that the public app and project can be opened without account access.
- **Changed** Published 109 reviewed files in an independent repository. Updated its About link, topics and documentation. Merged [private PR 1](https://github.com/Divyeshkumar4/Salon-Studio-Pro/pull/1) after the preview and checks passed. Vercel marked e147f3f active on production. No data changes or migrations. Both private and public projects filter Vercel deployment metadata before exposing browser settings.
- **Tests** npm test returned "Maintainer checks passed: 8", "35 suites passed (383 assertions)", "PASSED property/fuzz 6240/6240", "GUARD VERDICT: 30 passed, 0 failed" and "SYNC VERDICT: 52 passed, 0 failed". npm run build completed in 1.47s. npm run test:budget reported 214KB / 380KB initial and BUNDLE BUDGETS PASS. npm run test:ui returned 75 passed (75). Browser, database, offline, competing tab and fixture invoice checks passed. GitHub actions succeeded on the final [public revision](https://github.com/Divyeshkumar4/Salon-Studio-Pro-Public/actions/runs/48966694330) and private main. All 109 files matched public main byte for byte. Confirmed live page title, browser policies, 74 sample services and haircut totals of ₹249 cost, ₹500 price and ₹251 profit.
- **Next** Fetch private main in an authenticated development environment before editing. Keep production and the reviewed public source export separate. No staging email delivery or physical phone test was performed.
- **Traps found** The Vercel preview succeeded after filtering platform metadata. Older offline sessions may display the previous version until every tab is closed and the site reopens. Never clear site storage to refresh a workspace.

### 2026-12-12 · Session 24 · Publication preparation

- **Tool** Codex. **Human** Project owner.
- **Request** Choose and carry out the best path to release the cleaned project.
- **Changed** Prepared an independent main branch with a GitHub no-reply address and one commit e7dd41d. All 109 input files matched the tested ZIP. The private development branch remains at fc10311, based on f5fb29c. Both changes are local pending authentication.
- **Tests** npm audit returned zero known vulnerabilities across 170 dependencies. npm test returned "Maintainer checks passed: 8", "35 suites passed (383 assertions)", "PASSED property/fuzz 6240/6240", "GUARD VERDICT: 30 passed, 0 failed", "SYNC VERDICT: 52 passed, 0 failed". The independent repository passed git fsck.
- **Next** Verify the signed-in GitHub owner, public project name availability and the latest development branch before publishing. Check the signed-out source link, CI results and production app after publication.
- **Traps found** The local GitHub session did not authenticate. Do not use the private checkout as the public source.

### 2026-12-12 · Session 23 · Documentation and public source review

- **Tool** Codex. **Human** Project owner.
- **Request** Prepare the public project materials and review data handling. The owner approved sample identity labels while preserving saved data and the existing pricing inputs.
- **Changed** Added a tested pricing walkthrough, real screenshot, security and contribution guidance, data flow and verification documents. Updated the starter labels, browser metadata, local server defaults, deployment policy and CI permissions. Separated eight internal workflow checks into a mandatory pretest and prebuild step for the development checkout. A fresh source export runs the same application tests without private logs and plans.
- **Tests** The 109-file source copy installed with npm ci offline. npm test reported "35 suites passed (383 assertions)", "PASSED property/fuzz 6240/6240", "GUARD VERDICT: 30 passed, 0 failed", "SYNC VERDICT: 52 passed, 0 failed". The development checkout also reported "Maintainer checks passed: 8". npm run test:ui reported "Tests  75 passed (75)". npm run build reported "built in 822ms" on the extracted copy. npm run test:budget reported "initial total  : 214KB  / 380KB" and "BUNDLE BUDGETS PASS". Database policies, browser walkthrough, register contention, offline restart and local invoice retry passed.
- **Next** The npm registry was unreachable for npm audit. Review the resulting CI advisory report when connectivity permits. The production site and repository settings are unchanged.
- **Traps found** A signed-out visitor could open the app but received 404 from the source URL. Check both links independently before distributing them.

### 2026-12-12 · Session 22 · Owner release and Supabase checks

- Tightened production owner grants and redirect destinations. Checked the revised owner access rules in isolated PostgreSQL before applying them. The live performance advisor now has zero warnings. No salon records were modified and the draft team migration was left off.
- Added offline installation, accurate save warnings, public-key build validation, safer recovery and automated register, offline and database checks. The owner reset email arrived. No hosted password change was performed.
- The [audit report](../../docs/AUDIT-2026-12-12.md) records the remaining checks. External account emails require a dedicated sender. Leaked password screening needs a paid plan. A physical Android test and a hosted test account trial are outstanding.

### 2026-12-12 · Session 21 · Checkout, receipt lookup and reversals

- Reproduced duplicate receipt numbers on independent offline registers and on two tabs. Local checkout now uses register-specific series, an independent counter and a short Web Lock where supported. Paid benefits and bills save together. Voids use recorded stock debits and linked benefits.
- Migrated accounts can opt into the shared sequence via trusted account metadata. Provisional receipts keep their reference after allocation. The team database draft starts above both the saved counter and historic invoices. No hosted changes were made.
- [Verification report](../../docs/AUDIT-2026-12-12.md) covers the passing tests, Chrome fixtures, six-role database test, remaining device and hosting checks, and limits of offline coordination.

### 2026-12-11 · Session 20 · Salon software audit and verified local fixes

- **Business records.** Receipts show the actual balance after prepaid redemptions. New settlements record the payment date so Day Close and monthly cash reports agree. Historic bills without that detail retain their bill-date attribution. Tax reporting uses recorded tax, and the profit planner identifies targets that cannot be reached with the current contribution per sale.
- **Device and cloud safety.** A damaged device copy opens recovery before normal saving starts. Restores and resets check the rollback copy. Local edits flush on page exit. Tabs preserve voids and independent edits. Cloud uploads wait for comparison and use a conditional database write so a later edit from another device requires a fresh choice. Offline retries and database acknowledgments are account-scoped.
- **Security and access.** The team database draft separates private costs from shared prices. An in-memory PostgreSQL test exercises six roles, migration retry, owner recovery, retention of the original record and the invoice-number transition to 10000. The password-reset form pauses cloud sync during verified recovery. The production page restricts script execution to same-origin assets. The dependency audit reported zero known vulnerabilities.
- **Interface.** Chrome checks covered the five destinations at 390px and 1280px in both themes, keyboard navigation, settings persistence, backup import and Undo, low-storage reset protection, and the print callback. Two-tab tests covered normal and delayed delivery. Disposable records were used throughout.
- **Verification.** `npm test` produced 35 suites and 369 assertions, 6240/6240 property checks, 37 passed / 0 failed project guards and 49 passed / 0 failed sync checks. `npm run test:ui` produced 8 passed files and 63 passed tests. `npm run build` produced `built in 517ms`. `npm run test:budget` produced `BUNDLE BUDGETS PASS` with 211KB initial compressed JavaScript against a 380KB limit.
- **Release limits.** The work is local. Hosted authentication, email delivery, the production database configuration, and use on a physical budget Android phone still need live or staging verification. Team SQL remains a draft. The current single-owner app still assigns invoice numbers locally, so simultaneous billing across devices remains a separate release concern.

### 2026-11-26 · Session 19 · T-602 Sync Engine v2 Risk Gate (Tombstones, Config Merge & 1,200 Scenarios)
- **Tool**: Antigravity · **Human**: Founder ("Do the next task" → `T-602`)
- **Request**: Execute the top READY task on `docs/TASK-BOARD.md` (`T-602` — Phase 2 Sync Engine v2 Risk Gate, shipping before any team UI).
- **Changed**:
  - **Failing-first `Suite S7` (`src/utils/test-sync.js`)**: added 8 checks (`S7.1`–`S7.8`, incl. `1,200` randomized 2–4 device sync + 7-day offline outbox replay + clock-skew + delete/re-create scenarios, plus same-ms `deviceId` commutativity and `conflictsOut`), observed failing (`SYNC VERDICT: 32 passed, 7 failed`, exit `1`) before implementation.
  - **Sync Engine v2 pure primitives (`src/utils/phase2Sync.js` + `src/services/dataAccess.js` seam, committed as `1d129e5`)**:
    - Added `TOMBSTONE_RETENTION_DAYS` (`90`), `TOMBSTONE_RETENTION_MS`, `recordTombstone` (pure, monotonic newest-wins, prototype-pollution safe), `pruneTombstones`, `mergeTombstones`, and `mergeConfigObjects` (3-way/timestamped field-level merge for `salonInfo`/`capacity` keeping disjoint edits from different devices while flagging concurrent same-key edits in `conflicts`).
    - Upgraded `mergeRemoteSalonData` to support tombstone-aware deletion filtering (re-creation strictly newer than `tombstone` wins; otherwise deletion wins across arbitrary device relays), `configStamps`/`baseData` field-level merge (`conflictsOut`), and `deviceId` commutative tie-breaking in `unionById` while staying 100% backward-compatible with legacy `S1`–`S6` payloads.
  - **Governance (`docs/TASK-BOARD.md`, `EDGE-CASES.md`, `MEMORY.md`)**: updated `T-601` (`561e22d`) and `T-602` (`1d129e5`) to `DONE`, promoted `T-603` to top `READY` task, removed `WIP T-602`, and logged the tombstone auto-prune trap.
- **Tests (run THIS session after final code edit `1d129e5`, plus post-doc `npm test` verification)**:
  - `npm test`: `ALL 33 SUITES (356 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 6240/6240` · `🛡️ GUARD VERDICT: 37 passed, 0 failed` · `🛡️ SYNC VERDICT: 40 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  34 passed (34)` (exit 0)
  - `npm run build`: `✓ 1944 modules transformed.` · `✓ built in 563ms` (exit 0)
  - `npm run test:budget`: `entry (app): 82.6KB / 200KB` · `vendor (eager): 124KB` · `initial total: 206KB / 380KB` · `all JS total: 270KB / 900KB` · `lazy chunks: 10 (largest: TodayDestination-CS2Pf2G1.js 14.0KB / 180KB)` · `✅ BUNDLE BUDGETS PASS`
- **Next**: Pick up OPEN ITEM 1 (**`T-603`** — Phase 2 SQL contract tests & cost-split payload guard); UI wiring of tombstones & config conflict prompts follows in `T-605`/`T-610`.
- **Traps found**: Never auto-prune `tombstones` by wall-clock `Date.now()` inside `mergeRemoteSalonData` — historical or synthetic timestamps get wiped mid-merge; keep pruning explicit in `pruneTombstones(tombstones, { now })`. Also compare multi-device converged states canonically by entity ID (insertion order varies across sync delivery paths) while checking `JSON.stringify` idempotency after convergence.

### 2026-11-26 · Session 18 · Multi-Persona QA Audit & Full Edge-Case Hardening (All 6 Founder Issues + Deep Bugs)
- **Tool**: Antigravity · **Human**: Founder ("act as different user persona and experts and test the app rigrously and find each and every edge cases and solve them" + 6 listed POS/Payroll/Loyalty/Break-even issues)
- **Changed**:
  - **Issue #1 (Stylists on Leave / Absent blocked everywhere)**: added `attendanceStatusForDate` & `isStaffUnavailableOnDate` in `src/utils/opsExtended.js`; `TodayDestination.jsx` excludes/disables Leave & Absent stylists on New Bill, per-item stylist pickers, Team Split chips, Appointments (booked-date check), and Reports bill reassignment; all-leave day blocks billing cleanly with inline alert; `TeamDestination.jsx` added `Mark all present` + click-to-clear.
  - **Issue #2 (Staff Payroll Settlement / Mark Paid)**: added `payouts` array (`MAX_ARRAY_LENGTHS`, backup parse/export, Supabase sync/split, LWW fingerprint) in `defaultSalonData.js`, `storage.js`, `supabaseStorage.js`, `phase2Sync.js`; added `payoutSummaryFor` / `payoutsForMonth` / `cashPayoutTotalForDate` in `opsExtended.js` and `handleSavePayout` / `handleDeletePayout` in `App.jsx`; upgraded `TeamDestination.jsx` Monthly Payout Register with `Earned / Paid / Balance / Status` badges (`Paid` / `Partial` / `Unpaid` / `Advance`), `"Mark Paid"` modal (full or custom installment + UPI/Cash/Bank mode + note), per-stylist `"History / Undo payout"`, and updated payroll CSV & payslips.
  - **Issue #3 (Loyalty Program On/Off Switch & Value Config)**: added `loyaltyEnabled`, `loyaltyPointsPerRs`, `loyaltyRupeePerPoint`, `loyaltyMaxRedeemPercent`, `loyaltyMinPoints` to `defaultSalonData.salonInfo`; added `getLoyaltyConfig` / `loyaltyEarnedFor` / `maxLoyaltyRedeemRs` / `loyaltyPointsUsedForRs` in `opsExtended.js`; placed Loyalty in its own dedicated single tab (`Loyalty`) inside `SettingsModal.jsx` (4 clean tabs: Identity / Pricing & Tax / Loyalty / Chairs & Hours) and synced with `ClientsDestination.jsx` ("Loyalty" sub-tab); fixed `App.jsx` so redemption deducts/restores integer points (`loyaltyPointsUsed`) instead of Rupees, excludes Pending/Gift/Package portions from earn, awards deferred loyalty points when a Pending bill is paid, and safely merges partial `salonInfo` updates.
  - **Issue #4 (Existing Client Lookup & Phone-Name Conflict Resolution)**: `TodayDestination.jsx` now displays searchable saved-client suggestions + `"Pick existing client"` browser on New Bill & Appointments; normalized 10-digit `normalizePhoneKey` & `findClientConflict` in `opsExtended.js` + `App.jsx` catch a mismatched name on an existing phone number and prompt 3 explicit choices (`Use existing`, `Rename profile`, or `Bill as separate person` for shared family phones); fixed phone-less membership/package matching when a phone is supplied later; added `lastVisitDate` fallback in `getLapsedClients`, `"Add Client"`, and editable Name/Phone in `ClientsDestination.jsx`.
  - **Issue #5 (Daily Break-Even in Currency ₹ — Single Target)**: upgraded `calculateBreakEvenSensitivity` in `src/utils/pricingCalculations.js` with unclamped CVP ratios, `isAchievable*`, and `dailyRevenue*` (returning `null` on losing negative-contribution menus); removed the 4 scenario pill options (`Salon Mix`, `Menu Average`, `Everyday Cuts`, `Chemical & Treatments`) from `TodayDestination.jsx` hero bar so it renders one calm currency break-even progress readout (`₹earned / ₹target`).
  - **Issue #6 (Team Split & Per-Service Commissions)**: upgraded `splitStylistCommission` (`pricingCalculations.js`), `commissionDueFor` (`opsExtended.js`), `getStaffLeaderboard` (`salesAnalytics.js`), `buildBillText`, `App.jsx`, and `TodayDestination.jsx` to support bill-level multi-stylist Team Split (`staffSplits` with % shares and exact rounding reconciliation) AND per-service-item stylist attribution + hair-length variant scaling (with inventory deduction scaled to match).
  - **Session 18b UX, Navigation & Unslop Fixes**: shortened Studio menu descriptions in `Navbar.jsx` (`"Keys 1–5, search & theme"`) so Keyboard Shortcuts stays cleanly on 1 line with zero orphan `T`; relocated `Monthly profit goal planner` OUT of `MenuDestination` into its rightful financial home (`MoneyDestination` → `Profit Planner` tab + `planner` route in `navigation/destinations.js` and `CommandPalette`); fixed data-loss bug where editing product price in `AddEditProductModal.jsx` + `App.jsx` wiped `stockQty` / `reorderLevel`; applied all 9 Unslop passes (4px grid, vertical `<select>` alignment, calm copy with zero trailing periods/exclamation marks, tabular figures, semantic tokens) across updated UI.
  - **Today Salon Pulse Live Keep-Rate Fix**: updated `summarizeSalesAccounting`, `splitStylistCommission`, and `calculateBreakEvenSensitivity` (`src/utils/pricingCalculations.js`), `src/App.jsx`, and `src/components/destinations/TodayDestination.jsx` so `Today's salon pulse` computes live daily keep rate after products & commissions across today's service bills (and menu slice keep ratios respond smoothly to price, product, and staff commission edits instead of freezing at ~75%).
  - **Tests Added**: `Test 34` (`test-math.js`), fuzz checks (`test-properties.js`), Founder Audit + Session 18b + `AddEditProductModal` + Live Pulse Keep-Rate DOM tests (`UiKitAndDestinations.test.jsx`), plus live browser verification on `http://localhost:4173/` (`0` console errors across Graphite Dark & Paper Light).
- **Verification**:
  - `npm test`: `ALL 33 SUITES (356 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 6240/6240` · `🛡️ GUARD VERDICT: 37 passed, 0 failed` · `🛡️ SYNC VERDICT: 32 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  34 passed (34)` (exit 0)
  - `npm run build`: `✓ 1944 modules transformed.` · `✓ built in 551ms` (exit 0)
  - `npm run test:budget`: `entry (app)    : 81.3KB  / 200KB` · `vendor (eager) : 124KB` · `initial total  : 205KB  / 380KB` · `all JS total   : 268KB  / 900KB` · `lazy chunks    : 10 (largest: TodayDestination-DGZzOINU.js 14.0KB / 180KB)` · `✅ BUNDLE BUDGETS PASS` (exit 0)

### 2026-11-26 · Session 17 · Phase 2 Kickoff Prep: ADR-0011, Draft Tenancy SQL/RLS & T-601–T-611 Cards
- **Tool**: Antigravity · **Human**: Founder ("I want you to read all the docs and prepare to start Phase 2" → "Go with recommended")
- **Request**: Read all project documentation, check baseline readiness, and prepare the Phase 2 ("One Salon, Whole Team") architecture, schema-on-paper, and task-card decomposition per founder-approved options (`1A, 2A, 3A, 4A`).
- **Changed**:
  - **Decisions locked (`docs/adr/0011-phase2-tenancy-cost-split-sync-v2.md`, `DECISIONS.md` `D-14`)**: parallel start alongside founder's physical-phone check (`1A`); staff email invite onboarding via Supabase Auth (`2A`); hybrid bill numbering — temporary `OFF-xxxx` offline auto-upgraded to atomic server `INV-NNNN` on sync (`3A`); role-safe data split (`salon_team_state` vs `salon_private_economics` + `get_my_stylist_summary`) so stylists/receptionists physically receive zero cost/salary/expense fields (`4A`).
  - **Draft SQL schema on paper (`supabase/phase2-tenancy.sql`, unexecuted)**: defined additive `salons`, `salon_members`, `salon_invites`, `salon_team_state`, `salon_private_economics`, `salon_bill_allocations`, `SECURITY DEFINER` membership helpers, RLS (`USING` + `WITH CHECK` on every table), `allocate_salon_bill_no`, `get_my_stylist_summary`, `accept_salon_invite`, and non-destructive `migrate_user_salon_to_team()` leaving `user_salons` intact.
  - **Decomposed Phase 2 (`docs/tasks/T-601`–`T-611`, `docs/TASK-BOARD.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`)**: created 11 self-contained task cards with verified code anchors (`T-601` DONE local working tree; `T-602` Sync Risk Gate & `T-603` SQL/Cost-Split Guard `READY`; `T-604`–`T-611` dependency-ordered). Zero app runtime files or live Supabase tables modified.
- **Tests (run THIS session after final edit)**:
  - `npm test`: `ALL 32 SUITES (325 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 4441/4441` · `🛡️ GUARD VERDICT: 37 passed, 0 failed` · `🛡️ SYNC VERDICT: 32 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  25 passed (25)` (exit 0)
  - `npm run build`: `✓ 1944 modules transformed.` · `✓ built in 610ms`
  - `npm run test:budget`: `entry (app): 76.2KB / 200KB` · `vendor (eager): 124KB` · `initial total: 200KB / 380KB` · `all JS total: 255KB / 900KB` · `lazy chunks: 9 (largest: MenuCardTab-BYpvLrnT.js 13.5KB / 180KB)` · `✅ BUNDLE BUDGETS PASS`
- **Next**: Pick up OPEN ITEM 1 (**`T-602`** — deletion tombstones & 1,000-scenario sync conflict suite) or OPEN ITEM 2 (**`T-603`** — SQL & cost-split payload guard), and commit Session 17 Phase 2 prep files when founder requests.
- **Traps found**: (1) Current `user_salons` single-JSONB blob mixes public menu prices with private `expenses`/`monthlyBaseSalary`/`packCost`/`profit` — must split at Postgres RLS boundary before staff login ships (`ADR-0011`); (2) Guard `G7` checks every `\bT-\d{3}\b` ID in `TASK-BOARD.md` against `docs/tasks/T-NNN-*.md` — never mention a future Phase 2 card ID on the board before its card file exists; (3) `supabase/phase2-hot-tables.sql` (`user_sales`, etc.) is Phase 4 delta sync (`T-404`), separate from Phase 2 tenancy (`salons`/`salon_members`).

### 2026-11-26 · Session 16 · Phase 0 & Phase 1 Cross-Verification, Gap Closure, Legacy Cleanup & Closeout
- **Tool**: Antigravity · **Human**: Founder ("1. Option C, 2. Remove it. Yes start closing out Phase 1. Must cross verify Phase 1 and Phase 0 done perfectly without anything left and without any bugs and errors." + "Commit and Push")
- **Changed**:
  - **Founder-approved cleanups**: Deleted stale untracked `Saturn/` folder (47 old files; standalone `Desktop/Saturn` + `Desktop/saturn-app` preserved per `ADR-S04`). Pruned 11 zero-reference legacy v1 files (`OverviewTab.jsx`, `ServicesTab.jsx`, `ExpensesTab.jsx`, `StaffTab.jsx`, `ProductsTab.jsx`, `FormulasTab.jsx`, `BusinessToolsTab.jsx`, `DailyBusinessTab.jsx`, `GrowTeamTab.jsx` incl. the lone dead `api.qrserver.com` call, `MobileSalonDock.jsx`, and `AddEditServiceModal.jsx` per `T-508`). Recorded `T-113` Option C in `DECISIONS.md` (`D-12`, `D-13`).
  - **Phase 1 trust/sync gaps closed (`T-104`, `T-106`, `T-401`, `T-402`, `T-403`)**:
    - `phase2Sync.js` + `dataAccess.js`: added `readLastGoodSnapshot` (unwraps `{ salonData, quarantinedAt }` so login-quarantined backups display real service/bill counts instead of `0`, and flags `QUARANTINE_CORRUPT`), `saveLastGoodSnapshot`, `restoreLastGoodSnapshot` (automatically backs up current live state before restoring), `writeImportUndoSnapshot`/`restoreImportUndoSnapshot` (`IMPORT_UNDO_KEY = 'salonprice_pro_import_undo'`), and `getOutboxSummary`/`clearDeadLetterOps`/`clearPendingWholeBlobOps`/`retryDeadLetterOps`.
    - `BackupModal.jsx` & `SettingsModal.jsx` & `AuthModal.jsx`: moved `SUPABASE_TABLE_SETUP_SQL` import to `services/dataAccess`; added corrupt quarantine alert + pre-restore safety backup (`T-104`); added 10s Undo toast after JSON file import (`T-106`); added outbox pending/dead-letter warning banner with Retry & Dismiss actions (`T-402`).
    - `App.jsx`: routed all 4 quarantine writes through `saveLastGoodSnapshot`, coalesced offline `user_salons` retries via deterministic `opId: 'whole-blob-<userId>'`, and cleared pending whole-blob ops on successful sync.
  - **Tokens, shared print template & CI hex guard (`T-206`, `T-207`)**:
    - Created `src/design/tokens.js` (`THEME_COLORS`, `BRAND_COLORS`, `SEMANTIC_COLORS`, `PRINT_NEUTRAL_PALETTE`, `confettiPalette()`) and `src/utils/printTemplate.js` (`buildPrintDocumentHtml`, `openPrintDocument`).
    - Migrated `App.jsx` (`THEME_COLORS` + `confettiPalette()`) and all 3 `window.open` print builders (`TodayDestination.jsx`, `MoneyDestination.jsx`, `TeamDestination.jsx`) onto `printTemplate.js`.
    - Created `scripts/design-hex-baseline.json` (`{}`) and extended `src/utils/test-guards.js` with `G8` full-UI seam enforcement + `G9` zero-hex JSX guard, `printTemplate`/confetti check, and single `.light` block check. Demonstrated `G9` failing on planted `#ff0000` in `Toast.jsx:173` (`36 passed, 1 failed`), then passing on removal.
  - **Property & UI regression tests (`test-sync.js`, `UiKitAndDestinations.test.jsx`)**: added `Suite S6` (`S6.1` 120 randomized 3-way login hydration scenarios = 270 combined two-tab+login scenarios `>=200`; `S6.2` `±24h` client clock-skew immunity; `S6.3` 120-op outbox storm; `S6.4` quarantine unwrap/restore/corrupt; `S6.5` import-undo) and 5 Vitest integration tests covering `T-104`, `T-106`, `T-402`, `T-111`, and `T-207`.
  - **Governance & Push verified**: updated `TASK-BOARD.md`, `ROADMAP.md`, `DECISIONS.md`, `EDGE-CASES.md`, and `MEMORY.md`; committed and pushed `615b6fa` to `origin/main` (`9377efc..615b6fa`); GitHub Actions `Integrity, Build & Budget Verification` run `45814423374` completed `success` in `32s` (`npm test` + `Vitest` + `build` + `test:budget`).
- **Tests (run THIS session after final edit)**:
  - `npm test`: `ALL 32 SUITES (325 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 4441/4441` · `🛡️ GUARD VERDICT: 37 passed, 0 failed` · `🛡️ SYNC VERDICT: 32 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  25 passed (25)` (exit 0)
  - `npm run build`: `✓ 1944 modules transformed.` · `✓ built in 597ms` (CSS `64.48 kB` / `13.18 kB` gz)
  - `npm run test:budget`: `entry (app): 76.2KB / 200KB` · `vendor (eager): 124KB` · `initial total: 200KB / 380KB` · `all JS total: 255KB / 900KB` · `lazy chunks: 9 (largest: MenuCardTab-BYpvLrnT.js 13.5KB / 180KB)` · `✅ BUNDLE BUDGETS PASS`
  - **Browser QA (`http://localhost:4173/` via `browser` subagent, verified against `BROWSER_HOST_FACTS`)**: `30/30` matrix PASS (`Today`/`Menu`/`Money`/`Clients`/`Team` × `1280×720`, `768×1024`, `390×844` × Dark Graphite & Light Paper), `0` console errors, `0` horizontal overflow, POS bill creation + reload persistence, `ServiceEditorDrawer` 4-stage live preview, Money `1,000,000` stock cap toast, Settings `"Whole rupees (no paise)"`, Backup modal + `Esc`. Honest sandbox limit: `setOffline` API unavailable in webview sandbox (offline storage persistence verified via reload + `S6.3` storm suite + zero third-party network dependencies).
- **Next**: Founder tests Graphite/Paper on a real budget Android phone (daylight + night) and approves committing/pushing Session 16 closeout before starting Phase 2 decomposition.

### 2026-11-26 · Session 15 · Commit & Push Sessions 12–14 Updates to `origin/main`
- **Tool**: Antigravity · **Human**: Founder ("We have done so many updates now push all on the main branch.")
- **Request**: Verify all accumulated working-tree updates and push everything cleanly to the `main` branch.
- **Changed**:
  - Verified full workspace & git state (`git fetch origin`, confirmed `0/0` divergence with `origin/main` before commit; verified `.env`, `.zcode/`, `.mimosa/`, `dist/`, `node_modules/` stay gitignored).
  - Committed all verified Sessions 12–14 app, UI kit, v2 destination, engine, sync, and test updates (`index.html`, `src/**` — 54 files) in `aba5626` (`feat(v2): Graphite/Paper UI redesign, 5-destination IA, and data-trust/accounting fixes`).
  - Intentionally excluded the untracked `Saturn/` folder from staging/push to respect `ADR-S04` isolation (newer standalone `Saturn` and `saturn-app` folders already exist on Desktop) without deleting files without founder consent.
  - Updated `docs/TASK-BOARD.md` (`IN PROGRESS` rows linked to `aba5626`) and `.agents/memory/MEMORY.md` (`CURRENT STATE`, `OPEN ITEMS`, and this entry).
  - **Push & CI verified**: Pushed `aba5626` + `b8459af` to `origin/main` (`9342a50..b8459af`); GitHub Actions `Integrity, Build & Budget Verification` run `45790863552` completed `success` in `26s` (`npm test` + `Vitest` + `build` + `test:budget`).
- **Tests**:
  - `npm test`: `ALL 32 SUITES (325 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 4441/4441` · `🛡️ GUARD VERDICT: 33 passed, 0 failed` · `🛡️ SYNC VERDICT: 27 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  20 passed (20)` (`ErrorBoundary.test.jsx` 3, `UiKitAndDestinations.test.jsx` 17) (exit 0)
  - `npm run build`: `✓ 1942 modules transformed.` · `✓ built in 798ms` (exit 0)
  - `npm run test:budget`: `entry (app): 74.1KB / 200KB` · `vendor (eager): 124KB` · `initial total: 198KB / 380KB` · `all JS total: 252KB / 900KB` · `lazy chunks: 8 (largest: MenuCardTab-ByREWRid.js 13.5KB / 180KB)` · `✅ BUNDLE BUDGETS PASS` (exit 0)
- **Next**: Pick up OPEN ITEM 1 (close out `IN PROGRESS` cards / prune legacy `AddEditServiceModal.jsx` + old tabs) or OPEN ITEM 2 (founder decision on `T-113` QR mode + removing leftover untracked `Saturn/` folder).
- **Traps found**: Untracked stale `Saturn/` folder (47 files from 2026-10-25) remained inside `Salon Studio Pro/` despite `MEMORY.md` noting relocation to Desktop (`Desktop/Saturn` has 69 newer files); staging blindly with `git add -A` would have pushed the separate Saturn kit into v1's repo.

### 2026-11-25 · Session 14 · Light Mode Contrast, Missing Utilities & Dead/Silent Button Fixes
- **Tool**: Antigravity · **Human**: Founder ("solve all the dead buttons, bugs, errors and cracks with also solve all the colours and theme related issues by deeply checking and testing app.")
- **Changed**:
  - **Light ("Paper") theme & CSS utility completeness (`index.css`, `ErrorBoundary.jsx`, `kit/Button.jsx`, `ConfirmDeleteButton.jsx`)**: Fixed Light Mode `--bg-overlay` modal backdrop fog (`rgba(247,247,248,0.96)` → `rgba(15,16,20,0.44)` + subtle blur), tuned Light surface/border/warning/disabled tokens for crisp contrast, added all missing utility classes used by `MenuCardTab.jsx` (`.pro-badge-danger/warning/success`, `.pro-accent-danger/warning/success/brand`, `.mobile-snap-row`, `.optimize-card-render`), migrated `ErrorBoundary.jsx` from dark-only `slate-*` classes to semantic theme tokens, normalized `ConfirmDeleteButton` `label`/`ariaLabel` & `var(--text-on-brand)`, and prevented button label wrap on desktop (`sm:whitespace-nowrap shrink-0`).
  - **Review & Fix All & dead/silent buttons (`App.jsx`, `MenuDestination.jsx`, `opsExtended.js`, all destinations & modals)**: Wired `handleApplyPortfolioPlan` (applying all `calculatePortfolioPricePlan` items — `loss` + `low-margin` + `nudge` + `lengthTiers`) to `MenuDestination` `"Review & Fix All (N)"` so confirming actually updates every previewed price instead of silently skipping thin/below-target services; switched confetti triggers to main-thread `fireSafeConfetti` (`useWorker: false`) eliminating CSP worker errors; added shared `copyTextToClipboard` with DOM fallback and toast confirmations on Copy & CSV exports; eliminated duplicate bill toasts via `handleCreateSale(sale, { silentToast })`; added visible error/hint feedback for blocked payslip pop-ups, empty stock orders, missing plans, and modal validations; removed dead conditional `MenuCardTab.jsx:1147` and added card-view delete parity.
  - **Layout & clipping fixes (`MenuDestination`, `ClientsDestination`, `MoneyDestination`, `TeamDestination`, `TodayDestination`, `MenuCardTab`, `index.css`)**: Added `sm:flex-wrap sm:overflow-visible` to destination tablists so `"How Pricing Works"` and the 6 Clients tabs never clip off-edge; fixed `Menu -> Services` search/category filter bar collision across `862px`–`1280px`; tightened table cell padding so `Services`, `Expenses`, `Reports`, and `Hair Length Matrix` columns/actions remain accessible cleanly; improved Audit profitability banner wrapping.
  - **Regression coverage (`test-guards.js`, `UiKitAndDestinations.test.jsx`)**: Added G8 guard verifying `MenuCardTab` CSS utilities and token-aware `ErrorBoundary`; added Vitest interaction tests for clipboard toast feedback, single-toast billing via `silentToast`, and staged `ServiceEditorDrawer` validation.
- **Tests**: `npm test` + `npm run build` + `npm run test:budget` + `npm run test:ui` verified after final edit, plus live Chrome Light & Dark Mode verification (`1280×800`, `862px` DPI-scaled check, & `390×844` mobile, `0` console/network errors).
- **Next**: Commit combined Sessions 12–14 working tree changes when founder approves/requests push (OPEN ITEM 1); ask founder for `T-113` QR choice (OPEN ITEM 2).

### 2026-11-25 · Session 13 · Full-Stack Expert Audit & All-Layers Bug Squashing
- **Tool**: Antigravity · **Human**: Founder ("Act as all the different type of field experts and testers and test the app rigorously find each and every bugs in UI & UX, Methodology, Maths and every other and solve them.")
- **Changed**:
  - **Crashes & broken interactive flows fixed**: `MenuDestination.jsx` ("Save Combo to Menu" crash via `c.serviceName` + preserved `handsOnMinutes` ratio, `liveAvgTicket` via `revenue / bills`, `skippedDegenerateCount` notice); `TeamDestination.jsx` & `AddEditStaffModal.jsx` (`minuteRate`/`hourlyRate`, `getStaffLeaderboard(sales, staff)`, `makeUniqueId`, `w.opener = null`); `HairLengthMatrixModal.jsx` (`fullMatrixData.matrix` 4×2 comparison rows, `makeUniqueId`); `ServiceEditorDrawer.jsx` (init `lengthTiers` for new services, `INDIAN_SALON_BENCHMARKS[benchmark?.key]` + recipe keys, numeric `tiers` in `handleAutoCalcLengthTiers`, pass `allProducts` to `calculatePriceSuggestion` & `calculateServiceLengthMatrix`).
  - **Math, Accounting & POS fixes (`T-107`, `T-108`, `T-109`, Tax-Exclusive, Quick Quote)**: `pricingCalculations.js` (`priceWarning: 'margin-commission-degenerate'` for margin+commission >=95%, suppress auto-apply & Fix-All, `classifySale`/`recognizedProfitForSale`/`summarizeSalesAccounting`, `overrideStaffId` + `customProductCost` in `splitStylistCommission`); `salesAnalytics.js` & `opsExtended.js` (`sumSales` & `getStaffLeaderboard` recognized profit, `getPaymentSplit`/`pendingTotalFor` partial-tender Pending balance, tax-exclusive `buildBillText`, local-day expiry `activeMembershipFor`/`giftExpiryStatus`/`validateCoupon`/`monthKey`, exported `localDayKey`); `TodayDestination.jsx` (Quick Quote `customDuration`/`customProductCost`, Tax-Exclusive `billTotal = preTax + taxAmount`, `billStaffId` commission override, 100% Gift+Package payment mode, `d.key` & `t.qty`, `T-109` Hero & Day Close prepaid separation, deleted-staff/service selector sync, `w.opener = null`); `MoneyDestination.jsx` & `ClientsDestination.jsx` (`T-109` P&L split & Liability banner, editable clamped `[0, 1000000]` shelf stock + unit label, `kind: 'prepaid-sale'` / `profit: 0`, plan sync, `localDayKey` expiry, wired `onDeleteClient` & `onMergeClients` duplicate merger).
  - **Persistence, Sync, Safety & Theme Polish (`T-103`, `T-105`, `T-111`, `T-112`, `T-306`, `T-401`–`T-404`)**: `storage.js`, `supabaseStorage.js`, `phase2Sync.js`, `services/dataAccess.js` (`T-105` empty arrays stay empty, `sanitizeAndCapSalonData` cloud caps + `clampStockQty`, `getLastCloudWriteUpdatedAt`, `buildHotInsertRecord` SQL whitelist for all 6 `HOT_TABLE_NAMES`, `resolveHydration` 3-way login conflict guard, `drainOutbox` backoff & dead-letter cap); `App.jsx` (`T-401` seam-only persistence, `syncConflict` modal, outbox flush, `T-306` one-click free-space archive, pure Fix-All/Thin updaters + v2 indigo confetti, void expiry preservation, fallback phone/name client match, `d.hint`); `Navbar.jsx`, `Sidebar.jsx`, `CommandPalette.jsx`, `SettingsModal.jsx`, `AddEditExpenseModal.jsx`, `AddEditProductModal.jsx`, `Toast.jsx`, `MenuCardTab.jsx`, `SmartPriceApply.jsx`, `InlinePriceInput.jsx`, `MoneyText.jsx`, `index.css` (`!integrity.isHealthy`, `d.hint`, `'Whole rupees (no paise)'`, `makeUniqueId`, `todayKey` CSV tag, Light Paper v2 tokens + `--text-on-brand: #ffffff`, `MoneyText` `whitespace-nowrap`).
  - **Regression Tests Added**: `test-math.js` Test 33, `test-properties.js` fuzz degenerate & prepaid invariants, `test-guards.js` `dataAccess` T-401 seam guard, `test-sync.js` S5 (`resolveHydration`, `drainOutbox`, `buildHotInsertRecord`), and `UiKitAndDestinations.test.jsx` 5 UI regression tests.
- **Verified**: `npm test` (math 33 suites · fuzz 100% · guards 32/32 · sync 27/27), `npm run test:ui` (2 files · 15/15 passed), `npm run build`, `npm run test:budget` (entry `73.2/200KB`, initial `197/380KB`, total `251/900KB`), plus live browser QA across Desktop `1280×800` & Mobile `390×844` Dark Graphite + Light Paper (`0` console errors after final fixes).
- **Next**: Commit combined Session 12–13 changes with founder approval; ask founder for `T-113` QR A/B/C choice whenever convenient.

### 2026-11-25 · Session 12 · Unslop v2 Graphite/Paper redesign, 5-destination IA, & UI/UX bug sweep
- **Tool**: Antigravity · **Human**: Founder ("Use Unslop Skills and make sure our app does not feel vibe coded and there are not any bugs in UI & UX" + "Do as much as possible in one go in best way.")
- **Changed**:
  - Fonts & v2 Graphite/Paper token core: `index.html` (`Inter` + `JetBrains Mono`, `#08090a`/`#f7f7f8` `theme-color`), `src/index.css` (~856 lines; Graphite dark + Paper light tokens, `@layer components` utilities fixing mobile `hidden md:flex` cascade, body/tabular tracking `0`, native `<dialog:modal>` overscroll containment, zero gold gradients/glows/`sheen-sweep`/micro-tracking, preserved isolated `.ratecard-*` print layout).
  - Canonical navigation & shared UI kit: `src/navigation/destinations.js` (`Today`, `Menu`, `Money`, `Clients`, `Team` + route resolution for all legacy IDs); `src/components/kit/*` (`Button`, `Field`/`TextInput`/`SelectInput` single-chevron, ink `MoneyText`, icon+word `StatusBadge`, `EmptyState`, native `<dialog>` `ModalDialog`, `ConfirmDialog` with `requirePhrase`).
  - Chrome, theme & modal crash fixes: `SalonLogo.jsx` (flat vector), `Toast.jsx` (v2 tokens, `44px` close touch target), `ShortcutsModal.jsx` & `HowItWorksModal.jsx` (fixed conditional-hook crashes + updated 1–5 keys), `Sidebar.jsx` (Light Paper white `#ffffff` fix + clean shortcut/badge separation), `Navbar.jsx` (fixed 390px mobile overflow/duplicate sun icon, responsive narrow desktop controls, accessible `Studio` popover, zero browser `alert`), `MobileBottomNav.jsx` (5 destinations), `CommandPalette.jsx` (v2 tokens, `currentNetMarginPercent`), `ConfirmDeleteButton.jsx` (Light Paper contrast), `QuickPriceEstimator.jsx` (wrapped chips, `Convert to Bill`).
  - Hardened modals & staged editor: `BackupModal.jsx` (truth-in-copy, JSON import preview `ConfirmDialog` + snapshot, armed `RESET` factory reset, `LAST_GOOD_KEY` recovery UI), `AuthModal.jsx` (truth-in-copy, removed `Supabase` pill & `88` claim), `MenuPresetsModal.jsx` (replaced `window.confirm` with `ConfirmDialog`), `SettingsModal.jsx` (sectioned inside `ModalDialog`), `AddEditExpenseModal.jsx`, `AddEditProductModal.jsx`, `AddEditStaffModal.jsx`, `ServiceDetailModal.jsx`, `HairLengthMatrixModal.jsx`, and new lazy 4-stage `ServiceEditorDrawer.jsx` (Identity -> Time & Stylist -> Products with inline custom product creation -> Pricing with inline Hair Length tiers & sticky live profit/margin footer).
  - 5 v2 destinations & engine seams: `TodayDestination.jsx` (Money Hero, `<h1>`, Break-Even Salon Mix default, 3-tap POS bill using `applyBillDiscount`/`backOutInclusiveTax`/`splitStylistCommission` in `src/utils/pricingCalculations.js`, `1%` discount step, consolidated Day Close w/ cash recon, `Showing N of M` pagination), `MenuDestination.jsx` (sortable table with `aria-sort`, `currentNetMarginPercent` health, Fix-All preview-diff confirm + Undo toast, 0% neutral discount simulator, combo cost/profit builder, live-seeded profit planner), `MoneyDestination.jsx` (`Monthly P&L` w/ local month keys & zero-activity chip, `Expenses`, unified `Products & Stock` ledger), `ClientsDestination.jsx` (Directory `Showing N of M`, Client 360 notes, Memberships/Packages/Gift Cards w/ sold ledgers), `TeamDestination.jsx` (Scorecards, Attendance local keys, disabled ₹0 payslip).
  - Wiring, IDs & verification: `src/utils/opsExtended.js` (`makeUniqueId`), `src/App.jsx` (5 lazy destinations + lazy `ServiceEditorDrawer`, quote-to-bill, flow footer, removed duplicate updater toast & `F` shortcut), `src/utils/test-guards.js` (updated G2 + added G8 UI/UX hygiene suite), `src/components/__tests__/UiKitAndDestinations.test.jsx` (7 new Vitest tests).
- **Verified**: `npm test` (`32 math`, `4041/4041 fuzz`, `31/31 guards`, `24/24 sync`), `npm run build` (`580ms`), `npm run test:budget` (`69.0/200KB` entry, `193/380KB` initial, `244/900KB` total), `npm run test:ui` (`2 files, 10/10 passed`), and live browser verification (`1280×720` Dark/Light, `860×720` Narrow Light, `390×844` Mobile) with `0` console errors and `0` horizontal overflow.
- **Next**: Review remaining legacy tabs/cleanup (`T-103` login freshness prompt, `T-105` empty-not-missing, `T-107` >=95% engine guard, `T-108/109` prepaid accounting) & commit Session 12 changes when founder requests.

### 2026-11-25 · Session 11 · Global Unslop skill installed for Antigravity
- **Tool**: Antigravity · **Human**: Founder ("Install Unslop Skills from GitHub specifically designed to redesign vibe coded apps")
- **Request**: Install the GitHub `unslop` skill for redesigning vibe-coded interfaces.
- **Changed**: zero v1 app/code/doc edits; cloned `heydamir/unslop` (commit `620163e`, CC BY 4.0) and installed `skills/unslop` globally to `%USERPROFILE%\.gemini\config\skills\unslop` (`SKILL.md`, `agents/openai.yaml`, `references/` incl. 5 `.webp` refs, `scripts/`), verified discovered by Antigravity (`DISCOVERY_CATEGORY_INSTALLED`). Note for future AI sessions: if invoked on Salon Studio Pro, `docs/DESIGN-SYSTEM.md` (Graphite/Paper v2 tokens, ADR-0007) remains the governing palette/spec.
- **Tests**: `npm test` executed post-edit (`test-math`, `test-properties`, `test-guards`, `test-sync`); no app code or imports changed so build/budget/test:ui not required.
- **Next**: v1 track unchanged — OPEN ITEM 1: **T-103 (P0 login hydration)**; founder anytime: T-113 QR A/B/C choice.
- **Traps found**: Playwright + Chromium and `ffmpeg` are not installed on this machine (only needed if using `unslop`'s optional live-URL snapshot or 10s story-video scripts; `unslop` UI audits/redesigns in code work without them).

### 2026-10-25 · Session 10 · Saturn audit round 2: YC-grade + standalone + free-tier-model ready
- **Tool**: ZCode (GLM) · **Human**: Founder (moving the Saturn folder OUT of
  this repo to Desktop as a standalone kit; audit it against YC-grad-startup
  standards; sweep edge cases; ensure Gemini 3.8-Flash-class / OpenCode
  free-tier models can execute it).
- **Founder action recorded**: `Saturn/` relocated to Desktop (standalone;
  41 kit files + 4 harmless `.mimosa/` hook artifacts that rode along).
- **Gaps found & fixed (all inside Saturn, zero v1 impact)**:
  (1) NOT self-contained — 01-VISION pointed into v1's VISION.md for
  tiers/ARR; now inlined as **new docs/33-BUSINESS-MODEL.md** (tiers, unit
  economics, 2027–2030 ARR table, team plan, consolidated risk register incl.
  the parallel-track focus risk, pitch one-pager, YC-style metrics cadence);
  (2) no GTM doc → **new docs/34-GO-TO-MARKET.md** (first-10 design partners,
  India channels w/ CAC targets, launch checklist, US-entry gate,
  anti-churn); (3) no tiny-model entry → **new START-HERE.md** (10 laws,
  read-map, session arc); (4) weak-model gaps → 23 gained §6
  model-tier↔card matrix (**engine/sync/schema/security cards are
  STRONG-model-only**; Flash/free tiers get S/M UI/docs cards), 22 gained §6
  Definition of Done, 31 board rules + S-005/S-008 tagged; (5) migration
  doc 29 gained §6 concrete v1-export steps (in-app Backup file / DevTools
  localStorage / cloud blob freshest-wins); (6) 6 stale "v2"/"inside the v1
  repo"/S-001-vs-S-000 references fixed (README, AGENTS, 06-A09, 26, ADR-S04).
- **Tests (run this session, pasted)**: `npm test` **exit 0** — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "PASSED property/fuzz
  4041/4041" · guards "27 passed, 0 failed" · sync "24 passed, 0 failed".
  Docs-only session for v1 (Saturn folder contents only + this memory file).
- **Next**: Saturn build starts any time in the relocated folder via card
  S-000 (docs/31-TASK-BOARD-SEED.md) — works from any repo/any AI tool.
  v1 track unchanged: T-103 (P0) top; T-113 QR choice pending founder.

### 2026-10-25 · Session 9 · SATURN blueprint kit created (brand-new parallel app, founder-commissioned)
- **Tool**: ZCode (GLM) · **Human**: Founder ("act as expert team; create
  folder 'Saturn' with EVERYTHING for a vibe coder to build from scratch,
  beyond competitors; must not affect current app; deep research; ask
  questions first").
- **Founder decisions (asked via question tool, recorded in
  [ADR-S04](../../Saturn/adr/ADR-S04-isolation-naming.md))**: the new app is
  **named Saturn** (not SSP v2) · build **starts now, in parallel** (own
  repo) · **Supabase kept** · design **evolves Graphite/Paper** → v3.
- **Research (6 live web queries, sources cited in the docs)**: 2026
  competitors (Fresha fee-first post-free-era; Vagaro Trustpilot ~3.9 fee/
  support gripes; GlossGenius ~2.6% processing; India: DINGG/SalonBoost push
  WhatsApp+GST+zero-commission; category ~$2B growing 10–13%/yr — a $29B
  aggregator claim marked VERIFY) · salon economics (no-shows 15–25%
  unconfirmed, ~23% appointment-industry avg, ~$67K/yr drag; net margins
  8–15%, well-run 17%+) · **India DPDP** (Rules notified 13-Nov-2025; core
  obligations bite 13-May-2027; NO small-biz exemption; penalties ₹50–250
  crore) · AI-stack evidence (popular + strictly typed = most reliable AI
  code) · local-first (Supabase has NO built-in offline sync → custom
  outbox is the right call).
- **Created — `Saturn/` 38 files, ZERO app-code impact**: README + AGENTS.md
  (the future new-repo root law) + docs 01–32 (vision · competitive · PRD ·
  features · domain+TDABC law · edge-case registry (S/T/A classes) · design
  system v3 · UX/IA · device matrix · a11y · architecture+degradation ·
  tech stack + rejected alternatives · frontend · backend · database+RLS ·
  sync spec (outbox+oplog, append-only money, tombstones) · security ·
  performance budgets · test strategy · **build law (constitution)** · task
  system · verification+receipts · **weak-model protocol** · founder
  playbook · prompt library · tooling (verbatim configs) · release ·
  compliance (DPDP/GDPR/PCI with dates) · v1 migration (one-way, Phase 3) ·
  roadmap Phases 0–7 · task-board seed (~45 cards S-000…S-124) · playbooks
  seed) + ADRs S01–S04. Stack: TS strict+ / React 19 / Vite / Tailwind v4 /
  Dexie (local truth) / Supabase RPC-only+RLS / integer paise / UTC+IANA /
  UUIDv7 / Vitest+fast-check+Playwright / CI Node 24 pinned.
- **Isolation law**: v1 files untouched except THIS memory file; the only
  v1↔Saturn bridge is the one-way data-migration doc (Saturn Phase 3,
  founder-ceremonied).
- **Tests (run this session, pasted)**: `npm test` **exit 0** — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "PASSED property/fuzz
  4041/4041" · guards "27 passed, 0 failed" · sync "24 passed, 0 failed".
  Docs-only session (rule 02) — no build/budget/UI run: no code or imports
  changed; guards G6/G7 proven green above.
- **Traps found**: (1) subagent fleet again killed by model/user-concurrency
  limits (session-8 known trap — solo execution is the reliable path);
  (2) WebSearch calls hit the same limits intermittently — retry works;
  (3) Edit `old_string` must match ON-DISK line wrapping, not the drafted
  wrapping (two README edits bounced before a `head` check fixed them).
- **Next**: **Saturn track** = open a NEW repo + session, run card S-000
  from `Saturn/docs/31-TASK-BOARD-SEED.md`. **v1 track unchanged**: T-103
  (P0) stays top; founder anytime: T-113 QR A/B/C choice. Work uncommitted
  (founder decides commit/push).

### 2026-10-25 · Session 8 · Founder-mandated full UI/UX audit + App Redesign IA v2 (ADR-0010, Epic 5)
- **Tool**: ZCode (GLM) · **Human**: Founder ("find every bug in every page/button;
  complete redesign of navigation + every tab; methodology bugs; nothing missed;
  cover all devices + all sub-tabs + edit-service page").
- **Method**: live browser walkthrough (dev :3001, IAB) — ALL 10 tabs, 23
  sub-views (Business Tools ×4, Grow ×9, POS ×5), 7 modals (service editor,
  settings hub, salon config, backup, auth, quick quote, palette), light mode,
  390×844 mobile, error trap (**0 console errors across everything**);
  + code sweeps (naming, hex, light-overrides, math drift, UTC dates, IDs,
  guards, a11y, tabular-nums). Subagent fleet was killed by account model-
  concurrency limits (7 launched, 0 survived) — audit completed solo.
- **Deliverables (docs + cards only, zero app code)**:
  **[AUDIT-2026-10-25-UIUX.md](../../docs/AUDIT-2026-10-25-UIUX.md)** (master
  register: ~50 findings NAV/DASH/SVC/POS/MON/TRU/DES with file:line +
  per-screen verdicts + device matrix + what-is-NOT-broken list);
  **[REDESIGN-IA-V2.md](../../docs/REDESIGN-IA-V2.md)** (the blueprint: 5
  destinations Today/Menu/Money/Clients/Team mapped to VISION pillars, one
  naming law, route map, per-screen specs incl. staged editor + live profit
  footer, pattern library, device contract); **ADR-0010** (accepted,
  founder-mandated); ROADMAP Phase 1 gains **Epic 5 (T-501…T-512)** with the
  anti-double-work sequencing law (rebuilds purge their own hex; T-205/208
  polish only NEW screens; T-302/303 absorbed by T-508); TASK-BOARD 31→43
  cards, all 12 card files written from template; VISION §5 cross-link;
  EDGE-CASES session-8 additions (MON-1 math drift, TRU-1 unguarded factory
  reset, TRU-5 twelve `salonprice_tools_*` rogue localStorage keys, UTC 9
  sites, Date.now ×10 sites, nums-tabular 0 adoption, naming-drift law).
- **Audit headlines**: landing tab has NO today-money hero; 4+ naming schemes
  per destination across 5 surfaces; Grow = 9-section junk drawer (P&L + Day
  Close misfiled; Day Close duplicated; stock triplicated); 2,060-line endless
  service editor w/o live profit preview; POS = wall of 74 add-buttons +
  manual "Multi-Device Protocol" copy shown to users; ~240 Math.* money ops in
  components (engine bypass: DailyBusinessTab 348/384/397); "zero data
  loss"/"encrypted"/Supabase-leak copy; .nums-tabular 0 files; 471 hex; 392
  html.light overrides. POSITIVES: 0 console errors, finalize double-tap
  guard, shortcut typing+modal guards, toast cap, mobile genuinely adapted.
- **Tests (run this session, pasted)**: `npm test` exit 0 — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "4041/4041" · guards "27
  passed, 0 failed" (incl. NEW check pass: every board card resolves to a
  file — first run FAILED on dangling T-5xx refs, fixed by writing all 12
  card files) · sync suites green; `npm run build` "✓ built in 808ms";
  `npm run test:budget` "✅ BUNDLE BUDGETS PASS" (330/900KB, 11 lazy, max
  16.2KB); `npm run test:ui` 3/3.
- **Traps found**: (1) G7 punishes board rows that reference card files that
  don't exist yet — create card files BEFORE linking them on the board.
  (2) Background subagents are unusable on this account while the main model
  is active ("user/model concurrency limit exceeded") — plan solo or fully
  sequential. (3) Playwright accessible-name concatenation: `aria-label` +
  child text fuse ("Sales & ReportsReports") — match the SHORT name from a
  fresh domSnapshot, not concatenated evaluate output. (4) Vision-model
  screenshot claims can be wrong (said "no below-cost filter" — DOM proved
  chips exist); DOM/snapshot truth wins over image-model claims.
- **Next**: OPEN ITEM 1 — T-103 (P0) stays top; then T-201 → T-501 launches
  Epic 5. Founder anytime: T-113 QR A/B/C choice.
- **Push**: session-8 work pushed to origin/main at founder request
  (`54830e4..aa0cd68`, 2026-10-25). **CI GREEN**: run `40200516396`
  "Integrity, Build & Budget Verification" — success in 31s (gh note: use
  full path `"/c/Program Files/GitHub CLI/gh.exe"` when PATH misses it).

### 2026-10-25 · Session 7 · First two task cards executed: T-101 + T-102 (data-trust P0/P1)
- **Tool**: ZCode (GLM) · **Human**: Founder ("start working now" → top of board)
- **Request**: no specific task → rule 04 §1.3: top READY card from NEXT UP.
  **Ordering note**: board listed T-102 first, but T-102's recipe/stop
  conditions require T-101's `src/utils/test-sync.js` suite to exist, so T-101
  executed first (rule 04 §0 large-model chaining, both cards got FULL cycles).
- **Changed (T-101 · `481354c`)**: created the **sync property suite**
  `src/utils/test-sync.js` (node, no network — fake async cloud store with
  delayable/reorderable writes) wired into `npm test` + `prebuild`;
  **`createCloudSaveSequencer`** in phase2Sync (coalescing single-flight: only
  the newest whole-blob payload is ever written, performWrite never concurrent,
  superseded saves resolve ok without writing, errors reject only their caller);
  `saveCloudSalonData` routed through it with a sequence check before the
  upsert; App.jsx cloud imports moved to the dataAccess seam.
- **Changed (T-102 · `f4691be`)**: **`mergeRemoteSalonData`** in phase2Sync
  (pure per-entity LWW: arrays union-by-id newest-stamp-wins via the previously
  dead `unionById`, invoiceSeq/schemaVersion take max, config adopts incoming
  only when different, built from the local object so key order stays stable =
  loop-safe); App.jsx **listens** on `BroadcastChannel(SYNC_CHANNEL)` (TAB_ID
  echo guard) + `storage`-event fallback through `jsonParseSecure`, merges
  incoming → setState (converged merges return the same object → React bails →
  no re-save/broadcast loop), re-broadcasts local saves debounced 400ms, full
  teardown; `STORAGE_KEY` exported from storage.js via seam (no hardcoded key
  in UI). Suite grew to **24 checks** (S3 merge law incl. 150 randomized
  scenarios, S4 wiring pins).
- **Tests (this session's output)**: RED first (missing export → exit 1; S3/S4
  12 failures). Then `npm test` exit 0 — math "ALL 32 SUITES (307 ASSERTIONS)"
  · fuzz "PASSED property/fuzz 4041/4041" · guards "27 passed, 0 failed" · sync
  "24 passed, 0 failed"; `npm run build` "✓ built in 1.22s"; `npm run
  test:budget` "✅ BUNDLE BUDGETS PASS" (entry 100/200KB, initial 225/380KB, 11
  lazy, largest 16.2KB); `npm run test:ui` 3/3.
- **Browser drill (T-102 Prove-it #6, IAB two tabs, live, NO reloads)**:
  tab1 "Fix All 27 Underpriced" → tab2 chip live-updated "Below Cost (11)"→"(0)";
  tab2 finalized ₹500 Hair Cut bill → tab1 register live-updated "0"→"1 bills
  finalized · ₹500"; **0 DOM mutations in 2.5s idle (no loop)**; error trap
  caught **0 errors**; both tabs' localStorage agreed. Deviation (honest):
  service-price edit was driven via the Fix-All click path because IAB
  automation can't drive controlled React text inputs (fill/press never reach
  React event delegation there — trap recorded).
- **Traps found** (EDGE-CASES updated): (1) bare `useRef` without import passed
  ALL node gates + build — only the browser drill's ErrorBoundary caught it;
  App.jsx wiring changes REQUIRE a browser load. (2) IAB fill()/press() on
  controlled inputs = silent false-positive edits; el.click() works. (3) Merge
  null-guard bug (remote `null` overwriting local config) was caught by my own
  S3.6 before shipping. (4) Two-tab merge known limitations (deletions
  resurrect until tombstones; concurrent config-object edits = last saver wins)
  — Phase 2 by design, recorded. (5) **CI had been silently RED on every push
  since 2026-10-23** (vitest 5 workers crash on the workflow's Node 20 —
  undici startup TypeError; local Node 24 always green, so nobody noticed).
  Fixed same session: `484fc53` pins CI to Node 24; first green run
  `40194981280`. **GitHub CLI installed + authed (Divyeshkumar4)** — post-push
  `gh run list` is now part of the session protocol (gh.exe: "C:\Program
  Files\GitHub CLI\gh.exe"; PATH picks it up in new shells).
- **Next**: OPEN ITEM 1 — T-103 (login hydration P0, now unblocked). Founder
  anytime: T-113 QR A/B/C choice. Session 7 work pushed to origin/main
  (`ed0f0f3`) at founder request.

### 2026-10-25 · Session 6 · Executable Task System (weak-model roadmap + edge-case-proof AI framework)
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Make the roadmap followable by low-capability models (e.g.
  Gemini 3.8 Flash) without technical instructions; make AI rules/framework
  strong enough that the solo vibe-coder founder never hits trouble in edge
  cases. Act as expert team.
- **Changed** (docs + one guard file, zero app code): created the **two-layer
  execution system** (ADR-0009, FC-19): ROADMAP stays strategy, active Phase 1
  decomposed into **31 task cards** in `docs/tasks/` (T-101…T-404: 13 data-trust,
  8 design-v2, 6 UX-debt, 4 backend-hygiene — every card has plain-language Why,
  verified 2026-10-24 anchors, ordered recipe, rules-not-to-break,
  machine-checkable Prove-it, stop conditions) tracked on **`docs/TASK-BOARD.md`**
  (NEXT UP queue: T-102 P0 two-tab sync first; statuses live only there);
  **rule 04** (task execution protocol: pre-flight, staleness law, one card per
  session, two-strikes blocked, evidence receipts, `[T-NNN]` commits, WIP +
  concurrent-AI rules, small-model self-assessment); **`docs/PLAYBOOKS.md`**
  (11 founder emergency runbooks with paste-ready prompts); hardened **rule 02**
  (arrival gate, receipts format, concurrent-AI, decision-defaults ladder §7);
  wired ROADMAP ("How this roadmap executes" + card refs), AGENTS.md (work
  intake step, receipts, doc map; also fixed stale v1 design wording), 4
  satellite files, README (new starter prompt + emergencies), founder-choices
  FC-19. **Guard suite**: fixed G6's stale v1-design assertion (session 5 had
  left it RED — real trap found & recorded) and added **suite G7** protecting
  the board/template/cards/rule-04/playbooks/ADR-0009 (4 checks).
- **Tests (run this session, pasted)**: `npm test` exit 0 — math 32 suites/307
  asserts · property fuzz **4041/4041** · guards **27/27** ("ALL GUARD SUITES
  PASSED"); `npm run build` → "✓ built in 1.19s"; `npm run test:budget` →
  "✅ BUNDLE BUDGETS PASS" (entry 99.3/200KB, initial 224/380KB gz, 11 lazy
  chunks, largest 16.2KB); `npm run test:ui` → 3/3 passed.
- **Traps found**: (1) docs-only edits CAN redden the suite — G6 asserted v1
  markers after session 5's v2 doc rewrite, undetected one full session
  ("presumed green"); now G6 updated to v2 + arrival-gate law added (EDGE-CASES).
  (2) AGENTS.md still said "Atelier Obsidian/gold" after the v2 decision —
  drift killed. (3) Cards go stale as code drifts → staleness law in rule 04.
- **Next**: OPEN ITEM 1 — execute T-102 from the board (rule 04 full cycle).
  Founder anytime: T-113 QR A/B/C choice (card has the decision box).

### 2026-10-24 · Session 5 · Expert Audit + Roadmap v2 + Design System v2
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Act as a team of experts: find missing features, design/UI-UX/
  backend problems, replace the hated color palette, list bugs/edge cases/
  methodologies — and update the roadmap.
- **Changed** (docs only, zero app code): ran a 4-expert audit (code audit +
  QA bug hunt + market research + design research, parallel agents); founder
  picked **Design System v2 "Graphite/Paper" (Linear-derived)** after two
  visual showdown rounds + a verified semantic-color comparison; wrote
  ADR-0007 (DS v2) + ADR-0008 (Roadmap v2 trust-first restructure — new
  Phase 1 "Trust & Craft", old phases 1–5 → 2–6); rewrote ROADMAP.md (market
  playbook, Phase 1 P0/P1 burn-down epics, suite phases with India
  table-stakes order, quality methodology track); rewrote DESIGN-SYSTEM.md +
  rule 03 + visual-hierarchy.md to v2; FC-17/FC-18 added (FC-10/FC-16
  visual identity superseded); EDGE-CASES.md gained the Known-defects
  burn-down; phase cross-refs updated in VISION/ARCHITECTURE/TESTING/README
  (incl. honest fix of ARCHITECTURE §5's false "outbox works" claim).
- **Audit headlines**: 2 P0 data-loss bugs (two-tab sync listener gone; login
  hydration overwrites newer local data, quarantine unreadable); P1 money bugs
  (clear-menu resurrects demo data; ≥95% margin+commission ⇒ 20× price via
  Fix-All; package sales double-count profit); ~494 hardcoded hex + 412
  light-override rules; no onboarding/roles/calendar-UI/booking-page/reminders;
  market: nobody shows true per-service profit (category-of-one), Fresha free
  tier dead, India ₹999–1,999 flat wedge.
- **Tests**: not applicable (no code changed) — gates last proven green on
  `6ffa8ea`; re-run before any next "done".
- **Next**: OPEN ITEM 1 — Phase 1 Epic 1, two P0s first (test-first law).

### 2026-10-23 · Session 4 · Pushed to GitHub
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: "Save and push everything on the main."
- **Changed**: nothing in app code — working tree was already clean; pushed the
  two founding commits (`af73fdf` governance, `c40357b` app) to origin/main
  (fast-forward, no conflicts) + this memory update. GitHub Actions now runs the
  full gate suite on every push.
- **Tests**: not applicable (no code changed); the pushed commits passed all
  gates locally in session 3.
- **Next**: OPEN ITEM 1 — Phase 1 kickoff via the launchpad above.

### 2026-10-23 · Session 3 · Workshop Clean & Arrange + Phase 0 Closed
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Clean and arrange everything for best future work; do whatever is
  needed now so the next chat can start on vision/roadmap immediately.
- **Changed**: repo hygiene (`.zcode/` gitignored; dead `tailwind.config.js` deleted
  — Tailwind v4 is CSS-first, zero references; unused `autoprefixer`+`postcss`
  uninstalled; bogus `main` field removed from package.json); `start-app.bat`
  upgraded (auto `npm install` on first run, browser opens AFTER server ready —
  no more "can't connect" first page); ROADMAP Phase 0 marked COMPLETE with
  evidence, telemetry/PWA consciously deferred; this MEMORY file restructured with
  NEXT SESSION launchpad; ALL work committed locally on main (2 commits: governance
  + app hardening). No push (founder decides).
- **Tests**: all gates green post-cleanup (32/307 math · 4,041 fuzz · 23 guards ·
  3 vitest · build · budget).
- **Next**: OPEN ITEM 1 (Phase 1 kickoff) via the launchpad above.

### 2026-10-23 · Session 2 · AI Operating System + Design System
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Founder is a vibe coder using multiple AI tools — build rules so every
  AI self-onboards, never forgets (memory system), plus world-class UI/UX design system.
- **Changed**: created `.agents/memory/` (this vault), rule 02 (AI session protocol),
  rule 03 (design law), `docs/DESIGN-SYSTEM.md` (Atelier Obsidian formalized + top-5
  benchmarks + exact hex codes), design tokens added to `index.css` (focus ring,
  tabular numerals, chart ramp, type/z-index/touch scales — additive, non-breaking),
  AGENTS.md rewritten with founder profile + boot sequence, all 4 satellite AI files
  (CLAUDE.md, GEMINI.md, .cursorrules, copilot-instructions.md) converted to thin
  pointers (drift killed), README.md rewritten founder-first with copy-paste AI
  starter prompt, guard suite G6 (onboarding integrity), founder-choices updated
  (FC-10 corrected to gold truth, FC-15/16 added).
- **Tests**: all gates green after changes.
- **Next**: superseded by session 3 (workshop clean + commits).

### 2026-10-23 · Session 1 · Founding Strategy + Phase 0 Bedrock
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Billion-dollar vision, redesign roadmap, never-break-at-millions
  architecture, strong rules/docs/tests. Founder chose: full suite fast · India+US ·
  evolve Supabase offline-first · full deliverable package.
- **Changed**: VISION.md, docs/ROADMAP.md (6 phases, exit+kill criteria),
  docs/ARCHITECTURE.md (P0/P1/P2 degradation contract, T1–T5 capacity ladder, sync
  protocol), docs/TESTING.md + docs/RELEASE.md, 6 ADRs, rules 00+01, AGENTS.md v2,
  CI gates (verify-math.yml extended), `scripts/check-bundle-budget.js`,
  `perf/k6/sync-load.js`, ErrorBoundary + main.jsx wrap, 10 tabs → React.lazy,
  `src/services/dataAccess.js` seam, `src/utils/test-guards.js`, vitest +
  ErrorBoundary tests. Fixed budget-script vendor double-count.
- **Tests**: 32 suites/307 + fuzz 4,041 + guards 16 + build + budget + browser smoke
  (lazy tabs load live) — ALL GREEN.
- **Decisions recorded**: see [DECISIONS.md](DECISIONS.md) rows D-01…D-06.

## Archived pre-recovery status from private main 9749253

Historical instructions only. See Session 31 before working.

**December 12 release update.** See Session 22 and the [audit report](../../docs/AUDIT-2026-12-12.md) for the live owner controls, release tests and remaining limits. The November board describes the earlier baseline.

**Phase 2 ("One Salon, Whole Team") Risk Gate `T-602` is COMPLETE (`2026-11-26`, `1d129e5`, Session 19)** — deletion tombstones, field-level config merge, and 1,200 randomized multi-device sync/7-day-outbox scenarios are green (`SYNC VERDICT: 40 passed, 0 failed`).
1. **Top build task (`READY`): [`T-603`](../../docs/tasks/T-603-sql-contract-tests-and-cost-split-guard.md)** — Phase 2 SQL contract tests for `supabase/phase2-tenancy.sql` + `partitionSalonPayloadForTeam` cost-redaction guard (enforces zero-row cost privacy for stylists & receptionists).
2. **Only manual Phase 1 gate remaining (running in parallel per `1A`):** founder sign-off testing the Graphite (dark) and Paper (light) app on a **real budget Android phone in daylight AND at night** (`ROADMAP.md` Phase 1 exit criterion #3).
3. **Commit/push status:** `561e22d` (Phase 2 prep), `95ae325` (Session 18 audit hardening), `1d129e5` (`[T-602]`), and Session 19 board/memory commit are local commits ahead of `origin/main` (`5a9da31`) — push when founder asks.
4. Emergency request ("data gone" / "app broken" / "tests failing") → [PLAYBOOKS](../../docs/PLAYBOOKS.md).

⚠️ **Supabase schema changes remain on paper ONLY** — `supabase/phase2-tenancy.sql`
must NOT be run against live production (`Example Studio` in `user_salons`) until
`T-603` contract tests pass, a fresh JSON backup is saved, and `T-611` staging
dry-run succeeds.
