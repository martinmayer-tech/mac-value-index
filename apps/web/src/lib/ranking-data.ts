// Shapes the latest results into the payload the Find a Mac island
// receives. Values are copied from results.json; nothing is calculated.
// The raw metric inputs are included so that the island can re-rank with
// a reader's own weights, using the shared @mvi/scoring code.

import type {
  Condition,
  DeviceClass,
  FormFactor,
  MetricKey,
  OperatingSystem,
} from '@mvi/contracts';
import {GPU_BENCHMARK_LABELS} from '@mvi/contracts';
import {METRIC_KEYS} from '@mvi/contracts/constants';

import type {SiteResults} from './load-results.js';
import {encodePriceHistory} from './price-history.js';
import type {PriceSeries} from './price-history.js';

/** One listing's pre-calculated figures under one profile. */
export interface ProfileFigures {
  readonly rank: number;
  readonly capabilityScore: number;
  readonly valueScore: number;
  readonly pareto: boolean;
  readonly memoryHeadroomGb: number;
  readonly modelClass: string;
  readonly usableStorageGb: number;
  /** Weighted score components, in METRIC_KEYS order. */
  readonly components: readonly number[];
  readonly gbpPer1000MultiCore: number;
  readonly gbpPerGbRam: number;
  readonly gbpPerGbUsableStorage: number | null;
}

export interface RankingRow {
  readonly id: string;
  readonly model: string;
  readonly chipLabel: string;
  readonly chipFamily: string;
  readonly formFactor: FormFactor;
  readonly deviceClass: DeviceClass;
  readonly os: OperatingSystem;
  readonly condition: Condition;
  readonly ramGb: number;
  readonly ssdGb: number;
  readonly priceGbp: number;
  readonly year: number | null;
  readonly multiCore: number | null;
  readonly singleCore: number | null;
  /** Geekbench 6 GPU score in the snapshot's GPU API (ADR-0010). */
  readonly gpuScore: number | null;
  /** Null for a PC, whose GPU fills the share (ADR-0012). */
  readonly memoryBandwidthGbPerSec: number | null;
  readonly seller: string;
  /** Cosmetic grade stated by a third-party refurbisher. */
  readonly grade: string | null;
  readonly sourceUrl: string;
  readonly retrievedDate: string;
  readonly warrantyMonths: number | null;
  /** The seller's stated original price. Null for a new listing (ADR-0023). */
  readonly rrpGbp: number | null;
  readonly stable: boolean;
  readonly agent: boolean;
  /** Figures per profile id; absent when excluded under that profile. */
  readonly figures: Readonly<Record<string, ProfileFigures>>;
  /**
   * Price in each snapshot of `RankingData.historyDates`, written by
   * `encodePriceHistory`: comma-separated, empty where not listed.
   */
  readonly priceHistory: string;
}

export interface ProfileOption {
  readonly id: string;
  readonly name: string;
  /** Profile weights, in METRIC_KEYS order. */
  readonly weights: readonly number[];
}

export interface RankingData {
  readonly snapshotDate: string;
  /** Snapshot dates behind `RankingRow.priceHistory`, oldest first. */
  readonly historyDates: readonly string[];
  readonly defaultProfileId: string;
  readonly profiles: readonly ProfileOption[];
  /** Model class labels, smallest first, starting with the "below" label. */
  readonly modelClasses: readonly string[];
  /** The GPU API behind `gpuScore`, as readers see it: "OpenCL" or "Metal". */
  readonly gpuLabel: string;
  /** How the default profile splits "GPU and bandwidth" (percentages). */
  readonly gpuSplit: {readonly metal: number; readonly memoryBandwidth: number};
  readonly rows: readonly RankingRow[];
}

export const METRIC_LABELS: Readonly<Record<MetricKey, string>> = {
  multiCore: 'Multi-core',
  memoryHeadroom: 'Memory headroom',
  gpuAndBandwidth: 'GPU and bandwidth',
  singleCore: 'Single-core',
  usableStorage: 'Usable storage',
};

/**
 * Rounds for display only, to keep the page small. The table shows at
 * most two decimal places.
 */
function trim(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/**
 * Builds the island payload: listings ranked under at least one profile.
 * `history` covers every snapshot up to this one. Without it, the payload
 * holds this snapshot's prices only.
 */
export function buildRankingData(
  results: SiteResults,
  history?: PriceSeries,
): RankingData {
  const historyDates = history?.dates ?? [results.snapshotDate];
  if (historyDates.at(-1) !== results.snapshotDate) {
    throw new Error(
      `Price history ends on ${historyDates.at(-1) ?? 'no date'}, not ${results.snapshotDate}.`,
    );
  }
  const figures = new Map<string, Record<string, ProfileFigures>>();
  for (const result of results.profiles) {
    for (const entry of result.ranking) {
      const perProfile = figures.get(entry.listingId) ?? {};
      perProfile[result.profile.id] = {
        rank: entry.rank,
        capabilityScore: trim(entry.capabilityScore),
        valueScore: trim(entry.valueScore),
        pareto: entry.isParetoOptimal,
        memoryHeadroomGb: entry.derived.memoryHeadroomGb,
        modelClass: entry.derived.modelClass,
        usableStorageGb: entry.derived.usableStorageGb,
        components: METRIC_KEYS.map(key =>
          trim(entry.components[key].weighted),
        ),
        gbpPer1000MultiCore: trim(entry.derived.gbpPer1000MultiCore),
        gbpPerGbRam: trim(entry.derived.gbpPerGbRam),
        gbpPerGbUsableStorage:
          entry.derived.gbpPerGbUsableStorage === null
            ? null
            : trim(entry.derived.gbpPerGbUsableStorage),
      };
      figures.set(entry.listingId, perProfile);
    }
  }
  const rows: RankingRow[] = [];
  for (const listing of results.listings) {
    const perProfile = figures.get(listing.id);
    if (perProfile === undefined) {
      continue;
    }
    rows.push({
      id: listing.id,
      model: listing.model,
      chipLabel: listing.hardware.label,
      chipFamily: listing.hardware.family,
      formFactor: listing.formFactor,
      deviceClass: listing.deviceClass,
      os: listing.os,
      condition: listing.condition,
      ramGb: listing.ramGb,
      ssdGb: listing.ssdGb,
      priceGbp: listing.priceGbp,
      year: listing.year,
      multiCore: listing.hardware.multiCore,
      singleCore: listing.hardware.singleCore,
      gpuScore:
        results.gpuBenchmark === 'opencl'
          ? listing.hardware.openCl
          : listing.hardware.metal,
      memoryBandwidthGbPerSec: listing.hardware.memoryBandwidthGbPerSec,
      seller: listing.seller,
      grade:
        listing.condition === 'third-party-refurbished' ? listing.grade : null,
      sourceUrl: listing.sourceUrl,
      retrievedDate: listing.retrievedDate,
      warrantyMonths: listing.warrantyMonths,
      rrpGbp: listing.condition === 'new' ? null : listing.rrpGbp,
      stable: listing.isStable,
      agent: listing.collectedBy === 'agent',
      figures: perProfile,
      priceHistory: encodePriceHistory(
        history?.series.get(listing.id) ?? [listing.priceGbp],
      ),
    });
  }
  const defaultProfile = results.profiles.find(
    result => result.profile.id === results.defaultProfileId,
  )?.profile;
  return {
    snapshotDate: results.snapshotDate,
    historyDates,
    defaultProfileId: results.defaultProfileId,
    modelClasses:
      defaultProfile === undefined
        ? []
        : [
            defaultProfile.belowSmallestClassLabel,
            ...defaultProfile.modelClasses.map(modelClass => modelClass.label),
          ],
    gpuLabel: GPU_BENCHMARK_LABELS[results.gpuBenchmark],
    gpuSplit: {
      metal: defaultProfile?.gpuAndBandwidthSplit.metal ?? 50,
      memoryBandwidth:
        defaultProfile?.gpuAndBandwidthSplit.memoryBandwidth ?? 50,
    },
    profiles: results.profiles.map(result => ({
      id: result.profile.id,
      name: result.profile.name,
      weights: METRIC_KEYS.map(key => result.profile.weights[key]),
    })),
    rows,
  };
}

/** A row as the find island receives it: figures packed into one string. */
export type WireRow = Omit<RankingRow, 'figures'> & {readonly figures: string};

/**
 * RankingData as island props. Astro tags every value in props, so the
 * figures travel packed (ADR-0024).
 */
export type RankingWire = Omit<RankingData, 'rows'> & {
  readonly rows: readonly WireRow[];
};

const FIELD = ',';
const PROFILE = ';';

function packFigures(figures: ProfileFigures): string {
  if (
    figures.modelClass.includes(FIELD) ||
    figures.modelClass.includes(PROFILE)
  ) {
    throw new Error(`Model class "${figures.modelClass}" holds a separator.`);
  }
  return [
    figures.rank,
    figures.capabilityScore,
    figures.valueScore,
    figures.pareto ? 1 : 0,
    figures.memoryHeadroomGb,
    figures.modelClass,
    figures.usableStorageGb,
    figures.gbpPer1000MultiCore,
    figures.gbpPerGbRam,
    figures.gbpPerGbUsableStorage ?? '',
    ...figures.components,
  ].join(FIELD);
}

function unpackFigures(text: string): ProfileFigures {
  const [
    rank = '',
    capabilityScore = '',
    valueScore = '',
    pareto = '',
    memoryHeadroomGb = '',
    modelClass = '',
    usableStorageGb = '',
    gbpPer1000MultiCore = '',
    gbpPerGbRam = '',
    gbpPerGbUsableStorage = '',
    ...components
  ] = text.split(FIELD);
  return {
    rank: Number(rank),
    capabilityScore: Number(capabilityScore),
    valueScore: Number(valueScore),
    pareto: pareto === '1',
    memoryHeadroomGb: Number(memoryHeadroomGb),
    modelClass,
    usableStorageGb: Number(usableStorageGb),
    components: components.map(Number),
    gbpPer1000MultiCore: Number(gbpPer1000MultiCore),
    gbpPerGbRam: Number(gbpPerGbRam),
    gbpPerGbUsableStorage:
      gbpPerGbUsableStorage === '' ? null : Number(gbpPerGbUsableStorage),
  };
}

/** Packs each row's figures in profile order. A missing profile is empty. */
export function encodeRankingData(data: RankingData): RankingWire {
  const ids = data.profiles.map(profile => profile.id);
  return {
    ...data,
    rows: data.rows.map(row => ({
      ...row,
      figures: ids
        .map(id => {
          const figures = row.figures[id];
          return figures === undefined ? '' : packFigures(figures);
        })
        .join(PROFILE),
    })),
  };
}

export function decodeRankingData(wire: RankingWire): RankingData {
  const ids = wire.profiles.map(profile => profile.id);
  return {
    ...wire,
    rows: wire.rows.map(row => {
      const parts = row.figures.split(PROFILE);
      const figures: Record<string, ProfileFigures> = {};
      ids.forEach((id, index) => {
        const part = parts[index] ?? '';
        if (part !== '') figures[id] = unpackFigures(part);
      });
      return {...row, figures};
    }),
  };
}
