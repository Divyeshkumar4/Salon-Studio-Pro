import { createClient } from '@supabase/supabase-js';

// Project Supabase credentials with safe public defaults for Vercel builds without manual env variables
const DEFAULT_SUPABASE_URL = 'https://dqmawlztbooqdcxosndl.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_8XjMHoLY6HamjS99X493Cw_9g39hhAI';

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' && process.env ? process.env : {});
const rawUrl = (env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL);
const rawKey = (env.VITE_SUPABASE_ANON_KEY?.trim() || DEFAULT_SUPABASE_ANON_KEY);

function isValidHttpUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(
  rawUrl &&
  rawKey &&
  isValidHttpUrl(rawUrl) &&
  !rawUrl.includes('your-project-id') &&
  rawKey !== 'your-supabase-anon-key-here'
);

function initializeSupabaseClient() {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    });
  } catch (err) {
    console.warn('Supabase client initialization bypassed:', err?.message || err);
    return null;
  }
}

export const supabase = initializeSupabaseClient();
