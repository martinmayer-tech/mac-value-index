// Fetches Notebookcheck's GPU list and every Apple M-series GPU page.

import type {HttpClient} from '../collect/http.js';

import {
  NOTEBOOKCHECK_LIST_URL,
  parseNotebookcheckGpu,
  parseNotebookcheckList,
} from './notebookcheck.js';
import type {NotebookcheckGpu} from './notebookcheck.js';

export async function collectNotebookcheck(
  http: HttpClient,
  warn: (message: string) => void,
  log: (message: string) => void,
): Promise<readonly NotebookcheckGpu[]> {
  const list = await http.get(NOTEBOOKCHECK_LIST_URL);
  if (list.status !== 200) {
    throw new Error(`${NOTEBOOKCHECK_LIST_URL} returned HTTP ${list.status}`);
  }
  const urls = parseNotebookcheckList(list.body);
  log(`Reading ${urls.length} Notebookcheck GPU pages…`);
  const gpus: NotebookcheckGpu[] = [];
  for (const url of urls) {
    const response = await http.get(url);
    const gpu =
      response.status === 200
        ? parseNotebookcheckGpu(response.body, url)
        : null;
    if (gpu === null) {
      warn(`Could not read ${url} (HTTP ${response.status}).`);
    } else {
      gpus.push(gpu);
    }
  }
  return gpus;
}
