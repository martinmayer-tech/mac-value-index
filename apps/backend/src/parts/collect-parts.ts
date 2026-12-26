// Fetches the wanted Notebookcheck CPU and GPU pages (ADR-0007, ADR-0008).

import {pcPartsFileSchema} from '@mvi/contracts';
import type {PcPartsFile, PcPartsWanted, PcPartWanted} from '@mvi/contracts';

import type {HttpClient} from '../collect/http.js';

import {
  parseNotebookcheckCpu,
  parseNotebookcheckPcGpu,
} from './notebookcheck-parts.js';

interface Parsed {
  readonly name: string | null;
  readonly benchmark: string | null;
}

interface Sourced {
  readonly id: string;
  readonly name: string;
  readonly sourceUrl: string;
  readonly retrievedDate: string;
  readonly note: string | null;
}

export async function collectParts(
  wanted: PcPartsWanted,
  http: HttpClient,
  retrievedDate: string,
  warn: (message: string) => void,
): Promise<PcPartsFile> {
  /** Reads one page. A failed page gives `missing` scores and a note. */
  const read = async <T extends Parsed>(
    {id, url}: PcPartWanted,
    parse: (html: string) => T,
    missing: T,
  ): Promise<Omit<T, 'name'> & Sourced> => {
    const response = await http.get(url);
    let parsed = missing;
    let note: string | null = null;
    if (response.status !== 200) {
      warn(`Could not read ${url} (HTTP ${response.status}).`);
      note = `HTTP ${response.status} on ${retrievedDate}`;
    } else {
      parsed = parse(response.body);
      if (parsed.benchmark === null) {
        note = 'No Geekbench 6 result on the page.';
        warn(`No Geekbench 6 result on ${url}.`);
      }
    }
    return {
      ...parsed,
      id,
      name: parsed.name ?? id,
      sourceUrl: url,
      retrievedDate,
      note,
    };
  };

  // One page at a time, to stay polite to the source.
  const cpus = [];
  for (const entry of wanted.cpus) {
    cpus.push(
      await read(entry, parseNotebookcheckCpu, {
        name: null,
        singleCore: null,
        multiCore: null,
        benchmark: null,
      }),
    );
  }
  const gpus = [];
  for (const entry of wanted.gpus) {
    gpus.push(
      await read(entry, parseNotebookcheckPcGpu, {
        name: null,
        openCl: null,
        benchmark: null,
      }),
    );
  }
  return pcPartsFileSchema.parse({
    schemaVersion: 1,
    geekbenchVersion: '6',
    retrievedDate,
    cpus,
    gpus,
  });
}
