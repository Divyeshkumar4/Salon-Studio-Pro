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
import * as phase2Sync from './phase2Sync.js';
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

// ── Suite S3: cross-tab merge law (T-102) ─────────────────────────────────────
console.log('\n── Sync Suite S3: per-entity LWW merge for two-tab sync (T-102) ──');

const merge = () => {
  const fn = phase2Sync.mergeRemoteSalonData;
  assert.equal(typeof fn, 'function', 'phase2Sync.mergeRemoteSalonData must be exported (T-102 recipe step 2)');
  return fn;
};

const ENTITY_KEYS = ['services', 'products', 'expenses', 'staff', 'sales', 'clients', 'appointments'];
const ent = (key, i, stamp, marker) => ({ id: `${key}-${i}`, name: `${key} #${i}`, updatedAt: new Date(stamp).toISOString(), ...(marker ? { marker } : {}) });
const byId = (arr, id) => (arr || []).find((e) => e && e.id === id);

await check('S3.1 Different-entity edits converge with zero loss (tab A edits svc-0, tab B adds svc-new)', () => {
  const mergeFn = merge();
  const local = { services: [ent('services', 0, 2000, 'local-edit'), ent('services', 1, 1000)], invoiceSeq: 5 };
  const remote = { services: [ent('services', 0, 1000), ent('services', 1, 1000), ent('services', 99, 1500, 'remote-new')], invoiceSeq: 5 };
  const merged = mergeFn(local, remote);
  assert.equal(merged.services.length, 3, 'union of both tabs’ entities must survive');
  assert.equal(byId(merged.services, 'services-0')?.marker, 'local-edit', 'uncontested local edit must survive');
  assert.equal(byId(merged.services, 'services-99')?.marker, 'remote-new', 'remote-only entity must be adopted');
});

await check('S3.2 Same entity edited in both tabs → newest edit stamp wins', () => {
  const mergeFn = merge();
  const local = { services: [ent('services', 0, 3000, 'local-newer')] };
  const remote = { services: [ent('services', 0, 1000, 'remote-older')] };
  assert.equal(byId(mergeFn(local, remote).services, 'services-0')?.marker, 'local-newer', 'newer local stamp wins');
  const flipped = mergeFn({ services: [ent('services', 0, 1000, 'local-older')] }, { services: [ent('services', 0, 3000, 'remote-newer')] });
  assert.equal(byId(flipped.services, 'services-0')?.marker, 'remote-newer', 'newer remote stamp wins');
});

await check('S3.3 Equal edit stamps with different content → incoming (remote/last-saved) version wins (documented LWW tie rule)', () => {
  const mergeFn = merge();
  const local = { services: [ent('services', 0, 2000, 'local')] };
  const remote = { services: [ent('services', 0, 2000, 'remote')] };
  assert.equal(byId(mergeFn(local, remote).services, 'services-0')?.marker, 'remote');
});

await check('S3.4 invoiceSeq merges as max (bill numbers are monotonic — never regress)', () => {
  const mergeFn = merge();
  assert.equal(mergeFn({ invoiceSeq: 42 }, { invoiceSeq: 7 }).invoiceSeq, 42);
  assert.equal(mergeFn({ invoiceSeq: 7 }, { invoiceSeq: 42 }).invoiceSeq, 42);
  assert.equal(mergeFn({ invoiceSeq: 7 }, {}).invoiceSeq, 7);
});

await check('S3.5 Non-array config (salonInfo/capacity): differing value adopts remote (last saver wins); equal value keeps local', () => {
  const mergeFn = merge();
  const local = { salonInfo: { name: 'Old Name' }, capacity: { chairs: 4 } };
  const remote = { salonInfo: { name: 'New Name' }, capacity: { chairs: 4 } };
  const merged = mergeFn(local, remote);
  assert.equal(merged.salonInfo.name, 'New Name', 'changed config must adopt the incoming tab’s value');
  assert.equal(merged.capacity, local.capacity, 'unchanged config keeps the local reference (no churn)');
});

await check('S3.6 Merge is pure (inputs never mutated) and defensive (malformed remote → local unchanged, never throws)', () => {
  const mergeFn = merge();
  const local = { services: [ent('services', 0, 1000)], salonInfo: { name: 'X' }, invoiceSeq: 3 };
  const localSnapshot = JSON.stringify(local);
  for (const badRemote of [null, undefined, 'string', 42, [], [{ id: 'x' }], { services: 'not-an-array', salonInfo: null }]) {
    const out = mergeFn(local, badRemote);
    assert.deepEqual(JSON.stringify(out), localSnapshot, `malformed remote ${JSON.stringify(badRemote)} must return local unchanged`);
  }
  assert.equal(JSON.stringify(local), localSnapshot, 'merge must never mutate its inputs');
});

await check('S3.7 Echo/relay convergence: re-applying the same remote payload is a no-op (kills broadcast loops)', () => {
  const mergeFn = merge();
  const local = { services: [ent('services', 0, 1000, 'local')], salonInfo: { name: 'A' }, invoiceSeq: 2 };
  const remote = { services: [ent('services', 0, 3000, 'remote'), ent('services', 9, 2500)], salonInfo: { name: 'B' }, invoiceSeq: 8 };
  const once = mergeFn(local, remote);
  const twice = mergeFn(once, remote);
  assert.equal(JSON.stringify(twice), JSON.stringify(once), 'merge must be idempotent against repeated delivery');
  const stale = mergeFn(once, local);
  const allIds = new Set([...local.services, ...remote.services].map((e) => e.id));
  for (const id of allIds) assert.ok(byId(stale.services, id), `stale re-delivery must never lose entity ${id}`);
});

await check(`S3.8 Property: ${SCENARIOS} randomized two-tab edit scenarios — no entity ever lost, LWW by edit stamp holds`, () => {
  const mergeFn = merge();
  const rng = mulberry32(1337);
  for (let n = 0; n < SCENARIOS; n++) {
    const keys = ENTITY_KEYS.filter(() => rng() < 0.6);
    if (keys.length === 0) keys.push('services');
    const local = { invoiceSeq: 1 + Math.floor(rng() * 50), salonInfo: { name: `salon-${n}` } };
    const remote = { invoiceSeq: 1 + Math.floor(rng() * 50), salonInfo: { name: `salon-${n}`, currency: rng() < 0.5 ? '₹' : '$' } };
    const expect = {};
    for (const key of keys) {
      const baseCount = 1 + Math.floor(rng() * 4);
      const base = Array.from({ length: baseCount }, (_, i) => ent(key, i, 1000 + Math.floor(rng() * 100)));
      const localArr = base.map((e) => ({ ...e }));
      const remoteArr = base.map((e) => ({ ...e }));
      const contested = new Set();
      for (let i = 0; i < baseCount; i++) {
        const roll = rng();
        if (roll < 0.25) { // local-only edit
          localArr[i] = { ...localArr[i], updatedAt: new Date(2000 + Math.floor(rng() * 100)).toISOString(), marker: 'L' };
        } else if (roll < 0.5) { // remote-only edit
          remoteArr[i] = { ...remoteArr[i], updatedAt: new Date(2000 + Math.floor(rng() * 100)).toISOString(), marker: 'R' };
        } else if (roll < 0.75) { // contested: both edit, random stamps
          contested.add(i);
          localArr[i] = { ...localArr[i], updatedAt: new Date(2000 + Math.floor(rng() * 100)).toISOString(), marker: 'L' };
          remoteArr[i] = { ...remoteArr[i], updatedAt: new Date(2000 + Math.floor(rng() * 100)).toISOString(), marker: 'R' };
        }
      }
      const lNew = Array.from({ length: Math.floor(rng() * 3) }, (_, j) => ent(key, 100 + j, 2100 + j, 'L-new'));
      const rNew = Array.from({ length: Math.floor(rng() * 3) }, (_, j) => ent(key, 200 + j, 2200 + j, 'R-new'));
      local[key] = [...localArr, ...lNew];
      remote[key] = [...remoteArr, ...rNew];
      expect[key] = { contested };
    }
    const localSnapshot = JSON.stringify(local);
    const remoteSnapshot = JSON.stringify(remote);
    const merged = mergeFn(local, remote);
    assert.equal(JSON.stringify(local), localSnapshot, `scenario ${n}: local input mutated`);
    assert.equal(JSON.stringify(remote), remoteSnapshot, `scenario ${n}: remote input mutated`);
    assert.equal(merged.invoiceSeq, Math.max(local.invoiceSeq, remote.invoiceSeq), `scenario ${n}: invoiceSeq must be max`);
    for (const key of keys) {
      const seenIds = new Set(merged[key].filter(Boolean).map((e) => e.id));
      for (const e of [...local[key], ...remote[key]]) {
        assert.ok(seenIds.has(e.id), `scenario ${n}/${key}: entity ${e.id} LOST in merge`);
      }
      for (const i of expect[key].contested) {
        const id = `${key}-${i}`;
        const l = byId(local[key], id);
        const r = byId(remote[key], id);
        // Documented tie rule (S3.3): equal stamps → incoming/remote version wins.
        const winner = new Date(r.updatedAt).getTime() >= new Date(l.updatedAt).getTime() ? r : l;
        assert.deepEqual(byId(merged[key], id), winner, `scenario ${n}/${key}: contested ${id} must resolve to the newest stamp`);
      }
    }
    assert.equal(JSON.stringify(mergeFn(merged, remote)), JSON.stringify(merged), `scenario ${n}: merge must be idempotent`);
  }
});

// ── Suite S4: production wiring of the two-tab listener (T-102) ───────────────
console.log('\n── Sync Suite S4: two-tab listener wiring in App (T-102) ──');

await check('S4.1 Seam exports mergeRemoteSalonData + STORAGE_KEY (UI code must not import sync internals directly)', () => {
  assert.equal(typeof dataAccess.mergeRemoteSalonData, 'function', 'dataAccess.mergeRemoteSalonData must be exported');
  assert.equal(dataAccess.STORAGE_KEY, 'salonprice_pro_data_v1', 'dataAccess.STORAGE_KEY must pin the primary local key');
});

await check('S4.2 App.jsx LISTENS on BroadcastChannel(SYNC_CHANNEL) with an own-tab echo guard', () => {
  const appSrc = readProject('src/App.jsx');
  assert.ok(appSrc.includes('new BroadcastChannel(SYNC_CHANNEL)'), 'must subscribe to the pinned channel');
  assert.ok(/onmessage\s*=/.test(appSrc), 'must attach an onmessage listener (the audit defect was: posts but never listens)');
  assert.ok(/tabId === TAB_ID/.test(appSrc), 'must ignore messages whose tabId is our own (echo guard)');
  assert.ok(/'salon-changed'/.test(appSrc), 'must filter to salon-changed messages');
});

await check('S4.3 App.jsx has the storage-event fallback for browsers without BroadcastChannel', () => {
  const appSrc = readProject('src/App.jsx');
  assert.ok(/addEventListener\('storage'/.test(appSrc), 'must add a storage event listener');
  assert.ok(/event\?\.key !== STORAGE_KEY/.test(appSrc), 'must filter events to the primary salon data key');
  assert.ok(appSrc.includes('jsonParseSecure'), 'foreign-tab blobs must go through the secure parse boundary');
  assert.ok(!appSrc.includes("'salonprice_pro_data_v1'"), 'App must use the STORAGE_KEY export, not a hardcoded literal');
});

await check('S4.4 Merge → setState path and teardown exist; local saves are re-broadcast debounced', () => {
  const appSrc = readProject('src/App.jsx');
  assert.ok(appSrc.includes('mergeRemoteSalonData('), 'incoming payloads must flow through the merge function');
  assert.ok(/removeEventListener\('storage'/.test(appSrc), 'storage listener must be torn down on unmount');
  assert.ok(/channel\.close\(\)/.test(appSrc), 'BroadcastChannel must be closed on unmount');
  assert.ok(/lastReceivedSyncStrRef/.test(appSrc) && /broadcastTimerRef/.test(appSrc), 'debounced broadcast + received-payload echo guard must exist');
});

// ── Suite S5: 3-Way Login Hydration (T-103), Outbox Drain (T-402), Whitelist (T-404) ──
console.log('\n── Sync Suite S5: Login Hydration, Outbox Drain & Schema Hardening ──');

await check('S5.1 resolveHydration protects offline local edits from silent cloud overwrite (T-103)', () => {
  const { resolveHydration, stableSalonFingerprint } = dataAccess;
  const baseData = { services: [{ id: 's1', currentMenuPrice: 500 }], sales: [] };
  const baseFp = stableSalonFingerprint(baseData);
  const editedLocal = { services: [{ id: 's1', currentMenuPrice: 650 }], sales: [{ id: 'b1', total: 650 }] };
  const editedCloud = { services: [{ id: 's1', currentMenuPrice: 700 }], sales: [] };

  assert.equal(resolveHydration({ localData: editedLocal, cloudRecord: null }).action, 'push-local');
  assert.equal(resolveHydration({ localData: baseData, cloudRecord: { salonData: baseData, updatedAt: '2026-01-01T00:00:00Z' } }).action, 'in-sync');
  assert.equal(
    resolveHydration({
      localData: baseData,
      defaultData: baseData,
      lastSync: null,
      cloudRecord: { salonData: editedCloud, updatedAt: '2026-02-01T00:00:00Z' },
    }).action,
    'accept-cloud'
  );
  assert.equal(
    resolveHydration({
      localData: editedLocal,
      lastSync: { fingerprint: baseFp, updatedAt: '2026-01-01T00:00:00Z' },
      cloudRecord: { salonData: baseData, updatedAt: '2026-01-01T00:00:00Z' },
    }).action,
    'push-local'
  );
  assert.equal(
    resolveHydration({
      localData: baseData,
      lastSync: { fingerprint: baseFp, updatedAt: '2026-01-01T00:00:00Z' },
      cloudRecord: { salonData: editedCloud, updatedAt: '2026-02-01T00:00:00Z' },
    }).action,
    'accept-cloud'
  );
  assert.equal(
    resolveHydration({
      localData: editedLocal,
      lastSync: { fingerprint: baseFp, updatedAt: '2026-01-01T00:00:00Z' },
      cloudRecord: { salonData: editedCloud, updatedAt: '2026-02-01T00:00:00Z' },
    }).action,
    'conflict'
  );
  assert.equal(
    resolveHydration({
      localData: editedLocal,
      lastSync: null,
      cloudRecord: { salonData: editedCloud, updatedAt: '2026-02-01T00:00:00Z' },
    }).action,
    'conflict'
  );
});

await check('S5.2 drainOutbox flushes due operations and dead-letters after OUTBOX_MAX_RETRIES (T-402)', async () => {
  const { enqueueOp, drainOutbox, loadOutbox, OUTBOX_MAX_RETRIES } = dataAccess;
  const mem = new Map();
  const fakeStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  enqueueOp(fakeStorage, { opId: 'op-1', table: 'user_sales', row: { billNo: 'INV-1', total: 500 }, userId: 'u1' });
  enqueueOp(fakeStorage, { opId: 'op-1', table: 'user_sales', row: { billNo: 'INV-1', total: 500 }, userId: 'u1' });
  assert.equal(loadOutbox(fakeStorage).length, 1, 'duplicate opId should dedupe');

  // Fail repeatedly past backoff windows until dead-lettered
  let clock = 100000;
  for (let i = 0; i < OUTBOX_MAX_RETRIES; i++) {
    await drainOutbox(fakeStorage, async () => { throw new Error('offline'); }, { now: clock });
    clock += 60000;
  }
  const afterFail = loadOutbox(fakeStorage);
  assert.equal(afterFail.length, 1);
  assert.equal(afterFail[0].deadLetter, true);
  assert.equal(afterFail[0].retries, OUTBOX_MAX_RETRIES);

  // New op flushes cleanly while dead-letter stays parked
  enqueueOp(fakeStorage, { opId: 'op-2', table: 'user_clients', row: { name: 'Asha' }, userId: 'u1' });
  const sentIds = [];
  const res = await drainOutbox(fakeStorage, async (op) => { sentIds.push(op.opId); }, { now: clock });
  assert.equal(res.sent, 1);
  assert.deepEqual(sentIds, ['op-2']);
});

await check('S5.3 buildHotInsertRecord whitelists SQL schema columns across all 6 HOT tables (T-404)', () => {
  const { buildHotInsertRecord, HOT_TABLE_NAMES } = dataAccess;
  const dirtyRow = {
    id: 'bad-id-override',
    user_id: 'attacker-id',
    created_at: '1999-01-01',
    updated_at: '1999-01-01',
    billNo: 'INV-0099',
    items: [{ name: 'Hair Cut', price: 500 }],
    total: 500,
    clientName: 'Riya',
    evilExtraCol: 'drop',
  };
  for (const tbl of HOT_TABLE_NAMES) {
    const rec = buildHotInsertRecord(tbl, dirtyRow, 'real-user-123');
    assert.equal(rec.user_id, 'real-user-123');
    assert.equal(rec.id, undefined, `${tbl} must never allow row.id override`);
    assert.equal(rec.created_at, undefined, `${tbl} must never allow row.created_at override`);
    assert.equal(rec.updated_at, undefined, `${tbl} must never allow row.updated_at override`);
    assert.equal(rec.clientName, undefined, `${tbl} must keep domain keys inside payload`);
    assert.equal(rec.evilExtraCol, undefined, `${tbl} must strip arbitrary columns`);
    assert.deepEqual(rec.payload, dirtyRow);
  }
});

// ── Suite S6: Phase 1 Closeout Property & Trust Verification (T-103/104/106/402/403) ──
console.log('\n── Sync Suite S6: Phase 1 Trust & Outbox Property Verification ──');

await check('S6.1 Property: 120 randomized 3-way login hydration scenarios protect offline local edits (T-103)', () => {
  const { resolveHydration, stableSalonFingerprint } = dataAccess;
  const rng = mulberry32(2026);
  const makeSalon = (price, bills) => ({
    salonInfo: { name: 'Shiv Unisex' },
    services: [{ id: 's1', name: 'Hair Cut', currentMenuPrice: price }],
    sales: Array.from({ length: bills }, (_, i) => ({ id: `b-${i}`, total: price })),
  });
  const base = makeSalon(500, 0);
  for (let i = 0; i < 120; i++) {
    const mode = i % 6;
    const baseT = 1700000000000 + i * 60000;
    const baseIso = new Date(baseT).toISOString();
    const newerIso = new Date(baseT + 120000).toISOString();
    if (mode === 0) {
      // Fresh local install + existing cloud -> accept cloud
      const cloud = makeSalon(550 + i, 2);
      const res = resolveHydration({
        localData: base,
        defaultData: base,
        lastSync: null,
        cloudRecord: { salonData: cloud, updatedAt: newerIso },
      });
      assert.equal(res.action, 'accept-cloud', `scenario ${i} fresh local must accept cloud`);
    } else if (mode === 1) {
      // Identical content -> in-sync
      const same = makeSalon(500 + (i % 5), i % 3);
      const res = resolveHydration({
        localData: same,
        defaultData: base,
        lastSync: { fingerprint: stableSalonFingerprint(same), updatedAt: baseIso },
        cloudRecord: { salonData: same, updatedAt: baseIso },
      });
      assert.equal(res.action, 'in-sync', `scenario ${i} identical content must be in-sync`);
    } else if (mode === 2) {
      // Local edited offline while cloud untouched -> push-local (never overwrite!)
      const anchor = makeSalon(500, 1);
      const localEdited = makeSalon(500 + i, 3);
      const res = resolveHydration({
        localData: localEdited,
        defaultData: base,
        lastSync: { fingerprint: stableSalonFingerprint(anchor), updatedAt: baseIso },
        cloudRecord: { salonData: anchor, updatedAt: baseIso },
      });
      assert.equal(res.action, 'push-local', `scenario ${i} local-only edit must push-local`);
    } else if (mode === 3) {
      // Cloud edited elsewhere while local untouched -> accept-cloud
      const anchor = makeSalon(500, 1);
      const cloudEdited = makeSalon(600 + i, 4);
      const res = resolveHydration({
        localData: anchor,
        defaultData: base,
        lastSync: { fingerprint: stableSalonFingerprint(anchor), updatedAt: baseIso },
        cloudRecord: { salonData: cloudEdited, updatedAt: newerIso },
      });
      assert.equal(res.action, 'accept-cloud', `scenario ${i} cloud-only edit must accept-cloud`);
    } else if (mode === 4) {
      // Both sides edited -> conflict (never silent overwrite!)
      const anchor = makeSalon(500, 1);
      const localEdited = makeSalon(510 + i, 2);
      const cloudEdited = makeSalon(700 + i, 3);
      const res = resolveHydration({
        localData: localEdited,
        defaultData: base,
        lastSync: { fingerprint: stableSalonFingerprint(anchor), updatedAt: baseIso },
        cloudRecord: { salonData: cloudEdited, updatedAt: newerIso },
      });
      assert.equal(res.action, 'conflict', `scenario ${i} dual divergence must raise conflict`);
    } else {
      // Unanchored first login with custom local work + different cloud -> conflict
      const localCustom = makeSalon(520 + (Math.floor(rng() * 100)), 2);
      const cloudOther = makeSalon(820 + (Math.floor(rng() * 100)), 5);
      const res = resolveHydration({
        localData: localCustom,
        defaultData: base,
        lastSync: null,
        cloudRecord: { salonData: cloudOther, updatedAt: newerIso },
      });
      assert.equal(res.action, 'conflict', `scenario ${i} unanchored divergence must raise conflict`);
    }
  }
});

await check('S6.2 Client clock skew (+/-24h) never corrupts login hydration order (T-403)', () => {
  const { resolveHydration, stableSalonFingerprint } = dataAccess;
  const anchor = { services: [{ id: 's1', currentMenuPrice: 500 }], sales: [] };
  const anchorFp = stableSalonFingerprint(anchor);
  const localSkewed = {
    services: [{ id: 's1', currentMenuPrice: 560 }],
    sales: [{ id: 'b1', total: 560 }],
    // Skewed client timestamp 24h behind or ahead should not trick hydration
    updatedAt: '2020-01-01T00:00:00.000Z',
  };
  const cloudOlderByServer = {
    salonData: anchor,
    updatedAt: '2026-11-26T10:00:00.000Z',
  };
  const keepLocal = resolveHydration({
    localData: localSkewed,
    lastSync: { fingerprint: anchorFp, updatedAt: '2026-11-26T10:00:00.000Z' },
    cloudRecord: cloudOlderByServer,
  });
  assert.equal(keepLocal.action, 'push-local', 'skewed 2020 client stamp must not allow older cloud copy to overwrite local work');

  const cloudNewerByServer = {
    salonData: { services: [{ id: 's1', currentMenuPrice: 620 }], sales: [] },
    updatedAt: '2026-11-26T12:00:00.000Z',
  };
  const conflict = resolveHydration({
    localData: { ...localSkewed, updatedAt: '2099-01-01T00:00:00.000Z' },
    lastSync: { fingerprint: anchorFp, updatedAt: '2026-11-26T10:00:00.000Z' },
    cloudRecord: cloudNewerByServer,
  });
  assert.equal(conflict.action, 'conflict', 'future-skewed client clock must still detect dual edit conflict');
});

await check('S6.3 Property: 120-op offline storm drains with dedupe, backoff, dead-letter & summary helpers (T-402)', async () => {
  const {
    enqueueOp,
    drainOutbox,
    loadOutbox,
    getOutboxSummary,
    clearDeadLetterOps,
    clearPendingWholeBlobOps,
    retryDeadLetterOps,
    OUTBOX_MAX_RETRIES,
  } = dataAccess;
  const mem = new Map();
  const fakeStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  // Enqueue 120 ops (60 unique + 60 duplicates) + 1 coalesced whole-blob op
  for (let i = 0; i < 60; i++) {
    enqueueOp(fakeStorage, { opId: `storm-${i}`, table: 'user_sales', row: { id: `b-${i}` }, userId: 'u1' });
    enqueueOp(fakeStorage, { opId: `storm-${i}`, table: 'user_sales', row: { id: `b-${i}` }, userId: 'u1' });
  }
  enqueueOp(fakeStorage, { opId: 'whole-blob-u1', table: 'user_salons', row: { updatedAt: 't1' }, userId: 'u1' });
  enqueueOp(fakeStorage, { opId: 'whole-blob-u1', table: 'user_salons', row: { updatedAt: 't2' }, userId: 'u1' });
  assert.equal(loadOutbox(fakeStorage).length, 61, 'duplicate opIds must dedupe');

  clearPendingWholeBlobOps(fakeStorage);
  assert.equal(loadOutbox(fakeStorage).length, 60, 'whole-blob marker cleared after fresh cloud save');

  // Inject permanent error on storm-0 only; let the remaining 59 drain cleanly
  let clock = 500000;
  const delivered = [];
  for (let round = 0; round < OUTBOX_MAX_RETRIES + 1; round++) {
    await drainOutbox(
      fakeStorage,
      async (op) => {
        if (op.opId === 'storm-0') throw new Error('permanent schema error');
        delivered.push(op.opId);
      },
      { now: clock, stopOnError: false }
    );
    clock += 60000;
  }
  assert.equal(new Set(delivered).size, 59, 'all 59 healthy storm ops delivered exactly once');
  assert.equal(delivered.length, 59, 'idempotent: delivered ops never re-send');

  const summary = getOutboxSummary(fakeStorage);
  assert.equal(summary.deadLetter, 1, 'storm-0 parked in dead-letter after OUTBOX_MAX_RETRIES');
  assert.equal(summary.pending, 0);

  retryDeadLetterOps(fakeStorage);
  assert.equal(getOutboxSummary(fakeStorage).pending, 1, 'retryDeadLetterOps re-arms dead-letter op');
  await drainOutbox(fakeStorage, async () => { throw new Error('still bad'); }, { now: clock });
  // Exhaust again & clear via clearDeadLetterOps
  for (let r = 0; r < OUTBOX_MAX_RETRIES; r++) {
    clock += 60000;
    await drainOutbox(fakeStorage, async () => { throw new Error('still bad'); }, { now: clock });
  }
  assert.equal(getOutboxSummary(fakeStorage).deadLetter, 1);
  assert.equal(clearDeadLetterOps(fakeStorage), 0);
  assert.equal(loadOutbox(fakeStorage).length, 0);
});

await check('S6.4 Quarantine snapshot unwraps envelopes, backs up current state on restore, and flags corrupt copies (T-104)', () => {
  const { readLastGoodSnapshot, saveLastGoodSnapshot, restoreLastGoodSnapshot, LAST_GOOD_KEY, mergeWithDefaultSalonData } = dataAccess;
  const mem = new Map();
  const fakeStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  assert.equal(readLastGoodSnapshot(fakeStorage).status, 'empty');

  const oldWork = { services: [{ id: 's1', name: 'Old Cut', currentMenuPrice: 400 }], sales: [{ id: 'inv-1', total: 400 }] };
  const liveWork = { services: [{ id: 's1', name: 'Live Cut', currentMenuPrice: 600 }], sales: [] };
  saveLastGoodSnapshot(fakeStorage, oldWork, { quarantinedAt: '2026-11-26T10:00:00Z' });

  const readOk = readLastGoodSnapshot(fakeStorage);
  assert.equal(readOk.status, 'ok');
  assert.equal(readOk.salonData.services.length, 1);
  assert.equal(readOk.salonData.sales.length, 1);
  assert.equal(readOk.quarantinedAt, '2026-11-26T10:00:00Z');

  const restored = restoreLastGoodSnapshot(fakeStorage, liveWork, mergeWithDefaultSalonData);
  assert.equal(restored.salonData.services[0].name, 'Old Cut');
  // Current live work must now sit in LAST_GOOD_KEY so restore is reversible
  const swapped = readLastGoodSnapshot(fakeStorage);
  assert.equal(swapped.status, 'ok');
  assert.equal(swapped.salonData.services[0].name, 'Live Cut');

  // Corrupt quarantine payload must surface named error without mutating anything
  fakeStorage.setItem(LAST_GOOD_KEY, '{not-valid-json');
  const corrupt = readLastGoodSnapshot(fakeStorage);
  assert.equal(corrupt.status, 'corrupt');
  assert.equal(corrupt.error, 'QUARANTINE_CORRUPT');
  assert.throws(() => restoreLastGoodSnapshot(fakeStorage, liveWork, mergeWithDefaultSalonData), /corrupted/i);
});

await check('S6.5 Pre-import undo snapshot round-trips safely and rejects corrupt payloads (T-106)', () => {
  const { writeImportUndoSnapshot, restoreImportUndoSnapshot, IMPORT_UNDO_KEY, mergeWithDefaultSalonData } = dataAccess;
  const mem = new Map();
  const fakeStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };

  const preImport = { services: [{ id: 's-keep', name: 'Pre-Import Cut', currentMenuPrice: 550 }], sales: [{ id: 'b-keep', total: 550 }] };
  assert.equal(writeImportUndoSnapshot(fakeStorage, preImport), true);
  const restored = restoreImportUndoSnapshot(fakeStorage, mergeWithDefaultSalonData);
  assert.equal(restored.salonData.services[0].name, 'Pre-Import Cut');
  assert.equal(restored.salonData.sales.length, 1);

  fakeStorage.setItem(IMPORT_UNDO_KEY, '[]');
  assert.throws(() => restoreImportUndoSnapshot(fakeStorage, mergeWithDefaultSalonData), /corrupted/i);
});

// ── Verdict ───────────────────────────────────────────────────────────────────
console.log(`\n🛡️ SYNC VERDICT: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error('❌ SYNC SUITES FAILED — sequencing/merge contracts violated, see failures above.');
  process.exit(1);
}
console.log('🎉 ALL SYNC SUITES PASSED — newest save always wins at the cloud.');
