import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';

import {pcPartsFileSchema} from '@mvi/contracts';
import type {PcPartsWanted} from '@mvi/contracts';
import {describe, expect, it, vi} from 'vitest';
import {stringify} from 'yaml';

import {EXIT_OK, runCli} from '../cli/commands.js';
import {fakeNetwork, fixture, testClient} from '../collect/test-helpers.js';
import type {FakeNetwork} from '../collect/test-helpers.js';

import {collectParts} from './collect-parts.js';

const CPU_ID = 'intel-core-ultra-7-155h';
const GPU_ID = 'nvidia-geforce-rtx-4060-laptop';
const CPU_URL = 'https://www.notebookcheck.net/cpu-155h.html';
const SECOND_CPU_URL = 'https://www.notebookcheck.net/cpu-second.html';
const GPU_URL = 'https://www.notebookcheck.net/gpu-4060.html';
const MISSING_URL = 'https://www.notebookcheck.net/missing.html';
const DATE = '2026-11-29';

// The second CPU sorts before the first, so sorting by id would be caught.
const WANTED: PcPartsWanted = {
  schemaVersion: 1,
  cpus: [
    {id: CPU_ID, url: CPU_URL},
    {id: 'amd-second-cpu', url: SECOND_CPU_URL},
  ],
  gpus: [{id: GPU_ID, url: GPU_URL}],
};

async function network(): Promise<FakeNetwork> {
  const cpu = await fixture(`notebookcheck-parts/${CPU_ID}.html`);
  const gpu = await fixture(`notebookcheck-parts/${GPU_ID}.html`);
  return fakeNetwork({
    [CPU_URL]: {body: cpu},
    [SECOND_CPU_URL]: {body: cpu},
    [GPU_URL]: {body: gpu},
  });
}

describe('req-003-parts-command: collectParts', () => {
  it('AC-1: builds a valid parts file in wanted-list order', async () => {
    const file = await collectParts(
      WANTED,
      testClient(await network()),
      DATE,
      () => undefined,
    );
    expect(pcPartsFileSchema.parse(file)).toEqual(file);
    expect(file).toMatchObject({
      schemaVersion: 1,
      geekbenchVersion: '6',
      retrievedDate: DATE,
    });
    expect(file.cpus.map(cpu => cpu.id)).toEqual([CPU_ID, 'amd-second-cpu']);
    expect(file.cpus[0]).toMatchObject({
      id: CPU_ID,
      name: 'Intel Core Ultra 7 155H',
      singleCore: 2377,
      multiCore: 12275,
      sourceUrl: CPU_URL,
      retrievedDate: DATE,
      note: null,
    });
    expect(file.gpus[0]).toMatchObject({id: GPU_ID, openCl: 92316});
  });

  it('AC-2: a failed page warns and yields null scores with a note', async () => {
    const warn = vi.fn<(message: string) => void>();
    const file = await collectParts(
      {schemaVersion: 1, cpus: [{id: CPU_ID, url: MISSING_URL}], gpus: []},
      testClient(await network()),
      DATE,
      warn,
    );
    expect(file.cpus[0]).toMatchObject({
      id: CPU_ID,
      name: CPU_ID,
      singleCore: null,
      multiCore: null,
      benchmark: null,
      sourceUrl: MISSING_URL,
    });
    expect(file.cpus[0]?.note).toContain('404');
    expect(warn).toHaveBeenCalledOnce();
    expect(pcPartsFileSchema.safeParse(file).success).toBe(true);
  });

  it('notes a page with no Geekbench 6 result', async () => {
    const cpu = await fixture(`notebookcheck-parts/${CPU_ID}.html`);
    const warn = vi.fn<(message: string) => void>();
    const file = await collectParts(
      {schemaVersion: 1, cpus: [{id: CPU_ID, url: CPU_URL}], gpus: []},
      testClient(
        fakeNetwork({
          [CPU_URL]: {body: cpu.replaceAll('Geekbench 6', 'Geekbench 9')},
        }),
      ),
      DATE,
      warn,
    );
    expect(file.cpus[0]).toMatchObject({
      name: 'Intel Core Ultra 7 155H',
      singleCore: null,
      note: 'No Geekbench 6 result on the page.',
    });
    expect(warn).toHaveBeenCalledOnce();
  });

  it('gives the same output for the same pages', async () => {
    const collect = async () =>
      collectParts(WANTED, testClient(await network()), DATE, () => undefined);
    expect(await collect()).toEqual(await collect());
  });
});

describe('req-003-parts-command: parts command', () => {
  it('AC-1: writes data/pc-parts.json from the wanted list', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'mvi-parts-'));
    await mkdir(path.join(root, 'data'), {recursive: true});
    await writeFile(
      path.join(root, 'data', 'pc-parts-wanted.yaml'),
      stringify(WANTED),
    );
    const err: string[] = [];
    const code = await runCli(['parts', '--date', DATE], {
      root,
      out: () => undefined,
      err: line => err.push(line),
      env: {},
      today: () => DATE,
      sleep: () => Promise.resolve(),
      fetch: (await network()).fetch,
    });
    expect(err).toEqual([]);
    expect(code).toBe(EXIT_OK);
    const file = pcPartsFileSchema.parse(
      JSON.parse(
        await readFile(path.join(root, 'data', 'pc-parts.json'), 'utf8'),
      ),
    );
    expect(file.cpus.map(cpu => cpu.id)).toEqual([CPU_ID, 'amd-second-cpu']);
    expect(file.gpus.map(gpu => gpu.id)).toEqual([GPU_ID]);
  });
});
