// Validate the browser's public key before Vite can include it in an asset.
// Legacy anon tokens are checked for type only. Supabase authenticates them.
function publicKey(key) {
  if (/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key)) return true;
  if (!/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) return false;
  try {
    const payload = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).role === 'anon';
  } catch { return false; }
}

export function readSupabaseConfiguration(settings) {
  const url = settings?.VITE_SUPABASE_URL?.trim();
  const key = settings?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !key || /[\s\\?#@]/.test(url)) return null;
  try {
    const endpoint = new URL(url);
    if (endpoint.pathname !== '/' || endpoint.username || endpoint.password) return null;
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(endpoint.hostname);
    const hosted = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) && !url.includes('your-project');
    if (!hosted && !(local && /^https?:$/.test(endpoint.protocol))) return null;
    if (!publicKey(key) && !(local && key === 'local-invoice-fixture')) return null;
    return { url: endpoint.origin, key };
  } catch { return null; }
}

// The original production deployment has no explicit Supabase settings.
// Retain its public browser settings only on the canonical HTTPS origin.
// Local builds, forks and previews must never inherit a live session.
export function configurationForOrigin(settings, origin) {
  if (!settings?.VITE_SUPABASE_URL && !settings?.VITE_SUPABASE_ANON_KEY &&
      origin === 'https://salon-studio-pro.vercel.app') {
    return readSupabaseConfiguration({
      VITE_SUPABASE_URL: 'https://dqmawlztbooqdcxosndl.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'sb_publishable_8XjMHoLY6HamjS99X493Cw_9g39hhAI',
    });
  }
  return readSupabaseConfiguration(settings);
}

export function validateCloudBuild(env) {
  // Vercel injects deployment and Git metadata into Vite's resolved env.
  // Strip it before Vite builds import.meta.env. The app needs none of it.
  for (const name of Object.keys(env)) {
    if (name.startsWith('VITE_VERCEL_')) delete env[name];
  }
  // Vite exposes every VITE_ setting to the browser, including in development.
  const allowed = new Set(['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']);
  for (const [name, value] of Object.entries(env)) {
    if (name.startsWith('VITE_') && value && !allowed.has(name)) {
      throw new Error('Unexpected public environment variable. Only the two documented Supabase settings are supported.');
    }
  }
  if (!env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_ANON_KEY) return;
  if (!readSupabaseConfiguration(env)) {
    throw new Error('Invalid browser cloud configuration. Supply the Supabase project URL and a public key, or omit both for a device-only build.');
  }
}
