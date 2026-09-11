import { createClient } from '@supabase/supabase-js';

// Project Supabase credentials with safe public defaults for Vercel builds without manual env variables
const DEFAULT_SUPABASE_URL = 'https://dqmawlztbooqdcxosndl.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_8XjMHoLY6HamjS99X493Cw_9g39hhAI';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL);
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || DEFAULT_SUPABASE_ANON_KEY);

export const isSupabaseConfigured = Boolean(
  rawUrl &&
  rawKey &&
  rawUrl.startsWith('http') &&
  !rawUrl.includes('your-project-id') &&
  rawKey !== 'your-supabase-anon-key-here'
);

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;
