#!/usr/bin/env node
// Reports a run's input tokens per build-log phase (0000043 ADR-0036).
//
// Usage: node token-meter.mjs <build-log> [--transcripts <dir>] [--until <time|now>] [--json]
//
// The script reads the Pipeline start and each phase Start and End from the build log.
// An End of "pending" reads as now. The run window runs from the Pipeline start to the
// latest End. --until moves the window end to that time (ADR-0056), and --until now to the clock. It reads every *.jsonl
// file in the transcript folder and in each {session}/subagents/ folder. It counts each
// assistant response once by message id and skips responses outside the window. A response
// inside the window but outside every phase block counts under "between phases". A response
// after the latest End counts under "post-merge".
//
// Without --transcripts, the default folder is ~/.claude/projects/{slug}. The slug is the
// working directory with each "/" and "." replaced by "-".
// The output holds counts only and never holds message text.
// It refuses with exit 2, one stderr line, and empty stdout when it cannot read the
// build log or the folder, when --transcripts has no value, or when the log has no
// readable Pipeline start.

import { readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const USAGE = 'usage: token-meter.mjs <build-log> [--transcripts <dir>] [--until <time|now>] [--json]';

function refuse(message) {
  process.stderr.write(`token-meter: ${message}\n`);
  process.exit(2);
}

function parseArgs(args) {
  const log = args[0];
  if (!log || log.startsWith('--')) refuse(USAGE);
  const flag = args.indexOf('--transcripts');
  let folder = join(homedir(), '.claude', 'projects', process.cwd().replace(/[/.]/g, '-'));
  if (flag > 0) {
    folder = args[flag + 1];
    if (!folder || folder.startsWith('--')) refuse('--transcripts needs a folder');
  }
  let until;
  const untilFlag = args.indexOf('--until');
  if (untilFlag > 0) {
    const value = args[untilFlag + 1];
    if (!value || value.startsWith('--')) refuse('--until needs a time');
    // now reads the clock, so no one types a time (0000084, ADR-0070).
    until = value === 'now' ? Date.now() : Date.parse(value);
    if (Number.isNaN(until)) refuse('--until is not a time');
  }
  return { log, folder, json: args.includes('--json'), until };
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (err) {
    return refuse(`cannot read ${path}: ${err.code || err.message}`);
  }
}

const field = (text, label) => new RegExp(`\\| ${label} \\| \`([^\`]+)\` \\|`).exec(text)?.[1];

function parsePipelineStart(text) {
  const value = field(text, 'Pipeline start');
  const start = value === undefined ? NaN : Date.parse(value);
  if (Number.isNaN(start)) refuse('the log has no readable Pipeline start');
  return start;
}

function parsePhases(text, now) {
  const phases = [];
  for (const block of text.split(/^(?=### P\d+:)/m).filter((b) => /^### P\d+:/.test(b))) {
    const name = /^### (P\d+):/.exec(block)[1];
    const start = field(block, 'Start');
    const end = field(block, 'End');
    if (start === undefined || end === undefined) continue;
    const from = Date.parse(start);
    const to = end === 'pending' ? now : Date.parse(end);
    if (Number.isNaN(from) || Number.isNaN(to)) continue;
    phases.push({ phase: name, from, to });
  }
  return phases;
}

function listTranscripts(folder) {
  const files = [];
  try {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.jsonl')) files.push(join(folder, entry.name));
      if (entry.isDirectory()) files.push(...listSubagentTranscripts(join(folder, entry.name, 'subagents')));
    }
  } catch (err) {
    refuse(`cannot read ${folder}: ${err.code || err.message}`);
  }
  return files;
}

function listSubagentTranscripts(dir) {
  try {
    return readdirSync(dir).filter((name) => name.endsWith('.jsonl')).map((name) => join(dir, name));
  } catch {
    // A session folder with no subagents folder has nothing to add.
    return [];
  }
}

function* assistantResponses(files) {
  for (const file of files) {
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const line of content.split('\n')) {
      try {
        yield JSON.parse(line);
      } catch {
        // A line that is not JSON is skipped.
      }
    }
  }
}

const zero = () => ({ uncached: 0, cacheRead: 0, cacheWrite: 0, total: 0, responses: 0 });

function tally(files, phases, pipelineStart, windowEnd, latestEnd) {
  const rows = phases.map((p) => ({ phase: p.phase, ...zero() }));
  const between = { phase: 'between phases', ...zero() };
  const postMerge = { phase: 'post-merge', ...zero() };
  const seen = new Set();
  for (const entry of assistantResponses(files)) {
    const usage = entry?.type === 'assistant' ? entry.message?.usage : undefined;
    const id = entry?.message?.id;
    if (!usage || !id || seen.has(id)) continue;
    const at = Date.parse(entry.timestamp);
    if (Number.isNaN(at) || at < pipelineStart || at > windowEnd) continue;
    seen.add(id);
    const index = phases.findIndex((p) => at >= p.from && at < p.to);
    let row = between;
    if (index >= 0) row = rows[index];
    else if (at > latestEnd) row = postMerge;
    row.uncached += usage.input_tokens || 0;
    row.cacheRead += usage.cache_read_input_tokens || 0;
    row.cacheWrite += usage.cache_creation_input_tokens || 0;
    row.responses += 1;
  }
  if (between.responses > 0) rows.push(between);
  if (postMerge.responses > 0) rows.push(postMerge);
  const total = zero();
  for (const row of rows) {
    row.total = row.uncached + row.cacheRead + row.cacheWrite;
    for (const key of Object.keys(total)) total[key] += row[key];
  }
  return { rows, total };
}

function renderTable({ rows, total }) {
  const cells = (label, r) => `| ${label} | ${r.uncached} | ${r.cacheRead} | ${r.cacheWrite} | ${r.total} | ${r.responses} |`;
  return [
    '| Phase | Uncached | Cache read | Cache write | Total | Responses |',
    '|-------|----------|------------|-------------|-------|-----------|',
    ...rows.map((r) => cells(r.phase, r)),
    cells('Total', total),
  ].join('\n');
}

const { log, folder, json, until } = parseArgs(process.argv.slice(2));
const text = readText(log);
const pipelineStart = parsePipelineStart(text);
const phases = parsePhases(text, Date.now());
const latestEnd = Math.max(pipelineStart, ...phases.map((p) => p.to));
if (until !== undefined && until < latestEnd) refuse('--until is before the latest End');
const windowEnd = until ?? latestEnd;
const result = tally(listTranscripts(folder), phases, pipelineStart, windowEnd, latestEnd);

process.stdout.write(json ? `${JSON.stringify({ phases: result.rows, total: result.total })}\n` : `${renderTable(result)}\n`);
