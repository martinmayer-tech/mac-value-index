// req-003: PC listings rank beside Macs from the parts table (ADR-0012,
// ADR-0013).

import {
  resultsSchema,
  sampleChip,
  sampleChipsFile,
  sampleListing,
  samplePcListing,
  sampleProfile,
  sampleSnapshot,
} from '@mvi/contracts';
import type {PcPartsFile} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';

import {renderCsv} from '../report/csv.js';
import {renderReport} from '../report/markdown.js';

import {buildResults, ScoringError} from './build-results.js';

const CHIP = sampleChip({
  geekbench: {singleCore: 3800, multiCore: 20000, metal: 100000, openCl: 60000},
  memoryBandwidthGbPerSec: 273,
});
const NOTEBOOKCHECK = 'https://www.notebookcheck.net/';
const PARTS: PcPartsFile = {
  schemaVersion: 1,
  geekbenchVersion: '6',
  retrievedDate: '2026-12-26',
  cpus: [
    {
      id: 'intel-core-ultra-7-155h',
      name: 'Intel Core Ultra 7 155H',
      singleCore: 2400,
      multiCore: 12000,
      benchmark: 'Geekbench 6.7 Single-Core',
      sourceUrl: `${NOTEBOOKCHECK}cpu.html`,
      retrievedDate: '2026-12-26',
      note: null,
    },
  ],
  gpus: [
    {
      id: 'intel-arc-8-cores-igpu',
      name: 'Intel Arc 8-Cores iGPU',
      openCl: 30000,
      benchmark: 'Geekbench 6.7 GPU OpenCL',
      sourceUrl: `${NOTEBOOKCHECK}gpu.html`,
      retrievedDate: '2026-12-26',
      note: null,
    },
    {
      id: 'qualcomm-adreno-x1-85',
      name: 'Qualcomm Adreno X1-85',
      openCl: null,
      benchmark: null,
      sourceUrl: `${NOTEBOOKCHECK}adreno.html`,
      retrievedDate: '2026-12-26',
      note: null,
    },
  ],
};
const MAC = sampleListing({id: 'aaaaaaaaaaaaaaaa', chipId: CHIP.id});
const PC = samplePcListing({id: 'bbbbbbbbbbbbbbbb'});
const NO_GPU_SCORE = samplePcListing({
  id: 'cccccccccccccccc',
  gpuId: 'qualcomm-adreno-x1-85',
});

function build(parts: PcPartsFile | null = PARTS) {
  return buildResults(
    sampleSnapshot([MAC, PC, NO_GPU_SCORE]),
    sampleChipsFile([CHIP]),
    [sampleProfile()],
    parts,
  );
}

describe('req-003-pc-scoring: PC listings beside Macs', () => {
  const results = build();
  const [profile] = results.profiles;

  it('AC-1: ranks a Mac and a PC in one list', () => {
    expect(resultsSchema.safeParse(results).success).toBe(true);
    expect(profile?.ranking.map(entry => entry.listingId).sort()).toEqual([
      'aaaaaaaaaaaaaaaa',
      'bbbbbbbbbbbbbbbb',
    ]);
  });

  it('AC-1: scores the PC GPU share on OpenCL alone', () => {
    const pc = profile?.ranking.find(entry => entry.listingId === PC.id);
    expect(pc?.components.gpuAndBandwidth.raw).toBeCloseTo(30000 / 60000, 12);
    expect(pc?.components.multiCore.raw).toBe(12000);
  });

  it('AC-1: copies the parts onto the PC result listing', () => {
    const listing = results.listings.find(item => item.id === PC.id);
    expect(listing?.chip).toBeNull();
    expect(listing?.parts).toEqual({
      cpu: {
        id: 'intel-core-ultra-7-155h',
        name: 'Intel Core Ultra 7 155H',
        singleCore: 2400,
        multiCore: 12000,
      },
      gpu: {
        id: 'intel-arc-8-cores-igpu',
        name: 'Intel Arc 8-Cores iGPU',
        openCl: 30000,
      },
      label: 'Intel Core Ultra 7 155H, Intel Arc 8-Cores iGPU',
    });
    expect(results.pcParts?.gpus.map(gpu => gpu.id)).toEqual([
      'intel-arc-8-cores-igpu',
      'qualcomm-adreno-x1-85',
    ]);
    const mac = results.listings.find(item => item.id === MAC.id);
    expect(mac !== undefined && 'parts' in mac).toBe(false);
  });

  it('AC-1: names the PC in the summary, report, and CSV', () => {
    const pc = profile?.ranking.find(entry => entry.listingId === PC.id);
    expect(pc?.summary).toMatch(
      /^Example 14 Intel Core Ultra 7 155H with Intel Arc 8-Cores iGPU 32GB 1TB/,
    );
    expect(renderReport(results)).toContain('PC part benchmarks:');
    expect(renderCsv(results)).toContain(
      '"Intel Core Ultra 7 155H, Intel Arc 8-Cores iGPU"',
    );
  });

  it('AC-1: gives the same results on a second run', () => {
    expect(JSON.stringify(build())).toBe(JSON.stringify(results));
  });

  it('AC-2: excludes a PC whose GPU has no OpenCL score', () => {
    expect(profile?.exclusions).toEqual([
      {
        listingId: NO_GPU_SCORE.id,
        reason: 'missing-benchmark',
        detail: 'No verified Geekbench OpenCL score for qualcomm-adreno-x1-85.',
      },
    ]);
  });

  it('AC-2: stops on an unknown part or a missing parts table', () => {
    expect(() =>
      buildResults(
        sampleSnapshot([samplePcListing({cpuId: 'unknown-cpu'})]),
        sampleChipsFile([CHIP]),
        [sampleProfile()],
        PARTS,
      ),
    ).toThrow(ScoringError);
    expect(() => build(null)).toThrow(/unknown part.*pc-parts\.json/);
    expect(() =>
      buildResults(
        sampleSnapshot([samplePcListing({cpuId: undefined, gpuId: undefined})]),
        sampleChipsFile([CHIP]),
        [sampleProfile()],
        PARTS,
      ),
    ).toThrow('unknown part: cpu "", gpu ""');
  });

  it('AC-3: leaves Mac-only results without PC keys', () => {
    const mac = buildResults(
      sampleSnapshot([MAC]),
      sampleChipsFile([CHIP]),
      [sampleProfile()],
      PARTS,
    );
    expect('pcParts' in mac).toBe(false);
  });
});
