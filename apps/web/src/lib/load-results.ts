// Reads results/ at build time and validates every file against the
// contract schemas. Any failure stops the build, naming the file and field.

import {readFile} from 'node:fs/promises';
import path from 'node:path';

import {
  assertSupportedSchemaVersion,
  ContractError,
  parseContract,
  resultsIndexSchema,
  resultsSchema,
} from '@mvi/contracts';
import type {ListingChip, ResultListing, Results} from '@mvi/contracts';

/** A result listing with a Mac chip, the only kind the site shows yet. */
export type SiteListing = ResultListing & {readonly chip: ListingChip};

/** Results whose every listing has a chip (ADR-0013). */
export type SiteResults = Omit<Results, 'listings'> & {
  readonly listings: SiteListing[];
};

function pcIssues(results: Results): string[] {
  return results.listings.flatMap((listing, index) =>
    listing.chip === null
      ? [
          `listings.${index}: listing ${listing.id} is a ${listing.deviceClass} listing, and the site shows PC rows only from 0000004-site-class-filter`,
        ]
      : [],
  );
}

function narrow(results: Results): SiteResults {
  const listings = results.listings.flatMap(listing => {
    const {chip} = listing;
    return chip === null ? [] : [{...listing, chip}];
  });
  return {...results, listings};
}

/**
 * Narrows results to Mac listings. A PC listing stops the build until
 * roadmap row 0000004-site-class-filter teaches the site to show it.
 */
export function siteResults(results: Results, name: string): SiteResults {
  const issues = pcIssues(results);
  if (issues.length > 0) {
    throw new ContractError(name, issues);
  }
  return narrow(results);
}

/** The results schema for the content collection, narrowed the same way. */
export const siteResultsSchema = resultsSchema.transform((results, context) => {
  for (const message of pcIssues(results)) {
    context.addIssue({code: 'custom', message});
  }
  return narrow(results);
});

export interface Snapshot {
  readonly date: string;
  readonly isLatest: boolean;
  readonly results: SiteResults;
  readonly reportMarkdown: string;
  readonly rankingCsv: string;
}

/** Directory holding index.json and the dated result directories. */
export function resultsDirectory(
  env: Readonly<Record<string, string | undefined>>,
  appRoot: string,
): string {
  const override = env['MVI_RESULTS_DIR'];
  return override !== undefined && override !== ''
    ? path.resolve(override)
    : path.resolve(appRoot, '..', '..', 'results');
}

async function readJson(file: string, name: string): Promise<unknown> {
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch {
    throw new ContractError(name, ['file is missing or unreadable']);
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch {
    throw new ContractError(name, ['file is not valid JSON']);
  }
}

async function readRequired(file: string, name: string): Promise<string> {
  try {
    return await readFile(file, 'utf8');
  } catch {
    throw new ContractError(name, ['file is missing or unreadable']);
  }
}

/** Loads and validates every snapshot, newest first. */
export async function loadSnapshots(
  directory: string,
): Promise<readonly Snapshot[]> {
  const indexName = 'results/index.json';
  const rawIndex = await readJson(
    path.join(directory, 'index.json'),
    indexName,
  );
  assertSupportedSchemaVersion(rawIndex, indexName);
  const index = parseContract(resultsIndexSchema, rawIndex, indexName);

  const snapshots: Snapshot[] = [];
  for (const date of index.snapshots) {
    const name = `results/${date}/results.json`;
    const raw = await readJson(
      path.join(directory, date, 'results.json'),
      name,
    );
    assertSupportedSchemaVersion(raw, name);
    const results = siteResults(parseContract(resultsSchema, raw, name), name);
    if (results.snapshotDate !== date) {
      throw new ContractError(name, [
        `snapshotDate: ${results.snapshotDate} does not match the directory`,
      ]);
    }
    snapshots.push({
      date,
      isLatest: date === index.latest,
      results,
      reportMarkdown: await readRequired(
        path.join(directory, date, 'report.md'),
        `results/${date}/report.md`,
      ),
      rankingCsv: await readRequired(
        path.join(directory, date, 'ranking.csv'),
        `results/${date}/ranking.csv`,
      ),
    });
  }
  return snapshots.reverse();
}
