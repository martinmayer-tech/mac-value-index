// Builds chips.json from EveryMac model pages and the hand-entered Metal
// scores. Pure: no file access, network or clock.

import type {
  ChipsFile,
  ChipSource,
  ChipVariant,
  MetalScoresFile,
} from '@mvi/contracts';

import type {EveryMacModel} from './everymac.js';
import type {NotebookcheckGpu} from './notebookcheck.js';

/**
 * Which model's page supplies a chip's CPU scores when several Macs share
 * it. Better-cooled desktops first, so the figure reflects what the chip
 * can sustain; among equals, the newest model.
 */
export const MODEL_PREFERENCE: readonly string[] = [
  'Mac Studio',
  'Mac Pro',
  'Mac mini',
  'MacBook Pro',
  'iMac',
  'MacBook Air',
];

/** Stable chip id, for example "m4-pro-12c-16g". */
export function chipId(
  family: string,
  cpuCores: number,
  gpuCores: number,
): string {
  return `${family.toLowerCase().replace(/\s+/g, '-')}-${cpuCores}c-${gpuCores}g`;
}

function preference(model: EveryMacModel): number {
  const index = MODEL_PREFERENCE.findIndex(name =>
    model.model.toLowerCase().startsWith(name.toLowerCase()),
  );
  return index < 0 ? MODEL_PREFERENCE.length : index;
}

function byPreference(a: EveryMacModel, b: EveryMacModel): number {
  return (
    preference(a) - preference(b) ||
    (b.year ?? 0) - (a.year ?? 0) ||
    (a.url < b.url ? -1 : a.url > b.url ? 1 : 0)
  );
}

function generationOf(family: string): number {
  return Number(/^M(\d+)/.exec(family)?.[1] ?? Number.NaN);
}

export interface BuildChipsResult {
  readonly chips: ChipsFile;
  /** Chip ids with no Metal score from any source. */
  readonly metalNotEntered: readonly string[];
  /** Chip ids with no OpenCL score from Notebookcheck. */
  readonly openClMissing: readonly string[];
  /** Chip variants for which no page had Geekbench 6 CPU scores. */
  readonly withoutCpuScores: readonly string[];
}

/** Key that matches a GPU to every chip variant with that GPU. */
function gpuKey(family: string, gpuCores: number): string {
  return `${family.toLowerCase()}|${gpuCores}`;
}

export function buildChips(
  models: readonly EveryMacModel[],
  existing: ChipsFile,
  metalScores: MetalScoresFile | null,
  date: string,
  gpus: readonly NotebookcheckGpu[] = [],
): BuildChipsResult {
  const gpuByKey = new Map(
    gpus
      .filter(gpu => gpu.metal !== null || gpu.openCl !== null)
      .map(gpu => [gpuKey(gpu.chipFamily, gpu.gpuCores), gpu]),
  );
  const groups = new Map<string, EveryMacModel[]>();
  for (const model of models) {
    const id = chipId(model.chipFamily, model.cpuCores, model.gpuCores);
    groups.set(id, [...(groups.get(id) ?? []), model]);
  }
  const existingById = new Map(existing.chips.map(chip => [chip.id, chip]));
  const metalById = new Map(
    (metalScores?.scores ?? []).map(score => [score.chipId, score]),
  );
  const chips: ChipVariant[] = [];
  const withoutCpuScores: string[] = [];

  for (const [id, pages] of [...groups.entries()].sort(([a], [b]) =>
    a < b ? -1 : 1,
  )) {
    const ordered = [...pages].sort(byPreference);
    const scored = ordered.find(
      page => page.singleCore !== null && page.multiCore !== null,
    );
    const withBandwidth = ordered.find(
      page => page.memoryBandwidthGbPerSec !== null,
    );
    const withSplit = ordered.find(page => page.performanceCores !== null);
    const first = ordered[0];
    if (first === undefined) {
      continue;
    }
    if (scored === undefined) {
      withoutCpuScores.push(id);
    }
    const maxMemory = Math.max(...pages.map(page => page.maxMemoryGb ?? 0));

    const sources: ChipSource[] = [];
    const addSource = (url: string, note: string): void => {
      const same = sources.find(source => source.url === url);
      if (same === undefined) {
        sources.push({url, retrievedDate: date, note});
      } else {
        sources[sources.indexOf(same)] = {
          ...same,
          note: `${same.note ?? ''} ${note}`.trim(),
        };
      }
    };
    if (scored !== undefined) {
      addSource(
        scored.url,
        `Geekbench 6 averages of user-submitted results, ${scored.model} (${scored.year ?? 'year not stated'}): single-core ${scored.singleCore}, multi-core ${scored.multiCore}.`,
      );
    }
    if (withBandwidth !== undefined && withBandwidth.bandwidthText !== null) {
      addSource(
        withBandwidth.url,
        `Memory bandwidth: "${withBandwidth.bandwidthText}".`,
      );
    }
    if (withSplit !== undefined && withSplit.coreSplitText !== null) {
      addSource(withSplit.url, `Cores: "${withSplit.coreSplitText}".`);
    }
    if (maxMemory > 0) {
      const largest = ordered.find(page => page.maxMemoryGb === maxMemory);
      if (largest !== undefined) {
        addSource(largest.url, `Maximum RAM ${maxMemory} GB.`);
      }
    }

    // Bandwidth: EveryMac quotes Apple for most chips. Where it does not,
    // keep an earlier figure and its source, still marked agent-collected.
    const previousForBandwidth = existingById.get(id);
    let bandwidth = withBandwidth?.memoryBandwidthGbPerSec ?? null;
    let bandwidthFromAgent = false;
    if (
      bandwidth === null &&
      previousForBandwidth !== undefined &&
      previousForBandwidth.memoryBandwidthGbPerSec !== null
    ) {
      bandwidth = previousForBandwidth.memoryBandwidthGbPerSec;
      bandwidthFromAgent = previousForBandwidth.collectedBy === 'agent';
      const bandwidthSource = previousForBandwidth.sources.find(source =>
        /bandwidth/i.test(source.note ?? ''),
      );
      if (bandwidthSource !== undefined) {
        sources.push(bandwidthSource);
      }
    }

    // Metal: a hand-entered score wins; otherwise keep an earlier figure,
    // still marked as agent-collected, until a person replaces it.
    const entered = metalById.get(id);
    const previous = existingById.get(id);
    let metal: number | null = null;
    let collectedBy: ChipVariant['collectedBy'] = 'structured';
    let metalNote =
      'No Geekbench 6 Metal score from Notebookcheck; it can be entered by hand in data/metal-scores.yaml.';
    const enteredMetal = entered?.metal ?? null;
    const gpu = gpuByKey.get(gpuKey(first.chipFamily, first.gpuCores));
    if (
      entered !== undefined &&
      enteredMetal !== null &&
      entered.sourceUrl !== null &&
      entered.retrievedDate !== null
    ) {
      metal = entered.metal;
      collectedBy = 'manual';
      metalNote = `Geekbench 6 Metal ${entered.metal} entered by hand from the Geekbench chart${entered.chartName === null ? '' : ` ("${entered.chartName}")`}.`;
      sources.push({
        url: entered.sourceUrl,
        retrievedDate: entered.retrievedDate,
        note: metalNote,
      });
    } else if (gpu !== undefined && gpu.metal !== null) {
      metal = gpu.metal;
      metalNote = `Geekbench 6 Metal ${gpu.metal} is Notebookcheck's average for the ${gpu.name} (range ${gpu.metalMin ?? '?'} to ${gpu.metalMax ?? '?'}, "${gpu.benchmark ?? ''}").`;
      sources.push({url: gpu.url, retrievedDate: date, note: metalNote});
    } else if (previous !== undefined && previous.geekbench.metal !== null) {
      metal = previous.geekbench.metal;
      collectedBy = 'agent';
      metalNote = `Geekbench 6 Metal ${previous.geekbench.metal} was collected by a research agent from a secondary source and is not yet verified; replace it in data/metal-scores.yaml.`;
      const metalSource = previous.sources.find(source =>
        /metal/i.test(source.note ?? ''),
      );
      if (metalSource !== undefined) {
        sources.push(metalSource);
      }
    }

    // OpenCL: read from the same Notebookcheck page as Metal (ADR-0010).
    let openCl: number | null = null;
    let openClNote = 'No Geekbench 6 OpenCL score from Notebookcheck.';
    if (gpu !== undefined && gpu.openCl !== null) {
      openCl = gpu.openCl;
      openClNote = `Geekbench 6 OpenCL ${gpu.openCl} is Notebookcheck's average for the ${gpu.name} (range ${gpu.openClMin ?? '?'} to ${gpu.openClMax ?? '?'}, "${gpu.openClBenchmark ?? ''}").`;
      const index = sources.findIndex(source => source.url === gpu.url);
      const shared = sources[index];
      if (shared === undefined) {
        sources.push({url: gpu.url, retrievedDate: date, note: openClNote});
      } else {
        sources[index] = {
          ...shared,
          note: `${shared.note ?? ''} ${openClNote}`.trim(),
        };
      }
    }

    if (bandwidthFromAgent && collectedBy !== 'manual') {
      collectedBy = 'agent';
    }

    chips.push({
      id,
      family: first.chipFamily,
      generation: generationOf(first.chipFamily),
      cpuCores: {
        total: first.cpuCores,
        performance: withSplit?.performanceCores ?? null,
        efficiency: withSplit?.efficiencyCores ?? null,
      },
      gpuCores: first.gpuCores,
      geekbench: {
        singleCore: scored?.singleCore ?? null,
        multiCore: scored?.multiCore ?? null,
        metal,
        openCl,
      },
      memoryBandwidthGbPerSec: bandwidth,
      maxMemoryGb: maxMemory > 0 ? maxMemory : null,
      sources:
        sources.length > 0
          ? sources
          : [{url: first.url, retrievedDate: date, note: 'Specifications.'}],
      retrievedDate: date,
      collectedBy,
      note: `CPU figures and specifications from EveryMac (${pages.length} model page${pages.length === 1 ? '' : 's'} for this chip). ${metalNote} ${openClNote}`,
    });
  }

  // Chips that EveryMac does not list are kept as they were.
  const built = new Set(chips.map(chip => chip.id));
  for (const chip of existing.chips) {
    if (!built.has(chip.id)) {
      chips.push(chip);
    }
  }
  chips.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  return {
    chips: {
      schemaVersion: 1,
      geekbenchVersion: '6',
      retrievedDate: date,
      chips,
    },
    metalNotEntered: chips
      .filter(chip => chip.geekbench.metal === null)
      .map(chip => chip.id),
    openClMissing: chips
      .filter(chip => chip.geekbench.openCl === null)
      .map(chip => chip.id),
    withoutCpuScores,
  };
}

export const METAL_CHART_URL = 'https://browser.geekbench.com/metal-benchmarks';

export const METAL_INSTRUCTIONS =
  'Optional overrides. Metal scores are read automatically from Notebookcheck; a score entered here replaces that figure. ' +
  'Geekbench does not allow automated collection, so these are copied by hand. ' +
  'Open the chart URL in a browser, find each chip, and fill in chartName (the name as the chart shows it), ' +
  'metal (the score), sourceUrl and retrievedDate (YYYY-MM-DD). ' +
  'Where the chart does not separate GPU core counts, use the matching entry and say so in note. ' +
  'Then run `pnpm backend chips` and commit the result through a pull request.';

/** Adds a row for every chip, keeping anything already entered. */
export function metalScoresTemplate(
  chips: ChipsFile,
  current: MetalScoresFile | null,
): MetalScoresFile {
  const entered = new Map(
    (current?.scores ?? []).map(score => [score.chipId, score]),
  );
  return {
    schemaVersion: 1,
    geekbenchVersion: '6',
    chartUrl: current?.chartUrl ?? METAL_CHART_URL,
    instructions: METAL_INSTRUCTIONS,
    scores: chips.chips.map(
      chip =>
        entered.get(chip.id) ?? {
          chipId: chip.id,
          chartName: null,
          metal: null,
          sourceUrl: null,
          retrievedDate: null,
          note: null,
        },
    ),
  };
}
