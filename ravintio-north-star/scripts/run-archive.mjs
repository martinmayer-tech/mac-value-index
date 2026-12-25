#!/usr/bin/env node
// Archives a finished run with a build report made from its log (0000041, ADR-0033).
//
// Usage: node run-archive.mjs <feature-id>
//   Run from the repo root, after build-log-phase.mjs summary. The script:
//   1. Refuses a feature id that the log header does not name, a missing
//      plan/current/build-report.md, or a log that fails build-log-check.mjs.
//   2. Picks plan/_archive/{feature-id}-{date}/, with -2 and onwards when it exists.
//   3. Writes the build report: the title, the run speed, a "## Phases" table from the log,
//      the agent's sections from plan/current/build-report.md, and the workflow-metrics.mjs output.
//   4. Copies plan/current/ to the archive and compares the file lists.
//   5. Removes plan/current/ and the sentinels, then prints the literal paths to commit.
//
// The script never runs a git write. RAVINTIO_MARK_CLOCK replaces the clock for tests.
// A refusal exits 2 with one stderr line and changes no file.

import { readFileSync, writeFileSync, existsSync, lstatSync, cpSync, rmSync, readdirSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const NAMES = ['Discovery', 'Plan', 'Implement', 'Validate and Accept', 'Ship'];
const CURRENT = 'plan/current';
const LOG = `${CURRENT}/build-log.md`;
const SECTIONS = `${CURRENT}/build-report.md`;
const SENTINELS = ['plan/.orchestrator-active', 'plan/.orchestrator-ack', 'plan/.run-speed'];

function refuse(message) {
  process.stderr.write(`run-archive: ${message}\n`);
  process.exit(2);
}

function isLink(path) {
  try { return lstatSync(path).isSymbolicLink(); } catch { return false; }
}

function files(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) refuse(`${path} is a symlink`);
    if (entry.isDirectory()) out.push(...files(path));
    else out.push(path);
  }
  return out;
}

const args = process.argv.slice(2);
if (args.length !== 1 || args[0].startsWith('--')) refuse('usage: run-archive.mjs <feature-id>');
const fid = args[0];
if (!/^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$/.test(fid)) refuse(`malformed feature id ${fid}`);

const clock = process.env.RAVINTIO_MARK_CLOCK;
if (clock && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(clock)) refuse('RAVINTIO_MARK_CLOCK is not ISO-8601 UTC');
const date = (clock ?? new Date().toISOString()).slice(0, 10);

for (const path of ['plan', CURRENT, 'plan/_archive', ...SENTINELS]) {
  if (isLink(path)) refuse(`${path} is a symlink`);
}
if (!existsSync(CURRENT)) refuse(`${CURRENT}/ is missing`);
if (!existsSync(LOG)) refuse(`${LOG} is missing`);
const log = readFileSync(LOG, 'utf8');
const header = log.match(/^\| Feature ID \| `([^`]+)` \|/m);
if (!header || header[1] !== fid) refuse(`${LOG} names ${header ? header[1] : 'no feature id'}, not ${fid}`);
if (!existsSync(SECTIONS)) refuse(`${SECTIONS} is missing. Write the agent's sections first`);

const check = spawnSync(process.execPath, [join(HERE, 'build-log-check.mjs'), LOG], { encoding: 'utf8' });
if (check.status !== 0) refuse(`build-log-check.mjs failed: ${check.stdout.trim().split('\n').join(' ')}`);

const speed = (log.match(/^\| Run speed \| `([a-z]+)` \|/m) ?? [])[1] ?? 'standard';
const field = (block, name) => {
  const m = block.match(new RegExp(`^\\| ${name.replace(/[()]/g, '\\$&')} \\| \`?([^|\`]*?)\`? \\|`, 'm'));
  return m ? m[1].trim() : 'not recorded';
};
const rows = [];
for (let n = 0; n < 5; n++) {
  const at = log.indexOf(`### P${n}: `);
  if (at < 0) {
    rows.push(`| P${n} ${NAMES[n]} | skipped | - | - | - | - |`);
    continue;
  }
  const body = log.indexOf('\n', at) + 1;
  const next = log.slice(body).search(/^##/m);
  const block = next < 0 ? log.slice(at) : log.slice(at, body + next);
  rows.push(`| P${n} ${NAMES[n]} | ${field(block, 'Agents spawned')} | ${field(block, 'Model tier')} | ${field(block, 'Wall clock')} | ${field(block, 'Wall clock (s)')} | ${field(block, 'Parallel task batches')} |`);
}

// The log check passed, so a metrics failure means the thresholds are invalid (shp-governance-metrics).
const metrics = spawnSync(process.execPath, [join(HERE, 'workflow-metrics.mjs'), CURRENT], { encoding: 'utf8' });
const governance = metrics.status === 0 ? metrics.stdout.trim() : 'Workflow governance: not measured (thresholds invalid)';

let target = `plan/_archive/${fid}-${date}`;
for (let k = 2; existsSync(target); k++) target = `plan/_archive/${fid}-${date}-${k}`;

const report = [
  `# Build report - ${fid}`,
  '',
  `**Run speed:** ${speed}`,
  '',
  '## Phases',
  '',
  '| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |',
  '|-------|--------|------------|------------------|----------------|------------------|',
  ...rows,
  '',
  '- The P4 time is provisional. `post-squash.mjs` closes it at the PR\'s close time.',
  '',
  readFileSync(SECTIONS, 'utf8').trim(),
  '',
  governance,
  '',
].join('\n');

const source = files(CURRENT).map((p) => relative(CURRENT, p)).sort();
mkdirSync(dirname(target), { recursive: true });
cpSync(CURRENT, target, { recursive: true });
writeFileSync(join(target, 'build-report.md'), report);
const copied = files(target).map((p) => relative(target, p)).sort();
if (JSON.stringify(copied) !== JSON.stringify(source)) {
  process.stderr.write(`run-archive: the copy in ${target} does not match ${CURRENT}/. ${CURRENT}/ kept\n`);
  process.exit(1);
}
rmSync(CURRENT, { recursive: true });
for (const path of SENTINELS) rmSync(path, { force: true });

console.log(`run-archive: ${fid} archived to ${target}/ with ${source.length} files.`);
console.log(`Commit: git add -A ${target} ${CURRENT} plan/.orchestrator-active plan/.orchestrator-ack`);
