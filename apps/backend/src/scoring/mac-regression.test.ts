// req-003 (0000001): committed results must match a rebuild from committed inputs.
// ADR-0010 moved the GPU share to OpenCL, so the 2026-12-06 baseline changed once.
// Inputs go through the same loaders the `score` and `report` commands use.

import {readFile} from 'node:fs/promises';
import path from 'node:path';

import {describe, expect, it} from 'vitest';

import {
  readChips,
  readProfiles,
  readResults,
  readSnapshot,
  Repository,
  stableJson,
} from '../io/files.js';
import {renderCsv} from '../report/csv.js';
import {renderReport} from '../report/markdown.js';

import {buildResults} from './build-results.js';

const DATE = '2026-12-06';
const ROOT = path.resolve(import.meta.dirname, '..', '..', '..', '..');
const repository = new Repository(ROOT);

// The north star holds the same snapshot and the same profiles to
// byte-identical results, so the rebuild uses the baseline's profiles only.
// A profile added later, such as homelab (ADR-0021), is not in the baseline.
async function buildCurrentResults() {
  const baseline = new Set(
    (await readResults(repository, DATE)).profiles.map(
      result => result.profile.id,
    ),
  );
  return buildResults(
    await readSnapshot(repository, DATE),
    await readChips(repository),
    (await readProfiles(repository)).filter(profile =>
      baseline.has(profile.id),
    ),
  );
}

/** Ranking and exclusions per profile, the parts AC-1 compares. */
function rankingsOf(results: Awaited<ReturnType<typeof readResults>>) {
  return Object.fromEntries(
    results.profiles.map(result => [
      result.profile.id,
      {ranking: result.ranking, exclusions: result.exclusions},
    ]),
  );
}

describe('req-003-mac-rankings-unchanged: Mac rankings stay identical', () => {
  it('AC-1 keeps every profile ranking and exclusion equal to the committed results.json', async () => {
    const built = await buildCurrentResults();
    const committed = await readResults(repository, DATE);

    expect(rankingsOf(built)).toEqual(rankingsOf(committed));
  });

  it('AC-2 keeps report.md and ranking.csv byte-identical to the committed files', async () => {
    const built = await buildCurrentResults();
    const dir = path.join(ROOT, 'results', DATE);

    expect(renderReport(built)).toBe(
      await readFile(path.join(dir, 'report.md'), 'utf8'),
    );
    expect(renderCsv(built)).toBe(
      await readFile(path.join(dir, 'ranking.csv'), 'utf8'),
    );
  });

  it('AC-3 keeps results.json text byte-identical to the committed file', async () => {
    const built = await buildCurrentResults();
    const committedText = await readFile(
      path.join(ROOT, 'results', DATE, 'results.json'),
      'utf8',
    );

    expect(stableJson(built)).toBe(committedText);
  });
});
