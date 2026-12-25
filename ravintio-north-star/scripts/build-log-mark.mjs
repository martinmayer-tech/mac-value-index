#!/usr/bin/env node
// Appends a RED, GREEN, or Done marker line to the build log (0000575 ADR-0348).
//
// Usage: node build-log-mark.mjs <RED|GREEN|Done> <unit> [--class C --tier T --effort E] [--log path]
// RED and GREEN take an optional --class. A unit with no executable check logs class docs (0000580).
//
// The script reads the clock and writes the time itself, so no session types one.
//   RED, GREEN   - {KIND}: {unit} ({time}), or {KIND}: {unit} ({class}, {time}) with --class
//   Done         - Done: {unit} ({class}, {tier}, {effort}, {time}). The three flags are required.
// The kind is not case sensitive. The default log is plan/current/build-log.md.
// The line goes above the "---" divider that precedes a "## Summary" heading, so it stays inside
// the newest phase block (0000630 ADR-0364). With no divider it goes before the heading.
// With no heading it goes at the end.
// A refusal exits 2 with one stderr line and changes no file. A refusal is a bad kind, a GREEN in
// the same second as the unit's latest RED under the test clock (0000032), a malformed RAVINTIO_MARK_CLOCK,
// a missing unit, a missing Done flag, a class outside the five unit classes, an inline or docs
// unit with no earlier RED and GREEN line (0000653), a log that does not exist, or a symlinked log.
// Under the real clock, that GREEN waits for the next second instead (0000081).

import { readFileSync, writeFileSync, lstatSync } from 'node:fs';

const KINDS = { red: 'RED', green: 'GREEN', done: 'Done' };
const CLASSES = ['content', 'code', 'test', 'config', 'docs'];

function refuse(message) {
  process.stderr.write(`build-log-mark: ${message}\n`);
  process.exit(2);
}

const positional = [];
const flags = {};
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const name = args[i].slice(2);
    if (!['class', 'tier', 'effort', 'log'].includes(name)) refuse(`unknown flag ${args[i]}`);
    if (i + 1 >= args.length) refuse(`${args[i]} needs a value`);
    flags[name] = args[++i];
  } else {
    positional.push(args[i]);
  }
}

if (positional.length === 0) refuse('Usage: build-log-mark.mjs <RED|GREEN|Done> <unit>');
const kind = KINDS[positional[0].toLowerCase()];
if (!kind) refuse(`unknown kind ${positional[0]}`);
const unit = positional.slice(1).join(' ').trim();
if (!unit) refuse('the unit is missing');
if (/[\r\n]/.test(unit)) refuse('the unit holds a line break');

// RAVINTIO_MARK_CLOCK replaces the clock for tests, in the ISO-8601 UTC form (0000032).
const clock = process.env.RAVINTIO_MARK_CLOCK;
if (clock !== undefined && clock !== '' && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(clock)) {
  refuse('RAVINTIO_MARK_CLOCK must be an ISO-8601 UTC time');
}
const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
let time = clock || now();
let line;
for (const name of ['class', 'tier', 'effort']) {
  if (flags[name] !== undefined && /[\r\n,()]/.test(flags[name])) refuse(`--${name} holds a character that breaks the line`);
}
if (kind === 'Done') {
  for (const need of ['class', 'tier', 'effort']) {
    if (!flags[need]) refuse(`Done needs --${need}`);
  }
  if (!CLASSES.includes(flags.class)) refuse(`the class ${flags.class} is not one of ${CLASSES.join(', ')}`);
  line = `- Done: ${unit} (${flags.class}, ${flags.tier}, ${flags.effort}, ${time})`;
} else {
  line = `- ${kind}: ${unit} (${flags.class ? `${flags.class}, ` : ''}${time})`;
}

const log = flags.log ?? 'plan/current/build-log.md';
let text;
try {
  if (lstatSync(log).isSymbolicLink()) refuse(`${log} is a symlink`);
  text = readFileSync(log, 'utf8');
} catch {
  refuse(`cannot read ${log}`);
}

if (kind === 'Done' && (flags.tier === 'inline' || flags.class === 'docs')) {
  // An inline or docs unit needs both markers before Done, as check 7 of build-log-check.mjs requires (0000653).
  const escaped = unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const word of ['RED', 'GREEN']) {
    if (!new RegExp(`^\\s*(?:[-*]\\s*)?${word}:\\s*${escaped}\\s+\\(`, 'm').test(text)) {
      refuse(`${flags.tier === 'inline' ? 'an inline' : 'a docs'} unit needs a "${word}: ${unit}" line before Done`);
    }
  }
}

if (kind === 'GREEN') {
  // A unit runs its check between RED and GREEN, so GREEN never shares the second of its RED (0000032).
  const escaped = unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const reds = [...text.matchAll(new RegExp(`^\\s*(?:[-*]\\s*)?RED:\\s*${escaped}\\s+\\((?:[^,)]*,\\s*)?([^,)]+)\\)\\s*$`, 'gm'))];
  const last = reds.length ? reds[reds.length - 1][1].trim() : null;
  if (last === time && clock) refuse(`GREEN falls in the same second as "RED: ${unit}". Run the unit's check, then mark GREEN`);
  if (last === time) {
    // Under the real clock the script waits for the next second instead (0000081, ADR-0067).
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000 - new Date().getMilliseconds() + 5);
    const next = now();
    line = line.replace(`${time})`, `${next})`);
    time = next;
  }
}

const lines = text.split('\n');
const at = lines.findIndex((l) => /^## Summary/.test(l));
if (at >= 0) {
  let insert = at;
  while (insert > 0 && lines[insert - 1].trim() === '') insert--;
  if (insert > 0 && lines[insert - 1].trim() === '---') {
    insert--;
    while (insert > 0 && lines[insert - 1].trim() === '') insert--;
  }
  lines.splice(insert, 0, line);
  writeFileSync(log, lines.join('\n'));
} else {
  writeFileSync(log, text.replace(/\n*$/, '\n') + line + '\n');
}
process.stdout.write(`${line}\n`);
