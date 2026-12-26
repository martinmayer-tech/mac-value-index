// Builds the complete results document from a snapshot, the chip data and
// the profiles. Pure: no file access, network, clock or randomness. The
// snapshot date comes from the data.

import {totalCpuCores} from '@mvi/contracts';
import type {
  ChipsFile,
  ChipVariant,
  Exclusion,
  Listing,
  ListingChip,
  ListingParts,
  ListingSnapshot,
  NewVersusRefurbished,
  PcCpu,
  PcGpu,
  PcPartsFile,
  PriceBandPick,
  Profile,
  ProfileResult,
  RankedListing,
  ResultListing,
  Results,
  StorageSensitivity,
} from '@mvi/contracts';
import {paretoFrontier, rank, scoreListings} from '@mvi/scoring';
import type {Scored, ScoreInput} from '@mvi/scoring';

import {deriveMetrics, memoryHeadroomGb, usableStorageGb} from './derive.js';
import {
  chipLabel,
  conclusionText,
  configurationName,
  formatGbp,
  formatStorage,
  macHardware,
  NO_LISTINGS_CONCLUSION,
  pcHardware,
  summaryLine,
} from './text.js';

const TOP_COUNT = 10;

/** Raised when the inputs cannot be scored at all. */
export class ScoringError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScoringError';
  }
}

/** Returns the value, or raises when an internal lookup has no match. */
export function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) {
    throw new ScoringError(`Internal error: ${what} not found.`);
  }
  return value;
}

function smallestClassHeadroom(profile: Profile): number {
  return must(profile.modelClasses[0], 'smallest model class').minHeadroomGb;
}

/**
 * The figures scoring needs, from a Mac chip or from PC parts (ADR-0013).
 * `scoreIds` names the record behind each score, for exclusion messages.
 */
export interface Hardware {
  readonly name: string;
  readonly singleCore: number | null;
  readonly multiCore: number | null;
  readonly openCl: number | null;
  readonly scoreIds: {readonly cpu: string; readonly gpu: string};
  /** Null with `bandwidthApplies` false means a PC (ADR-0012). */
  readonly memoryBandwidthGbPerSec: number | null;
  readonly bandwidthApplies: boolean;
}

export function chipHardware(chip: ChipVariant): Hardware {
  return {
    name: macHardware(chip.family, totalCpuCores(chip), chip.gpuCores),
    singleCore: chip.geekbench.singleCore,
    multiCore: chip.geekbench.multiCore,
    openCl: chip.geekbench.openCl,
    scoreIds: {cpu: chip.id, gpu: chip.id},
    memoryBandwidthGbPerSec: chip.memoryBandwidthGbPerSec,
    bandwidthApplies: true,
  };
}

export function partsHardware(cpu: PcCpu, gpu: PcGpu): Hardware {
  return {
    name: pcHardware(cpu.name, gpu.name),
    singleCore: cpu.singleCore,
    multiCore: cpu.multiCore,
    openCl: gpu.openCl,
    scoreIds: {cpu: cpu.id, gpu: gpu.id},
    memoryBandwidthGbPerSec: null,
    bandwidthApplies: false,
  };
}

interface Eligible {
  readonly listing: Listing;
  readonly hardware: Hardware;
  readonly input: ScoreInput;
}

function byId(a: {readonly id: string}, b: {readonly id: string}): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function toListingChip(chip: ChipVariant): ListingChip {
  const cpuCores = totalCpuCores(chip);
  return {
    family: chip.family,
    generation: chip.generation,
    cpuCores,
    performanceCores: chip.cpuCores.performance,
    efficiencyCores: chip.cpuCores.efficiency,
    gpuCores: chip.gpuCores,
    label: chipLabel(chip.family, cpuCores, chip.gpuCores),
    singleCore: chip.geekbench.singleCore,
    multiCore: chip.geekbench.multiCore,
    metal: chip.geekbench.metal,
    openCl: chip.geekbench.openCl,
    memoryBandwidthGbPerSec: chip.memoryBandwidthGbPerSec,
    maxMemoryGb: chip.maxMemoryGb,
  };
}

type Classified =
  | {readonly kind: 'eligible'; readonly eligible: Eligible}
  | {readonly kind: 'excluded'; readonly exclusion: Exclusion};

function excluded(
  listing: Listing,
  reason: Exclusion['reason'],
  detail: string,
): Classified {
  return {
    kind: 'excluded',
    exclusion: {listingId: listing.id, reason, detail},
  };
}

/** Applies the floors and checks that every weighted metric is known. */
export function classify(
  listing: Listing,
  hardware: Hardware,
  profile: Profile,
): Classified {
  const {floors, weights, gpuAndBandwidthSplit: split} = profile;
  if (listing.ramGb < floors.minRamGb) {
    return excluded(
      listing,
      'below-ram-floor',
      `${listing.ramGb} GB RAM is below the ${floors.minRamGb} GB floor.`,
    );
  }
  if (listing.ssdGb < floors.minSsdGb) {
    return excluded(
      listing,
      'below-ssd-floor',
      `${formatStorage(listing.ssdGb)} SSD is below the ${formatStorage(floors.minSsdGb)} floor.`,
    );
  }
  // The GPU share reads OpenCL for every class (ADR-0010).
  const {singleCore, multiCore, openCl, scoreIds} = hardware;
  const gpuNeeded = weights.gpuAndBandwidth > 0 && split.metal > 0;
  const bandwidthNeeded =
    weights.gpuAndBandwidth > 0 && split.memoryBandwidth > 0;
  const singleNeeded = weights.singleCore > 0;
  const missing = [
    multiCore === null ? {name: 'multi-core', id: scoreIds.cpu} : null,
    singleCore === null && singleNeeded
      ? {name: 'single-core', id: scoreIds.cpu}
      : null,
    openCl === null && gpuNeeded ? {name: 'OpenCL', id: scoreIds.gpu} : null,
  ].filter(entry => entry !== null);
  if (multiCore === null || missing.length > 0) {
    const ids = [...new Set(missing.map(entry => entry.id))].join(' and ');
    return excluded(
      listing,
      'missing-benchmark',
      `No verified Geekbench ${missing.map(entry => entry.name).join(', ')} score for ${ids}.`,
    );
  }
  const bandwidth = hardware.memoryBandwidthGbPerSec;
  if (bandwidth === null && bandwidthNeeded && hardware.bandwidthApplies) {
    return excluded(
      listing,
      'missing-memory-bandwidth',
      `No verified memory bandwidth figure for ${scoreIds.cpu}.`,
    );
  }
  return {
    kind: 'eligible',
    eligible: {
      listing,
      hardware,
      input: {
        id: listing.id,
        priceGbp: listing.priceGbp,
        multiCore,
        singleCore: singleCore ?? 0,
        gpu: openCl ?? 0,
        // A PC passes null: the GPU fills the share (ADR-0012).
        memoryBandwidthGbPerSec: hardware.bandwidthApplies
          ? (bandwidth ?? 0)
          : null,
        memoryHeadroomGb: memoryHeadroomGb(listing.ramGb, profile),
        usableStorageGb: usableStorageGb(listing.ssdGb, profile),
      },
    },
  };
}

function nameOf(listing: Listing, hardware: Hardware): string {
  return configurationName({
    model: listing.model,
    hardware: hardware.name,
    ramGb: listing.ramGb,
    ssdGb: listing.ssdGb,
  });
}

/** Best-ranked listing in each price band. */
export function pickPriceBands(
  ranked: readonly Scored[],
  profile: Profile,
): readonly PriceBandPick[] {
  return profile.priceBands.map(band => {
    const pick = ranked.find(
      entry =>
        entry.priceGbp >= band.minGbp &&
        (band.maxGbp === null || entry.priceGbp < band.maxGbp),
    );
    return {
      bandId: band.id,
      label: band.label,
      minGbp: band.minGbp,
      maxGbp: band.maxGbp,
      listingId: pick?.id ?? null,
    };
  });
}

/** Re-scores with external storage added to every desktop. */
export function storageSensitivity(
  eligible: readonly Eligible[],
  baseline: readonly Scored[],
  profile: Profile,
): StorageSensitivity {
  const external = profile.externalStorage;
  const adjustedIds = new Set<string>();
  const inputs = eligible.map(({listing, input}) => {
    if (listing.formFactor !== 'desktop') {
      return input;
    }
    adjustedIds.add(listing.id);
    return {
      ...input,
      priceGbp: input.priceGbp + external.priceGbp,
      usableStorageGb: input.usableStorageGb + external.capacityGb,
    };
  });
  const inputById = new Map(inputs.map(input => [input.id, input]));
  const baselineRank = new Map(
    baseline.map((entry, position) => [entry.id, position + 1]),
  );
  const ranked = rank(scoreListings(inputs, profile));
  const entries = ranked.map((entry, position) => ({
    listingId: entry.id,
    baselineRank: must(baselineRank.get(entry.id), 'baseline rank'),
    rank: position + 1,
    adjusted: adjustedIds.has(entry.id),
    priceGbp: entry.priceGbp,
    usableStorageGb: must(inputById.get(entry.id), 'score input')
      .usableStorageGb,
    capabilityScore: entry.capabilityScore,
    valueScore: entry.valueScore,
  }));
  const winner = ranked[0]?.id ?? null;
  const baselineWinner = baseline[0]?.id ?? null;
  const winnerChanged = winner !== baselineWinner;
  const names = new Map(
    eligible.map(item => [
      item.listing.id,
      nameOf(item.listing, item.hardware),
    ]),
  );
  const scenario = `Adding a ${formatStorage(external.capacityGb)} external SSD (${formatGbp(external.priceGbp)}) to every desktop`;
  let summary = `${scenario} leaves no listing to rank.`;
  if (winner !== null) {
    const winnerName = must(names.get(winner), 'winner name');
    summary = winnerChanged
      ? `${scenario} changes the best option to ${winnerName}.`
      : `${scenario} does not change the best option, ${winnerName}.`;
  }
  return {
    externalStorage: external,
    entries,
    top10: ranked.slice(0, TOP_COUNT).map(entry => entry.id),
    winnerChanged,
    summary,
  };
}

/** The chips and PC parts a snapshot can refer to. */
export interface HardwareTables {
  readonly chips: ReadonlyMap<string, ChipVariant>;
  readonly cpus: ReadonlyMap<string, PcCpu>;
  readonly gpus: ReadonlyMap<string, PcGpu>;
}

/** A Mac listing: one that names a chip. */
type MacListing = Listing & {readonly chipId: string};

function isMac(listing: Listing): listing is MacListing {
  return listing.chipId !== null;
}

function chipFor(listing: MacListing, tables: HardwareTables): ChipVariant {
  const chip = tables.chips.get(listing.chipId);
  if (chip === undefined) {
    throw new ScoringError(
      `Listing ${listing.id} refers to unknown chip "${listing.chipId}".`,
    );
  }
  return chip;
}

function partsFor(
  listing: Listing,
  tables: HardwareTables,
): {readonly cpu: PcCpu; readonly gpu: PcGpu} {
  const cpu =
    listing.cpuId === undefined ? undefined : tables.cpus.get(listing.cpuId);
  const gpu =
    listing.gpuId === undefined ? undefined : tables.gpus.get(listing.gpuId);
  if (cpu === undefined || gpu === undefined) {
    throw new ScoringError(
      `Listing ${listing.id} refers to an unknown part: cpu "${listing.cpuId ?? ''}", gpu "${listing.gpuId ?? ''}". Check data/pc-parts.json.`,
    );
  }
  return {cpu, gpu};
}

function hardwareFor(listing: Listing, tables: HardwareTables): Hardware {
  if (isMac(listing)) {
    return chipHardware(chipFor(listing, tables));
  }
  const {cpu, gpu} = partsFor(listing, tables);
  return partsHardware(cpu, gpu);
}

function listingParts(cpu: PcCpu, gpu: PcGpu): ListingParts {
  return {
    cpu: {
      id: cpu.id,
      name: cpu.name,
      singleCore: cpu.singleCore,
      multiCore: cpu.multiCore,
    },
    gpu: {id: gpu.id, name: gpu.name, openCl: gpu.openCl},
    label: `${cpu.name}, ${gpu.name}`,
  };
}

interface ProfileOutcome {
  readonly result: ProfileResult;
  readonly eligible: readonly Eligible[];
}

function scoreProfile(
  listings: readonly Listing[],
  tables: HardwareTables,
  profile: Profile,
): ProfileOutcome {
  const eligible: Eligible[] = [];
  const exclusions: Exclusion[] = [];
  for (const listing of listings) {
    const classified = classify(listing, hardwareFor(listing, tables), profile);
    if (classified.kind === 'eligible') {
      eligible.push(classified.eligible);
    } else {
      exclusions.push(classified.exclusion);
    }
  }
  const scored = scoreListings(
    eligible.map(item => item.input),
    profile,
  );
  const ranked = rank(scored);
  const pareto = new Set(paretoFrontier(scored));
  const eligibleById = new Map(eligible.map(item => [item.listing.id, item]));
  const smallestClass = smallestClassHeadroom(profile);

  const ranking: RankedListing[] = [];
  for (const [position, entry] of ranked.entries()) {
    const item = must(eligibleById.get(entry.id), 'ranked listing');
    const derived = deriveMetrics(
      {
        ramGb: item.listing.ramGb,
        ssdGb: item.listing.ssdGb,
        priceGbp: item.listing.priceGbp,
        multiCore: item.input.multiCore,
      },
      profile,
    );
    ranking.push({
      listingId: entry.id,
      rank: position + 1,
      capabilityScore: entry.capabilityScore,
      valueScore: entry.valueScore,
      components: entry.components,
      derived,
      isParetoOptimal: pareto.has(entry.id),
      isTop10: position < TOP_COUNT,
      summary: summaryLine({
        model: item.listing.model,
        hardware: item.hardware.name,
        ramGb: item.listing.ramGb,
        ssdGb: item.listing.ssdGb,
        condition: item.listing.condition,
        priceGbp: item.listing.priceGbp,
        multiCore: item.input.multiCore,
        modelClass: derived.modelClass,
        fitsSmallestClass: derived.memoryHeadroomGb >= smallestClass,
        usableStorageGb: derived.usableStorageGb,
      }),
    });
  }

  return {
    eligible,
    result: {
      profile,
      ranking,
      top10: ranking.slice(0, TOP_COUNT).map(entry => entry.listingId),
      paretoFrontier: ranking
        .filter(entry => entry.isParetoOptimal)
        .map(entry => entry.listingId),
      priceBandPicks: [...pickPriceBands(ranked, profile)],
      exclusions: exclusions.sort((a, b) =>
        a.listingId < b.listingId ? -1 : a.listingId > b.listingId ? 1 : 0,
      ),
      storageSensitivity: storageSensitivity(eligible, ranked, profile),
      // Filled in once stability across profiles is known.
      conclusion: {winnerListingId: null, text: NO_LISTINGS_CONCLUSION},
    },
  };
}

function conclude(
  outcome: ProfileOutcome,
  stable: ReadonlySet<string>,
  profileCount: number,
): ProfileResult {
  const {result, eligible} = outcome;
  const [winner, second] = result.ranking;
  if (winner === undefined) {
    return result;
  }
  const find = (id: string): Eligible =>
    must(
      eligible.find(candidate => candidate.listing.id === id),
      'ranked listing',
    );
  const item = find(winner.listingId);
  const runnerUpItem =
    second === undefined ? undefined : find(second.listingId);
  const smallestClass = smallestClassHeadroom(result.profile);
  return {
    ...result,
    conclusion: {
      winnerListingId: winner.listingId,
      text: conclusionText({
        model: item.listing.model,
        hardware: item.hardware.name,
        ramGb: item.listing.ramGb,
        ssdGb: item.listing.ssdGb,
        condition: item.listing.condition,
        priceGbp: item.listing.priceGbp,
        multiCore: item.input.multiCore,
        modelClass: winner.derived.modelClass,
        fitsSmallestClass: winner.derived.memoryHeadroomGb >= smallestClass,
        usableStorageGb: winner.derived.usableStorageGb,
        seller: item.listing.seller,
        profileName: result.profile.name,
        capabilityScore: winner.capabilityScore,
        valueScore: winner.valueScore,
        isStable: stable.has(winner.listingId),
        profileCount,
        runnerUp:
          runnerUpItem === undefined
            ? null
            : {
                name: nameOf(runnerUpItem.listing, runnerUpItem.hardware),
                priceGbp: runnerUpItem.listing.priceGbp,
              },
      }),
    },
  };
}

/** Listings in the top 10 under every profile, in id order. */
export function stableListingIds(
  results: readonly Pick<ProfileResult, 'top10'>[],
): readonly string[] {
  const [first, ...rest] = results;
  if (first === undefined) {
    return [];
  }
  return first.top10
    .filter(id => rest.every(result => result.top10.includes(id)))
    .sort();
}

/** Savings for each configuration sold both new and in another condition. */
export function compareNewWithRefurbished(
  listings: readonly Listing[],
  tables: HardwareTables,
): readonly NewVersusRefurbished[] {
  const groups = new Map<string, MacListing[]>();
  // Macs only for now: a PC comparison is backlog entry 0000012.
  for (const listing of listings.filter(isMac)) {
    const key = [
      listing.model,
      listing.chipId,
      String(listing.ramGb).padStart(6, '0'),
      String(listing.ssdGb).padStart(6, '0'),
    ].join('|');
    groups.set(key, [...(groups.get(key) ?? []), listing]);
  }
  const byPrice = (a: MacListing, b: MacListing): number =>
    a.priceGbp !== b.priceGbp ? a.priceGbp - b.priceGbp : byId(a, b);
  const comparisons: NewVersusRefurbished[] = [];
  const sortedGroups = [...groups.entries()].sort(([a], [b]) =>
    a < b ? -1 : 1,
  );
  for (const [, group] of sortedGroups) {
    const cheapestNew = group
      .filter(l => l.condition === 'new')
      .sort(byPrice)[0];
    const others = group.filter(l => l.condition !== 'new').sort(byPrice);
    if (cheapestNew === undefined || others.length === 0) {
      continue;
    }
    const chip = chipFor(cheapestNew, tables);
    comparisons.push({
      model: cheapestNew.model,
      chipId: chip.id,
      chipLabel: chipLabel(chip.family, totalCpuCores(chip), chip.gpuCores),
      ramGb: cheapestNew.ramGb,
      ssdGb: cheapestNew.ssdGb,
      newListingId: cheapestNew.id,
      newPriceGbp: cheapestNew.priceGbp,
      alternatives: others.map(other => {
        const savingPence = Math.round(
          (cheapestNew.priceGbp - other.priceGbp) * 100,
        );
        return {
          listingId: other.id,
          condition: other.condition,
          seller: other.seller,
          priceGbp: other.priceGbp,
          savingGbp: savingPence / 100,
          savingPercent: (savingPence / 100 / cheapestNew.priceGbp) * 100,
        };
      }),
    });
  }
  return comparisons;
}

function stabilitySummary(count: number, profileCount: number): string {
  if (count === 0) {
    return `No listing is in the top 10 under all ${profileCount} profiles.`;
  }
  const noun = count === 1 ? 'listing is' : 'listings are';
  return `${count} ${noun} in the top 10 under all ${profileCount} profiles.`;
}

/** Scores a snapshot under every profile. */
export function buildResults(
  snapshot: ListingSnapshot,
  chipsFile: ChipsFile,
  profiles: readonly Profile[],
  pcParts: PcPartsFile | null = null,
): Results {
  const defaults = profiles.filter(profile => profile.isDefault);
  const [defaultProfile] = defaults;
  if (defaultProfile === undefined || defaults.length !== 1) {
    throw new ScoringError(
      `Exactly one profile must be the default; found ${defaults.length}.`,
    );
  }
  const tables: HardwareTables = {
    chips: new Map(chipsFile.chips.map(chip => [chip.id, chip])),
    cpus: new Map(pcParts?.cpus.map(cpu => [cpu.id, cpu]) ?? []),
    gpus: new Map(pcParts?.gpus.map(gpu => [gpu.id, gpu]) ?? []),
  };
  const listings = [...snapshot.listings].sort(byId);
  const ordered = [
    defaultProfile,
    ...profiles.filter(profile => !profile.isDefault).sort(byId),
  ];
  const outcomes = ordered.map(profile =>
    scoreProfile(listings, tables, profile),
  );
  const stableIds = stableListingIds(outcomes.map(outcome => outcome.result));
  const stable = new Set(stableIds);
  const usedChipIds = new Set(listings.map(listing => listing.chipId));
  const pcListings = listings.filter(listing => !isMac(listing));
  const usedCpuIds = new Set(pcListings.map(listing => listing.cpuId));
  const usedGpuIds = new Set(pcListings.map(listing => listing.gpuId));

  // A Mac result listing gains no new key, so Mac results keep their bytes.
  const resultListings: ResultListing[] = listings.map(listing => {
    if (isMac(listing)) {
      return {
        ...listing,
        chip: toListingChip(chipFor(listing, tables)),
        isStable: stable.has(listing.id),
      };
    }
    const {cpu, gpu} = partsFor(listing, tables);
    return {
      ...listing,
      chip: null,
      parts: listingParts(cpu, gpu),
      isStable: stable.has(listing.id),
    };
  });
  const usedParts =
    pcListings.length === 0
      ? {}
      : {
          pcParts: {
            cpus: [...tables.cpus.values()]
              .filter(cpu => usedCpuIds.has(cpu.id))
              .sort(byId),
            gpus: [...tables.gpus.values()]
              .filter(gpu => usedGpuIds.has(gpu.id))
              .sort(byId),
          },
        };

  return {
    schemaVersion: 1,
    snapshotDate: snapshot.snapshotDate,
    geekbenchVersion: chipsFile.geekbenchVersion,
    gpuBenchmark: 'opencl',
    defaultProfileId: defaultProfile.id,
    normalisation: {
      method: 'divide-by-snapshot-best',
      description:
        'Each metric is divided by the best value of that metric among the listings ranked under the profile, giving zero to one.',
    },
    listings: resultListings,
    profiles: outcomes.map(outcome =>
      conclude(outcome, stable, ordered.length),
    ),
    stability: {
      profileIds: ordered.map(profile => profile.id),
      stableListingIds: [...stableIds],
      summary: stabilitySummary(stableIds.length, ordered.length),
    },
    newVersusRefurbished: [...compareNewWithRefurbished(listings, tables)],
    chips: chipsFile.chips.filter(chip => usedChipIds.has(chip.id)).sort(byId),
    ...usedParts,
    sources: [...snapshot.sourceStatus].sort((a, b) =>
      a.adapterId < b.adapterId ? -1 : a.adapterId > b.adapterId ? 1 : 0,
    ),
  };
}
