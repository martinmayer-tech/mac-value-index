// Reads the run facts that run-start.mjs prints and the drafts fill (0000080, ADR-0066).
// Each reader takes the repo root and returns null or an empty list when a source is
// missing, so a caller never fails on a fact.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function dirs(path) {
  try {
    return readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  } catch {
    return [];
  }
}

function read(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
}

// Archive folders in the order their runs started. Row ids no longer follow ship
// order, so the Pipeline start in each build log decides. An archive with no start
// sorts first, by name, so a readable start always wins the last place.
export function archivesByStart(root = '.') {
  const names = dirs(join(root, 'plan/_archive')).filter((n) => /^\d{7}-.+-\d{4}-\d{2}-\d{2}$/.test(n));
  const start = (n) => read(join(root, 'plan/_archive', n, 'build-log.md')).match(/Pipeline start\s*\|\s*`?(\d{4}-\d{2}-\d{2}T[\d:]+Z)/)?.[1] ?? '';
  return names
    .map((n) => ({ n, s: start(n) }))
    .sort((a, b) => (a.s === b.s ? a.n.localeCompare(b.n) : a.s.localeCompare(b.s)))
    .map((x) => x.n);
}

// The feature id of an archive folder name.
export const archiveId = (name) => name.replace(/-\d{4}-\d{2}-\d{2}$/, '');

// The PR number in a feature's changelog, or null.
export function prOf(root, id) {
  const dir = join(root, 'plan/changelog');
  const file = existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(`${id}-`)).sort().pop() : undefined;
  return file ? read(join(dir, file)).match(/^\*\*PR:\*\*\s*\[#(\d+)\]/m)?.[1] ?? null : null;
}

// The current version from product.yml, or null.
export function versionOf(root = '.') {
  const m = read(join(root, 'product.yml')).match(/^version:\s*["']?(\d+)\.(\d+)(?:\.(\d+))?["']?\s*$/m);
  return m ? { current: `${m[1]}.${m[2]}.${m[3] ?? 0}`, next: `${m[1]}.${Number(m[2]) + 1}.0` } : null;
}

// Open backlog ids.
export const openBacklog = (root = '.') => dirs(join(root, 'plan/backlog')).filter((n) => /^\d{7}-/.test(n)).map((n) => n.slice(0, 7));

// The roadmap row for a feature id: { order, title }, or null.
export function roadmapRow(root, fid) {
  const row = read(join(root, 'plan/roadmap.md')).split('\n').find((l) => l.includes(`| ${fid} |`));
  const cells = row?.split('|').map((c) => c.trim());
  return cells && cells.length > 3 ? { order: cells[1], title: cells[3] } : null;
}

// Each re-measure section of plan/token-baseline.md in file order (0000094, ADR-0074):
// { id, short, mean, p0 }. The mean is the Total row's total over its responses, and
// p0 is the P0 row's response count, or null. A section with no Total row is skipped.
export function remeasures(root = '.') {
  return read(join(root, 'plan/token-baseline.md')).split(/^## Re-measure: /m).slice(1).map((part) => {
    const id = part.slice(0, part.indexOf('\n')).trim();
    const row = (name) => part.split('\n').find((l) => l.startsWith(`| ${name} |`))?.split('|').map((c) => c.trim());
    const total = row('Total');
    const p0 = row('P0');
    if (!/^\d{7}-/.test(id) || !total || !Number(total[6])) return null;
    return { id, short: id.slice(0, 7), mean: Math.round(Number(total[5]) / Number(total[6])), p0: p0 ? Number(p0[6]) : null };
  }).filter(Boolean);
}
