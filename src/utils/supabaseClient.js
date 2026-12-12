import { createClient } from '@supabase/supabase-js';
import { rememberRecovery } from './passwordRecovery.js';

import { readSupabaseConfiguration } from './cloudConfig.js';
export { readSupabaseConfiguration };

const configuration = readSupabaseConfiguration({
  VITE_SUPABASE_URL: import.meta.env?.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env?.VITE_SUPABASE_ANON_KEY,
});
export const isSupabaseConfigured = Boolean(configuration);

function initializeSupabaseClient() {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(configuration.url, configuration.key, {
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
supabase?.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY' && session?.user?.id) rememberRecovery(session.user.id);
  if (event === 'SIGNED_OUT') rememberRecovery(null);
});
