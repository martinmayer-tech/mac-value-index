import {describe, expect, it} from 'vitest';

import {pcPartsFileSchema, pcPartsWantedSchema} from './pc-parts.js';

const cpu = {
  id: 'intel-core-ultra-7-155h',
  name: 'Intel Core Ultra 7 155H',
  singleCore: 2377,
  multiCore: 12275,
  benchmark: 'Geekbench 6.7 - Geekbench 6.7.1 Single-Core',
  sourceUrl:
    'https://www.notebookcheck.net/Intel-Core-Ultra-7-155H-Processor-Benchmarks-and-Specs.783323.0.html',
  retrievedDate: '2026-12-26',
  note: null,
};

const gpu = {
  id: 'nvidia-geforce-rtx-4060-laptop',
  name: 'NVIDIA GeForce RTX 4060 Laptop GPU',
  openCl: 92316,
  benchmark: 'Geekbench 6.7 - Geekbench 6.7.1 GPU OpenCL',
  sourceUrl:
    'https://www.notebookcheck.net/NVIDIA-GeForce-RTX-4060-Laptop-GPU-Benchmarks-and-Specs.675692.0.html',
  retrievedDate: '2026-12-26',
  note: null,
};

const file = {
  schemaVersion: 1,
  geekbenchVersion: '6',
  retrievedDate: '2026-12-26',
  cpus: [cpu],
  gpus: [gpu],
};

describe('req-001-pc-parts-schema: AC-1 a valid parts file parses', () => {
  it('parses a file with one CPU and one GPU', () => {
    const result = pcPartsFileSchema.safeParse(file);
    expect(result.success).toBe(true);
  });

  it('parses a CPU with null scores and a note', () => {
    const result = pcPartsFileSchema.safeParse({
      ...file,
      cpus: [
        {
          ...cpu,
          singleCore: null,
          multiCore: null,
          benchmark: null,
          note: 'Score not yet read from the chart',
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('rejects a CPU with an unknown extra key', () => {
    const result = pcPartsFileSchema.safeParse({
      ...file,
      cpus: [{...cpu, surprise: 'extra'}],
    });
    expect(result.success).toBe(false);
  });
});

describe('req-001-pc-parts-schema: AC-2 duplicate ids fail', () => {
  it('fails with a duplicate issue at path cpus for two CPUs with the same id', () => {
    const result = pcPartsFileSchema.safeParse({
      ...file,
      cpus: [cpu, {...cpu, name: 'Intel Core Ultra 7 155H (copy)'}],
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const issue = result.error.issues.find(
      entry => entry.path.length === 1 && entry.path[0] === 'cpus',
    );
    expect(issue).toBeDefined();
    expect(issue?.message).toContain('duplicate');
  });

  it('fails with a duplicate issue at path gpus for two GPUs with the same id', () => {
    const result = pcPartsFileSchema.safeParse({
      ...file,
      gpus: [gpu, {...gpu, name: 'NVIDIA GeForce RTX 4060 Laptop GPU (copy)'}],
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const issue = result.error.issues.find(
      entry => entry.path.length === 1 && entry.path[0] === 'gpus',
    );
    expect(issue).toBeDefined();
    expect(issue?.message).toContain('duplicate');
  });
});

describe('req-001-pc-parts-schema: AC-3 wanted list', () => {
  it('parses an empty wanted list into two empty arrays', () => {
    const result = pcPartsWantedSchema.safeParse({
      schemaVersion: 1,
      cpus: [],
      gpus: [],
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.cpus).toEqual([]);
    expect(result.data.gpus).toEqual([]);
  });

  it('rejects a wanted entry whose url is not a notebookcheck page', () => {
    const result = pcPartsWantedSchema.safeParse({
      schemaVersion: 1,
      cpus: [{id: 'x', url: 'https://example.com/a'}],
      gpus: [],
    });
    expect(result.success).toBe(false);
  });

  it('parses a wanted entry with a notebookcheck url', () => {
    const result = pcPartsWantedSchema.safeParse({
      schemaVersion: 1,
      cpus: [
        {
          id: 'intel-core-ultra-7-155h',
          url: 'https://www.notebookcheck.net/Intel-Core-Ultra-7-155H-Processor-Benchmarks-and-Specs.783323.0.html',
        },
      ],
      gpus: [],
    });
    expect(result.success).toBe(true);
  });
});
