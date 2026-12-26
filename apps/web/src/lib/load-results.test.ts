import {cp, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';

import {resultsSchema} from '@mvi/contracts';
import {beforeEach, describe, expect, it} from 'vitest';

import {
  loadSnapshots,
  resultsDirectory,
  siteResultsSchema,
} from './load-results.js';
import {FIXTURE_RESULTS_DIR} from './test-fixture.js';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), 'mvi-web-'));
  await cp(FIXTURE_RESULTS_DIR, directory, {recursive: true});
});

async function edit(
  file: string,
  change: (text: string) => string,
): Promise<void> {
  const target = path.join(directory, file);
  await writeFile(target, change(await readFile(target, 'utf8')));
}

describe('loadSnapshots', () => {
  it('loads every snapshot, newest first, with report and CSV', async () => {
    const snapshots = await loadSnapshots(directory);
    expect(snapshots.map(snapshot => snapshot.date)).toEqual([
      '2026-11-14',
      '2026-10-31',
    ]);
    expect(snapshots.map(snapshot => snapshot.isLatest)).toEqual([true, false]);
    expect(snapshots[0]?.reportMarkdown).toContain('# Mac value index');
    expect(snapshots[0]?.rankingCsv.startsWith('rank,listing_id,')).toBe(true);
  });

  it('fails with the file name and the failing field', async () => {
    await edit('2026-11-14/results.json', text =>
      text.replace('"geekbenchVersion": "6"', '"geekbenchVersion": 6'),
    );
    await expect(loadSnapshots(directory)).rejects.toThrow(
      /results\/2026-11-14\/results\.json failed validation:\n {2}geekbenchVersion: /,
    );
  });

  it('fails on an unsupported schema version', async () => {
    await edit('2026-10-31/results.json', text =>
      text.replace('"schemaVersion": 1', '"schemaVersion": 2'),
    );
    await expect(loadSnapshots(directory)).rejects.toThrow(
      /results\/2026-10-31\/results\.json failed validation:\n {2}schemaVersion: unsupported version 2/,
    );
    await edit('index.json', text =>
      text.replace('"schemaVersion": 1', '"schemaVersion": 7'),
    );
    await expect(loadSnapshots(directory)).rejects.toThrow(
      /results\/index\.json failed validation/,
    );
  });

  it('fails when a file is missing, malformed or misplaced', async () => {
    await rm(path.join(directory, '2026-11-14', 'ranking.csv'));
    await expect(loadSnapshots(directory)).rejects.toThrow(
      'results/2026-11-14/ranking.csv failed validation',
    );
    await rm(path.join(directory, '2026-11-14', 'report.md'));
    await expect(loadSnapshots(directory)).rejects.toThrow(
      'results/2026-11-14/report.md failed validation',
    );
    await edit('2026-10-31/results.json', text =>
      text.replace(
        '"snapshotDate": "2026-10-31"',
        '"snapshotDate": "2026-10-30"',
      ),
    );
    await expect(loadSnapshots(directory)).rejects.toThrow(
      'snapshotDate: 2026-10-30 does not match the directory',
    );
    await writeFile(
      path.join(directory, '2026-10-31', 'results.json'),
      '{oops',
    );
    await expect(loadSnapshots(directory)).rejects.toThrow(
      'file is not valid JSON',
    );
    await rm(path.join(directory, 'index.json'));
    await expect(loadSnapshots(directory)).rejects.toThrow(
      'results/index.json failed validation:\n  file is missing or unreadable',
    );
  });
});

describe('resultsDirectory', () => {
  it('defaults to the repository results directory', () => {
    expect(resultsDirectory({}, '/repo/apps/web')).toBe(
      path.resolve('/repo/results'),
    );
    expect(resultsDirectory({MVI_RESULTS_DIR: ''}, '/repo/apps/web')).toBe(
      path.resolve('/repo/results'),
    );
  });

  it('can be pointed at a fixture', () => {
    expect(resultsDirectory({MVI_RESULTS_DIR: '/tmp/fixture'}, '/x')).toBe(
      path.resolve('/tmp/fixture'),
    );
  });
});

/** Turns the first listing of a results file into a PC laptop. */
async function withPcListing(date: string): Promise<string> {
  const file = path.join(directory, date, 'results.json');
  const text = await readFile(file, 'utf8');
  const results = resultsSchema.parse(JSON.parse(text));
  const [first, ...rest] = results.listings;
  if (first === undefined) {
    throw new Error('fixture has no listings');
  }
  const pc = {
    ...first,
    deviceClass: 'laptop-pc' as const,
    os: 'windows' as const,
    chipId: null,
    cpuId: 'intel-core-ultra-7-155h',
    gpuId: 'intel-arc-8-cores-igpu',
    chip: null,
    parts: {
      cpu: {
        id: 'intel-core-ultra-7-155h',
        name: 'Intel Core Ultra 7 155H',
        singleCore: 2377,
        multiCore: 12275,
      },
      gpu: {id: 'intel-arc-8-cores-igpu', name: 'Intel Arc', openCl: 30000},
      label: 'Intel Core Ultra 7 155H, Intel Arc',
    },
  };
  const changed = {...results, listings: [pc, ...rest]};
  expect(resultsSchema.safeParse(changed).success).toBe(true);
  await writeFile(file, JSON.stringify(changed));
  return first.id;
}

describe('req-004-site-pc-guard: PC rows stop the build', () => {
  it('AC-1: names the snapshot, the listing, and the row that adds PC rows', async () => {
    const id = await withPcListing('2026-11-14');
    await expect(loadSnapshots(directory)).rejects.toThrow(
      `results/2026-11-14/results.json failed validation:\n  listings.0: listing ${id} is a laptop-pc listing, and the site shows PC rows only from 0000004-site-class-filter`,
    );
  });

  it('AC-1: refuses PC rows in the content collection schema too', async () => {
    await withPcListing('2026-10-31');
    const raw: unknown = JSON.parse(
      await readFile(
        path.join(directory, '2026-10-31', 'results.json'),
        'utf8',
      ),
    );
    const result = siteResultsSchema.safeParse(raw);
    expect(result.error?.issues[0]?.message).toMatch(
      /laptop-pc listing, and the site shows PC rows only from 0000004/,
    );
  });

  it('AC-2: loads Mac snapshots with a chip on every listing', async () => {
    const snapshots = await loadSnapshots(directory);
    expect(
      snapshots.every(snapshot =>
        snapshot.results.listings.every(listing => listing.chip.family !== ''),
      ),
    ).toBe(true);
  });
});
