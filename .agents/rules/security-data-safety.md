# Security + Data Safety (Mandatory)

1. Never commit secrets. Anon in env only. No DEFAULT hardcodes in prod.
CI fails on service_role|SERVICE_ROLE|sb_secret_ in tracked files.
2. Always RLS USING + WITH CHECK. 4 policies scoped auth.uid()=user_id.
Index user_id. DB trigger pins NEW.user_id:=auth.uid().
3. Sanitize render AND export. escapeHtml for HTML/print, sanitizeCsvCell via toCSV for headers+rows, strip filename traversal. Zero dangerouslySetInnerHTML.
4. Cap arrays/depth/nodes/strings. MAX_ARRAY_LENGTHS + 20MB + maxDepth 20 + MAX_NODES 50k. Reject named error, never crash/partial.
5. Debounce + dedupe + queue. Local 300ms cloud 2000ms dirty-check. No upsert in render. updated_at conflict prompt. Offline backoff + outbox. Skip >1MB with warn. Estimate localStorage pre-write.
6. Confirm destructive reset after backup. Auto-export first + type RESET + 7-day undo snapshot. Bill-archive deletes only after CSV ok. Quota -> storageFull banner + archive nudge. signOut scrubs session.
