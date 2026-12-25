#!/usr/bin/env node
// Records and compares the failing suites on the base commit (0000385 REQ-002).
//
// Usage:
//   node baseline-failures.mjs record <runner-output|-> [--file path]
//   node baseline-failures.mjs check  <runner-output|-> [--file path]
//
// The input is runner output, read from a file or from stdin when the argument
// is "-". The totals line picks the format (0000013 ADR-0017).
//   Pack runner: run-tests.sh output. The names come from the "Failed suites:"
//   list, and the "Feature suites:" line marks a finished run.
//   TAP: node --test output. Each "not ok" line with no indent names one failed
//   top-level test. A "# TODO" line does not count, and other directives drop
//   from the name. The "# tests {n}" line marks a finished run.
//   record  writes the names to plan/current/baseline-failures.md and exits 0.
//           If the input has no totals line, the run did not finish. record
//           then exits 2 and writes no file (0000549 REQ-001).
//   check   prints "inherited: {name}" for a suite the baseline lists and
//           "new: {name}" for any other, and exits 1 when any suite is new.
//           A missing baseline file is an error: check prints "no baseline
//           recorded" to stderr and exits 1 (0000549 REQ-002).
// On any other failure the script prints one line to stderr and exits 2.

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_FILE = path.join('plan', 'current', 'baseline-failures.md');

function fail(message) {
  process.stderr.write(`baseline-failures: ${message}\n`);
  process.exit(2);
}

export function parseFailedSuites(text) {
  const names = [];
  let inList = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^Failed suites:\s*$/.test(line)) { inList = true; continue; }
    if (!inList) continue;
    const m = /^\s{2,}(\S.*?)\s*$/.exec(line);
    if (m) names.push(m[1]);
    else inList = false;
  }
  return [...new Set(names)];
}

export function isTap(text) {
  return !/^Feature suites:/m.test(text) && /^# tests \d+\s*$/m.test(text);
}

export function parseTapFailures(text) {
  const names = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^not ok \d+ - (.*?)\s*$/.exec(line);
    if (!m) continue;
    const [name, directive = ''] = m[1].split(/ # /, 2);
    if (/^TODO\b/i.test(directive)) continue;
    names.push(name.trim());
  }
  return [...new Set(names)];
}

export function parseFailures(text) {
  return isTap(text) ? parseTapFailures(text) : parseFailedSuites(text);
}

export function hasTotalsLine(text) {
  return /^Feature suites:/m.test(text) || /^# tests \d+\s*$/m.test(text);
}

export function parseBaseline(text) {
  const names = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^- `([^`]+)`\s*$/.exec(line);
    if (m) names.push(m[1]);
  }
  return names;
}

function readInput(arg) {
  if (!arg) fail('record and check need a runner output file, or - for stdin');
  try {
    return fs.readFileSync(arg === '-' ? 0 : arg, 'utf8');
  } catch (err) {
    return fail(`cannot read ${arg === '-' ? 'stdin' : arg}: ${err.code || err.message}`);
  }
}

function main(argv) {
  const [mode, input, ...rest] = argv;
  let file = DEFAULT_FILE;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--file') {
      if (i + 1 >= rest.length) fail('--file needs a path');
      file = rest[++i];
    } else fail(`unknown argument ${rest[i]}`);
  }
  if (mode !== 'record' && mode !== 'check') fail('first argument must be record or check');
  const text = readInput(input);
  const current = parseFailures(text);

  if (mode === 'record') {
    if (!hasTotalsLine(text)) fail('the runner output has no "Feature suites:" or "# tests" totals line, so the run did not finish');
    const body = [
      '# Baseline failures',
      '',
      'Suites that fail on the base commit. P3 reports these as inherited and stops only on other failures.',
      '',
      ...(current.length ? current.map((n) => `- \`${n}\``) : ['None.']),
      '',
    ].join('\n');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
    process.stdout.write(`recorded ${current.length} baseline failure(s) in ${file}\n`);
    return 0;
  }

  let baseline = [];
  try {
    baseline = parseBaseline(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') fail(`cannot read ${file}: ${err.code || err.message}`);
    process.stderr.write(`baseline-failures: no baseline recorded at ${file}\n`);
    return 1;
  }
  let fresh = 0;
  for (const name of current) {
    if (baseline.includes(name)) process.stdout.write(`inherited: ${name}\n`);
    else { process.stdout.write(`new: ${name}\n`); fresh++; }
  }
  return fresh > 0 ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('baseline-failures.mjs')) {
  process.exit(main(process.argv.slice(2)));
}
