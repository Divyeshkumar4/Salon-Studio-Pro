// A recovery link can be consumed by Supabase before React mounts. Remember only
// the account ID in this tab. Supabase keeps control of the session and tokens.
const key = 'salon_password_recovery_user';
let inMemory = null;

export function recoveryAccount() {
  try { return sessionStorage.getItem(key) || null; } catch { return inMemory; }
}

export function rememberRecovery(id) {
  inMemory = id || null;
  try {
    if (id) sessionStorage.setItem(key, id);
    else sessionStorage.removeItem(key);
  } catch { /* The current tab can still finish without browser storage. */ }
}

export function recoveryLanding() {
  return typeof window !== 'undefined' && new URL(window.location.href).searchParams.has('reset-password');
}

export function clearRecovery() {
  rememberRecovery(null);
  if (recoveryLanding()) {
    const url = new URL(window.location.href);
    url.searchParams.delete('reset-password');
    window.history.replaceState(window.history.state, '', url);
  }
}
