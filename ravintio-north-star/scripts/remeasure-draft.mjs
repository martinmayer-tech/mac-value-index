#!/usr/bin/env node
// Writes the loop-end records of a re-measure run from the meter output (0000093, ADR-0073).
//
// Usage, run from the repo root after the merge record:
//   node remeasure-draft.mjs <feature-id> --pr <n> --body <file> [--transcripts <dir>]
//
// The script meters the newest archived build log of the feature, without and with
// --until at the clock. It then writes three records:
//   1. a "## Re-measure: <feature-id>" section at the end of plan/token-baseline.md
//   2. the shipped row, the measurement row, the Achieved time, and the results
//      bullets in plan/north-star-report.md
//   3. the loop-end PR body in <file>
// The record compares with the baseline and the last two re-measure sections.
// It prints one "Review:" line for each part the agent checks by hand.
//
// RAVINTIO_MARK_CLOCK replaces the clock for tests. The script runs no git write.
// A refusal exits 2 with one stderr line and writes no file.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { roadmapRow, versionOf } from './run-facts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASELINE = 'plan/token-baseline.md';
const REPORT = 'plan/north-star-report.md';

function refuse(message) {
  process.stderr.write(`remeasure-draft: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const opt = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const fid = args[0];
const pr = opt('--pr');
const bodyFile = opt('--body');
if (!fid || !/^\d{7}-[a-z0-9-]+$/.test(fid) || !/^\d+$/.test(pr ?? '') || !bodyFile) {
  refuse('usage: remeasure-draft.mjs <feature-id> --pr <n> --body <file> [--transcripts <dir>]');
}
const clock = process.env.RAVINTIO_MARK_CLOCK ? new Date(process.env.RAVINTIO_MARK_CLOCK) : new Date();
if (Number.isNaN(clock.getTime())) refuse('RAVINTIO_MARK_CLOCK is not an ISO-8601 time');
const now = clock.toISOString().replace(/\.\d{3}Z$/, 'Z');

const read = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return refuse(`cannot read ${path}`);
  }
};

// Each table row as a list of cells, keyed by its first cell.
const rowsOf = (text) => {
  const rows = new Map();
  for (const line of text.split('\n')) {
    if (!line.startsWith('| ')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (!rows.has(cells[0])) rows.set(cells[0], cells);
  }
  return rows;
};
const counts = (cells) => cells && { total: Number(cells[4]), responses: Number(cells[5]) };

// 1. Sources.
let archives = [];
try {
  archives = readdirSync('plan/_archive').filter((n) => n.startsWith(`${fid}-`) && /-\d{4}-\d{2}-\d{2}$/.test(n)).sort();
} catch {
  // No archive folder reads as no archive.
}
if (archives.length === 0) refuse(`no archive for ${fid} in plan/_archive`);
const log = `plan/_archive/${archives.at(-1)}/build-log.md`;
const logText = read(log);
const baselineText = read(BASELINE);
const reportText = read(REPORT);
if (baselineText.includes(`## Re-measure: ${fid}\n`)) refuse(`${BASELINE} already holds ${fid}`);

const parts = baselineText.split(/^## Re-measure: /m);
const baseRows = rowsOf(parts[0]);
const baseline = counts(baseRows.get('Total'));
if (!baseline || !baseline.responses) refuse(`${BASELINE} has no baseline Total row`);
const earlier = parts.slice(1).map((part) => {
  const id = part.slice(0, part.indexOf('\n')).trim();
  const rows = rowsOf(part);
  const total = counts(rows.get('Total'));
  return total && { id, short: id.slice(0, 7), rows, total, until: counts(rows.get('Total with `--until`')) ?? total };
}).filter(Boolean);
const compare = earlier.slice(-2);
const last = compare.at(-1);

// The newest PR link names the repo. An early record may name a repo that has since moved.
const prLinks = (text) => [...text.matchAll(/\[#\d+\]\((https?:\/\/[^)]+\/pull\/)\d+\)/g)].map((m) => m[1]);
const prUrl = prLinks(baselineText).at(-1) ?? prLinks(reportText).at(-1);
if (!prUrl) refuse('no PR link to copy the repo URL from');
const prLink = `[#${pr}](${prUrl}${pr})`;
const row = roadmapRow('.', fid);
if (!row) refuse(`plan/roadmap.md has no row for ${fid}`);
const goal = read('plan/roadmap.md').split('\n').find((l) => l.includes(`| ${fid} |`)).split('|')[4].trim();
const version = versionOf('.')?.current;
if (!version) refuse('product.yml has no version');

// 2. Meter.
const meter = (extra) => {
  const transcripts = opt('--transcripts');
  const r = spawnSync(process.execPath, [join(HERE, 'token-meter.mjs'), log, '--json', ...(transcripts ? ['--transcripts', transcripts] : []), ...extra], { encoding: 'utf8' });
  if (r.status !== 0) refuse(`token-meter failed: ${r.stderr.trim()}`);
  return JSON.parse(r.stdout);
};
const plain = meter([]);
const withUntil = meter(['--until', now]);
const postMerge = withUntil.phases.find((p) => p.phase === 'post-merge');
const run = { total: plain.total.total, responses: plain.total.responses };
const runUntil = { total: withUntil.total.total, responses: withUntil.total.responses };
if (!run.responses) refuse(`the meter found no response in the window of ${log}`);

// 3. Numbers.
const mean = (c) => Math.round(c.total / c.responses);
const pct = (value, from) => {
  const p = ((value - from) / from) * 100;
  return `${p >= 0 ? '+' : '-'}${Math.abs(p).toFixed(1)}%`;
};
const change = (value, from) => `${value - from >= 0 ? '+' : '-'}${Math.abs(value - from)} (${pct(value, from)})`;
const moved = (value, from) => (value > from ? 'rose' : value < from ? 'fell' : 'held');
const side = (value, from) => (value <= from ? 'below' : 'above');
const grouped = (n) => n.toLocaleString('en-US');
const short = fid.slice(0, 7);
const baseMean = mean(baseline);
const runMean = mean(run);
const lastTotal = last?.total;

// 4. The re-measure record.
const cells = (label, r) => `| ${label} | ${r.uncached} | ${r.cacheRead} | ${r.cacheWrite} | ${r.total} | ${r.responses} |`;
const heads = ['Baseline', ...compare.map((c) => c.short), 'This run'];
const measure = (label, base, others, value) =>
  `| ${label} | ${[base, ...others, value].join(' | ')} | ${[base, ...others].map((from) => change(value, from)).join(' | ')} |`;
const changeTable = [
  `| Measure | ${heads.join(' | ')} | ${['baseline', ...compare.map((c) => c.short)].map((h) => `Change from ${h}`).join(' | ')} |`,
  `|${'---------|'.repeat(heads.length * 2)}`,
  measure('Total input tokens', baseline.total, compare.map((c) => c.total.total), run.total),
  measure('Responses', baseline.responses, compare.map((c) => c.total.responses), run.responses),
  measure('Mean tokens per response', baseMean, compare.map((c) => mean(c.total)), runMean),
  measure('Mean with `--until`', baseMean, compare.map((c) => mean(c.until)), mean(runUntil)),
];
const notes = [
  `- The mean per response ${moved(runMean, last ? mean(lastTotal) : baseMean)}${last ? ` by ${pct(runMean, mean(lastTotal)).slice(1)} from ${last.short}` : ''}, to ${pct(runMean, baseMean).slice(1)} ${side(runMean, baseMean)} the baseline.`,
  ...plain.phases.filter((p) => /^P\d$/.test(p.phase)).map((p) => {
    const before = last?.rows.get(p.phase);
    return before ? `- ${p.phase} used ${p.responses} responses against ${before[5]} in ${last.short}.` : `- ${p.phase} used ${p.responses} responses.`;
  }),
  postMerge ? `- The post-merge row holds ${postMerge.responses} responses up to the measure time.` : '- The meter found no post-merge response up to the measure time.',
];
const end = Math.max(...[...logText.matchAll(/\| End \| `([^`]+)` \|/g)].map((m) => Date.parse(m[1])).filter((n) => !Number.isNaN(n)));
const start = /\| Pipeline start \| `([^`]+)` \|/.exec(logText)?.[1];
const section = [
  `## Re-measure: ${fid}`,
  '',
  'ADR-0073 drafts this section from the meter output. It compares with the baseline and the last two re-measures.',
  '',
  '| Field | Value |',
  '|-------|-------|',
  `| Feature | \`${fid}\` |`,
  `| PR | ${prLink} |`,
  `| Change | ${goal} |`,
  `| Run window | \`${start}\` to \`${new Date(end).toISOString().replace(/\.\d{3}Z$/, 'Z')}\` |`,
  `| Measured | \`${now}\` |`,
  `| Command | \`node ravintio-north-star/scripts/remeasure-draft.mjs ${fid} --pr ${pr} --body {file}\`, which runs \`token-meter.mjs ${log}\` with and without \`--until ${now}\` |`,
  '',
  '### Input tokens',
  '',
  '| Phase | Uncached | Cache read | Cache write | Total | Responses |',
  '|-------|----------|------------|-------------|-------|-----------|',
  ...plain.phases.map((p) => cells(p.phase, p)),
  cells('Total', plain.total),
  ...(postMerge ? [cells('post-merge (with `--until`)', postMerge)] : []),
  cells('Total with `--until`', withUntil.total),
  '',
  `### Change from the baseline and the last two re-measures`,
  '',
  ...changeTable,
  '',
  '### Notes',
  '',
  ...notes,
  '',
].join('\n');

// 5. The report.
const results = [
  `- In ${short}, the run used ${run.responses} responses${last ? ` against ${last.total.responses} in ${last.short}` : ''}.`,
  `- The total ${moved(run.total, lastTotal?.total ?? baseline.total)} to ${grouped(run.total)}, which is ${pct(run.total, baseline.total).slice(1)} ${side(run.total, baseline.total)} the baseline.`,
  `- The mean per response ${moved(runMean, last ? mean(lastTotal) : baseMean)}${last ? ` ${pct(runMean, mean(lastTotal)).slice(1)}` : ''}, to ${grouped(runMean)}. It sits ${pct(runMean, baseMean).slice(1)} ${side(runMean, baseMean)} the baseline of ${grouped(baseMean)}.`,
];
const insertAfterTable = (text, heading, line) => {
  const lines = text.split('\n');
  const at = lines.indexOf(heading);
  if (at < 0) refuse(`${REPORT} has no ${heading} section`);
  let lastRow = -1;
  for (let i = at + 1; i < lines.length && !lines[i].startsWith('## '); i++) if (lines[i].startsWith('| ')) lastRow = i;
  if (lastRow < 0) refuse(`${REPORT} has no table under ${heading}`);
  lines.splice(lastRow + 1, 0, line);
  return lines.join('\n');
};
let report = reportText.replace(/^\*\*Achieved:\*\* .*$/m, `**Achieved:** ${now}`);
report = insertAfterTable(report, '## Shipped features', `| ${row.order} | ${fid} | ${row.title} | ${prLink} | ${version} |`);
report = insertAfterTable(report, '## Measurements', `| ${short} ${row.title} | ${run.total} | ${run.responses} | ${runMean} | ${pct(run.total, baseline.total)} | ${pct(runMean, baseMean)} |`);
const bullets = /^The results:\n\n(?:- .*\n)+/m;
if (!bullets.test(report)) refuse(`${REPORT} has no "The results:" bullets`);
report = report.replace(bullets, `The results:\n\n${results.join('\n')}\n`);

// 6. The PR body.
const body = [
  '## Summary',
  '',
  `- Records the merge of PR #${pr} and the re-measure of ${fid} in \`${BASELINE}\`.`,
  `- Updates \`${REPORT}\` with row ${row.order}.`,
  '- Sets `status: achieved` in `plan/north-star.md`, since no planned row remains.',
  '',
  '## Result',
  '',
  ...results,
  '',
  '## Test plan',
  '',
  '- CI runs the full suite and the prose check.',
  '',
].join('\n');

writeFileSync(BASELINE, `${baselineText.trimEnd()}\n\n${section}`);
writeFileSync(REPORT, report);
writeFileSync(bodyFile, body);
process.stdout.write([
  `remeasure-draft: wrote ${BASELINE}, ${REPORT}, and ${bodyFile}`,
  `Review: ${BASELINE} Notes: add the run context, such as avoidable errors and the session start.`,
  `Review: ${REPORT} Summary: rewrite the opening paragraph for row ${row.order}.`,
  `Review: ${REPORT} Measurements: fix the run label and add a note under the table.`,
  '',
].join('\n'));
