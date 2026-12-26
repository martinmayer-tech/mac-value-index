// req-003: the GPU share of every profile reads OpenCL (ADR-0010).

import {
  sampleChip,
  sampleChipsFile,
  sampleListing,
  sampleProfile,
  sampleSnapshot,
} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';

import {renderCsv} from '../report/csv.js';
import {renderReport} from '../report/markdown.js';

import {buildResults, chipHardware, classify} from './build-results.js';

const LOW = sampleChip({
  id: 'm4-pro-12c-16g',
  geekbench: {singleCore: 3800, multiCore: 20000, metal: 100000, openCl: 40000},
});
const HIGH = sampleChip({
  id: 'm4-pro-14c-20g',
  gpuCores: 20,
  geekbench: {singleCore: 3800, multiCore: 20000, metal: 100000, openCl: 60000},
});
const LISTINGS = [
  sampleListing({id: 'aaaaaaaaaaaaaaaa', chipId: LOW.id}),
  sampleListing({id: 'bbbbbbbbbbbbbbbb', chipId: HIGH.id}),
];
const results = buildResults(
  sampleSnapshot(LISTINGS),
  sampleChipsFile([LOW, HIGH]),
  [sampleProfile()],
);

describe('req-003-opencl-scoring: GPU share on OpenCL', () => {
  it('AC-1: ranks the higher OpenCL score higher on the GPU component', () => {
    const ranking = results.profiles[0]?.ranking ?? [];
    const gpuOf = (id: string) =>
      ranking.find(entry => entry.listingId === id)?.components.gpuAndBandwidth
        .raw;
    expect(gpuOf('bbbbbbbbbbbbbbbb')).toBeGreaterThan(
      gpuOf('aaaaaaaaaaaaaaaa') ?? Infinity,
    );
    expect(results.gpuBenchmark).toBe('opencl');
    expect(results.listings.map(listing => listing.chip?.openCl)).toEqual([
      40000, 60000,
    ]);
  });

  it('AC-2: excludes a chip with Metal but no OpenCL, naming OpenCL', () => {
    const metalOnly = sampleChip({
      geekbench: {
        singleCore: 3800,
        multiCore: 20000,
        metal: 100000,
        openCl: null,
      },
    });
    expect(
      classify(sampleListing(), chipHardware(metalOnly), sampleProfile()),
    ).toMatchObject({
      kind: 'excluded',
      exclusion: {
        reason: 'missing-benchmark',
        detail: 'No verified Geekbench OpenCL score for m4-pro-12c-16g.',
      },
    });
  });

  it('AC-3: names OpenCL in report.md and adds the CSV column', () => {
    expect(renderReport(results)).toContain(
      'single-core, multi-core and OpenCL scores',
    );
    expect(renderReport(results)).toContain('% normalised OpenCL score');
    const [header] = renderCsv(results).split('\n');
    expect(header?.split(',')).toContain('geekbench_opencl');
  });

  it('keeps the Metal wording for an older snapshot', () => {
    const older = {...results, gpuBenchmark: 'metal' as const};
    expect(renderReport(older)).toContain(
      'single-core, multi-core and Metal scores',
    );
  });
});
