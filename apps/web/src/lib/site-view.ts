// The site's view of a results file (ADR-0015). Every listing gets one
// hardware view, from its Mac chip or its PC parts. A new device class with
// fewer than MIN_CLASS_LISTINGS listings ranked under the default profile
// leaves every site page. Published ranks never change.

import type {
  DeviceClass,
  PriceBandPick,
  ProfileResult,
  ResultListing,
  Results,
} from '@mvi/contracts';

/** Ranked listings a new class needs before the site shows it. */
export const MIN_CLASS_LISTINGS = 20;

/** One shape for a Mac chip or a PC's CPU and GPU. */
export interface SiteHardware {
  /** For example "M4 Pro (12-core CPU, 16-core GPU)". */
  readonly label: string;
  /** The chip family, or the CPU name for a PC. */
  readonly family: string;
  /** Null for a PC, whose sources give no core counts. */
  readonly cpuCores: number | null;
  readonly gpuCores: number | null;
  readonly singleCore: number | null;
  readonly multiCore: number | null;
  readonly metal: number | null;
  readonly openCl: number | null;
  /** Null for a PC (ADR-0012). */
  readonly memoryBandwidthGbPerSec: number | null;
}

export type SiteListing = ResultListing & {readonly hardware: SiteHardware};

export interface HiddenClass {
  readonly deviceClass: DeviceClass;
  readonly rankedCount: number;
}

export type SiteResults = Omit<Results, 'listings'> & {
  readonly listings: SiteListing[];
  /** Classes the site leaves out of this snapshot, in class order. */
  readonly hiddenClasses: readonly HiddenClass[];
};

/** The hardware view, or null for a listing with neither chip nor parts. */
export function hardwareOf(listing: ResultListing): SiteHardware | null {
  const {chip, parts} = listing;
  if (chip !== null) {
    return {
      label: chip.label,
      family: chip.family,
      cpuCores: chip.cpuCores,
      gpuCores: chip.gpuCores,
      singleCore: chip.singleCore,
      multiCore: chip.multiCore,
      metal: chip.metal,
      openCl: chip.openCl,
      memoryBandwidthGbPerSec: chip.memoryBandwidthGbPerSec,
    };
  }
  if (parts === undefined) {
    return null;
  }
  return {
    label: parts.label,
    family: parts.cpu.name,
    cpuCores: null,
    gpuCores: null,
    singleCore: parts.cpu.singleCore,
    multiCore: parts.cpu.multiCore,
    metal: null,
    openCl: parts.gpu.openCl,
    memoryBandwidthGbPerSec: null,
  };
}

/** Classes below the threshold under the default profile. Macs always show. */
export function hiddenClassesOf(results: Results): readonly HiddenClass[] {
  const classOf = new Map(
    results.listings.map(listing => [listing.id, listing.deviceClass]),
  );
  const ranking =
    results.profiles.find(
      result => result.profile.id === results.defaultProfileId,
    )?.ranking ?? [];
  const counts = new Map<DeviceClass, number>();
  for (const listing of results.listings) {
    counts.set(listing.deviceClass, 0);
  }
  for (const entry of ranking) {
    const deviceClass = classOf.get(entry.listingId);
    if (deviceClass !== undefined) {
      counts.set(deviceClass, (counts.get(deviceClass) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(
      ([deviceClass, count]) =>
        deviceClass !== 'mac' && count < MIN_CLASS_LISTINGS,
    )
    .map(([deviceClass, rankedCount]) => ({deviceClass, rankedCount}));
}

/** The conclusion when the profile's winner is in a hidden class. */
const CLASS_NOUNS: Readonly<Record<DeviceClass, string>> = {
  mac: 'Mac',
  'laptop-pc': 'PC laptop',
  'desktop-pc': 'desktop or mini PC',
  server: 'server',
};

export function hiddenWinnerText(deviceClass: DeviceClass): string {
  return `The best value for this profile is a ${CLASS_NOUNS[deviceClass]}, a class with fewer than ${MIN_CLASS_LISTINGS} ranked listings that the site does not show yet. The downloadable report names it.`;
}

function shownProfile(
  result: ProfileResult,
  shown: ReadonlyMap<string, SiteListing>,
  classOf: ReadonlyMap<string, DeviceClass>,
): ProfileResult {
  const keep = (id: string): boolean => shown.has(id);
  const ranking = result.ranking.filter(entry => keep(entry.listingId));
  // A hidden band pick gives way to the best-ranked shown listing in the
  // band, by the backend's own band rule.
  const bandPick = (pick: PriceBandPick): PriceBandPick =>
    pick.listingId === null || keep(pick.listingId)
      ? pick
      : {
          ...pick,
          listingId:
            ranking.find(entry => {
              const price = shown.get(entry.listingId)?.priceGbp ?? -1;
              return (
                price >= pick.minGbp &&
                (pick.maxGbp === null || price < pick.maxGbp)
              );
            })?.listingId ?? null,
        };
  const winner = result.conclusion.winnerListingId;
  const hiddenWinnerClass =
    winner === null || keep(winner) ? undefined : classOf.get(winner);
  return {
    ...result,
    ranking,
    top10: result.top10.filter(keep),
    paretoFrontier: result.paretoFrontier.filter(keep),
    priceBandPicks: result.priceBandPicks.map(bandPick),
    exclusions: result.exclusions.filter(entry => keep(entry.listingId)),
    storageSensitivity: {
      ...result.storageSensitivity,
      entries: result.storageSensitivity.entries.filter(entry =>
        keep(entry.listingId),
      ),
      top10: result.storageSensitivity.top10.filter(keep),
    },
    conclusion:
      hiddenWinnerClass === undefined
        ? result.conclusion
        : {winnerListingId: null, text: hiddenWinnerText(hiddenWinnerClass)},
  };
}

/** Builds the site's view of a results file. */
export function siteView(results: Results): SiteResults {
  const hiddenClasses = hiddenClassesOf(results);
  const hidden = new Set(hiddenClasses.map(entry => entry.deviceClass));
  const classOf = new Map(
    results.listings.map(listing => [listing.id, listing.deviceClass]),
  );
  const listings: SiteListing[] = [];
  for (const listing of results.listings) {
    const hardware = hardwareOf(listing);
    if (hardware !== null && !hidden.has(listing.deviceClass)) {
      listings.push({...listing, hardware});
    }
  }
  const shown = new Map(listings.map(listing => [listing.id, listing]));
  return {
    ...results,
    listings,
    hiddenClasses,
    profiles: results.profiles.map(result =>
      shownProfile(result, shown, classOf),
    ),
    stability: {
      ...results.stability,
      stableListingIds: results.stability.stableListingIds.filter(id =>
        shown.has(id),
      ),
    },
    newVersusRefurbished: results.newVersusRefurbished.filter(entry =>
      shown.has(entry.newListingId),
    ),
  };
}
