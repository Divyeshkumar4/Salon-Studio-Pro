#!/usr/bin/env node
/**
 * Bundle budget gate (ADR-0005) — enforces the performance contract that protects
 * our India market on low-end Android phones. Run AFTER `npm run build`.
 * Exit 0 = within budget · Exit 1 = over budget (CI-blocking).
 * See docs/TESTING.md §1 (L1.5) and .agents/rules/01-architecture-scale.md.
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BUNDLE_BUDGETS = Object.freeze({
  // Initial payload = entry chunk(s) + vendor chunks (what a first paint downloads).
  INITIAL_MAX_GZ_BYTES: 380 * 1024,
  // Any single lazy (tab/modal) chunk.
  LAZY_CHUNK_MAX_GZ_BYTES: 180 * 1024,
  // Whole dist JS payload (all chunks combined) — guards total app weight.
  TOTAL_JS_MAX_GZ_BYTES: 900 * 1024,
  // Entry chunk itself (app code, excludes vendor).
  ENTRY_MAX_GZ_BYTES: 200 * 1024,
});

const DIST = join(process.cwd(), 'dist');

function gzipSize(buf) {
  return gzipSync(buf, { level: 6 }).length;
}

function fmt(bytes) {
  const kb = bytes / 1024;
  return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)}KB`;
}

function main() {
  if (!existsSync(DIST)) {
    console.error('❌ BUDGET FAIL: dist/ not found — run `npm run build` first.');
    process.exit(1);
  }

  const assetsDir = join(DIST, 'assets');
  const files = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
  if (files.length === 0) {
    console.error('❌ BUDGET FAIL: no JS assets found in dist/assets.');
    process.exit(1);
  }

  const rows = files.map((f) => {
    const buf = readFileSync(join(assetsDir, f));
    return { file: f, raw: buf.length, gz: gzipSize(buf) };
  });

  // Classify: vendor chunks load eagerly with the entry (manualChunks in vite.config).
  const isVendor = (f) => /^vendor/.test(f);
  // Entry chunks: referenced by dist/index.html (robust across hash names).
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const isEntry = (f) => html.includes(f);
  const isLazy = (f) => !isVendor(f) && !isEntry(f);

  const vendorGz = rows.filter((r) => isVendor(r.file)).reduce((s, r) => s + r.gz, 0);
  // Entry = HTML-referenced app code, excluding vendor chunks (which are also
  // HTML-referenced via modulepreload — counting them twice inflated the entry).
  const entryGz = rows.filter((r) => isEntry(r.file) && !isVendor(r.file)).reduce((s, r) => s + r.gz, 0);
  const totalGz = rows.reduce((s, r) => s + r.gz, 0);
  const lazyChunks = rows.filter((r) => isLazy(r.file)).sort((a, b) => b.gz - a.gz);

  console.log('Bundle budget report (gzip):');
  console.log(`  entry (app)    : ${fmt(entryGz)}  / ${fmt(BUNDLE_BUDGETS.ENTRY_MAX_GZ_BYTES)}`);
  console.log(`  vendor (eager) : ${fmt(vendorGz)}`);
  console.log(`  initial total  : ${fmt(entryGz + vendorGz)}  / ${fmt(BUNDLE_BUDGETS.INITIAL_MAX_GZ_BYTES)}`);
  console.log(`  all JS total   : ${fmt(totalGz)}  / ${fmt(BUNDLE_BUDGETS.TOTAL_JS_MAX_GZ_BYTES)}`);
  console.log(`  lazy chunks    : ${lazyChunks.length} (largest: ${lazyChunks[0] ? lazyChunks[0].file + ' ' + fmt(lazyChunks[0].gz) : 'n/a'} / ${fmt(BUNDLE_BUDGETS.LAZY_CHUNK_MAX_GZ_BYTES)})`);

  const failures = [];
  if (entryGz + vendorGz > BUNDLE_BUDGETS.INITIAL_MAX_GZ_BYTES) {
    failures.push(`initial payload ${fmt(entryGz + vendorGz)} exceeds ${fmt(BUNDLE_BUDGETS.INITIAL_MAX_GZ_BYTES)}`);
  }
  if (entryGz > BUNDLE_BUDGETS.ENTRY_MAX_GZ_BYTES) {
    failures.push(`entry chunk ${fmt(entryGz)} exceeds ${fmt(BUNDLE_BUDGETS.ENTRY_MAX_GZ_BYTES)}`);
  }
  if (totalGz > BUNDLE_BUDGETS.TOTAL_JS_MAX_GZ_BYTES) {
    failures.push(`total JS ${fmt(totalGz)} exceeds ${fmt(BUNDLE_BUDGETS.TOTAL_JS_MAX_GZ_BYTES)}`);
  }
  const fatLazy = lazyChunks.filter((r) => r.gz > BUNDLE_BUDGETS.LAZY_CHUNK_MAX_GZ_BYTES);
  for (const r of fatLazy) {
    failures.push(`lazy chunk ${r.file} ${fmt(r.gz)} exceeds ${fmt(BUNDLE_BUDGETS.LAZY_CHUNK_MAX_GZ_BYTES)}`);
  }

  if (failures.length > 0) {
    console.error('\n❌ BUDGET FAIL — trim the bundle (split the chunk, lazy-import, tree-shake):');
    for (const f of failures) console.error('  - ' + f);
    process.exit(1);
  }
  console.log('\n✅ BUNDLE BUDGETS PASS');
}

// Run only when executed directly (npm run test:budget); safe to import from tests.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
