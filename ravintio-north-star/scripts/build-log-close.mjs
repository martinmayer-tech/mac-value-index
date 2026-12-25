#!/usr/bin/env node
// Closes the P4 block of an archived build log at the merge time (0000020 ADR-0020).
//
// Usage: node build-log-close.mjs <build-log> --end <ISO-8601 UTC time>
//
// Ship Step 3 writes a provisional P4 End before the archive and the PR. After the
// squash, the north-star skill runs this script with the merge time. It sets:
//   - the P4 "End" row to the given time
//   - the P4 "Wall clock" row to whole minutes from the P4 Start
//   - the P4 "Wall clock (s)" and Summary "Total wall clock (s)" rows to whole seconds,
//     where they exist (0000032)
//   - the Summary "Total wall clock" row to whole minutes from the Pipeline start
// It appends "- P4 closed: {time}" above the "---" divider before "## Summary".
// It refuses with exit 2, one stderr line, and no change when the log has no P4
// block, no Summary, or no Pipeline start, or when the end is before the P4 Start.

import { readFileSync, writeFileSync } from 'node:fs';

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

function refuse(message) {
  process.stderr.write(`build-log-close: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const log = args[0];
const at = args.indexOf('--end');
const end = at > 0 ? args[at + 1] : undefined;
if (!log || !end) refuse('usage: build-log-close.mjs <build-log> --end <ISO-8601 UTC time>');
if (!ISO.test(end)) refuse(`--end ${end} is not an ISO-8601 UTC time such as 2026-12-06T00:13:18Z`);

let text;
try {
  text = readFileSync(log, 'utf8');
} catch (err) {
  refuse(`cannot read ${log}: ${err.code || err.message}`);
}

const minutes = (from, to) => Math.floor((Date.parse(to) - Date.parse(from)) / 60000);
const seconds = (from, to) => Math.floor((Date.parse(to) - Date.parse(from)) / 1000);

const p4At = text.indexOf('### P4:');
const summaryAt = text.indexOf('## Summary');
if (p4At < 0) refuse('the log has no "### P4:" block');
if (summaryAt < 0 || summaryAt < p4At) refuse('the log has no "## Summary" after the P4 block');

const pipeline = /\| Pipeline start \| `([^`]+)` \|/.exec(text);
if (!pipeline || !ISO.test(pipeline[1])) refuse('the log has no readable Pipeline start');

let p4 = text.slice(p4At, summaryAt);
const start = /\| Start \| `([^`]+)` \|/.exec(p4);
if (!start || !ISO.test(start[1])) refuse('the P4 block has no readable Start');
if (Date.parse(end) < Date.parse(start[1])) refuse(`--end ${end} is before the P4 Start ${start[1]}`);
if (!/\| End \| `[^`]*` \|/.test(p4) || !/\| Wall clock \| `[^`]*` \|/.test(p4)) {
  refuse('the P4 block has no End or Wall clock row');
}

p4 = p4.replace(/\| End \| `[^`]*` \|/, `| End | \`${end}\` |`);
p4 = p4.replace(/\| Wall clock \| `[^`]*` \|/, `| Wall clock | \`${minutes(start[1], end)}\` |`);
p4 = p4.replace(/\| Wall clock \(s\) \| `[^`]*` \|/, `| Wall clock (s) | \`${seconds(start[1], end)}\` |`);

// Put the closed line above the divider that precedes the Summary, inside the P4 block.
const divider = p4.search(/\n---\s*\n\s*$/);
const line = `- P4 closed: ${end}\n`;
if (divider >= 0) p4 = p4.slice(0, divider + 1) + line + p4.slice(divider + 1);
else p4 = p4.replace(/\n*$/, '\n') + line + '\n';

let summary = text.slice(summaryAt);
if (!/\| Total wall clock \| `[^`]*` \|/.test(summary)) refuse('the Summary has no Total wall clock row');
summary = summary.replace(/\| Total wall clock \| `[^`]*` \|/, `| Total wall clock | \`${minutes(pipeline[1], end)}\` |`);
summary = summary.replace(/\| Total wall clock \(s\) \| `[^`]*` \|/, `| Total wall clock (s) | \`${seconds(pipeline[1], end)}\` |`);

writeFileSync(log, text.slice(0, p4At) + p4 + summary);
process.stdout.write(`build-log-close: P4 closed at ${end} in ${log}\n`);
