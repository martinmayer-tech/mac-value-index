#!/usr/bin/env node
// Drafts the P4 records from a like run, and writes the PR request (0000079, ADR-0065).
//
// Usage, run from the repo root:
//   node ship-draft.mjs <feature-id> --from plan/_archive/<run>
//     Before the archive. Writes plan/changelog/<feature-id>-<date>.md from the like
//     run's changelog, and plan/current/build-report.md from its agent sections. It swaps
//     the id, the slug, the version, the date, and the PR line. It keeps a file that
//     exists, and prints a "Review:" line for each draft line that names another id.
//   node ship-draft.mjs <feature-id> --pr <file> --title <text> [--head <branch>]
//     After the archive. Writes the PR request JSON from the changelog, the acceptance
//     evidence, and the governance section. It runs check-attribution.mjs and a
//     credential scan first. On a match it exits 1, names the check, and writes no file.
//
// RAVINTIO_MARK_CLOCK replaces the clock for tests. The script runs no git write.
// A refusal exits 2 with one stderr line.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { roadmapRow } from './run-facts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REVIEW_CAP = 20;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CREDENTIALS = [/ghp_[A-Za-z0-9]{20,}/, /github_pat_[A-Za-z0-9_]{20,}/, /AKIA[0-9A-Z]{16}/, /\bsk-[A-Za-z0-9_-]{20,}/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];
const PENDING = '**PR:** pending. The north-star skill sets the link in its post-merge commit';

function refuse(message) {
  process.stderr.write(`ship-draft: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const opt = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const fid = args[0];
if (!fid || !/^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$/.test(fid)) refuse('malformed or missing feature id. Usage: ship-draft.mjs <feature-id> --from <archive> | --pr <file> --title <text>');

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exact = (s) => new RegExp(`(?<![\\w.])${escape(s)}(?![\\w])`, 'g');
const section = (text, heading) => {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) return '';
  const end = lines.findIndex((l, i) => i > start && /^#{1,2} /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
};
const changelogOf = (id) => {
  const dir = 'plan/changelog';
  const name = existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(`${id}-`) && f.endsWith('.md')).sort().pop() : undefined;
  return name ? join(dir, name) : undefined;
};

if (opt('--from')) draft(opt('--from'));
else if (opt('--pr')) request(opt('--pr'), opt('--title'), opt('--head'));
else refuse('give --from <archive> or --pr <file> --title <text>');

function draft(from) {
  const match = basename(from).match(/^(\d{7}-.+)-\d{4}-\d{2}-\d{2}$/);
  if (!match || !existsSync(from)) refuse(`no archive at ${from}`);
  const oldId = match[1];
  const clock = process.env.RAVINTIO_MARK_CLOCK ? new Date(process.env.RAVINTIO_MARK_CLOCK) : new Date();
  if (Number.isNaN(clock.getTime())) refuse('RAVINTIO_MARK_CLOCK is not an ISO-8601 time');
  const day = clock.toISOString().slice(0, 10);
  const human = `${day.slice(8)} ${MONTHS[clock.getUTCMonth()]} ${day.slice(0, 4)}`;
  const design = existsSync('plan/current/design.md') ? readFileSync('plan/current/design.md', 'utf8') : '';
  const version = design.match(/Version: \d+\.\d+\.\d+ to (\d+\.\d+\.\d+)/)?.[1];

  const swap = (text) => text
    .replace(exact(oldId), '\u0000A').replace(exact(oldId.slice(8)), '\u0000B')
    .split('\u0000A').join(fid).split('\u0000B').join(fid.slice(8));
  const reviews = [];
  let titleCheck = false;
  const write = (target, text) => {
    if (existsSync(target)) return console.log(`kept ${target}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
    console.log(`wrote ${target}`);
    text.split('\n').forEach((line, i) => {
      const ids = line.match(/(?<!\d)\d{7}(?!\d)/g) ?? [];
      if (ids.some((id) => id !== fid.slice(0, 7)) || (titleCheck && line.startsWith('**Feature:**'))) reviews.push(`Review: ${target}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
  };

  const oldLog = changelogOf(oldId);
  if (oldLog) {
    let text = swap(readFileSync(oldLog, 'utf8'))
      .replace(/^# Changelog \(([^,]+), [^)]*\)$/m, `# Changelog ($1, ${human})`)
      .replace(/^\*\*PR:\*\*.*$/m, PENDING);
    if (version) text = text.replace(/^\*\*Version:\*\* .*$/m, `**Version:** ${version}`);
    else console.log('Version: no "Version: a to b" line in plan/current/design.md. Set it by hand');
    // The title comes from the roadmap row, or a Review line names it (0000080, ADR-0066).
    const row = roadmapRow('.', fid);
    if (row) text = text.replace(/^\*\*Feature:\*\* .*$/m, `**Feature:** ${row.title}`);
    else titleCheck = true;
    write(join('plan/changelog', `${fid}-${day}.md`), text);
  } else {
    console.log(`Changelog: none for ${oldId}. Write it by hand`);
  }

  const report = join(from, 'build-report.md');
  if (existsSync(report)) {
    const text = readFileSync(report, 'utf8');
    const lines = text.split('\n');
    const start = lines.map((l) => l.startsWith('# Build report')).lastIndexOf(true);
    const end = lines.findIndex((l, i) => i > start && l.trim() === '## Workflow governance');
    const agent = lines.slice(Math.max(start, 0), end < 0 ? undefined : end).join('\n').trimEnd() + '\n';
    write('plan/current/build-report.md', swap(agent));
  } else {
    console.log(`Build report: none in ${from}. Write it by hand`);
  }
  for (const r of reviews.slice(0, REVIEW_CAP)) console.log(r);
  if (reviews.length > REVIEW_CAP) console.log(`Review: ${reviews.length - REVIEW_CAP} more line(s)`);
  console.log('Next: fix what differs from this run.');
}

function request(out, title, head) {
  if (!title) refuse('no --title');
  const log = changelogOf(fid);
  if (!log) refuse(`no changelog for ${fid} in plan/changelog`);
  const archives = existsSync('plan/_archive') ? readdirSync('plan/_archive').filter((d) => d.startsWith(`${fid}-`)).sort() : [];
  if (!archives.length) refuse(`no archive for ${fid}. Run run-archive.mjs first`);
  const archive = join('plan/_archive', archives.pop());
  const changelog = readFileSync(log, 'utf8');
  const evidence = existsSync(join(archive, 'acceptance-evidence.md'))
    ? readFileSync(join(archive, 'acceptance-evidence.md'), 'utf8').split('\n').slice(1).join('\n').trim()
    : 'not recorded';
  const report = existsSync(join(archive, 'build-report.md')) ? readFileSync(join(archive, 'build-report.md'), 'utf8') : '';
  const governance = section(report, '## Workflow governance');
  const body = [
    '## Summary', section(changelog, '## What changed'),
    '## Why', section(changelog, '## Why'),
    '## Validation', section(changelog, '## Validation results'),
    '## Acceptance evidence', evidence,
    governance ? `## Workflow governance\n\n${governance}` : 'Workflow governance: not measured (no section in the build report)',
  ].join('\n\n') + '\n';

  const scratch = mkdtempSync(join(tmpdir(), 'ship-draft-'));
  try {
    writeFileSync(join(scratch, 'body.md'), body);
    const check = spawnSync(process.execPath, [join(HERE, 'check-attribution.mjs'), join(scratch, 'body.md')], { encoding: 'utf8' });
    if (check.status !== 0) {
      process.stderr.write(`ship-draft: the attribution check failed on the PR body. ${check.stdout.trim()}\n`);
      process.exit(1);
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
  if (CREDENTIALS.some((re) => re.test(body))) {
    process.stderr.write('ship-draft: possible credential in the PR body. Remove it or confirm it is not a secret\n');
    process.exit(1);
  }
  let branch = head;
  if (!branch) {
    try {
      branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
    } catch {
      refuse('no --head, and git cannot name the branch');
    }
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ title: `${fid.slice(0, 7)}: ${title}`, head: branch, base: 'main', body }, null, 2) + '\n');
  console.log(`wrote ${out}`);
  console.log(`Next: gh api repos/{owner}/{repo}/pulls --input ${out}`);
}
