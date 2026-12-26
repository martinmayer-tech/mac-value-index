import {readFile} from 'node:fs/promises';
import path from 'node:path';

import {
  hardwareIssues,
  listingSnapshotSchema,
  resultsSchema,
  sampleListing,
  samplePcListing,
  sampleSnapshot,
} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';
import {z} from 'zod';

const RESULTS_FILE = path.join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  'results',
  '2026-12-06',
  'results.json',
);

function messages(result: {
  success: boolean;
  error?: {issues: {path: PropertyKey[]; message: string}[]};
}): string[] {
  return (result.error?.issues ?? []).map(
    issue => `${issue.path.join('.')}: ${issue.message}`,
  );
}

describe('req-001-pc-hardware-fields: PC hardware fields', () => {
  it('AC-1: parses a snapshot with a Mac and a PC listing', () => {
    const snapshot = sampleSnapshot([sampleListing(), samplePcListing()]);
    const parsed = listingSnapshotSchema.parse(snapshot);
    expect(parsed.listings[1]).toMatchObject({
      chipId: null,
      cpuId: 'intel-core-ultra-7-155h',
      gpuId: 'intel-arc-8-cores-igpu',
    });
  });

  it('AC-2: refuses a Mac with parts and a PC without a GPU', () => {
    const mac = sampleListing({cpuId: 'intel-core-ultra-7-155h'});
    const pc = {...samplePcListing(), gpuId: undefined};
    const result = listingSnapshotSchema.safeParse(sampleSnapshot([mac, pc]));
    expect(messages(result)).toEqual([
      'listings.0: a mac listing takes no cpuId or gpuId',
      'listings.1: a laptop-pc listing needs a gpuId',
    ]);
  });

  it('AC-2: refuses a Mac without a chip and a PC with one', () => {
    expect(hardwareIssues(sampleListing({chipId: null}))).toEqual([
      'a mac listing needs a chipId',
    ]);
    expect(hardwareIssues(samplePcListing({chipId: 'm4-pro-12c-16g'}))).toEqual(
      ['a laptop-pc listing takes no chipId'],
    );
  });

  it('AC-3: parses the 2026-12-06 results with no parts', async () => {
    const raw = z
      .record(z.string(), z.unknown())
      .parse(JSON.parse(await readFile(RESULTS_FILE, 'utf8')));
    const results = resultsSchema.parse(raw);
    expect(results.listings.length).toBeGreaterThan(0);
    expect(results.pcParts).toBeUndefined();
    expect(
      results.listings.every(
        listing => listing.parts === undefined && listing.chip !== null,
      ),
    ).toBe(true);
  });
});
