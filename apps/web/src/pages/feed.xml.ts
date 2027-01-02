import type {APIRoute} from 'astro';

import {getLatestFeed} from '../lib/latest-feed.js';
import {withBase} from '../lib/paths.js';
import {renderAtom} from '../lib/price-feed.js';

export const GET: APIRoute = async ({site}) => {
  const {snapshotDate, entries} = await getLatestFeed();
  return new Response(
    renderAtom(entries, {
      siteUrl: new URL(withBase(''), site).href,
      snapshotDate,
    }),
    {headers: {'content-type': 'application/atom+xml; charset=utf-8'}},
  );
};
