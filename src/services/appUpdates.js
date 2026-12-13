// The app never waits for the network at startup. The worker reports its
// version only after the replacement files have been fully installed.
const STARTUP_WINDOW_MS = 15_000;
const FOREGROUND_CHECK_MS = 15 * 60_000;

export function watchAppUpdates(showUpdate) {
  let workers;
  try {
    workers = navigator.serviceWorker;
  } catch {
    // Some browser privacy modes block access even to the serviceWorker getter.
    return;
  }
  const pageVersion = document.querySelector('meta[name="salon-build"]')?.content;
  if (!workers || !pageVersion) return;

  const listeners = new AbortController();
  const { signal } = listeners;
  let registration;
  let checking = false;
  // A reload can never trigger another automatic reload. Keep callback URLs
  // and restored windows intact, even if the user has not touched the page.
  let untouched = performance.getEntriesByType?.('navigation')?.[0]?.type === 'navigate'
    && !location.search && !location.hash && document.visibilityState === 'visible';
  const markBusy = () => { untouched = false; };
  for (const type of ['pointerdown', 'touchstart', 'keydown', 'input', 'click', 'wheel']) {
    window.addEventListener(type, markBusy, { capture: true, passive: true, once: true, signal });
  }

  const compare = () => workers.controller?.postMessage('salon-build');
  workers.addEventListener('controllerchange', compare, { signal });
  workers.addEventListener('message', event => {
    if (event.source !== workers.controller || event.data?.type !== 'salon-build') return;
    const different = event.data.version !== pageVersion;
    if (different && untouched && performance.now() < STARTUP_WINDOW_MS &&
        document.visibilityState === 'visible' && !document.querySelector('dialog[open], [role="dialog"], [role="alert"]')) {
      markBusy();
      location.reload();
      return;
    }
    showUpdate(different);
  }, { signal });

  async function check() {
    if (checking || document.readyState !== 'complete' || signal.aborted) return;
    compare();
    if (!navigator.onLine) return;
    checking = true;
    try {
      registration ??= await workers.register('/sw.js', { updateViaCache: 'none' });
      if (!signal.aborted && registration.active && !registration.installing) await registration.update();
    } catch {
      // A failed update leaves a working offline installation available.
      if (!signal.aborted && !workers.controller) {
        window.dispatchEvent(new Event('salon-offline-unavailable'));
      }
    } finally {
      checking = false;
    }
  }
  window.addEventListener('load', check, { once: true, signal });
  window.addEventListener('online', check, { signal });
  window.addEventListener('pageshow', event => { if (event.persisted) check(); }, { signal });
  document.addEventListener('visibilitychange', () => {
    markBusy();
    if (document.visibilityState === 'visible') check();
  }, { signal });
  const timer = setInterval(() => {
    if (document.visibilityState === 'visible') check();
  }, FOREGROUND_CHECK_MS);
  check();
  return () => {
    listeners.abort();
    clearInterval(timer);
  };
}
