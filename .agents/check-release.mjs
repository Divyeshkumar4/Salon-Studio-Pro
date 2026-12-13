// Run from the private repository before publishing a complete change.
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
function stagedTree() {
  const inputs = ['src', 'public', 'scripts', '.agents', '.github', 'docs', 'supabase', '*.json', '*.js', '*.html', '*.md', '.cursorrules'];
  if (git('diff', '--name-only', '--', ...inputs) || git('ls-files', '--others', '--exclude-standard', '--', ...inputs)) {
    throw new Error('Review unstaged changes and new files before testing the release. Stage only intended files.');
  }
  return git('write-tree');
}
if (process.versions.node.split('.')[0] !== '24') throw new Error('Use the same Node 24 major as CI and Vercel.');
const tree = stagedTree();
for (const name of ['build', 'test:budget', 'test:ui']) {
  // Only run the fixed project commands listed above.
  execSync('npm run ' + name, {
    cwd, stdio: 'inherit',
    env: { ...process.env, VITE_VERCEL_ENV: 'preview', VITE_VERCEL_GIT_COMMIT_MESSAGE: 'release validation' },
  });
}
if (tree !== stagedTree()) throw new Error('The index changed during verification. Review and rerun.');
console.log('Verified release tree ' + tree + '. No changes were published.');
