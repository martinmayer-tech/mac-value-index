#!/usr/bin/env node
// Drafts the P0 artifacts from a matching earlier run (0000077 REQ-002, ADR-0062).
//
// Usage: node p0-draft.mjs <feature-id> --from plan/_archive/<run> [--phase 0|1|3]
//   --phase 1 drafts the P1 files and each requirement. --phase 3 drafts the P3 reports (0000082).
//   Run from the repo root, after run-start.mjs. The script:
//   1. Reads discovery.md, design.md, and feature-brief.md from the archived run.
//   2. Swaps the old feature id and slug for the new ones.
//   3. Swaps the old version pair from the design line "Version: {a} to {b}" for the
//      current version in product.yml and its next minor.
//   4. Drops each line that opens with "Agent confirmed against", so the design needs a new stamp.
//   5. Writes each draft to plan/current/ and keeps a file that exists.
//   6. Prints up to 20 "Review:" lines, one per draft line that names another feature id.
//   7. Swaps in the current facts from run-facts.mjs: the newest archive, its PR, the
//      version, the prior feature, the backlog, and the roadmap row (0000080, ADR-0066).
//   8. Runs prose-check.mjs on the drafts and prints each breach as a "Review:" line.
//
// The script never runs a git write. A refusal exits 2 with one stderr line and writes no file.

import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { archivesByStart, archiveId, prOf, versionOf, openBacklog, roadmapRow, remeasures } from './run-facts.mjs';

// The files each phase drafts (0000082, ADR-0068). P1 also drafts each requirement file.
const PHASES = {
  0: ['discovery.md', 'design.md', 'feature-brief.md'],
  1: ['story-map.md', 'execution-plan.md', 'scope.md', 'risk-register.md', 'domain-glossary.md', 'requirements/'],
  3: ['verification-report.md', 'security-report.md', 'acceptance-evidence.md'],
};
const REVIEW_CAP = 20;

function refuse(message) {
  process.stderr.write(`p0-draft: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const fromAt = args.indexOf('--from');
const from = fromAt >= 0 ? args[fromAt + 1] : undefined;
const phaseAt = args.indexOf('--phase');
const phase = phaseAt >= 0 ? args[phaseAt + 1] : '0';
const fid = args.find((a, i) => !a.startsWith('--') && i !== fromAt + 1 && (phaseAt < 0 || i !== phaseAt + 1));
if (!fid || !/^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$/.test(fid ?? '')) refuse(`malformed or missing feature id. Usage: p0-draft.mjs <feature-id> --from plan/_archive/<run>`);
if (!from) refuse('no --from archive');
if (!existsSync(from) || !statSync(from).isDirectory()) refuse(`no archive at ${from}`);
if (!existsSync('plan/current')) refuse('no plan/current/. Run run-start.mjs first');

const match = basename(from).match(/^(\d{7}-.+)-\d{4}-\d{2}-\d{2}$/);
if (!match) refuse(`${from} is not an archive folder name`);
const oldId = match[1];
if (!PHASES[phase]) refuse(`--phase must be 0, 1, or 3, not ${phase}`);
const sources = PHASES[phase].flatMap((f) => {
  if (!f.endsWith('/')) return existsSync(join(from, f)) ? [f] : [];
  try {
    return readdirSync(join(from, f)).filter((n) => n.endsWith('.md')).sort().map((n) => f + n);
  } catch {
    return [];
  }
});
if (!sources.length) refuse(`${from} holds no P${phase} artifact`);

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exact = (s) => new RegExp(`(?<![\\w.])${escape(s)}(?![\\w])`, 'g');

let versions = null;
const oldDesign = existsSync(join(from, 'design.md')) ? readFileSync(join(from, 'design.md'), 'utf8') : '';
const pair = oldDesign.match(/Version: (\d+\.\d+\.\d+) to (\d+\.\d+\.\d+)/);
const cur = (existsSync('product.yml') ? readFileSync('product.yml', 'utf8') : '').match(/^version:\s*["']?(\d+)\.(\d+)(?:\.(\d+))?["']?\s*$/m);
if (pair && cur) {
  versions = { oldFrom: pair[1], oldTo: pair[2], from: `${cur[1]}.${cur[2]}.${cur[3] ?? 0}`, to: `${cur[1]}.${Number(cur[2]) + 1}.0` };
}

function rewrite(text) {
  const marks = ['\u0000A', '\u0000B', '\u0000C', '\u0000D'];
  let out = text.replace(exact(oldId), marks[0]).replace(exact(oldId.slice(8)), marks[1]);
  if (versions) out = out.replace(exact(versions.oldTo), marks[2]).replace(exact(versions.oldFrom), marks[3]);
  out = out.split(marks[0]).join(fid).split(marks[1]).join(fid.slice(8));
  if (versions) out = out.split(marks[2]).join(versions.to).split(marks[3]).join(versions.from);
  return out.split('\n').filter((l) => !l.startsWith('Agent confirmed against')).join('\n');
}

// The current facts replace the like run's in the lines a script can read (0000080, ADR-0066).
const last = archivesByStart('.').at(-1);
const lastId = last ? archiveId(last) : null;
const pr = lastId ? prOf('.', lastId) : null;
const version = versionOf('.');
const backlog = openBacklog('.');
const row = roadmapRow('.', fid);
const FACTS = [
  [/^\| Detection signal \|.*$/m, last && `| Detection signal | \`the pack source sits beside plan/_archive/${last}\` |`],
  [/^\| Git pre-flight \|.*$/m, `| Git pre-flight | \`feat/${fid} starts at origin/main${pr ? ` (PR #${pr}) plus its merge record` : ''}\` |`],
  [/^- Current version: .*$/m, version && `- Current version: \`product.yml\` reads \`${version.current}\`.`],
  [/^- Prior features: .*$/m, last && `- Prior features: \`${lastId}\` (${last.slice(-10)}) shipped the last row.`],
  [/^- Backlog: .*$/m, backlog.length ? `- Backlog: open entries ${backlog.join(', ')}. Decide each one.` : '- Backlog: none open.'],
  [/\(signal: pack source beside the \d{7} archive\)/, lastId && `(signal: pack source beside the ${lastId.slice(0, 7)} archive)`],
  [/roadmap row \d+/, row && `roadmap row ${row.order}`],
];
const SET = /^(\| Detection signal \||\| Git pre-flight \||- Current version: |- Prior features: |- Backlog: |- Adoption mode: )/;
const facts = (text) => FACTS.reduce((t, [re, line]) => (line ? t.replace(re, line) : t), text);

// The comparison runs and the P0 target come from plan/token-baseline.md (0000094, ADR-0074).
// The like run compared with the last re-measure before its own section. This run
// compares with the last two re-measures. A swapped list, bullet run, or P0 count skips the Review check.
const runs = remeasures('.');
const known = new Map(runs.map((r) => [r.short, r]));
const likeAt = runs.findIndex((r) => r.id === oldId);
const priorRun = (likeAt >= 0 ? runs.slice(0, likeAt) : runs.filter((r) => r.short < oldId.slice(0, 7))).at(-1);
const latest = runs.slice(-2);
const newest = latest.at(-1);
const fresh = new Set();
const ordered = (descending) => (descending ? [...latest].reverse() : latest);
const ID_LIST = /(?<![\w.-])\d{7}(?![\w-])(?:(?:,? and |, )\d{7}(?![\w-]))+/g;
const BULLET = /^(\s*)- `(\d{7})-[a-z0-9-]+`: [\d,]+$/;
function remeasureFacts(text) {
  // A list or bullet run is a comparison only when it names the like run's comparison run.
  if (latest.length === 0 || !priorRun) return text;
  const out = [];
  const lines = text.split('\n');
  const bare = (id) => new RegExp(`(?<![\\w.-])${id}(?![\\w-])`, 'g');
  for (let i = 0; i < lines.length; i++) {
    const bullet = BULLET.exec(lines[i]);
    if (bullet && known.has(bullet[2])) {
      let end = i;
      while (end + 1 < lines.length && known.has(BULLET.exec(lines[end + 1])?.[2])) end++;
      const block = lines.slice(i, end + 1).map((l) => BULLET.exec(l)[2]);
      if (block.includes(priorRun.short)) {
        for (const r of ordered(block[0] > block.at(-1))) {
          const line = `${bullet[1]}- \`${r.id}\`: ${r.mean.toLocaleString('en-US')}`;
          fresh.add(line.trim());
          out.push(line);
        }
        i = end;
        continue;
      }
    }
    // Each list sits behind a placeholder, so the single swap below skips it.
    const lists = [];
    let swapped = 0;
    let line = lines[i].replace(ID_LIST, (list) => {
      const ids = list.match(/\d{7}/g);
      // A list that names a run outside the record, such as a shipped row, stays whole.
      const swap = ids.every((id) => known.has(id)) && ids.includes(priorRun.short);
      if (swap) swapped++;
      lists.push(swap ? ordered(ids[0] > ids[1]).map((r) => r.short).join(' and ') : list);
      return `\u0000${lists.length - 1}\u0000`;
    });
    const named = priorRun.short !== newest.short && bare(priorRun.short).test(line);
    if (named) {
      if (/\bP0\b/.test(line) && priorRun.p0 !== null && newest.p0 !== null) {
        line = line.replace(new RegExp(`(?<![\\w.,])${priorRun.p0}(?![\\w.,]\\d)`, 'g'), String(newest.p0));
      }
      line = line.replace(bare(priorRun.short), newest.short);
    }
    line = line.replace(/\u0000(\d+)\u0000/g, (_, n) => lists[Number(n)]);
    // A list or P0 swap is a fresh fact. A lone mention keeps its Review line, because its prose may not hold.
    if (swapped || (named && /\bP0\b/.test(line))) fresh.add(line.trim());
    out.push(line);
  }
  return out.join('\n');
}

const reviews = [];
const written = [];
for (const f of sources) {
  // A file name that holds the old slug takes the new one (0000082).
  const target = join('plan/current', f.replace(oldId.slice(8), fid.slice(8)));
  if (existsSync(target)) {
    console.log(`kept ${target}`);
    continue;
  }
  const text = remeasureFacts(facts(rewrite(readFileSync(join(from, f), 'utf8'))));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
  written.push(target);
  console.log(`wrote ${target}`);
  text.split('\n').forEach((line, i) => {
    const ids = line.match(/(?<!\d)\d{7}(?!\d)/g) ?? [];
    if (!SET.test(line.trim()) && !fresh.has(line.trim()) && ids.some((id) => id !== fid.slice(0, 7))) reviews.push(`Review: ${target}:${i + 1}: ${line.trim().slice(0, 120)}`);
  });
}
if (!versions) console.log('Versions: not swapped. Set the version line by hand');
// The prose check runs now, so a breach shows before the commit hook stops it.
if (written.length) {
  const here = dirname(fileURLToPath(import.meta.url));
  const prose = spawnSync(process.execPath, [join(here, 'prose-check.mjs'), 'check', '--files', ...written], { encoding: 'utf8' });
  for (const line of prose.stdout.split('\n')) {
    if (/^\S+:\d+ \S+/.test(line)) reviews.unshift(`Review: ${line.trim()}`);
  }
}
for (const r of reviews.slice(0, REVIEW_CAP)) console.log(r);
if (reviews.length > REVIEW_CAP) console.log(`Review: ${reviews.length - REVIEW_CAP} more line(s)`);
console.log(phase === '0' ? 'Next: edit what differs, then stamp the design confirmation.' : 'Next: edit what differs from this run.');
