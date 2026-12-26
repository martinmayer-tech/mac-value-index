import {sampleChipsFile} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';

import {fakeNetwork, fixture, testClient} from '../collect/test-helpers.js';

import {buildChips} from './build-chips.js';
import {collectNotebookcheck} from './collect-notebookcheck.js';
import type {EveryMacModel} from './everymac.js';
import {
  NOTEBOOKCHECK_LIST_URL,
  parseNotebookcheckGpu,
  parseNotebookcheckList,
} from './notebookcheck.js';
import type {NotebookcheckGpu} from './notebookcheck.js';

const M4_PRO =
  'https://www.notebookcheck.net/Apple-M4-Pro-20-core-GPU-Benchmarks-and-Specs.915517.0.html';

describe('Notebookcheck parsing', () => {
  it('lists Apple M-series GPU pages only', async () => {
    const urls = parseNotebookcheckList(
      await fixture('notebookcheck/gpu-list.html'),
    );
    expect(urls.length).toBeGreaterThan(30);
    expect(urls).toContain(M4_PRO);
    expect(urls.every(url => /Apple-M\d/.test(url))).toBe(true);
  });

  it('reads the Geekbench 6 Metal average, not OpenCL or Geekbench 7', async () => {
    expect(
      parseNotebookcheckGpu(
        await fixture('notebookcheck/m4-pro-20-core.html'),
        M4_PRO,
      ),
    ).toEqual({
      url: M4_PRO,
      name: 'Apple M4 Pro 20-Core GPU',
      chipFamily: 'M4 Pro',
      gpuCores: 20,
      metal: 113768,
      metalMin: 113258,
      metalMax: 114278,
      benchmark: 'Geekbench 6.7 - Geekbench 6.7.1 GPU Metal',
      openCl: 69666,
      openClMin: 69553,
      openClMax: 69778,
      openClBenchmark: 'Geekbench 6.7 - Geekbench 6.7.1 GPU OpenCL',
    });
  });

  it('reports no score for a GPU without a Geekbench 6 Metal result', async () => {
    expect(
      parseNotebookcheckGpu(await fixture('notebookcheck/m1-8-core.html'), 'x'),
    ).toMatchObject({name: 'Apple M1 8-Core GPU', gpuCores: 8, metal: null});
  });

  it('rejects a page whose name and specification disagree on cores', async () => {
    // Notebookcheck names this GPU "16-Core" but lists 20 pipelines.
    expect(
      parseNotebookcheckGpu(
        await fixture('notebookcheck/m5-pro-16-core.html'),
        'x',
      ),
    ).toBeNull();
    expect(parseNotebookcheckGpu('<html></html>', 'x')).toBeNull();
  });
});

describe('collectNotebookcheck', () => {
  it('reads every listed page and warns about unreadable ones', async () => {
    const list = await fixture('notebookcheck/gpu-list.html');
    const routes: Record<string, {body?: string; status?: number}> = {
      [NOTEBOOKCHECK_LIST_URL]: {body: list},
      [M4_PRO]: {body: await fixture('notebookcheck/m4-pro-20-core.html')},
    };
    const warnings: string[] = [];
    const gpus = await collectNotebookcheck(
      testClient(fakeNetwork(routes)),
      message => warnings.push(message),
      () => undefined,
    );
    expect(gpus.map(gpu => gpu.name)).toEqual(['Apple M4 Pro 20-Core GPU']);
    expect(warnings.length).toBe(parseNotebookcheckList(list).length - 1);
    await expect(
      collectNotebookcheck(
        testClient(fakeNetwork({})),
        () => undefined,
        () => undefined,
      ),
    ).rejects.toThrow(/returned HTTP 404/);
  });
});

describe('Metal score priority', () => {
  const page: EveryMacModel = {
    url: 'https://everymac.com/a.html',
    model: 'Mac mini',
    year: 2024,
    chipFamily: 'M4 Pro',
    cpuCores: 14,
    gpuCores: 20,
    performanceCores: 10,
    efficiencyCores: 4,
    coreSplitText: null,
    singleCore: 3806,
    multiCore: 22312,
    memoryBandwidthGbPerSec: 273,
    bandwidthText: '273 GB/s of memory bandwidth',
    maxMemoryGb: 64,
  };
  const gpu: NotebookcheckGpu = {
    url: M4_PRO,
    name: 'Apple M4 Pro 20-Core GPU',
    chipFamily: 'M4 Pro',
    gpuCores: 20,
    metal: 113768,
    metalMin: 113258,
    metalMax: 114278,
    benchmark: 'Geekbench 6.7 - Geekbench 6.7.1 GPU Metal',
    openCl: 69666,
    openClMin: 69553,
    openClMax: 69778,
    openClBenchmark: 'Geekbench 6.7 - Geekbench 6.7.1 GPU OpenCL',
  };

  it('uses Notebookcheck as structured data', () => {
    const {chips, metalNotEntered} = buildChips(
      [page],
      sampleChipsFile([]),
      null,
      '2026-12-01',
      [gpu],
    );
    expect(chips.chips[0]).toMatchObject({
      geekbench: {metal: 113768},
      collectedBy: 'structured',
    });
    expect(chips.chips[0]?.sources.at(-1)).toMatchObject({url: M4_PRO});
    expect(metalNotEntered).toEqual([]);
  });

  it('prefers a hand-entered score, and ignores a GPU page without a score', () => {
    const entered = buildChips(
      [page],
      sampleChipsFile([]),
      {
        schemaVersion: 1,
        geekbenchVersion: '6',
        chartUrl: 'https://browser.geekbench.com/metal-benchmarks',
        instructions: 'Optional.',
        scores: [
          {
            chipId: 'm4-pro-14c-20g',
            chartName: 'Apple M4 Pro',
            metal: 120000,
            sourceUrl: 'https://browser.geekbench.com/metal-benchmarks',
            retrievedDate: '2026-12-01',
            note: null,
          },
        ],
      },
      '2026-12-01',
      [gpu],
    );
    expect(entered.chips.chips[0]).toMatchObject({
      geekbench: {metal: 120000},
      collectedBy: 'manual',
    });
    const none = buildChips([page], sampleChipsFile([]), null, '2026-12-01', [
      {...gpu, metal: null},
    ]);
    expect(none.chips.chips[0]?.geekbench.metal).toBeNull();
    expect(none.metalNotEntered).toEqual(['m4-pro-14c-20g']);
  });

  describe('req-002-chips-opencl: OpenCL from Notebookcheck', () => {
    it('AC-1: reads OpenCL and Metal from their own blocks', async () => {
      expect(
        parseNotebookcheckGpu(
          await fixture('notebookcheck/m4-pro-20-core.html'),
          M4_PRO,
        ),
      ).toMatchObject({metal: 113768, openCl: 69666});
    });

    it('AC-2: sets openCl and notes both scores on one source', () => {
      const built = buildChips(
        [page],
        sampleChipsFile([]),
        null,
        '2026-12-01',
        [gpu],
      );
      const chip = built.chips.chips[0];
      expect(chip?.geekbench.openCl).toBe(69666);
      const notebookcheck = chip?.sources.filter(
        source => source.url === M4_PRO,
      );
      expect(notebookcheck).toHaveLength(1);
      expect(notebookcheck?.[0]?.note).toContain('Metal 113768');
      expect(notebookcheck?.[0]?.note).toContain('OpenCL 69666');
      expect(chip?.note).toContain('OpenCL 69666');
      expect(built.openClMissing).toEqual([]);
    });

    it('AC-2: keeps OpenCL when Metal comes from a hand entry', () => {
      const built = buildChips(
        [page],
        sampleChipsFile([]),
        {
          schemaVersion: 1,
          geekbenchVersion: '6',
          chartUrl: 'https://browser.geekbench.com/metal-benchmarks',
          instructions: 'Optional.',
          scores: [
            {
              chipId: 'm4-pro-14c-20g',
              chartName: null,
              metal: 120000,
              sourceUrl: 'https://browser.geekbench.com/metal-benchmarks',
              retrievedDate: '2026-12-01',
              note: null,
            },
          ],
        },
        '2026-12-01',
        [gpu],
      );
      const chip = built.chips.chips[0];
      expect(chip?.geekbench).toMatchObject({metal: 120000, openCl: 69666});
      expect(
        chip?.sources.find(source => source.url === M4_PRO)?.note,
      ).toContain('OpenCL 69666');
    });

    it('lists a chip whose page has no OpenCL result', () => {
      const built = buildChips(
        [page],
        sampleChipsFile([]),
        null,
        '2026-12-01',
        [
          {
            ...gpu,
            openCl: null,
            openClMin: null,
            openClMax: null,
            openClBenchmark: null,
          },
        ],
      );
      expect(built.chips.chips[0]?.geekbench.openCl).toBeNull();
      expect(built.openClMissing).toEqual(['m4-pro-14c-20g']);
    });
  });
});
