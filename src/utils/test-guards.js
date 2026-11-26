/**
 * Guard Suites — architecture contracts locked in CI (ROADMAP Phase 0).
 * These tests fail the build when:
 *   - the data-access seam (ADR-0006) loses any sanctioned export,
 *   - tabs regress from React.lazy to static imports (ADR-0005),
 *   - the root error boundary is removed or unwired,
 *   - bundle budgets are silently loosened (ADR-0005),
 *   - pinned persistence keys/constants drift.
 * Math law lives in test-math.js; fuzz in test-properties.js; strategy in
 * docs/TESTING.md.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`✅ PASSED: ${name}`);
  } catch (err) {
    failed++;
    console.error(`❌ FAILED: ${name}\n   ${err?.message || err}`);
  }
}

function readProject(relPath) {
  return readFileSync(`${root}/${relPath}`, 'utf8');
}

const TABS = [
  'TodayDestination',
  'MenuDestination',
  'MoneyDestination',
  'ClientsDestination',
  'TeamDestination',
  'ServiceEditorDrawer',
];

// ── Suite G1: Data-Access Seam (ADR-0006) ────────────────────────────────────
console.log('\n── Guard Suite G1: Data-Access Seam (ADR-0006) ──');
const dataAccess = await import('../services/dataAccess.js');

const LOCAL_FNS = ['loadSalonData', 'saveSalonData', 'mergeWithDefaultSalonData', 'deepCloneSalonValue', 'exportToJsonFile', 'parseBackupFile'];
const CLOUD_FNS = ['loadCloudSalonData', 'saveCloudSalonData', 'estimateCloudPayloadBytes', 'insertHotRow', 'fetchHotPage', 'splitConfigFromHot'];
const SYNC_FNS = ['isPhase2HotTablesOn', 'loadOutbox', 'persistOutbox', 'enqueueOp', 'backoffForAttempt', 'isCloudNewer', 'unionById', 'paginate', 'archiveCandidates'];

check('Seam exports all local persistence functions', () => {
  for (const fn of LOCAL_FNS) assert.equal(typeof dataAccess[fn], 'function', `seam.${fn} must be a function`);
});
check('Seam exports schema version 3', () => {
  assert.equal(dataAccess.SALON_DATA_SCHEMA_VERSION, 3);
});
check('Seam exports all cloud replica functions + payload guard', () => {
  for (const fn of CLOUD_FNS) assert.equal(typeof dataAccess[fn], 'function', `seam.${fn} must be a function`);
  assert.equal(dataAccess.CLOUD_PAYLOAD_MAX_BYTES, 800 * 1024);
  assert.equal(dataAccess.HOT_TABLE_NAMES.length, 6);
});
check('Seam exports the full sync engine API', () => {
  for (const fn of SYNC_FNS) assert.equal(typeof dataAccess[fn], 'function', `seam.${fn} must be a function`);
});
check('Seam pins sync engine keys and backoff ladder', () => {
  assert.equal(dataAccess.OUTBOX_KEY, 'salon_outbox_v1');
  assert.equal(dataAccess.LAST_GOOD_KEY, 'salonprice_pro_last_good');
  assert.equal(dataAccess.SYNC_CHANNEL, 'salon-sync');
  assert.equal(dataAccess.OUTBOX_MAX_RETRIES, 5);
  assert.deepEqual(dataAccess.OUTBOX_BACKOFF_MS, [1000, 2000, 4000, 8000, 16000]);
});
check('Seam exports parse-boundary safety helpers', () => {
  assert.equal(typeof dataAccess.jsonParseSecure, 'function');
  assert.equal(typeof dataAccess.sanitizeObjectTree, 'function');
});
check('Seam delegates correctly: loadSalonData + merge returns schema 3 with all 74 services (FC-08)', () => {
  // Node has no localStorage, so loadSalonData returns the defaults clone here —
  // the real browser flow is load → mergeWithDefaultSalonData, mirrored below.
  const data = dataAccess.mergeWithDefaultSalonData(dataAccess.loadSalonData());
  assert.equal(data.schemaVersion, 3);
  assert.ok(Array.isArray(data.services), 'services must be an array');
  assert.equal(data.services.length, 74);
  assert.ok(data.salonInfo && typeof data.salonInfo.name === 'string' && data.salonInfo.name.length > 0);
});

// ── Suite G2: Code-Splitting Contract (ADR-0005) ─────────────────────────────
console.log('\n── Guard Suite G2: Code-Splitting Contract (ADR-0005) ──');
const appSrc = readProject('src/App.jsx');

check('No destination or editor drawer regressed to a static import (all stay code-split)', () => {
  const staticImport = new RegExp(`^\\s*import\\s+(${TABS.join('|')})\\s+from`, 'm');
  assert.ok(!staticImport.test(appSrc), `static view import found — revert to React.lazy per ADR-0005`);
});
check('All 5 v2 destinations + ServiceEditorDrawer load via React.lazy', () => {
  for (const tab of TABS) {
    assert.ok(appSrc.includes(`const ${tab} = lazy(`), `${tab} must be assigned via lazy(() => import(...))`);
  }
});
check('Destination viewport renders inside a Suspense boundary', () => {
  assert.ok(appSrc.includes('<Suspense'), 'App.jsx must wrap lazy viewports in <Suspense>');
});

// ── Suite G3: Error Boundary Contract (ROADMAP Phase 0) ──────────────────────
console.log('\n── Guard Suite G3: Root Error Boundary ──');
const ebSrc = readProject('src/components/ErrorBoundary.jsx');
const mainSrc = readProject('src/main.jsx');

check('ErrorBoundary implements both boundary lifecycle hooks', () => {
  assert.ok(ebSrc.includes('getDerivedStateFromError'), 'missing getDerivedStateFromError');
  assert.ok(ebSrc.includes('componentDidCatch'), 'missing componentDidCatch');
});
check('ErrorBoundary fetches data through the sanctioned seam (dogfoods ADR-0006)', () => {
  assert.ok(ebSrc.includes("from '../services/dataAccess'"), 'must import loadSalonData/exportToJsonFile from the seam');
});
check('main.jsx wraps <App /> in the ErrorBoundary', () => {
  assert.ok(mainSrc.includes('ErrorBoundary'), 'main.jsx must import ErrorBoundary');
  assert.ok(/<ErrorBoundary>\s*<App/.test(mainSrc), 'ErrorBoundary must wrap <App />');
});

// ── Suite G4: Bundle Budget Integrity (ADR-0005) ─────────────────────────────
console.log('\n── Guard Suite G4: Bundle Budgets (ADR-0005) ──');
const { BUNDLE_BUDGETS } = await import('../../scripts/check-bundle-budget.js');

check('Budget values unchanged — loosening requires editing this test (intentional friction)', () => {
  assert.equal(BUNDLE_BUDGETS.INITIAL_MAX_GZ_BYTES, 380 * 1024);
  assert.equal(BUNDLE_BUDGETS.ENTRY_MAX_GZ_BYTES, 200 * 1024);
  assert.equal(BUNDLE_BUDGETS.LAZY_CHUNK_MAX_GZ_BYTES, 180 * 1024);
  assert.equal(BUNDLE_BUDGETS.TOTAL_JS_MAX_GZ_BYTES, 900 * 1024);
});

// ── Suite G5: Persistence Key Pins ───────────────────────────────────────────
console.log('\n── Guard Suite G5: Persistence Key Pins ──');
check('Primary localStorage key remains salonprice_pro_data_v1', () => {
  assert.ok(readProject('src/utils/storage.js').includes("'salonprice_pro_data_v1'"));
});
check('Cloud table contract remains user_salons', () => {
  const src = readProject('src/utils/supabaseStorage.js');
  assert.ok(src.includes('user_salons'));
  assert.ok(src.includes('salon_data'));
});

// ── Suite G6: AI Onboarding Integrity (rule 02, memory vault) ────────────────
console.log('\n── Guard Suite G6: AI Onboarding Integrity (rule 02) ──');

check('Memory vault exists: MEMORY, DECISIONS, EDGE-CASES, SESSION-TEMPLATE', () => {
  for (const f of ['MEMORY.md', 'DECISIONS.md', 'EDGE-CASES.md', 'SESSION-TEMPLATE.md']) {
    assert.ok(readProject(`.agents/memory/${f}`).length > 100, `.agents/memory/${f} missing or empty`);
  }
});
check('MEMORY.md carries CURRENT STATE + SESSION LOG + OPEN ITEMS sections', () => {
  const mem = readProject('.agents/memory/MEMORY.md');
  assert.ok(mem.includes('## CURRENT STATE'), 'missing CURRENT STATE');
  assert.ok(mem.includes('## SESSION LOG'), 'missing SESSION LOG');
  assert.ok(mem.includes('## OPEN ITEMS'), 'missing OPEN ITEMS');
});
check('AGENTS.md carries founder profile (vibe coder) + boot sequence', () => {
  const agents = readProject('AGENTS.md');
  assert.ok(/vibe coder/i.test(agents), 'founder profile section missing');
  assert.ok(agents.includes('.agents/memory/MEMORY.md'), 'boot sequence must point to MEMORY.md');
});
check('All satellite AI files point to AGENTS.md (no drift)', () => {
  for (const f of ['CLAUDE.md', 'GEMINI.md', '.cursorrules', '.github/copilot-instructions.md']) {
    const src = readProject(f);
    assert.ok(src.includes('AGENTS.md'), `${f} must point to AGENTS.md`);
    assert.ok(src.length < 4000, `${f} must stay a thin pointer (<4KB), not a rule copy`);
  }
});
check('README has founder quickstart with AI starter prompt', () => {
  const readme = readProject('README.md');
  assert.ok(readme.includes('Founder quickstart'), 'founder quickstart section missing');
  assert.ok(readme.includes('AGENTS.md'), 'README must route AI assistants to AGENTS.md');
});
check('Design tokens present in index.css: focus ring, touch target, chart ramp', () => {
  const css = readProject('src/index.css');
  assert.ok(css.includes('--focus-ring'), 'missing --focus-ring token');
  assert.ok(css.includes('--touch-target'), 'missing --touch-target token');
  assert.ok(css.includes('--chart-1'), 'missing chart ramp tokens');
  assert.ok(css.includes('.nums-tabular'), 'missing .nums-tabular utility');
  assert.ok(css.includes('.focus-ring'), 'missing .focus-ring utility');
  assert.ok(css.includes('prefers-reduced-motion'), 'missing reduced-motion respect');
});
check('DESIGN-SYSTEM.md is canonical palette source (v2 Graphite/Paper, indigo #5e6ad2 — ADR-0007)', () => {
  // Deliberately updated with ADR-0007 (DS v2) in the same change as the v2 doc
  // rewrite — the old check asserted v1 gold/Atelier Obsidian and went red
  // between sessions 5 and 6 because a docs-only edit CAN break guards.
  const ds = readProject('docs/DESIGN-SYSTEM.md');
  assert.ok(ds.includes('#5e6ad2'), 'brand indigo missing');
  assert.ok(/Graphite/i.test(ds), 'v2 dark theme name missing');
  assert.ok(/Paper/i.test(ds), 'v2 light theme name missing');
  assert.ok(/Supersedes v1/i.test(ds), 'v1 supersession note missing');
});

// ── Suite G7: Execution System Integrity (rule 04, ADR-0009) ─────────────────
console.log('\n── Guard Suite G7: Execution System (rule 04, ADR-0009) ──');

const taskFiles = readdirSync(`${root}/docs/tasks`).filter(f => /^T-\d{3}-/.test(f));

check('TASK-BOARD exists with NEXT UP queue, statuses, and lifecycle law', () => {
  const board = readProject('docs/TASK-BOARD.md');
  assert.ok(board.includes('## ▶ NEXT UP'), 'missing NEXT UP queue');
  assert.ok(/READY/.test(board) && /BLOCKED/.test(board) && /DONE/.test(board), 'missing status legend');
  assert.ok(board.includes('Card lifecycle'), 'missing lifecycle law');
});
check('Rule 04, PLAYBOOKS, card template, and ADR-0009 exist', () => {
  assert.ok(readProject('.agents/rules/04-task-execution.md').includes('TASK-BOARD'), 'rule 04 missing/broken');
  const pb = readProject('docs/PLAYBOOKS.md');
  assert.ok((pb.match(/^## /gm) || []).length >= 8, 'PLAYBOOKS must keep ≥8 runbooks');
  assert.ok(readProject('docs/tasks/_TEMPLATE.md').includes('## Prove it'), 'card template missing/broken');
  assert.ok(readProject('docs/adr/0009-executable-task-system.md').length > 500, 'ADR-0009 missing');
});
check('Every task card carries the mandatory sections (Why / Prove it / Stop conditions)', () => {
  assert.ok(taskFiles.length >= 25, `expected ≥25 cards in docs/tasks/, found ${taskFiles.length}`);
  for (const f of taskFiles) {
    const src = readFileSync(`${root}/docs/tasks/${f}`, 'utf8');
    assert.ok(src.includes('## Why'), `${f}: missing ## Why`);
    assert.ok(src.includes('## Prove it'), `${f}: missing ## Prove it`);
    assert.ok(src.includes('## Stop conditions'), `${f}: missing ## Stop conditions`);
  }
});
check('Every card ID referenced on the board resolves to a card file (no dangling work orders)', () => {
  const board = readProject('docs/TASK-BOARD.md');
  const ids = new Set([...board.matchAll(/\bT-\d{3}\b/g)].map(m => m[0]));
  assert.ok(ids.size >= 25, `board references only ${ids.size} card IDs`);
  for (const id of ids) {
    assert.ok(taskFiles.some(f => f.startsWith(`${id}-`)), `${id} referenced on board but no card file exists`);
  }
});

// ── Suite G8: v2 UI/UX Hygiene, Destinations & Truth-in-Copy ────────────────
console.log('\n── Guard Suite G8: UI/UX Hygiene & v2 Navigation ──');
check('destinations.js defines the canonical 5 v2 destinations', async () => {
  const nav = await import('../navigation/destinations.js');
  assert.equal(nav.DESTINATIONS.length, 5);
  assert.deepEqual(
    nav.DESTINATIONS.map((d) => d.id),
    ['today', 'menu', 'money', 'clients', 'team']
  );
  assert.equal(nav.resolveDestination('daily'), 'today');
  assert.equal(nav.resolveDestination('menucard'), 'menu');
  assert.equal(nav.resolveDestination('expenses'), 'money');
});
check('Shared UI kit primitives exist in src/components/kit/', () => {
  const kitBarrel = readProject('src/components/kit/index.js');
  for (const name of ['Button', 'MoneyText', 'StatusBadge', 'EmptyState', 'ModalDialog', 'ConfirmDialog']) {
    assert.ok(kitBarrel.includes(name), `kit/index.js missing ${name}`);
  }
});
check('Active shell, modals, and destinations avoid window.confirm/alert and overclaims', () => {
  const targets = [
    'src/components/Navbar.jsx',
    'src/components/Sidebar.jsx',
    'src/components/MobileBottomNav.jsx',
    'src/components/modals/BackupModal.jsx',
    'src/components/modals/AuthModal.jsx',
    'src/components/modals/MenuPresetsModal.jsx',
    'src/components/modals/ShortcutsModal.jsx',
    'src/components/modals/HowItWorksModal.jsx',
    'src/components/destinations/TodayDestination.jsx',
    'src/components/destinations/MenuDestination.jsx',
    'src/components/destinations/MoneyDestination.jsx',
    'src/components/destinations/ClientsDestination.jsx',
    'src/components/destinations/TeamDestination.jsx',
  ];
  for (const file of targets) {
    const src = readProject(file);
    assert.ok(!/\bwindow\.(confirm|alert)\s*\(/.test(src), `${file} uses browser window.confirm/alert`);
    assert.ok(!/Multi-Device Protocol/i.test(src), `${file} contains banned copy "Multi-Device Protocol"`);
    assert.ok(!/zero data loss/i.test(src), `${file} contains overclaim "zero data loss"`);
    assert.ok(!/88 salon services/i.test(src), `${file} contains stale count "88 salon services"`);
  }
});
check('Billing math helpers live inside pricingCalculations.js', async () => {
  const pricing = await import('./pricingCalculations.js');
  for (const fn of ['applyBillDiscount', 'backOutInclusiveTax', 'splitStylistCommission', 'classifySale', 'recognizedProfitForSale', 'summarizeSalesAccounting']) {
    assert.equal(typeof pricing[fn], 'function', `pricingCalculations.${fn} must be a function`);
  }
});
check('App.jsx routes all storage/sync/cloud imports through services/dataAccess seam (T-401)', () => {
  assert.ok(!/from\s+['"][^'"]*utils\/(storage|supabaseStorage|phase2Sync)/.test(appSrc), 'App.jsx must import persistence only via ./services/dataAccess');
  assert.ok(!/import\(['"][^'"]*utils\/(storage|supabaseStorage|phase2Sync)/.test(appSrc), 'App.jsx must not dynamically import storage/sync internals directly');
  const walkComponents = (dir) => {
    const out = [];
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, ent.name);
      if (ent.isDirectory() && ent.name !== '__tests__') out.push(...walkComponents(p));
      else if (ent.isFile() && /\.(js|jsx)$/.test(ent.name)) out.push(p);
    }
    return out;
  };
  for (const file of walkComponents(join(root, 'src', 'components'))) {
    const src = readFileSync(file, 'utf8');
    assert.ok(!/from\s+['"][^'"]*utils\/(storage|supabaseStorage|phase2Sync)/.test(src), `${file} must import persistence via services/dataAccess`);
  }
});
check('Light Mode & MenuCardTab CSS contracts defined; ErrorBoundary uses theme tokens', () => {
  const css = readProject('src/index.css');
  const requiredCss = [
    '.pro-badge-danger',
    '.pro-badge-warning',
    '.pro-badge-success',
    '.pro-accent-danger',
    '.pro-accent-warning',
    '.pro-accent-success',
    '.pro-accent-brand',
    '.mobile-snap-row',
    '.optimize-card-render',
  ];
  for (const cls of requiredCss) {
    assert.ok(css.includes(cls), `src/index.css missing class ${cls} used by active components`);
  }
  assert.ok(!/bg-slate-950|bg-slate-900|text-slate-100/.test(ebSrc), 'ErrorBoundary must use Light/Dark theme CSS variables');
});

// ── Suite G9: Design System Enforcement (T-206 & T-207) ─────────────────────
console.log('\n── Guard Suite G9: Zero Hardcoded Hex in JSX & Print/Confetti Tokens ──');

function collectJsxFiles(dir) {
  const files = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory() && ent.name !== '__tests__') files.push(...collectJsxFiles(full));
    else if (ent.isFile() && ent.name.endsWith('.jsx')) files.push(full);
  }
  return files;
}

check('JS token mirror & shared print template exist and drive App confetti/theme-color (T-207)', () => {
  assert.ok(existsSync(join(root, 'src/design/tokens.js')), 'missing src/design/tokens.js');
  assert.ok(existsSync(join(root, 'src/utils/printTemplate.js')), 'missing src/utils/printTemplate.js');
  assert.ok(appSrc.includes('confettiPalette()'), 'App.jsx confetti must read from confettiPalette()');
  assert.ok(appSrc.includes('THEME_COLORS.'), 'App.jsx meta theme-color must read from THEME_COLORS');
  assert.ok(!/#[0-9a-fA-F]{3,8}/.test(appSrc), 'App.jsx must contain zero inline hex color literals');
});

check('All window.open print documents use shared neutral printTemplate.js (no inline HTML styles)', () => {
  for (const file of collectJsxFiles(join(root, 'src/components'))) {
    const src = readFileSync(file, 'utf8');
    assert.ok(!/\bwindow\.open\s*\(/.test(src), `${file} calls window.open directly instead of openPrintDocument()`);
    assert.ok(!/<html><head>/i.test(src), `${file} embeds raw print HTML document instead of printTemplate.js`);
  }
});

check('No NEW hardcoded hex/rgba in src/components/**/*.jsx vs scripts/design-hex-baseline.json (T-206)', () => {
  const baselinePath = join(root, 'scripts/design-hex-baseline.json');
  assert.ok(existsSync(baselinePath), 'missing scripts/design-hex-baseline.json');
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
  const hexOrRgba = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;

  for (const file of collectJsxFiles(join(root, 'src/components'))) {
    const rel = file.replace(`${root}\\`, '').replace(`${root}/`, '').replace(/\\/g, '/');
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    const hits = [];
    lines.forEach((line, idx) => {
      if (/^\s*\/\//.test(line)) return;
      const matches = line.match(hexOrRgba);
      if (matches) {
        for (const m of matches) hits.push(`${rel}:${idx + 1} (${m})`);
      }
    });
    const allowed = Number(baseline[rel] || 0);
    assert.ok(
      hits.length <= allowed,
      `Hardcoded hex/rgba found in ${rel} (${hits.length} > baseline ${allowed}): ${hits.join(', ')}. Fix = use var(--token); baseline changes need justification (rule 03).`
    );
  }
});

check('Light mode uses clean dual-token block (zero legacy html.light override rules — T-205)', () => {
  const css = readProject('src/index.css');
  const lightRules = css.match(/html\.light\b/g) || [];
  assert.ok(lightRules.length <= 1, `Expected <=1 html.light root token block, found ${lightRules.length}`);
});

// ── Verdict ──────────────────────────────────────────────────────────────────
console.log(`\n🛡️ GUARD VERDICT: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error('❌ GUARD SUITES FAILED — architecture contracts violated, see failures above.');
  process.exit(1);
}
console.log('🎉 ALL GUARD SUITES PASSED — architecture contracts intact.');
