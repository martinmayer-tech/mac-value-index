#!/usr/bin/env node
// Resets the session branch to the base after a squash (0000021 ADR-0021, extends ADR-0016).
//
// Usage: node branch-reset.mjs <branch> [--remote origin] [--base main]
//
// Run it after the PR close run ends, where the host allows one push branch only.
//   1. Refuse a dirty working tree: exit 2, with nothing fetched or pushed.
//   2. git fetch --prune {remote}
//   3. git checkout -B {branch} {remote}/{base}
//   4. git ls-remote --heads {remote} {branch}
//      - found:   git push --force-with-lease {remote} {branch}   prints "branch-reset: lease"
//      - missing: git push -u {remote} {branch}                    prints "branch-reset: upstream"
// A failed git call exits 2 with one stderr line. The script keeps no state.

import { execFileSync } from 'node:child_process';

function refuse(message) {
  process.stderr.write(`branch-reset: ${message}\n`);
  process.exit(2);
}

const args = process.argv.slice(2);
const branch = args[0];
if (!branch || branch.startsWith('-')) refuse('usage: branch-reset.mjs <branch> [--remote origin] [--base main]');
let remote = 'origin';
let base = 'main';
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--remote' && args[i + 1]) remote = args[++i];
  else if (args[i] === '--base' && args[i + 1]) base = args[++i];
  else refuse(`unknown argument ${args[i]}`);
}
for (const name of [branch, remote, base]) {
  if (!/^[\w./-]+$/.test(name)) refuse(`${name} is not a plain branch or remote name`);
}

function git(...gitArgs) {
  try {
    return execFileSync('git', gitArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (err) {
    const detail = String(err.stderr || err.message).trim().split('\n').pop();
    return refuse(`git ${gitArgs[0]} failed: ${detail}`);
  }
}

if (git('status', '--porcelain', '--untracked-files=no') !== '') {
  refuse('the working tree holds uncommitted changes. Commit or discard them first');
}

git('fetch', '--prune', remote);
git('checkout', '-q', '-B', branch, `${remote}/${base}`);
const found = git('ls-remote', '--heads', remote, branch) !== '';
if (found) {
  git('push', '-q', '--force-with-lease', remote, branch);
  process.stdout.write(`branch-reset: lease (${remote}/${branch} now at ${remote}/${base})\n`);
} else {
  git('push', '-q', '-u', remote, branch);
  process.stdout.write(`branch-reset: upstream (${remote}/${branch} created at ${remote}/${base})\n`);
}
