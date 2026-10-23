# Scale to Thousands (Growth Path)

> SUPERSEDING CONTEXT: the long-term scale plan (capacity ladder T1–T5, delta
> sync, cells) now lives in [docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md) —
> this file keeps the tactical split triggers and HOT-table mechanics (ADR-0004).
> Phase names below are sync-tier names, not ROADMAP phases.

Phase 0 now (single jsonb): 300ms local, 2000ms cloud, dirty-check, 800KB preflight, trim logs, outbox, BroadcastChannel, last_good quarantine.
Trigger to split: sales>2000 or payload>800KB or bill-archive slow.

Phase 1 split HOT tables (OPT-IN, additive, OFF by default): see supabase/phase2-hot-tables.sql + src/utils/phase2Sync.js + supabaseStorage HOT helpers.
- Tables: user_sales/user_appointments/user_clients/user_purchases/user_attendance/user_activity_log (user_id FK cascade, payload jsonb, RLS 4 policies each USING+WITH CHECK auth.uid()=user_id, index user_id+created_at desc, touch_updated_at + pin_hot_user_id triggers).
- Flag: VITE_PHASE2_HOT_TABLES=on enables; default off keeps jsonb truth (backward compatible).
- Writes: money inserts via insertHotRow immediate (no 2s debounce); on failure enqueue to salon_outbox_v1 with 1s/2s/4s/8s/16s backoff, flush on online+login+15s.
- Reads: fetchHotPage(table,userId,page,limit 50) order created_at desc; config jsonb via splitConfigFromHot (hot arrays stripped).
- Conflicts: isCloudNewer(local,cloud) -> quarantine local to salonprice_pro_last_good before hydrate; unionById merges hot rows max updated_at wins; BroadcastChannel salon-sync notifies tabs.
- Archive: archiveCandidates(sales,6mo) -> download JSON -> delete hot -> toast. Bucket salon-archives user_id/YYYY-MM.json (signed URLs).

Phase 2 archive: Storage bucket salon-archives user_id/YYYY-MM.json, delete hot after upload, signed URLs for download.

Quota math: Free 500MB DB + 1GB Storage. Single-jsonb 1000x5MB=5GB impossible. Split+archive mandatory.

Perf: memoized analytics, paginated ServicesTab (done), virtualized DailyBusiness lists, server search after split. No realtime per-row for all sales; poll paginated.
