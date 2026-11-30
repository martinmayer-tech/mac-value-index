// Fetches EveryMac's index pages and every Apple silicon model page.

import type {HttpClient} from '../collect/http.js';

import {
  EVERYMAC_INDEXES,
  EVERYMAC_ORIGIN,
  parseEveryMacIndex,
  parseEveryMacPage,
} from './everymac.js';
import type {EveryMacModel} from './everymac.js';

export async function collectEveryMac(
  http: HttpClient,
  warn: (message: string) => void,
  log: (message: string) => void,
): Promise<readonly EveryMacModel[]> {
  const paths = new Set<string>();
  for (const index of EVERYMAC_INDEXES) {
    const response = await http.get(`${EVERYMAC_ORIGIN}${index}`);
    if (response.status !== 200) {
      throw new Error(
        `${EVERYMAC_ORIGIN}${index} returned HTTP ${response.status}`,
      );
    }
    for (const path of parseEveryMacIndex(response.body)) {
      paths.add(path);
    }
  }
  log(`Reading ${paths.size} EveryMac model pages…`);
  const models: EveryMacModel[] = [];
  for (const path of [...paths].sort()) {
    const url = `${EVERYMAC_ORIGIN}${path}`;
    const response = await http.get(url);
    const model =
      response.status === 200 ? parseEveryMacPage(response.body, url) : null;
    if (model === null) {
      warn(`Could not read ${url} (HTTP ${response.status}).`);
    } else {
      models.push(model);
    }
  }
  return models;
}
