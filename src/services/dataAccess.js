/**
 * Data-Access Seam (ADR-0006) — the ONLY sanctioned import surface for
 * persistence in UI code. See docs/ARCHITECTURE.md §3 and
 * .agents/rules/01-architecture-scale.md rule 1.
 *
 * Today this deliberately re-exports the current implementations (zero behavior
 * change). Future substrate work — tenancy (Phase 1), delta sync (Phase 3),
 * quotas, API client, caching — lands INSIDE this module so feature code never
 * changes when the backend evolves.
 *
 * New UI code must import persistence from HERE, never from
 * utils/storage.js / utils/supabaseStorage.js / utils/phase2Sync.js directly.
 * The guard suite (src/utils/test-guards.js) asserts this API stays complete.
 */

// ── Local persistence (primary copy, offline-first) ──────────────────────────
export {
  loadSalonData,
  recoverDeviceData,
  downloadDeviceCopy,
  saveSalonData,
  mergeWithDefaultSalonData,
  deepCloneSalonValue,
  exportToJsonFile,
  parseBackupFile,
  SALON_DATA_SCHEMA_VERSION,
  STORAGE_KEY,
  MAX_ARRAY_LENGTHS,
  MAX_STOCK_QTY,
  clampStockQty,
  sanitizeAndCapSalonData,
} from '../utils/storage.js';

// ── Cloud replica (Supabase) ─────────────────────────────────────────────────
export {
  SUPABASE_TABLE_SETUP_SQL,
  allocateSalonBillNo,
  billingSalonFor,
  loadCloudSalonData,
  saveCloudSalonData,
  estimateCloudPayloadBytes,
  CLOUD_PAYLOAD_MAX_BYTES,
  HOT_TABLE_NAMES,
  insertHotRow,
  fetchHotPage,
  splitConfigFromHot,
  buildHotInsertRecord,
  getLastCloudWriteUpdatedAt,
} from '../utils/supabaseStorage.js';

// ── Sync engine (outbox, conflicts, quarantine, pagination) ──────────────────
export {
  OUTBOX_KEY,
  LAST_GOOD_KEY,
  IMPORT_UNDO_KEY,
  LAST_CLOUD_SYNC_KEY,
  SYNC_CHANNEL,
  OUTBOX_MAX_RETRIES,
  OUTBOX_BACKOFF_MS,
  TOMBSTONE_RETENTION_DAYS,
  TOMBSTONE_RETENTION_MS,
  isPhase2HotTablesOn,
  loadOutbox,
  persistOutbox,
  enqueueOp,
  drainOutbox,
  getOutboxSummary,
  clearDeadLetterOps,
  clearPendingWholeBlobOps,
  retryDeadLetterOps,
  backoffForAttempt,
  isCloudNewer,
  unionById,
  recordTombstone,
  pruneTombstones,
  mergeTombstones,
  mergeConfigObjects,
  createCloudSaveSequencer,
  mergeRemoteSalonData,
  stampLocalSalonChanges,
  paginate,
  archiveCandidates,
  loadLastCloudSync,
  saveLastCloudSync,
  clearLastCloudSync,
  stableSalonFingerprint,
  resolveHydration,
  readLastGoodSnapshot,
  saveLastGoodSnapshot,
  restoreLastGoodSnapshot,
  writeImportUndoSnapshot,
  readImportUndoSnapshot,
  restoreImportUndoSnapshot,
} from '../utils/phase2Sync.js';

// ── Parse-boundary safety helpers (every untrusted JSON entry point) ─────────
export { jsonParseSecure, sanitizeObjectTree } from '../utils/security.js';
export { partitionSalonPayloadForTeam, recombineOwnerSalonData } from '../utils/roleSplit.js';
export {
  createInvoiceRegister, formatOfflineBillNo, getOrCreateDeviceTag, isProvisionalBill, reconcileAllocatedBillNo,
} from '../utils/invoiceNumbers.js';
