# 00 Supabase Defaults (Part 2: Contract + Scale)

## 4. Read/write contract
- Read via maybeSingle on user_id, then mergeWithDefaultSalonData + sanitizeObjectTree.
- If payload missing services/expenses/products/salonInfo: ABORT hydrate, stash local to salonprice_pro_last_good, require manual restore.
- Write explicit full-fidelity payload listing EVERY array (expenses staff products services sales clients appointments membershipPlans clientMemberships giftCards coupons attendance purchases packagePlans clientPackages activityLog invoiceSeq). Update storage MAX_ARRAY_LENGTHS + supabaseStorage arr() + contract test together.
- upsert onConflict user_id only. Never trust client user_id beyond currentUser.id.

## 5. Scale guards (thousands of users)
- Pre-flight Blob size < 800KB else toast Archive needed + trim activityLog/attendance.
- Debounce local 300ms, cloud 2000ms, dirty-string compare. No upsert in render.
- Offline: navigator.onLine guard + backoff + outbox salon_outbox_v1, flush on online. UX says Saved locally.
- Two-tab: BroadcastChannel salon-sync + updated_at compare; cloud-newer shows Keep mine / Load cloud / Merge. Never blind last-writer-wins.
- Single-jsonb cliff: split HOT tables (sales appointments clients activityLog purchases attendance) to Postgres with user_id index + RLS + pagination when sales>2000 or payload>800KB. Archive to Storage user_id/YYYY-MM.json. See scale-growth.md.

## 6. SQL (never weaken)
- Table user_salons(id uuid pk, user_id uuid unique FK auth.users cascade, salon_data jsonb, user_mode text default pro, updated_at/created_at timestamptz).
- Enable RLS + 4 policies select/insert/update/delete with auth.uid()=user_id, WITH CHECK on insert/update + index on user_id.
- Contract test asserts all 7 strings (enable RLS, 4 names, using, with check).

## 7. Vibe-coder DO/DONT
- DO: anon in Vercel env, keep RLS, test offline, export JSON weekly.
- DONT: paste service_role, disable RLS for 42501, commit .env.local, JSON.parse without merge + sanitize.
- On 42501 re-login + check RLS. On 401 refresh session. On 413 archive + split.
