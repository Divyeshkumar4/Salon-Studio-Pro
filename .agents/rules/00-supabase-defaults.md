# 00 Supabase Defaults (Vibe-Coder Safe, Mandatory Pre-Read)

## 1. Mental model
- Supabase = Postgres + Auth + RLS. Frontend uses ONLY anon publishable key.
- NEVER service_role or sb_secret_* in src, env.example, or git.
- Anon key is public (ships in bundle). Safety comes from RLS, not secrecy.
- Offline-first: localStorage salonprice_pro_data_v1 (300ms) is truth offline.
- Cloud user_salons (2000ms + dirty-check) is backup. Never block UI on network.

## 2. Env (Vercel -> Settings -> Environment Variables)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
- supabaseClient.js must fail-closed to local-only when env missing.
- Keep isValidHttpUrl + placeholder guards. No hardcoded fallbacks in prod.
- CSP must allow connect https://*.supabase.co wss://*.supabase.co.

## 3. Auth (PKCE SPA)
- createClient with persistSession, autoRefreshToken, detectSessionInUrl, flowType pkce.
- Before saveCloud: getSession, verify session.user.id === userId, else prompt login.
- On SIGNED_OUT clear lastSyncedCloudStrRef. On account-switch with empty cloud row: CONFIRM migrate local, never silently copy.
- user_mode default pro. simple is legacy deleted in App.jsx boot.
