import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';

import {
  chipsFileSchema,
  metalScoresFileSchema,
  sampleChip,
  sampleChipsFile,
} from '@mvi/contracts';
import type {MetalScoresFile} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';
import {parse as parseYaml} from 'yaml';

import {EXIT_OK, runCli} from '../cli/commands.js';
import {fixture} from '../collect/test-helpers.js';
import {stableJson} from '../io/files.js';

import {buildChips, chipId, metalScoresTemplate} from './build-chips.js';
import {
  cardinal,
  EVERYMAC_INDEXES,
  EVERYMAC_ORIGIN,
  parseEveryMacIndex,
  parseEveryMacPage,
} from './everymac.js';
import type {EveryMacModel} from './everymac.js';
import {NOTEBOOKCHECK_LIST_URL} from './notebookcheck.js';

const STUDIO =
  'everymac/mac-studio-m1-max-10-core-cpu-24-core-gpu-2022-specs.html';
const AIR =
  'everymac/macbook-air-m5-10-core-cpu-10-core-gpu-13-2026-specs.html';
const MAC_PRO =
  'everymac/mac-pro-m2-ultra-24-core-cpu-60-core-gpu-tower-2023-specs.html';
const MINI = 'everymac/mac-mini-m4-10-core-cpu-10-core-gpu-2024-specs.html';

async function page(name: string): Promise<EveryMacModel> {
  const model = parseEveryMacPage(
    await fixture(name),
    `https://everymac.com/${name}`,
  );
  if (model === null) {
    throw new Error(`could not parse ${name}`);
  }
  return model;
}

describe('EveryMac parsing', () => {
  it('lists Apple silicon model pages from an index', async () => {
    const paths = parseEveryMacIndex(
      await fixture('everymac/index-macstudio.html'),
    );
    expect(paths.length).toBeGreaterThanOrEqual(8);
    expect(paths).toContain(
      '/systems/apple/mac-studio/specs/mac-studio-m1-max-10-core-cpu-24-core-gpu-2022-specs.html',
    );
    expect(paths.every(item => /-m\d/.test(item))).toBe(true);
  });

  it('reads chip, cores, Geekbench 6, bandwidth and memory', async () => {
    expect(await page(STUDIO)).toEqual({
      url: `https://everymac.com/${STUDIO}`,
      model: 'Mac Studio',
      year: 2022,
      chipFamily: 'M1 Max',
      cpuCores: 10,
      gpuCores: 24,
      performanceCores: 8,
      efficiencyCores: 2,
      coreSplitText: '(8 performance cores, 2 efficiency cores)',
      singleCore: 2419,
      multiCore: 12655,
      memoryBandwidthGbPerSec: 400,
      bandwidthText: '400 GB/s of memory bandwidth',
      maxMemoryGb: 64,
    });
  });

  it('reads "super" cores and ignores the Geekbench 7 figure', async () => {
    expect(await page(AIR)).toMatchObject({
      chipFamily: 'M5',
      performanceCores: 4,
      efficiencyCores: 6,
    });
    expect((await page(AIR)).singleCore).toBeGreaterThan(4000);
    const mini = await page(MINI);
    expect(mini.singleCore).toBe(3791);
    expect(mini.multiCore).toBe(14605);
  });

  it('reads spelled-out core counts', async () => {
    expect(await page(MAC_PRO)).toMatchObject({
      chipFamily: 'M2 Ultra',
      performanceCores: 16,
      efficiencyCores: 8,
    });
    expect(cardinal('12')).toBe(12);
    expect(cardinal('sixteen')).toBe(16);
    expect(cardinal('twenty four')).toBe(24);
    expect(cardinal('twenty-eight')).toBe(28);
    expect(Number.isNaN(cardinal('many'))).toBe(true);
    expect(Number.isNaN(cardinal('twenty many'))).toBe(true);
  });

  it('returns null for a page that is not Apple silicon', () => {
    expect(
      parseEveryMacPage('<title>iMac Intel Core i5 Specs</title>', 'x'),
    ).toBeNull();
  });
});

function model(overrides: Partial<EveryMacModel>): EveryMacModel {
  return {
    url: 'https://everymac.com/a.html',
    model: 'MacBook Pro',
    year: 2023,
    chipFamily: 'M2 Max',
    cpuCores: 12,
    gpuCores: 30,
    performanceCores: 8,
    efficiencyCores: 4,
    coreSplitText: '(8 performance cores, 4 efficiency cores)',
    singleCore: 2741,
    multiCore: 14729,
    memoryBandwidthGbPerSec: 400,
    bandwidthText: '400 GB/s of memory bandwidth',
    maxMemoryGb: 64,
    ...overrides,
  };
}

const NO_METAL: MetalScoresFile = {
  schemaVersion: 1,
  geekbenchVersion: '6',
  chartUrl: 'https://browser.geekbench.com/metal-benchmarks',
  instructions: 'Fill in.',
  scores: [],
};

describe('buildChips', () => {
  it('makes stable ids', () => {
    expect(chipId('M4 Pro', 12, 16)).toBe('m4-pro-12c-16g');
    expect(chipId('M1', 8, 7)).toBe('m1-8c-7g');
  });

  it('prefers desktop pages, then the newest, for CPU scores', () => {
    const {chips} = buildChips(
      [
        model({url: 'https://everymac.com/laptop.html'}),
        model({
          url: 'https://everymac.com/studio.html',
          model: 'Mac Studio',
          singleCore: 2719,
          multiCore: 14777,
          maxMemoryGb: 96,
        }),
      ],
      sampleChipsFile([]),
      null,
      '2026-11-29',
    );
    const [chip] = chips.chips;
    expect(chip).toMatchObject({
      id: 'm2-max-12c-30g',
      generation: 2,
      geekbench: {
        singleCore: 2719,
        multiCore: 14777,
        metal: null,
        openCl: null,
      },
      maxMemoryGb: 96,
      collectedBy: 'structured',
    });
    expect(chip?.sources[0]?.url).toBe('https://everymac.com/studio.html');
    expect(chipsFileSchema.safeParse(chips).success).toBe(true);
  });

  it('uses a hand-entered Metal score, else keeps an earlier one as agent-collected', () => {
    const earlier = sampleChip({
      id: 'm2-max-12c-30g',
      collectedBy: 'agent',
      geekbench: {singleCore: 1, multiCore: 1, metal: 80000, openCl: null},
      sources: [
        {
          url: 'https://example.com/metal',
          retrievedDate: '2026-01-05',
          note: 'Geekbench 6 Metal 80000.',
        },
      ],
    });
    const kept = buildChips(
      [model({})],
      sampleChipsFile([earlier]),
      null,
      '2026-11-29',
    );
    expect(kept.chips.chips[0]).toMatchObject({
      geekbench: {metal: 80000},
      collectedBy: 'agent',
    });
    // An earlier figure counts as a score, though it is flagged.
    expect(kept.metalNotEntered).toEqual([]);

    const entered = buildChips(
      [model({})],
      sampleChipsFile([earlier]),
      {
        ...NO_METAL,
        scores: [
          {
            chipId: 'm2-max-12c-30g',
            chartName: 'Apple M2 Max',
            metal: 85000,
            sourceUrl: 'https://browser.geekbench.com/metal-benchmarks',
            retrievedDate: '2026-11-29',
            note: null,
          },
        ],
      },
      '2026-11-29',
    );
    expect(entered.chips.chips[0]).toMatchObject({
      geekbench: {metal: 85000},
      collectedBy: 'manual',
    });
    expect(entered.metalNotEntered).toEqual([]);
  });

  it('keeps an earlier bandwidth when EveryMac has none, and unlisted chips', () => {
    const earlier = sampleChip({
      id: 'm2-max-12c-30g',
      memoryBandwidthGbPerSec: 400,
      collectedBy: 'agent',
      sources: [
        {
          url: 'https://example.com/bw',
          retrievedDate: '2026-01-05',
          note: 'Memory bandwidth 400GB/s.',
        },
      ],
    });
    const other = sampleChip({
      id: 'm9-99c-99g',
      family: 'M9',
      cpuCores: {total: 99, performance: null, efficiency: null},
      gpuCores: 99,
    });
    const {chips, withoutCpuScores} = buildChips(
      [
        model({
          memoryBandwidthGbPerSec: null,
          bandwidthText: null,
          singleCore: null,
          performanceCores: null,
          maxMemoryGb: null,
        }),
      ],
      sampleChipsFile([earlier, other]),
      null,
      '2026-11-29',
    );
    expect(chips.chips.map(chip => chip.id)).toEqual([
      'm2-max-12c-30g',
      'm9-99c-99g',
    ]);
    expect(chips.chips[0]).toMatchObject({
      memoryBandwidthGbPerSec: 400,
      collectedBy: 'agent',
      cpuCores: {total: 12, performance: null, efficiency: null},
      maxMemoryGb: null,
    });
    expect(withoutCpuScores).toEqual(['m2-max-12c-30g']);
  });

  it('builds a Metal template that keeps entered rows', () => {
    const {chips} = buildChips(
      [model({}), model({gpuCores: 38})],
      sampleChipsFile([]),
      null,
      '2026-11-29',
    );
    const entered = {
      chipId: 'm2-max-12c-30g',
      chartName: 'Apple M2 Max',
      metal: 85000,
      sourceUrl: 'https://browser.geekbench.com/metal-benchmarks',
      retrievedDate: '2026-11-29',
      note: null,
    };
    const template = metalScoresTemplate(chips, {
      ...NO_METAL,
      scores: [entered],
    });
    expect(template.scores).toEqual([
      entered,
      {
        chipId: 'm2-max-12c-38g',
        chartName: null,
        metal: null,
        sourceUrl: null,
        retrievedDate: null,
        note: null,
      },
    ]);
    expect(metalScoresFileSchema.safeParse(template).success).toBe(true);
    expect(metalScoresTemplate(chips, null).chartUrl).toBe(
      'https://browser.geekbench.com/metal-benchmarks',
    );
  });
});

describe('chips command', () => {
  it('rebuilds chips.json and the Metal template from EveryMac', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'mvi-chips-'));
    await mkdir(path.join(root, 'data'), {recursive: true});
    await writeFile(
      path.join(root, 'data', 'chips.json'),
      stableJson(sampleChipsFile([sampleChip()])),
    );
    const pages: Record<string, string> = {
      [`${EVERYMAC_ORIGIN}/robots.txt`]: 'User-agent: *\nDisallow: /staging/',
    };
    for (const index of EVERYMAC_INDEXES) {
      pages[`${EVERYMAC_ORIGIN}${index}`] = '<html></html>';
    }
    pages['https://www.notebookcheck.net/robots.txt'] =
      'User-agent: *\nDisallow: /cdn-cgi/';
    pages[NOTEBOOKCHECK_LIST_URL] = '<html></html>';
    pages[`${EVERYMAC_ORIGIN}${EVERYMAC_INDEXES[1] ?? ''}`] =
      '<a href="/systems/apple/mac-studio/specs/mac-studio-m1-max-10-core-cpu-24-core-gpu-2022-specs.html">M1 Max</a>' +
      '<a href="/systems/apple/mac-studio/specs/mac-studio-m9-broken-specs.html">broken</a>';
    pages[
      `${EVERYMAC_ORIGIN}/systems/apple/mac-studio/specs/mac-studio-m1-max-10-core-cpu-24-core-gpu-2022-specs.html`
    ] = await fixture(STUDIO);
    const out: string[] = [];
    const err: string[] = [];
    const code = await runCli(['chips', '--date', '2026-11-29'], {
      root,
      out: line => out.push(line),
      err: line => err.push(line),
      env: {},
      today: () => '2026-11-29',
      sleep: () => Promise.resolve(),
      fetch: input => {
        const url = input instanceof Request ? input.url : String(input);
        const body = pages[url];
        return Promise.resolve(
          new Response(body ?? '', {status: body === undefined ? 404 : 200}),
        );
      },
    });
    expect(code).toBe(EXIT_OK);
    const chips = chipsFileSchema.parse(
      JSON.parse(await readFile(path.join(root, 'data', 'chips.json'), 'utf8')),
    );
    expect(chips.chips.map(chip => chip.id)).toEqual([
      'm1-max-10c-24g',
      'm4-pro-12c-16g',
    ]);
    const template = metalScoresFileSchema.parse(
      parseYaml(
        await readFile(path.join(root, 'data', 'metal-scores.yaml'), 'utf8'),
      ),
    );
    expect(template.scores).toHaveLength(2);
    expect(out.join('\n')).toContain(
      'Wrote data/chips.json: 2 chip variants from 1 EveryMac pages',
    );
    expect(out.join('\n')).toContain(
      'No Metal score for 1 chips: m1-max-10c-24g.',
    );
    expect(err.join('\n')).toContain(
      'Could not read https://everymac.com/systems/apple/mac-studio/specs/mac-studio-m9-broken-specs.html (HTTP 404).',
    );
  });

  it('fails when an index page cannot be read', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'mvi-chips-'));
    const err: string[] = [];
    const code = await runCli(['chips'], {
      root,
      out: () => undefined,
      err: line => err.push(line),
      env: {},
      today: () => '2026-11-29',
      sleep: () => Promise.resolve(),
      fetch: () => Promise.resolve(new Response('', {status: 404})),
    });
    expect(code).not.toBe(EXIT_OK);
    expect(err.join('\n')).toMatch(/index-macmini\.html returned HTTP 404/);
  });
});
