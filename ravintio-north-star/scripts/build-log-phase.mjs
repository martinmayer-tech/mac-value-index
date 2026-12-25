#!/usr/bin/env node
// Writes the build-log header, phase blocks, log lines, and the Summary (0000035 ADR-0029).
//
// Usage: node build-log-phase.mjs <command> [args] [--log path]
//   init <feature-id> [--speed standard|fast] [--tool T] [--primary-model M] [--cheaper-model M]
//        Writes the template header and "## Phase Log". Refuses an existing log.
//        Creates the log folder when it is missing (0000036).
//   open <n> --skills S [--tier primary|cheaper] [--notes N]
//        Appends a "### P<n>: {name}" block with Start read from the clock. Refuses n outside
//        0 to 4, a second block for n, or another open block (End still "pending").
//   close <n> [--agents N] [--mcp N] [--batches N]
//        Fills End, Wall clock, and Wall clock (s), sets any counts given, and adds
//        "- Complete: P<n> ({time})". Refuses a missing or closed block.
//   line <text>
//        Adds "- {text} ({time})" inside the newest block.
//   summary --self-corrections N [--skipped list]
//        Closes P4 and appends the Summary, with each total worked out from the blocks.
//   confirm [--design F]: the design stamp and the confirmed line (0000081)
//   next <n> --skills S: closes P<n> and opens P<n+1>, with the close and open flags (0000083)
//        Refuses an existing Summary or a P4 block that is not open.
//
// The script reads the clock and writes each time itself, so no session types one.
// RAVINTIO_MARK_CLOCK replaces the clock for tests, in the ISO-8601 UTC form.
// The default log is plan/current/build-log.md. A refusal exits 2 with one stderr line and
// changes no file. build-log-close.mjs still resets P4 at the squash (ADR-0020).

import { readFileSync, writeFileSync, lstatSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { checkText } from '../hooks/enforcement/prose-rules.mjs';

const NAMES = ['Discovery', 'Plan', 'Implement', 'Validate and Accept', 'Ship'];
// The argument form of each command, printed on an unknown command (0000077 REQ-003).
const USAGE = 'Use init <feature-id> [--speed S] | open <n> --skills S [--tier T] [--notes N] | ' +
  'close <n> [--agents N] [--mcp N] [--batches N] | line <text> | summary --self-corrections N [--skipped list] | ' +
  'confirm [--design F] | next <n> --skills S [close and open flags]';
const COMMANDS = {
  init: ['speed', 'tool', 'primary-model', 'cheaper-model'],
  open: ['skills', 'tier', 'notes'],
  close: ['agents', 'mcp', 'batches'],
  line: [],
  summary: ['self-corrections', 'skipped'],
  confirm: ['design'],
  next: ['skills', 'tier', 'notes', 'agents', 'mcp', 'batches'],
};

function refuse(message) {
  process.stderr.write(`build-log-phase: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const command = args.shift();
if (!command || !COMMANDS[command]) refuse(`unknown command ${command ?? '(none)'}. ${USAGE}`);

const positional = [];
const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const name = args[i].slice(2);
    if (name !== 'log' && !COMMANDS[command].includes(name)) refuse(`unknown flag ${args[i]} for ${command}`);
    if (i + 1 >= args.length) refuse(`${args[i]} needs a value`);
    flags[name] = args[++i];
  } else {
    positional.push(args[i]);
  }
}
for (const [name, value] of Object.entries(flags)) {
  if (/[\r\n|`]/.test(value)) refuse(`--${name} holds a line break, a pipe, or a backtick`);
}

const clock = process.env.RAVINTIO_MARK_CLOCK;
if (clock !== undefined && clock !== '' && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(clock)) {
  refuse('RAVINTIO_MARK_CLOCK must be an ISO-8601 UTC time');
}
const time = clock || new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
const log = flags.log ?? 'plan/current/build-log.md';

const seconds = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 1000);
const whole = (name) => {
  if (flags[name] === undefined) return undefined;
  if (!/^\d+$/.test(flags[name])) refuse(`--${name} must be a whole number`);
  return flags[name];
};

function read() {
  try {
    if (lstatSync(log).isSymbolicLink()) refuse(`${log} is a symlink`);
    return readFileSync(log, 'utf8');
  } catch {
    refuse(`cannot read ${log}`);
  }
}

// Splits the log into the part before "## Summary" (and its divider) and the rest.
function split(text) {
  const at = text.search(/^---\s*\n+## Summary|^## Summary/m);
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at)];
}

function blocks(text) {
  const out = [];
  const re = /^### P(\d): .*$/gm;
  const heads = [...text.matchAll(re)];
  heads.forEach((m, i) => {
    const end = i + 1 < heads.length ? heads[i + 1].index : split(text)[0].length;
    out.push({ n: Number(m[1]), start: m.index, end, body: text.slice(m.index, end) });
  });
  return out;
}

const field = (body, name) => {
  const m = body.match(new RegExp(`^\\| ${name.replace(/[()]/g, '\\$&')} \\| \`?([^|\`]*?)\`? \\|$`, 'm'));
  return m ? m[1] : null;
};
const isOpen = (b) => field(b.body, 'End') === 'pending';

// Adds lines at the end of the newest block, above any Summary.
function append(text, lines) {
  const [head, tail] = split(text);
  const body = head.replace(/\n*$/, '\n') + lines.map((l) => `${l}\n`).join('');
  return tail ? `${body}\n${tail}` : body;
}

function closeBlock(text, b, counts) {
  const start = field(b.body, 'Start');
  const secs = seconds(start, time);
  if (!(secs >= 0)) refuse(`P${b.n}: the clock reads ${time}, before its Start ${start}`);
  let body = b.body
    .replace(/^\| End \| `pending` \|$/m, `| End | \`${time}\` |`)
    .replace(/^\| Wall clock \| `pending` \|$/m, `| Wall clock | \`${Math.floor(secs / 60)}\` |`)
    .replace(/^\| Wall clock \(s\) \| `pending` \|$/m, `| Wall clock (s) | \`${secs}\` |`);
  for (const [name, row] of [['agents', 'Agents spawned'], ['mcp', 'MCP calls'], ['batches', 'Parallel task batches']]) {
    if (counts[name] !== undefined) body = body.replace(new RegExp(`^\\| ${row} \\| \`\\d+\` \\|$`, 'm'), `| ${row} | \`${counts[name]}\` |`);
  }
  return text.slice(0, b.start) + body + text.slice(b.end);
}

function write(text) {
  writeFileSync(log, text);
}

if (command === 'init') {
  const id = positional[0];
  if (!id || !/^\d{7}-[a-z0-9-]+$/.test(id)) refuse('init needs a feature id such as 0000035-phase-block-script');
  if (existsSync(log)) refuse(`${log} exists. Append with open instead`);
  const speed = flags.speed ?? 'standard';
  if (!['standard', 'fast'].includes(speed)) refuse('--speed must be standard or fast');
  try {
    mkdirSync(dirname(log), { recursive: true });
  } catch {
    refuse(`cannot create the folder for ${log}`);
  }
  write(`---
title: "Build Log - ${id}"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - ${id}

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | \`${id}\` |
| Pipeline start | \`${time}\` |
| Tool | \`${flags.tool ?? 'claude-code'}\` |
| Primary model | \`${flags['primary-model'] ?? 'primary tier'}\` |
| Cheaper model | \`${flags['cheaper-model'] ?? 'cheaper tier'}\` |
| Run speed | \`${speed}\` |

---

## Phase Log
`);
  process.stdout.write(`build-log-phase: wrote the header of ${log}\n`);
} else if (command === 'open' || command === 'next') {
  // next closes P{n} and opens P{n+1} with one clock read (0000083, ADR-0069).
  // Both steps are checked before the one write, so a refusal changes nothing.
  const range = command === 'next' ? /^[0-3]$/ : /^[0-4]$/;
  if (!range.test(positional[0] ?? '')) refuse(`${command} needs a phase number from 0 to ${command === 'next' ? 3 : 4}`);
  const n = Number(positional[0]) + (command === 'next' ? 1 : 0);
  if (!flags.skills) refuse(`${command} needs --skills`);
  const tier = flags.tier ?? 'primary';
  if (!['primary', 'cheaper'].includes(tier)) refuse('--tier must be primary or cheaper');
  let text = read();
  let done = '';
  if (command === 'next') {
    const counts = { agents: whole('agents'), mcp: whole('mcp'), batches: whole('batches') };
    const b = blocks(text).find((x) => x.n === n - 1);
    if (!b) refuse(`P${n - 1} has no block`);
    if (!isOpen(b)) refuse(`P${n - 1} is already closed`);
    done = `- Complete: P${n - 1} (${time})`;
    text = append(closeBlock(text, b, counts), [done]);
  }
  const all = blocks(text);
  if (all.some((b) => b.n === n)) refuse(`P${n} already has a block`);
  const open = all.find(isOpen);
  if (open) refuse(`P${open.n} is still open. Close it first`);
  if (split(text)[1]) refuse('the log already has a Summary');
  const block = [
    '',
    `### P${n}: ${NAMES[n]}`,
    '',
    '| Field | Value |',
    '|-------|-------|',
    `| Start | \`${time}\` |`,
    '| End | `pending` |',
    '| Wall clock | `pending` |',
    '| Wall clock (s) | `pending` |',
    `| Model tier | ${tier} |`,
    `| Skills loaded | ${flags.skills} |`,
    '| Agents spawned | `0` |',
    '| MCP calls | `0` |',
    '| Parallel task batches | `0` |',
    `| Notes | \`${flags.notes ?? 'none'}\` |`,
  ];
  write(append(text, block));
  process.stdout.write(`${done ? `${done}\n` : ''}### P${n}: ${NAMES[n]} (Start ${time})\n`);
} else if (command === 'close') {
  if (!/^[0-4]$/.test(positional[0] ?? '')) refuse('close needs a phase number from 0 to 4');
  const n = Number(positional[0]);
  const counts = { agents: whole('agents'), mcp: whole('mcp'), batches: whole('batches') };
  const text = read();
  const b = blocks(text).find((x) => x.n === n);
  if (!b) refuse(`P${n} has no block`);
  if (!isOpen(b)) refuse(`P${n} is already closed`);
  write(append(closeBlock(text, b, counts), [`- Complete: P${n} (${time})`]));
  process.stdout.write(`- Complete: P${n} (${time})\n`);
} else if (command === 'line') {
  const textLine = positional.join(' ').trim();
  if (!textLine) refuse('line needs text');
  if (/[\r\n]/.test(textLine)) refuse('the text holds a line break');
  const logLine = `- ${textLine} (${time})`;
  // Checks the line against the prose rules before it is written (0000060 ADR-0050).
  const breaches = checkText(logLine);
  if (breaches.length) refuse(breaches.map((b) => `${b.rule}: ${b.detail}`).join(' / '));
  const text = read();
  if (!blocks(text).length) refuse('the log has no phase block');
  write(append(text, [logLine]));
  process.stdout.write(`${logLine}\n`);
} else if (command === 'confirm') {
  // Writes the design stamp with a time built in code, so no locale can change
  // its AM or PM (0000081, ADR-0067).
  const designFile = flags.design ?? 'plan/current/design.md';
  let design;
  try {
    design = readFileSync(designFile, 'utf8');
  } catch {
    refuse(`no design at ${designFile}`);
  }
  if (/^Agent confirmed against/m.test(design)) refuse(`${designFile} already holds a confirmation line`);
  const text = read();
  if (!blocks(text).length) refuse('the log has no phase block');
  const d = new Date(time);
  const pad = (n) => String(n).padStart(2, '0');
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  const hour = d.getUTCHours() % 12 || 12;
  const stamp = `${pad(d.getUTCDate())} ${month} ${d.getUTCFullYear()} @ ${pad(hour)}:${pad(d.getUTCMinutes())} ${d.getUTCHours() < 12 ? 'AM' : 'PM'} UTC`;
  const line = `Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: ${stamp}`;
  writeFileSync(designFile, `${design.replace(/\n*$/, '\n')}\n${line}\n`);
  write(append(text, [`- Design confirmed: agent (${time})`]));
  process.stdout.write(`${line}\n- Design confirmed: agent (${time})\n`);
} else if (command === 'summary') {
  const corrections = whole('self-corrections');
  if (corrections === undefined) refuse('summary needs --self-corrections');
  const text = read();
  if (split(text)[1]) refuse('the log already has a Summary');
  const p4 = blocks(text).find((b) => b.n === 4);
  if (!p4 || !isOpen(p4)) refuse('P4 has no open block');
  const pipelineStart = text.match(/^\| Pipeline start \| `([^`]+)` \|$/m)?.[1];
  if (!pipelineStart || Number.isNaN(Date.parse(pipelineStart))) refuse('the header has no Pipeline start time');
  const closed = append(closeBlock(text, p4, {}), [`- Complete: P4 (${time})`]);
  const all = blocks(closed);
  const sum = (pick) => all.reduce((acc, b) => acc + pick(b), 0);
  const agents = (b) => Number(field(b.body, 'Agents spawned') ?? 0);
  const tier = (b) => (field(b.body, 'Model tier') ?? 'primary').trim();
  const total = seconds(pipelineStart, time);
  const summary = `
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | \`${(closed.match(/^- Complete: P\d /gm) ?? []).length}\` |
| Total wall clock | \`${Math.floor(total / 60)}\` |
| Total wall clock (s) | \`${total}\` |
| Total agents spawned | \`${sum(agents)}\` |
| Total MCP calls | \`${sum((b) => Number(field(b.body, 'MCP calls') ?? 0))}\` |
| Phases using parallelism | \`${all.filter((b) => Number(field(b.body, 'Parallel task batches') ?? 0) > 0).length}\` |
| Primary tier agent calls | \`${sum((b) => (tier(b) === 'primary' ? agents(b) : 0))}\` |
| Cheaper tier agent calls | \`${sum((b) => (tier(b) === 'cheaper' ? agents(b) : 0))}\` |
| Self-corrections | \`${corrections}\` |
| Phases skipped | \`${flags.skipped ?? 'none'}\` |
`;
  write(closed.replace(/\n*$/, '\n') + summary);
  process.stdout.write(`build-log-phase: closed P4 at ${time} and wrote the Summary\n`);
}
