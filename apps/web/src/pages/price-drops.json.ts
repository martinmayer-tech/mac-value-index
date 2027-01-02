import type {APIRoute} from 'astro';

import {getLatestFeed} from '../lib/latest-feed.js';
import {withBase} from '../lib/paths.js';

// The feed entries for scripts. `version` changes only when a field changes
// meaning or goes away (ADR-0020).
export const GET: APIRoute = async ({site}) => {
  const {snapshotDate, previousDate, entries} = await getLatestFeed();
  const siteUrl = new URL(withBase(''), site).href;
  return new Response(
    `${JSON.stringify(
      {
        version: 1,
        snapshotDate,
        previousDate,
        feed: `${siteUrl}feed.xml`,
        entries: entries.map(entry => ({
          ...entry,
          url: `${siteUrl}listing/${entry.listingId}/`,
        })),
      },
      null,
      2,
    )}\n`,
    {headers: {'content-type': 'application/json; charset=utf-8'}},
  );
};
