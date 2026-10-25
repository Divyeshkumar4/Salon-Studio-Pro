/**
 * SYNC PROPERTY SUITE (T-101+) — sequencing, coalescing, and (T-102) merge law
 * for cloud saves and cross-tab sync. Node-only: no browser, no network — the
 * async cloud store is faked with delayable, reorderable writes so interleavings
 * that only appear on slow salon WiFi are reproduced deterministically enough
 * to assert the invariants:
 *   1. Newest payload always wins at the store (an older save can never land
 *      after a newer one — the "slow letter arriving after the fast one" bug).
 *   2. performWrite is never called concurrently (single flight).
 *   3. Superseded saves resolve ok without writing (newer whole-blob carries them).
 *   4. A failing write rejects only its own caller; the queue keeps draining.
 * This file is the home for ALL Phase 1 sync property tests (T-102/T-103/T-402
 * extend it). Wired into `npm test` and `prebuild` per docs/tasks/T-101.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createCloudSaveSequencer } from './phase2Sync.js';
import { saveCloudSalonData } from './supabaseStorage.js';
import * as dataAccess from '../services/dataAccess.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const readProject = (relPath) => readFileSync(`${root}/${relPath}`, 'utf8');

let passed = 0;
let failed = 0;
function check(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`✅ PASSED: ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`❌ FAILED: ${name}\n   ${err?.message || err}`);
    });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, label) =>
  Promise.race([p, sleep(ms).then(() => { throw new Error(`${label}: deadlock — promise never settled within ${ms}ms`); })]);

// Deterministic PRNG (same mulberry32 + seed convention as test-properties.js).
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Suite S1: cloud-save sequencer (T-101) ────────────────────────────────────
console.log('\n── Sync Suite S1: single-flight cloud saves (T-101) ──');

// Fake cloud store: performs writes with configurable latency; records the
// application order so reordering (old write landing last) is detectable.
function makeFakeCloud(delayForArgs, { failOn } = {}) {
  const store = { final: null, log: [], applies: 0 };
  const stats = { writersInFlight: 0, maxConcurrent: 0 };
  const performWrite = async (args, isSuperseded) => {
    stats.writersInFlight++;
    stats.maxConcurrent = Math.max(stats.maxConcurrent, stats.writersInFlight);
    try {
      await sleep(delayForArgs(args));
      if (failOn && failOn(args)) throw new Error(`fake cloud write failed for ${JSON.stringify(args)}`);
      // Sequence check BEFORE the write — the same hook supabaseStorage uses
      // right before its upsert.
      if (isSuperseded()) return true;
      store.applies++;
      store.final = args;
      store.log.push(args.i);
      return true;
    } finally {
      stats.writersInFlight--;
    }
  };
  return { store, stats, performWrite };
}

await check('S1.1 Deterministic drill: slow v1 + fast v2 fired back-to-back → cloud ends with v2, v1 never lands', async () => {
  const { store, performWrite } = makeFakeCloud((a) => (a.i === 0 ? 25 : 2));
  const sequencer = createCloudSaveSequencer(performWrite);
  const p1 = sequencer.save({ i: 0, tag: 'v1' });
  const p2 = sequencer.save({ i: 1, tag: 'v2' });
  const [r1, r2] = await withTimeout(Promise.all([p1, p2]), 2000, 'S1.1');
  assert.equal(r1, true, 'superseded v1 must resolve ok (newer whole-blob carries it)');
  assert.equal(r2, true, 'v2 must resolve ok');
  assert.equal(store.final?.tag, 'v2', `cloud must end with v2, got ${JSON.stringify(store.final)}`);
  assert.deepEqual(store.log, [1], `only v2 may land, store log = ${JSON.stringify(store.log)}`);
});

await check('S1.2 Coalescing: writes queued behind a slow flight collapse to the newest payload only', async () => {
  const { store, performWrite } = makeFakeCloud((a) => (a.i === 0 ? 40 : 1));
  const sequencer = createCloudSaveSequencer(performWrite);
  const pa = sequencer.save({ i: 0, tag: 'A' });
  const pb = sequencer.save({ i: 1, tag: 'B' });
  const pc = sequencer.save({ i: 2, tag: 'C' });
  const [ra, rb, rc] = await withTimeout(Promise.all([pa, pb, pc]), 2000, 'S1.2');
  assert.ok(ra && rb && rc, 'all callers resolve ok');
  assert.equal(store.final?.tag, 'C');
  assert.deepEqual(store.log, [2], `only C's payload may be written, log = ${JSON.stringify(store.log)}`);
  assert.equal(store.applies, 1);
});

await check('S1.3 Serialization: performWrite is never called concurrently (single flight)', async () => {
  const { store, stats, performWrite } = makeFakeCloud(() => 3);
  const sequencer = createCloudSaveSequencer(performWrite);
  await withTimeout(Promise.all([sequencer.save({ i: 0 }), sequencer.save({ i: 1 }), sequencer.save({ i: 2 })]), 2000, 'S1.3');
  assert.equal(stats.maxConcurrent, 1, `max concurrent writers = ${stats.maxConcurrent}, must be 1`);
});

await check('S1.4 Error isolation: a failing write rejects only its own caller and the queue keeps draining', async () => {
  const { store, performWrite } = makeFakeCloud(() => 2, { failOn: (a) => a.tag === 'boom' });
  const sequencer = createCloudSaveSequencer(performWrite);
  const boom = sequencer.save({ i: 0, tag: 'boom' });
  await assert.rejects(withTimeout(boom, 2000, 'S1.4 boom'), /fake cloud write failed/, 'failing caller must reject');
  const ok = await withTimeout(sequencer.save({ i: 1, tag: 'after-boom' }), 2000, 'S1.4 after-boom');
  assert.equal(ok, true, 'queue must not wedge after an error');
  assert.equal(store.final?.tag, 'after-boom');
});

await check('S1.5 Error isolation: active write fails while a newer save is queued → newer still lands', async () => {
  const { store, performWrite } = makeFakeCloud((a) => (a.tag === 'boom' ? 15 : 1), { failOn: (a) => a.tag === 'boom' });
  const sequencer = createCloudSaveSequencer(performWrite);
  const boom = sequencer.save({ i: 0, tag: 'boom' });
  await sleep(1); // let the failing write become the active flight
  const newest = sequencer.save({ i: 1, tag: 'newest' });
  await assert.rejects(withTimeout(boom, 2000, 'S1.5 boom'), /fake cloud write failed/);
  assert.equal(await withTimeout(newest, 2000, 'S1.5 newest'), true);
  assert.equal(store.final?.tag, 'newest', 'queued newer save must land after the failed flight');
});

await check('S1.6 Lone save is never superseded (isSuperseded stays false when no newer call exists)', async () => {
  let observed = null;
  const sequencer = createCloudSaveSequencer(async (_args, isSuperseded) => {
    await sleep(5);
    observed = isSuperseded();
    return true;
  });
  assert.equal(await withTimeout(sequencer.save({ i: 0 }), 2000, 'S1.6'), true);
  assert.equal(observed, false, `isSuperseded() must be false for a lone save, got ${observed}`);
});

// Property layer: 150 seeded randomized interleavings. Delays are biased so an
// EARLY payload is often the slowest write — exactly the reorder hazard T-101
// exists to kill. Asserts: newest payload wins, application order is monotonic,
// single flight, every promise settles.
const SCENARIOS = 150;
await check(`S1.7 Property: ${SCENARIOS} randomized save interleavings — newest always wins, single flight, no deadlock`, async () => {
  const rng = mulberry32(42);
  for (let n = 0; n < SCENARIOS; n++) {
    const k = 2 + Math.floor(rng() * 5); // 2..6 saves per scenario
    const delays = Array.from({ length: k }, () => Math.floor(rng() * 9));
    if (rng() < 0.6) {
      const early = Math.floor(rng() * Math.max(1, k - 1));
      delays[early] = 10 + Math.floor(rng() * 6); // an OLD payload is the slow letter
    }
    const { store, stats, performWrite } = makeFakeCloud((a) => delays[a.i]);
    const sequencer = createCloudSaveSequencer(performWrite);
    const promises = [];
    for (let i = 0; i < k; i++) promises.push(sequencer.save({ i, tag: `v${i}` }));
    const results = await withTimeout(Promise.all(promises), 3000, `S1.7 scenario ${n}`);
    assert.ok(results.every((r) => r === true), `scenario ${n}: all saves must resolve ok`);
    assert.equal(store.final?.i, k - 1, `scenario ${n}: cloud must end with newest payload v${k - 1}, got ${JSON.stringify(store.final)} (delays=${JSON.stringify(delays)})`);
    assert.ok(store.log.every((v, idx) => idx === 0 || v > store.log[idx - 1]), `scenario ${n}: store application order must be monotonic, log=${JSON.stringify(store.log)}`);
    assert.equal(stats.maxConcurrent, 1, `scenario ${n}: concurrent writers detected`);
    assert.ok(store.applies >= 1, `scenario ${n}: at least one write must land`);
  }
});

// ── Suite S2: real-module wiring (the property above must be what ships) ──────
console.log('\n── Sync Suite S2: production wiring of the sequencer (T-101) ──');

await check('S2.1 Real saveCloudSalonData guard clauses hold through the sequencer (no userId / no payload → false, no network)', async () => {
  assert.equal(await withTimeout(saveCloudSalonData(null, { services: [] }), 2000, 'S2.1a'), false);
  assert.equal(await withTimeout(saveCloudSalonData('user-x', null), 2000, 'S2.1b'), false);
  assert.equal(await withTimeout(saveCloudSalonData('user-x', 'not-an-object'), 2000, 'S2.1c'), false);
});

await check('S2.2 supabaseStorage routes saveCloudSalonData through createCloudSaveSequencer with a sequence check before the upsert', () => {
  const src = readProject('src/utils/supabaseStorage.js');
  assert.ok(src.includes('createCloudSaveSequencer'), 'must build its queue from createCloudSaveSequencer');
  assert.ok(/export (async )?function saveCloudSalonData/.test(src), 'exported name saveCloudSalonData must survive');
  assert.ok(src.includes('isSuperseded'), 'write body must consume the isSuperseded hook');
  assert.ok(
    src.indexOf('isSuperseded()') < src.indexOf(".upsert("),
    'sequence check must run BEFORE the upsert (an older completing write may never overwrite a newer payload)',
  );
});

await check('S2.3 App.jsx imports cloud persistence through the dataAccess seam, not utils/supabaseStorage', () => {
  const appSrc = readProject('src/App.jsx');
  assert.ok(
    /import\s*\{[^}]*saveCloudSalonData[^}]*\}\s*from\s*['"]\.\/services\/dataAccess['"]/.test(appSrc),
    'App.jsx must import saveCloudSalonData from the seam (rule 01 / ADR-0006)',
  );
  assert.ok(!/from\s*['"]\.\/utils\/supabaseStorage['"]/.test(appSrc), 'App.jsx must not import utils/supabaseStorage directly');
});

await check('S2.4 Seam re-exports the sequencer factory (T-102/T-402 extend through it)', () => {
  assert.equal(typeof dataAccess.createCloudSaveSequencer, 'function', 'dataAccess.createCloudSaveSequencer must be exported');
});

await check('S2.5 test-sync.js is wired into npm test and prebuild chains', () => {
  const pkg = JSON.parse(readProject('package.json'));
  for (const script of ['test', 'prebuild']) {
    assert.ok(
      typeof pkg.scripts[script] === 'string' && pkg.scripts[script].includes('src/utils/test-sync.js'),
      `package.json "${script}" must run src/utils/test-sync.js`,
    );
  }
});

// ── Verdict ───────────────────────────────────────────────────────────────────
console.log(`\n🛡️ SYNC VERDICT: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error('❌ SYNC SUITES FAILED — sequencing/merge contracts violated, see failures above.');
  process.exit(1);
}
console.log('🎉 ALL SYNC SUITES PASSED — newest save always wins at the cloud.');
