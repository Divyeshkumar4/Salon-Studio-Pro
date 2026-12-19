// Build a reviewable source snapshot, never a clone of the development repository.
// Usage from the project root: node .agents/export-public.mjs <new-folder>
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('..', import.meta.url));
if (!process.argv[2]) throw new Error('Specify a new output folder.');
const destination = resolve(process.argv[2]);
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
// The export uses Git's manifest. Untracked modules would silently disappear.
if (git('ls-files', '--others', '--exclude-standard', '--', 'src').trim()) {
  throw new Error('Review and stage new source files before generating a public snapshot.');
}
const manifest = new Set([
  '.env.example', '.gitignore', '.github/workflows/verify-math.yml',
  'README.md', 'SECURITY.md', 'CONTRIBUTING.md', 'index.html', 'package.json',
  'package-lock.json', 'start-app.bat', 'vercel.json', 'vite.config.js',
  'docs/DATA-FLOW.md', 'docs/DESIGN-SYSTEM.md', 'docs/VERIFICATION.md', 'docs/menu.png', 'docs/practice.png',
  'Start App.bat', 'public/404.html', 'public/icon.svg', 'public/theme-init.js', 'public/manifest.webmanifest',
  'scripts/check-bundle-budget.js', 'scripts/check-invoice-sync.mjs',
  'scripts/check-offline.mjs', 'scripts/check-public-app.mjs', 'scripts/check-registers.mjs',
  'scripts/check-team-database.mjs', 'scripts/design-hex-baseline.json',
  'scripts/offline-build.js', 'scripts/offline-worker.js', 'scripts/start-app.mjs', 'src/utils/teamFields.json',
  'supabase/owner-grants.sql', 'supabase/owner-policies.sql',
  'supabase/phase2-hot-tables.sql', 'supabase/phase2-tenancy.sql',
]);
for (const path of git('ls-files', '-z', 'src').split('\0')) {
  if (/^src\/[\w/-]+(?:\.test)?\.(?:jsx?|css)$/.test(path)) manifest.add(path);
  else if (path && !manifest.has(path)) throw new Error('Review new source file: ' + path);
}

const files = new Map();
for (const path of manifest) {
  const file = join(root, path);
  assert.ok(lstatSync(file).isFile(), 'Expected a regular file: ' + path);
  if (path.endsWith('.png')) {
    files.set(path, readFileSync(file));
    continue;
  }
  let content = readFileSync(file, 'utf8');
  if (path === 'package.json') {
    // Only maintainer records are absent. The application tests run unchanged.
    const pkg = JSON.parse(content);
    assert.equal(pkg.scripts.pretest, 'node .agents/check-workflow.mjs');
    assert.equal(pkg.scripts.prebuild, pkg.scripts.pretest + ' && ' + pkg.scripts.test);
    delete pkg.scripts.pretest;
    pkg.scripts.prebuild = pkg.scripts.test;
    content = JSON.stringify(pkg, null, 2) + '\n';
  }
  const privateMarker = /(?:\\Users\\|@gmail\.com|\.agents\/|-----BEGIN [\w ]*PRIVATE KEY-----|sb_secret_[\w-]{26,}|gh[pousr]_\w{25,}|github_pat_\w{30,}|AKIA[A-Z0-9]{16}|eyJ[\w-]{15,}\.[\w-]{16,}\.)/i;
  if (privateMarker.test(content)) throw new Error('Review sensitive content in ' + path);
  files.set(path, content);
}
for (const [path, contents] of files) {
  if (!path.endsWith('.md')) continue;
  for (const [, url] of contents.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)) {
    const target = resolve(root, dirname(path), url.split('#')[0]);
    const exists = [...manifest].some(name => resolve(root, name) === target ||
      (url.endsWith('/') && resolve(root, name).startsWith(target + sep)));
    assert.ok(exists, 'Missing link from ' + path + ' to ' + url);
  }
}
mkdirSync(destination);
for (const [path, data] of files) {
  const output = join(destination, path);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, data, { flag: 'wx' });
}
console.log('Wrote ' + files.size + ' files without Git history. Review before publication.');
