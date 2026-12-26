import {readFile} from 'node:fs/promises';
import path from 'node:path';

import {chipVariantSchema, resultsSchema, sampleChip} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';
import {z} from 'zod';

const RESULTS_DIR = path.join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  'results',
);

async function committedResults(
  date: string,
): Promise<Record<string, unknown>> {
  const text = await readFile(
    path.join(RESULTS_DIR, date, 'results.json'),
    'utf8',
  );
  return z.record(z.string(), z.unknown()).parse(JSON.parse(text));
}

describe('req-001-opencl-fields: OpenCL and GPU API fields', () => {
  it('AC-1: parses an older results file with Metal defaults', async () => {
    const results = resultsSchema.parse(await committedResults('2026-11-29'));
    expect(results.gpuBenchmark).toBe('metal');
    expect(results.listings.length).toBeGreaterThan(0);
    expect(
      results.listings.every(listing => listing.chip?.openCl === null),
    ).toBe(true);
  });

  it('AC-1: defaults openCl to null on an older chip', () => {
    const chip = sampleChip();
    const {singleCore, multiCore, metal} = chip.geekbench;
    const older = {...chip, geekbench: {singleCore, multiCore, metal}};
    expect(chipVariantSchema.parse(older).geekbench.openCl).toBeNull();
  });

  it('AC-2: rejects an OpenCL score of zero', () => {
    const chip = sampleChip();
    const result = chipVariantSchema.safeParse({
      ...chip,
      geekbench: {...chip.geekbench, openCl: 0},
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['geekbench', 'openCl']);
  });

  it('AC-3: rejects an unknown GPU API', async () => {
    const raw = await committedResults('2026-11-29');
    const result = resultsSchema.safeParse({...raw, gpuBenchmark: 'vulkan'});
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['gpuBenchmark']);
  });
});
