# T-604 · Hybrid bill numbering: server atomic INV-NNNN + offline OFF-xxxx reconciliation

> PRIORITY: P1 · EPIC: Phase 2 E1 (tenancy & billing integrity) · DEPENDS: T-602, T-603 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 1 ("Server-allocated bill numbers"); ADR-0011 (3A hybrid bill numbering)

## Why (plain language — the salon owner's stake)
When two receptionists or stylists bill customers at the same time — or while WiFi is down — local bill counters (`INV-0001`) collide and break GST sequential invoice compliance. With hybrid numbering, online devices get an instant official `INV-0042` from the server, while offline devices never stop working (they issue `OFF-xxxx` and upgrade cleanly to `INV-NNNN` once back online).

## What exists today (anchors — VERIFY EACH before editing)
- `src/utils/opsExtended.js:125` — `nextBillNo(seq)` formats `INV-0001`.
- `src/App.jsx:1000-1009` — `invoiceSeqRef` increments locally and stamps `billNo` synchronously inside `handleCreateSale`.
- `src/utils/phase2Sync.js` — `enqueueOp`, `drainOutbox`, `OUTBOX_KEY`.
- `supabase/phase2-tenancy.sql` — `allocate_salon_bill_no(p_salon_id, p_client_bill_id)` idempotent RPC.

## Rules you must NOT break
- P0 offline billing MUST continue working instantaneously with zero network blocking (`ADR-0001`).
- Never assign duplicate `INV-NNNN` across replayed outbox retries (keyed idempotently by `sale.id` / `client_bill_id`).
- Keep solo offline-only salons (not signed into a team salon) using `INV-NNNN` seamlessly without forced `OFF-` tags.
- Persistence/RPC calls only inside `supabaseStorage.js` / `dataAccess.js` seam (`rule 01`).

## Recipe (follow in order; do not improvise)
1. Write failing-first tests in `src/utils/test-sync.js`:
   - Multi-device concurrent offline bills generate distinct provisional tags (`formatOfflineBillNo(deviceTag, localSeq)` → `OFF-XXXX-0001`).
   - Mock server reconciler upgrades provisional `OFF-...` bills idempotently via `client_bill_id`, preserving original `provisionalBillNo` for receipt lookup/audit.
   - Replaying the same bill allocation request twice returns the identical `INV-NNNN` without advancing `bill_seq`.
2. Add `getOrCreateDeviceTag`, `formatOfflineBillNo`, and pure `reconcileAllocatedBillNo(sales, clientBillId, billNo, seqNum)` helpers exported via `src/services/dataAccess.js`.
3. Add `allocateSalonBillNo(salonId, clientBillId)` in `src/utils/supabaseStorage.js` calling `supabase.rpc('allocate_salon_bill_no', ...)` with timeout/offline fallback that queues an outbox upgrade job cleanly.
4. Wire `App.jsx` `handleCreateSale` + `flushOutbox` so signed-in multi-user salons mint provisional `OFF-` offline or fetch/reconcile authoritative `INV-` when online, while solo local mode keeps local `nextBillNo`.

### Decision default
Default: offline bills show `"Pending Tax Invoice No. (Provisional: OFF-…)"` on receipt text until reconciled online; single-user offline-only salons keep `INV-NNNN` unchanged.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first tests in `test-sync.js` → failing → passing (concurrent offline + idempotent reconcile).
2. `npm test` → exit 0. 3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Offline `handleCreateSale` blocks on `await` before showing receipt → STOP (violates P0 offline-first).
- Anchors mismatch or 2 genuine failed attempts → `BLOCKED`.

## Finish line (rule 04 §3)
- Commit `feat(billing): hybrid server INV-NNNN and offline provisional reconciliation [T-604]` → board DONE → MEMORY entry.
