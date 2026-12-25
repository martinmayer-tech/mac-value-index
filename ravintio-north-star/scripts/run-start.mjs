#!/usr/bin/env node
// Starts a feature run: roadmap row, sentinels, build log, and the P0 block (0000041, ADR-0033).
//
// Usage: node run-start.mjs <feature-id> [--skills S] [--notes N]
//   Run from the repo root. The script:
//   1. Refuses an existing plan/current/, a feature id with no roadmap row, a row that
//      is not "planned", or another "active" row.
//   2. Deletes a stale plan/.run-speed and any plan/.run-mode.
//   3. Reads "speed" from plan/north-star.md. A missing or unknown value counts as standard.
//   4. Runs build-log-phase.mjs init and open 0, so the P0 block opens before the baseline.
//   5. Sets the row to "active" and appends a change-log line.
//   6. Writes plan/.orchestrator-active, plan/.orchestrator-ack (the session id, or the time), and plan/.run-speed.
//   7. Prints the baseline command from baseline-command.mjs and the paths to commit.
//   8. Prints the P0 facts: version, last archive, backlog, skills inbox, and any like run (ADR-0062).
//
// The script never runs a git write. RAVINTIO_MARK_CLOCK replaces the clock for tests.
// A refusal exits 2 with one stderr line and changes no file.

import { readFileSync, writeFileSync, lstatSync, existsSync, unlinkSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archivesByStart } from './run-facts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SPEEDS = ['standard', 'fast'];
const DEFAULT_SKILLS = 'ravintio-north-star, ravintio-orchestrator';

function refuse(message) {
  process.stderr.write(`run-start: ${message}\n`);
  process.exit(2);
}

function now() {
  const clock = process.env.RAVINTIO_MARK_CLOCK;
  if (clock) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(clock)) refuse('RAVINTIO_MARK_CLOCK is not ISO-8601 UTC');
    return clock;
  }
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function isLink(path) {
  try { return lstatSync(path).isSymbolicLink(); } catch { return false; }
}

const args = process.argv.slice(2);
const positional = [];
const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const name = args[i].slice(2);
    if (!['skills', 'notes'].includes(name)) refuse(`unknown flag ${args[i]}`);
    if (i + 1 >= args.length) refuse(`${args[i]} needs a value`);
    flags[name] = args[++i];
  } else {
    positional.push(args[i]);
  }
}
const fid = positional[0];
if (!fid) refuse('no feature id. Usage: run-start.mjs <feature-id> [--skills S] [--notes N]');
if (positional.length > 1) refuse(`unexpected argument ${positional[1]}`);
if (!/^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$/.test(fid)) refuse(`malformed feature id ${fid}`);

const ROADMAP = 'plan/roadmap.md';
const SENTINELS = ['plan/.orchestrator-active', 'plan/.orchestrator-ack', 'plan/.run-speed', 'plan/.run-mode'];
for (const path of ['plan', 'plan/current', ROADMAP, ...SENTINELS]) {
  if (isLink(path)) refuse(`${path} is a symlink`);
}
if (existsSync('plan/current')) refuse('plan/current/ exists. Resume or archive that run first');
if (!existsSync(ROADMAP)) refuse(`${ROADMAP} is missing`);

const roadmap = readFileSync(ROADMAP, 'utf8');
const lines = roadmap.split('\n');
let rowIndex = -1;
for (let i = 0; i < lines.length; i++) {
  if (!/^\|\s*\d+\s*\|/.test(lines[i])) continue;
  const cells = lines[i].split('|').slice(1, -1).map((c) => c.trim());
  if (cells.length < 5) continue;
  if (cells[1] === fid) rowIndex = i;
  else if (cells[4] === 'active') refuse(`${cells[1]} is active. Finish that run first`);
}
if (rowIndex < 0) refuse(`no roadmap row for ${fid}`);
const cells = lines[rowIndex].split('|');
const status = cells[5].trim();
if (status !== 'planned') refuse(`the ${fid} row is ${status}, not planned`);
if (!/^## Change log\s*$/m.test(roadmap)) refuse(`${ROADMAP} has no "## Change log" section`);

let speed = 'standard';
try {
  const m = readFileSync('plan/north-star.md', 'utf8').match(/^speed:\s*["']?([a-z]+)["']?\s*$/m);
  if (m && SPEEDS.includes(m[1])) speed = m[1];
} catch { /* a missing file counts as standard */ }

const time = now();
const env = { ...process.env, RAVINTIO_MARK_CLOCK: time };
function phase(argv) {
  const r = spawnSync(process.execPath, [join(HERE, 'build-log-phase.mjs'), ...argv], { encoding: 'utf8', env });
  if (r.status !== 0) {
    process.stderr.write(`run-start: build-log-phase ${argv[0]} failed: ${r.stderr.trim()}\n`);
    process.exit(1);
  }
}

for (const path of ['plan/.run-speed', 'plan/.run-mode']) if (existsSync(path)) unlinkSync(path);
phase(['init', fid, '--speed', speed]);
phase(['open', '0', '--skills', flags.skills ?? DEFAULT_SKILLS, ...(flags.notes ? ['--notes', flags.notes] : [])]);

cells[5] = ' active ';
lines[rowIndex] = cells.join('|');
let text = lines.join('\n');
if (!text.endsWith('\n')) text += '\n';
text += `- ${time}: ${fid} set to active (first planned row).\n`;
writeFileSync(ROADMAP, text);
writeFileSync('plan/.orchestrator-active', `${fid}\n`);
// ADR-0049: the session id silences the strict-mode banner. Any other value falls back to the time.
const sessionId = process.env.CLAUDE_CODE_SESSION_ID ?? '';
writeFileSync('plan/.orchestrator-ack', `${/^[A-Za-z0-9-]{1,80}$/.test(sessionId) ? sessionId : time}\n`);
writeFileSync('plan/.run-speed', `${speed}\n`);

console.log(`run-start: ${fid} active at ${time}, speed ${speed}. P0 block open.`);
const base = spawnSync(process.execPath, [join(HERE, 'baseline-command.mjs')], { encoding: 'utf8' });
if (base.status === 0) {
  const command = base.stdout.trim().replace(/"/g, '\\"');
  console.log(`Baseline: node ravintio-north-star/scripts/clean-clone-test.mjs -- sh -c "${command}"`);
} else {
  console.log(`Baseline: no command. ${base.stderr.trim()}`);
}
console.log(`Commit: git add ${ROADMAP} plan/current/build-log.md plan/.orchestrator-active plan/.orchestrator-ack`);

// P0 facts (0000077 REQ-001, ADR-0062). A missing source prints none and never fails the start.
function dirs(path) {
  try {
    return readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  } catch {
    return [];
  }
}
const stem = (slug) => slug.replace(/-\d+$/, '');
let versionLine = 'Version: none';
try {
  const m = readFileSync('product.yml', 'utf8').match(/^version:\s*["']?(\d+)\.(\d+)(?:\.(\d+))?["']?\s*$/m);
  if (m) versionLine = `Version: ${m[1]}.${m[2]}.${m[3] ?? 0}, next minor ${m[1]}.${Number(m[2]) + 1}.0`;
} catch {}
console.log(versionLine);
// Start order, not id order, names the newest run (0000080, ADR-0066).
const archives = archivesByStart();
console.log(`Last archive: ${archives.length ? `plan/_archive/${archives.at(-1)}` : 'none'}`);
const open = dirs('plan/backlog').filter((n) => /^\d{7}-/.test(n)).map((n) => n.slice(0, 7));
console.log(`Backlog: ${open.length ? open.join(', ') : 'none open'}`);
let inbox = 0;
try {
  inbox = readdirSync('ravintio-north-star/skills-inbox', { recursive: true }).filter((n) => String(n).endsWith('SKILL.md')).length;
} catch {}
console.log(`Skills inbox: ${inbox ? `${inbox} SKILL.md file(s)` : 'empty'}`);
const rowStem = stem(fid.slice(8));
const like = archives.filter((n) => stem(n.slice(8, -11)) === rowStem).at(-1);
if (like) {
  console.log(`Like run: plan/_archive/${like}`);
  console.log(`Draft: node ravintio-north-star/scripts/p0-draft.mjs ${fid} --from plan/_archive/${like}`);
  console.log('Draft P1 and P3: add --phase 1 at the P1 start and --phase 3 at the P3 start (0000082)');
}
