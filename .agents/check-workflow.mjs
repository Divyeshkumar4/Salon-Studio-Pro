// Maintainer records stay in the development checkout. Run before every npm test and build.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
function readProject(name) { return readFileSync(root + name, 'utf8'); }
let passed = 0;
function check(name, verify) {
  verify();
  passed++;
  console.log('PASS: ' + name);
}

check('Memory vault exists: MEMORY, DECISIONS, EDGE-CASES, SESSION-TEMPLATE', () => {
  for (const f of ['MEMORY.md', 'DECISIONS.md', 'EDGE-CASES.md', 'SESSION-TEMPLATE.md']) {
    assert.ok(readProject(`.agents/memory/${f}`).length > 100, `.agents/memory/${f} missing or empty`);
  }
});
check('MEMORY.md carries CURRENT STATE + SESSION LOG + OPEN ITEMS sections', () => {
  const mem = readProject('.agents/memory/MEMORY.md');
  assert.ok(mem.includes('## CURRENT STATE'), 'missing CURRENT STATE');
  assert.ok(mem.includes('## SESSION LOG'), 'missing SESSION LOG');
  assert.ok(mem.includes('## OPEN ITEMS'), 'missing OPEN ITEMS');
});
check('AGENTS.md documents decision ownership and verification duties', () => {
  const agents = readProject('AGENTS.md');
  assert.match(agents, /founder decides/i);
  assert.match(agents, /plain language/i);
  assert.match(agents, /npm run test:ui/);
  assert.ok(agents.includes('.agents/memory/MEMORY.md'), 'boot sequence must point to MEMORY.md');
});
check('All satellite AI files point to AGENTS.md (no drift)', () => {
  for (const f of ['CLAUDE.md', 'GEMINI.md', '.cursorrules', '.github/copilot-instructions.md']) {
    const src = readProject(f);
    assert.ok(src.includes('AGENTS.md'), `${f} must point to AGENTS.md`);
    assert.ok(src.length < 4000, `${f} must stay a thin pointer (<4KB), not a rule copy`);
  }
});
// ── Suite G7: Execution System Integrity (rule 04, ADR-0009) ─────────────────
console.log('\n── Guard Suite G7: Execution System (rule 04, ADR-0009) ──');

const taskFiles = readdirSync(`${root}/docs/tasks`).filter(f => /^T-\d{3}-/.test(f));

check('TASK-BOARD exists with NEXT UP queue, statuses, and lifecycle law', () => {
  const board = readProject('docs/TASK-BOARD.md');
  assert.ok(board.includes('## ▶ NEXT UP'), 'missing NEXT UP queue');
  assert.ok(/READY/.test(board) && /BLOCKED/.test(board) && /DONE/.test(board), 'missing status legend');
  assert.ok(board.includes('Card lifecycle'), 'missing lifecycle law');
});
check('Rule 04, PLAYBOOKS, card template, and ADR-0009 exist', () => {
  assert.ok(readProject('.agents/rules/04-task-execution.md').includes('TASK-BOARD'), 'rule 04 missing/broken');
  const pb = readProject('docs/PLAYBOOKS.md');
  assert.ok((pb.match(/^## /gm) || []).length >= 8, 'PLAYBOOKS must keep ≥8 runbooks');
  assert.ok(readProject('docs/tasks/_TEMPLATE.md').includes('## Prove it'), 'card template missing/broken');
  assert.ok(readProject('docs/adr/0009-executable-task-system.md').length > 500, 'ADR-0009 missing');
});
check('Every task card carries the mandatory sections (Why / Prove it / Stop conditions)', () => {
  assert.ok(taskFiles.length >= 25, `expected ≥25 cards in docs/tasks/, found ${taskFiles.length}`);
  for (const f of taskFiles) {
    const src = readFileSync(`${root}/docs/tasks/${f}`, 'utf8');
    assert.ok(src.includes('## Why'), `${f}: missing ## Why`);
    assert.ok(src.includes('## Prove it'), `${f}: missing ## Prove it`);
    assert.ok(src.includes('## Stop conditions'), `${f}: missing ## Stop conditions`);
  }
});
check('Every card ID referenced on the board resolves to a card file (no dangling work orders)', () => {
  const board = readProject('docs/TASK-BOARD.md');
  const ids = new Set([...board.matchAll(/\bT-\d{3}\b/g)].map(m => m[0]));
  assert.ok(ids.size >= 25, `board references only ${ids.size} card IDs`);
  for (const id of ids) {
    assert.ok(taskFiles.some(f => f.startsWith(`${id}-`)), `${id} referenced on board but no card file exists`);
  }
});

check('Public documentation excludes device paths and identifying salon labels', () => {
  const flagged = [];
  const personal = /(?:[A-Z]:[\\/]+Users[\\/]+|\/(?:Users|home)\/)[\w.-]+|\b[\w'-]+\s+Unisex\b|[\w.+-]+@(?:gmail|outlook|hotmail|yahoo)\.com\b/i;
  function review(folder) {
    for (const item of readdirSync(root + folder, { withFileTypes: true })) {
      const path = folder + item.name;
      if (item.isDirectory() && (folder || ['.agents', 'docs', '.github'].includes(item.name))) {
        review(path + '/');
      } else if (item.isFile() && /\.mdx?$/i.test(path) && personal.test(readProject(path))) {
        flagged.push(path);
      }
    }
  }
  review('');
  assert.deepEqual(flagged, [], 'Remove personal details before publishing: ' + flagged.join(', '));
});

console.log('Maintainer checks passed: ' + passed);
