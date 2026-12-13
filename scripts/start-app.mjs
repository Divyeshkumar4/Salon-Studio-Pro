import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

// Browser storage belongs to this exact origin. A separate preview may be
// running in the same checkout, with its own dependency optimizer.
const origin = 'http://localhost:3000/';
const workspace = createHash('sha256').update(process.cwd()).digest('hex');

async function reopen() {
  let response;
  try {
    response = await fetch(origin, {
      method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(3000),
    });
  } catch (error) {
    if (error.cause?.code === 'ECONNREFUSED') return false;
    throw new Error('The app at localhost:3000 did not respond. Please try again.');
  }
  if (!response.ok || response.headers.get('X-Salon-Workspace') !== workspace) {
    throw new Error('Another application or project is using localhost:3000. Close it and try again.');
  }
  console.log('Salon Studio Pro is already running. Reopening ' + origin);
  if (process.env.BROWSER !== 'none') {
    const browser = spawn('explorer.exe', [origin], { windowsHide: true, stdio: 'ignore' });
    browser.on('error', () => console.log('Open ' + origin + ' in your browser.'));
    browser.unref();
  }
  return true;
}

async function launch() {
  if (await reopen()) return;
  const server = await createServer({
    cacheDir: 'node_modules/.vite-launcher',
    server: { host: 'localhost', port: 3000, strictPort: true, open: false },
  });
  try {
    await server.listen();
  } catch (error) {
    await server.close();
    // Two double-clicks can arrive before either process starts listening.
    if (await reopen()) return;
    throw error;
  }
  console.log('Salon Studio Pro is ready at ' + origin);
  console.log('Keep this window open while using the app. Close it to stop the local server.');
  server.openBrowser();
}

launch().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
